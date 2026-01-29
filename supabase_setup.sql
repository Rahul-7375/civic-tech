-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create the reports table
create table if not exists public.reports (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid, -- Link to auth.users if needed, or just store the ID
  user_name text,
  user_avatar text,
  department text not null,
  description text not null,
  location jsonb, -- Stores latitude, longitude, address
  photo_url text, -- URL to the photo in storage
  video_url text, -- URL to the video in storage
  ai_summary text,
  ai_severity text,
  ai_priority text,
  status text default 'PENDING',
  upvotes integer default 0
);

-- Enable Row Level Security (RLS)
alter table public.reports enable row level security;

-- Create policies (Adjust as needed for production)
-- Allow read access to anyone
create policy "Public reports are viewable by everyone"
  on reports for select
  using ( true );

-- Allow insert access to authenticated users
create policy "Authenticated users can insert reports"
  on reports for insert
  with check ( auth.role() = 'authenticated' );

-- STORAGE CONFIGURATION
-- Note: Storage buckets often need to be created via the Dashboard, but if the extension is enabled:

insert into storage.buckets (id, name, public)
values ('reports', 'reports', true)
on conflict (id) do nothing;

-- Storage policies
create policy "Give public access to reports bucket"
  on storage.objects for select
  using ( bucket_id = 'reports' );

create policy "Allow authenticated uploads to reports bucket"
  on storage.objects for insert
  with check ( bucket_id = 'reports' and auth.role() = 'authenticated' );
