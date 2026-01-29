-- Add user_phone column to reports table for official contact
ALTER TABLE public.reports 
ADD COLUMN IF NOT EXISTS user_phone text;
