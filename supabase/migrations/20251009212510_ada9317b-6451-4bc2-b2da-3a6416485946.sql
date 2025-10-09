-- Add detailed information columns to ai_tools table
ALTER TABLE public.ai_tools
ADD COLUMN IF NOT EXISTS detailed_description text,
ADD COLUMN IF NOT EXISTS detailed_description_ar text,
ADD COLUMN IF NOT EXISTS use_cases text[],
ADD COLUMN IF NOT EXISTS use_cases_ar text[],
ADD COLUMN IF NOT EXISTS advantages text[],
ADD COLUMN IF NOT EXISTS advantages_ar text[];

-- Add comment to describe the new columns
COMMENT ON COLUMN public.ai_tools.detailed_description IS 'Detailed description of the tool in English';
COMMENT ON COLUMN public.ai_tools.detailed_description_ar IS 'Detailed description of the tool in Arabic';
COMMENT ON COLUMN public.ai_tools.use_cases IS 'List of use cases in English';
COMMENT ON COLUMN public.ai_tools.use_cases_ar IS 'List of use cases in Arabic';
COMMENT ON COLUMN public.ai_tools.advantages IS 'List of advantages in English';
COMMENT ON COLUMN public.ai_tools.advantages_ar IS 'List of advantages in Arabic';