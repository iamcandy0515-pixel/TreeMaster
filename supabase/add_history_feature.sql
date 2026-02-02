-- 1. Create Tree History Table
CREATE TABLE public.tree_history (
  id uuid default uuid_generate_v4() primary key,
  tree_id uuid references public.trees(id) on delete cascade not null,
  changed_by uuid, -- Removed checking against users table for now
  old_data jsonb, -- Snapshot of data BEFORE change
  new_data jsonb, -- Snapshot of data AFTER change
  change_reason text, -- e.g. "KNA Sync", "Manual Edit"
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for fast lookup based on tree
CREATE INDEX tree_history_tree_id_idx ON public.tree_history(tree_id);

-- 2. Create Trigger Function to Auto-Save History
CREATE OR REPLACE FUNCTION public.handle_tree_history()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if significant data changed
  IF (OLD.name IS DISTINCT FROM NEW.name) OR 
     (OLD.scientific_name IS DISTINCT FROM NEW.scientific_name) OR 
     (OLD.description IS DISTINCT FROM NEW.description) OR
     (OLD.main_image_url IS DISTINCT FROM NEW.main_image_url) THEN
     
      INSERT INTO public.tree_history (
        tree_id, 
        old_data, 
        new_data, 
        change_reason
      ) VALUES (
        NEW.id,
        to_jsonb(OLD),
        to_jsonb(NEW),
        'UPDATE'
      );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Attach Trigger to Trees Table
DROP TRIGGER IF EXISTS on_tree_update ON public.trees;
CREATE TRIGGER on_tree_update
  AFTER UPDATE ON public.trees
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_tree_history();
