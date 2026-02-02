-- Robust Repair Script

-- 1. Create type if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_status') THEN
        CREATE TYPE user_status AS ENUM ('pending', 'approved', 'rejected');
    END IF;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Add column if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'status') THEN
        ALTER TABLE public.users ADD COLUMN status user_status DEFAULT 'pending';
    END IF;
END $$;

-- 3. Re-apply RLS just in case
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access for users" ON public.users;
CREATE POLICY "Allow all access for users" ON public.users FOR ALL USING (true) WITH CHECK (true);

-- 4. Reload PostgREST Schema Cache (Critical for 'Could not find column in schema cache' error)
NOTIFY pgrst, 'reload schema';
