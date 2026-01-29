-- Run this in your Supabase SQL Editor to fix the missing columns error

ALTER TABLE reports ADD COLUMN IF NOT EXISTS resolution_image_url text;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS resolved_at timestamptz;
