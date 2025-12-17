-- Create engineering_prompts table
CREATE TABLE public.engineering_prompts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  purpose TEXT,
  purpose_ar TEXT,
  prompt_example TEXT NOT NULL,
  prompt_example_ar TEXT NOT NULL,
  structure TEXT,
  structure_ar TEXT,
  expected_outcome TEXT,
  expected_outcome_ar TEXT,
  category TEXT NOT NULL,
  target_audience TEXT[] DEFAULT '{}',
  target_audience_ar TEXT[] DEFAULT '{}',
  supported_languages TEXT[] DEFAULT '{العربية}',
  compatible_tools TEXT[] DEFAULT '{ChatGPT}',
  views INTEGER DEFAULT 0,
  bookmarks INTEGER DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.engineering_prompts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "الأوامر المنشورة متاحة للجميع للقراءة"
ON public.engineering_prompts
FOR SELECT
USING (published = true);

CREATE POLICY "Admins can manage engineering_prompts"
ON public.engineering_prompts
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_engineering_prompts_updated_at
BEFORE UPDATE ON public.engineering_prompts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better performance
CREATE INDEX idx_engineering_prompts_category ON public.engineering_prompts(category);
CREATE INDEX idx_engineering_prompts_featured ON public.engineering_prompts(featured);