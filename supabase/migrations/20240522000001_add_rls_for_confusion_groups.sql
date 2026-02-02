-- RLS Policies for Confusion Groups
-- 이 정책들은 모든 사람이 읽을 수 있고, 인증된 사용자만 수정할 수 있도록 설정합니다.
-- (실제 보안 설정에 따라 조정이 필요할 수 있습니다. 현재는 편의를 위해 모든 작업 허용으로 설정합니다.)

-- 1. Confusion Groups
ALTER TABLE public.confusion_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access for confusion_groups" 
ON public.confusion_groups FOR SELECT USING (true);

CREATE POLICY "Allow all access for confusion_groups" 
ON public.confusion_groups FOR ALL USING (true) WITH CHECK (true);

-- 2. Confusion Group Members
ALTER TABLE public.confusion_group_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access for confusion_group_members" 
ON public.confusion_group_members FOR SELECT USING (true);

CREATE POLICY "Allow all access for confusion_group_members" 
ON public.confusion_group_members FOR ALL USING (true) WITH CHECK (true);

-- 3. Expert Tips
ALTER TABLE public.expert_tips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access for expert_tips" 
ON public.expert_tips FOR SELECT USING (true);

CREATE POLICY "Allow all access for expert_tips" 
ON public.expert_tips FOR ALL USING (true) WITH CHECK (true);
