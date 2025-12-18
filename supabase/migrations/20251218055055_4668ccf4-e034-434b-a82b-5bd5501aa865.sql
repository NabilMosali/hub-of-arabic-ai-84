-- Add unique constraint on title_ar for upsert to work
ALTER TABLE public.engineering_prompts ADD CONSTRAINT engineering_prompts_title_ar_key UNIQUE (title_ar);