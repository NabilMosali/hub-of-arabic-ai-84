-- Add video_url column to ai_tools table for introductory videos
ALTER TABLE public.ai_tools
ADD COLUMN IF NOT EXISTS video_url TEXT DEFAULT NULL;