-- Execute this exact SQL natively in your Supabase SQL Editor:
-- It contains the ENTIRE professional architecture for Curator Dating App.

-- ==========================================
-- 1. PROFILES & USERS
-- ==========================================
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id text unique not null,
  name text,
  bio text,
  age integer default 18,
  birthday date,
  location text,
  job text,
  education text,
  looking_for text,
  why_here text,
  height text,
  drink text,
  speak text,
  star_sign text,
  religion text,
  interests jsonb default '[]'::jsonb,
  gender text,
  image text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 2. USER SETTINGS & CONFIGURATION
-- ==========================================
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  user_id text references public.profiles(user_id) on delete cascade not null,
  push_notifications boolean default true,
  incognito_mode boolean default false,
  distance_radius integer default 50, -- miles or km
  min_age_preference integer default 18,
  max_age_preference integer default 40,
  survey_completed boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 3. MEDIA & PUBLISHED POSTS (GALLERY)
-- ==========================================
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id text references public.profiles(user_id) on delete cascade not null,
  image_url text not null,
  caption text,
  likes_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 4. SWIPING LOGIC (LIKES, NOPES, BLOCKS)
-- The 'swipes' table is the single source of truth for liked profiles.
-- actor_id = the logged-in user's user_id (from AsyncStorage @matrimony_user_id)
-- target_id = the profile being liked/noped
-- action = 'LIKE' | 'NOPE' | 'SUPERLIKE' | 'BLOCK'
-- Liked profiles screen queries: actor_id = myId AND action = 'LIKE'
-- NOTE: actor_id is plain text (no FK) so guest/quick-sign-in users can swipe
--       without needing a profiles row first.
-- ==========================================
create table if not exists public.swipes (
  id uuid primary key default gen_random_uuid(),
  actor_id text not null,
  target_id text not null,
  action text not null check (action in ('LIKE', 'NOPE', 'SUPERLIKE', 'BLOCK')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(actor_id, target_id) -- Prevent duplicate swipes from A to B
);

-- ==========================================
-- 5. CHATS & MESSAGING MATCHES
-- ==========================================
create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user1_id text references public.profiles(user_id) on delete cascade not null,
  user2_id text references public.profiles(user_id) on delete cascade not null,
  last_message text,
  last_message_time timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user1_id, user2_id) -- One unique chat per pair
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references public.chats(id) on delete cascade not null,
  sender_id text references public.profiles(user_id) on delete cascade not null,
  content text not null,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- SECURITY & PROTOTYPING ACCESS
-- For production, these should check auth.uid()
-- ==========================================
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.posts enable row level security;
alter table public.swipes enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;

create policy "Enable all access" on public.profiles for all using (true) with check (true);
create policy "Enable all access" on public.settings for all using (true) with check (true);
create policy "Enable all access" on public.posts for all using (true) with check (true);
create policy "Enable all access" on public.swipes for all using (true) with check (true);
create policy "Enable all access" on public.chats for all using (true) with check (true);
create policy "Enable all access" on public.messages for all using (true) with check (true);
