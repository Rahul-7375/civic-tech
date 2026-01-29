-- Run this in Supabase SQL Editor to add ALL potentially missing columns

ALTER TABLE public.reports 
ADD COLUMN IF NOT EXISTS video_url text,
ADD COLUMN IF NOT EXISTS photo_url text,
ADD COLUMN IF NOT EXISTS ai_priority text,
ADD COLUMN IF NOT EXISTS ai_summary text,
ADD COLUMN IF NOT EXISTS ai_severity text;
