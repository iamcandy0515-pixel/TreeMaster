-- Add UNIQUE constraint to trees(name)
-- This is required for the seed script to use upsert with onConflict: 'name'

ALTER TABLE public.trees ADD CONSTRAINT trees_name_key UNIQUE (name);
