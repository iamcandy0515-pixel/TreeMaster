-- Add is_locked column to trees table
ALTER TABLE public.trees 
ADD COLUMN is_locked boolean DEFAULT false;

-- Optional: Add comment
COMMENT ON COLUMN public.trees.is_locked IS 'If true, prevents accidental updates or overwrites';
