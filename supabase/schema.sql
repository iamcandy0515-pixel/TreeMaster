-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Trees Table (수목 기본 정보)
create type tree_status as enum ('published', 'draft', 'archived');

create table public.trees (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,                -- 수목명 (예: 소나무)
  scientific_name text,                     -- 학명 (예: Pinus densiflora)
  main_image_url text,                      -- 대표 이미지 URL
  description text,                         -- 기본 설명
  status tree_status default 'draft',       -- 상태 (초안/게시/보관)
  view_count integer default 0,             -- 조회수
  distractor_1 text,                        -- 오답 선택지 1 (예: 전나무)
  distractor_2 text,                        -- 오답 선택지 2 (예: 구상나무)
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Tree Sections Table (부위별 상세 정보)
-- 각 수목의 잎, 수피, 꽃, 열매, 겨울눈 정보를 저장
create type section_type as enum ('leaf', 'bark', 'flower', 'fruit', 'winter_bud');

create table public.tree_sections (
  id uuid default uuid_generate_v4() primary key,
  tree_id uuid references public.trees(id) on delete cascade not null,
  section_type section_type not null,       -- 섹션 타입
  image_url text,                           -- 해당 부위 이미지 URL
  content text,                             -- 설명/힌트 텍스트
  is_enabled boolean default true,          -- 섹션 활성화 여부 (퀴즈 노출 여부)
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- 한 수목당 같은 섹션 타입은 하나만 존재해야 함
  unique(tree_id, section_type)
);

-- 3. Users Table (사용자 정보 - 온보딩)
create table public.users (
  id uuid default uuid_generate_v4() primary key,
  phone text unique not null,               -- 전화번호 (식별자 역할)
  name text,                                -- 사용자 이름
  email text,                               -- 이메일 (선택)
  level integer default 1,                  -- 사용자 레벨
  points integer default 0,                 -- 획득 포인트
  last_login_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. User Progress Table (학습 진행도)
create table public.user_progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  tree_id uuid references public.trees(id) on delete cascade not null,
  is_studied boolean default false,         -- 학습 완료 여부
  quiz_correct boolean default false,       -- 퀴즈 정답 여부
  studied_at timestamp with time zone default timezone('utc'::text, now()),
  
  unique(user_id, tree_id)
);

-- Add indexes for better performance
create index trees_status_idx on public.trees(status);
create index tree_sections_tree_id_idx on public.tree_sections(tree_id);
create index user_progress_user_id_idx on public.user_progress(user_id);

-- 5. Confusion Groups Table (수목 비교 그룹)
create table public.confusion_groups (
  id uuid default uuid_generate_v4() primary key,
  title text not null,                      -- 그룹명 (예: 참나무 6형제)
  description text,                         -- 요약 설명
  preview_img text,                         -- 대표 이미지 URL
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Confusion Group Members Table (그룹 소속 수목)
create table public.confusion_group_members (
  id uuid default uuid_generate_v4() primary key,
  group_id uuid references public.confusion_groups(id) on delete cascade not null,
  tree_id uuid references public.trees(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  unique(group_id, tree_id)
);

-- 7. Expert Tips Table (전문가 비교 가이드 팁)
create table public.expert_tips (
  id uuid default uuid_generate_v4() primary key,
  group_id uuid references public.confusion_groups(id) on delete cascade not null,
  title text not null,                      -- 팁 제목 (예: 잎의 모양)
  content text,                             -- 상세 내용
  sort_order integer default 0,             -- 정렬 순서
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add indexes for confusion tables
create index confusion_group_members_group_id_idx on public.confusion_group_members(group_id);
create index expert_tips_group_id_idx on public.expert_tips(group_id);

-- ==========================================
-- 8. Row Level Security (RLS) Policies
-- ==========================================

-- Enable RLS for all tables
ALTER TABLE public.trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tree_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confusion_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confusion_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_tips ENABLE ROW LEVEL SECURITY;

-- 8.1 Public Access (Read-only for users)
CREATE POLICY "Allow public read access for trees" ON public.trees FOR SELECT USING (true);
CREATE POLICY "Allow public read access for tree_sections" ON public.tree_sections FOR SELECT USING (true);
CREATE POLICY "Allow public read access for confusion_groups" ON public.confusion_groups FOR SELECT USING (true);
CREATE POLICY "Allow public read access for confusion_group_members" ON public.confusion_group_members FOR SELECT USING (true);
CREATE POLICY "Allow public read access for expert_tips" ON public.expert_tips FOR SELECT USING (true);

-- 8.2 Admin/Full Access (For management)
-- (Note: In production, these should be restricted to authenticated admin roles)
CREATE POLICY "Allow all access for trees" ON public.trees FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for tree_sections" ON public.tree_sections FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for confusion_groups" ON public.confusion_groups FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for confusion_group_members" ON public.confusion_group_members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for expert_tips" ON public.expert_tips FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for users" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for user_progress" ON public.user_progress FOR ALL USING (true) WITH CHECK (true);
