-- TN English Academy (TNE) — Supabase Schema & Storage Setup
-- Run this entire script once in your Supabase Dashboard -> SQL Editor -> New Query.

create table if not exists public.academy_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.quiz_submissions (
  id text primary key,
  grade_id integer not null check (grade_id >= 1 and grade_id <= 11),
  student_name text not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  submitted_at timestamptz not null default now()
);

create index if not exists idx_quiz_submissions_submitted_at
  on public.quiz_submissions (submitted_at desc);

create index if not exists idx_quiz_submissions_grade_id
  on public.quiz_submissions (grade_id);

-- Student & Teacher accounts table (passwords stored as scrypt hashes only).
create table if not exists public.users (
  id text primary key,
  role text not null check (role in ('student', 'teacher')),
  full_name text not null,
  email text not null unique,
  password_hash text not null,
  grade_id integer check (grade_id is null or (grade_id >= 1 and grade_id <= 11)),
  created_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (email);

-- Lock down all tables with RLS (no public/anon policies).
-- Only Next.js server routes using SUPABASE_SERVICE_ROLE_KEY can read/write them,
-- keeping teacherPin, password hashes, and student quiz attempts private.
alter table public.academy_state enable row level security;
alter table public.quiz_submissions enable row level security;
alter table public.users enable row level security;

-- Create public Storage bucket for uploaded worksheets and PDFs.
insert into storage.buckets (id, name, public)
values ('tne-uploads', 'tne-uploads', true)
on conflict (id) do nothing;

-- Allow students to read/download files from the public tne-uploads bucket.
drop policy if exists "Public read tne-uploads" on storage.objects;
create policy "Public read tne-uploads"
  on storage.objects
  for select
  using (bucket_id = 'tne-uploads');

-- Ensure server-side service_role has explicit table privileges (required on newer Supabase projects).
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.academy_state to service_role;
grant select, insert, update, delete on table public.quiz_submissions to service_role;
grant select, insert, update, delete on table public.users to service_role;
