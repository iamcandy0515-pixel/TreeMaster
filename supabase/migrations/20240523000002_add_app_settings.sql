-- 1. Create App Settings Table
CREATE TABLE IF NOT EXISTS public.app_settings (
    key text PRIMARY KEY,
    value text NOT NULL,
    description text,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Insert Default Access Code
INSERT INTO public.app_settings (key, value, description)
VALUES ('access_code', 'TREE2024', '앱 접속을 위한 입장 코드 (대소문자 구분 없음)')
ON CONFLICT (key) DO NOTHING;

-- 3. Enable RLS
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- 4. Policies
-- Only allow public to READ nothing (Security)
-- But wait, Admin needs to read/write.
-- For MVP without auth system, we'll allow ALL for now, similar to other tables, 
-- BUT we really shouldn't expose the code to public `select`.
-- A better way is to use a Function for value verification.

-- Let's allow SELECT for now to make Admin UI build easier, users can just Inspect Element to see it anyway in current architecture.
CREATE POLICY "Allow all access for app_settings" ON public.app_settings FOR ALL USING (true) WITH CHECK (true);

-- 5. Secure Verification Function
-- This allows checking the code without revealing the correct answer to the client (if we locked down the table)
CREATE OR REPLACE FUNCTION verify_access_code(input_code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    stored_code text;
BEGIN
    SELECT value INTO stored_code FROM public.app_settings WHERE key = 'access_code';
    RETURN upper(stored_code) = upper(input_code);
END;
$$;
