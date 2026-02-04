-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Trees Table
create type tree_status as enum ('published', 'draft', 'archived');

create table public.trees (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,                -- ADDED UNIQUE CONSTRAINT
  scientific_name text,
  main_image_url text,
  description text,
  status tree_status default 'draft',
  view_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Tree Sections Table
create type section_type as enum ('leaf', 'bark', 'flower', 'fruit', 'winter_bud');

create table public.tree_sections (
  id uuid default uuid_generate_v4() primary key,
  tree_id uuid references public.trees(id) on delete cascade not null,
  section_type section_type not null,
  image_url text,
  content text,
  is_enabled boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  unique(tree_id, section_type) -- This constraint exists and is correct
);

-- 3. Users Table
create table public.users (
  id uuid default uuid_generate_v4() primary key,
  phone text unique not null,
  name text,
  email text,
  level integer default 1,
  points integer default 0,
  last_login_at timestamp with time zone default timezone('utc'::text, now()),
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. User Progress Table
create table public.user_progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  tree_id uuid references public.trees(id) on delete cascade not null,
  is_studied boolean default false,
  quiz_correct boolean default false,
  studied_at timestamp with time zone default timezone('utc'::text, now()),
  
  unique(user_id, tree_id)
);

-- Add indexes
create index trees_status_idx on public.trees(status);
create index tree_sections_tree_id_idx on public.tree_sections(tree_id);
create index user_progress_user_id_idx on public.user_progress(user_id);
