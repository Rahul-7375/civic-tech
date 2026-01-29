-- SQL Migration to add missing columns to reports table
-- Run this in your Supabase SQL Editor

-- 1. Add resolution_image_url if it doesn't exist
do $$
begin
    if not exists (select 1 from information_schema.columns where table_name = 'reports' and column_name = 'resolution_image_url') then
        alter table public.reports add column resolution_image_url text;
    end if;
end $$;

-- 2. Add resolved_at if it doesn't exist
do $$
begin
    if not exists (select 1 from information_schema.columns where table_name = 'reports' and column_name = 'resolved_at') then
        alter table public.reports add column resolved_at timestamp with time zone;
    end if;
end $$;

-- 3. Add user_phone if it doesn't exist (used for contacting the reporter)
do $$
begin
    if not exists (select 1 from information_schema.columns where table_name = 'reports' and column_name = 'user_phone') then
        alter table public.reports add column user_phone text;
    end if;
end $$;

-- 4. Verify the column exists now
select column_name, data_type 
from information_schema.columns 
where table_name = 'reports';
