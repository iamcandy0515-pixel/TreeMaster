-- 1. Confusion Groups Table (비교 그룹 기본 정보)
CREATE TABLE public.confusion_groups (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    title text NOT NULL,                    -- 그룹 제목 (예: 참나무 6형제)
    description text,                       -- 요약 설명
    preview_img text,                       -- 대표 이미지 URL
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Confusion Group Members Table (그룹에 속한 수목들)
CREATE TABLE public.confusion_group_members (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    group_id uuid REFERENCES public.confusion_groups(id) ON DELETE CASCADE NOT NULL,
    tree_id uuid REFERENCES public.trees(id) ON DELETE CASCADE NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- 동일 그룹 내 중복 수목 방지
    UNIQUE(group_id, tree_id)
);

-- 3. Expert Tips Table (전문가 동정 포인트)
CREATE TABLE public.expert_tips (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    group_id uuid REFERENCES public.confusion_groups(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,                    -- 팁 제목 (예: 잎의 모양)
    content text NOT NULL,                  -- 팁 상세 내용
    sort_order integer DEFAULT 0,           -- 표시 순서
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for performance
CREATE INDEX confusion_group_members_group_id_idx ON public.confusion_group_members(group_id);
CREATE INDEX expert_tips_group_id_idx ON public.expert_tips(group_id);
