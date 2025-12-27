-- Create prompt_packs table
CREATE TABLE public.prompt_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description TEXT,
  description_ar TEXT,
  source TEXT NOT NULL DEFAULT 'openai_academy',
  source_url TEXT,
  version TEXT DEFAULT 'v1.0',
  image TEXT,
  prompts_count INTEGER DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create prompts table for individual prompts within packs
CREATE TABLE public.pack_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id UUID REFERENCES public.prompt_packs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  content TEXT NOT NULL,
  content_ar TEXT NOT NULL,
  sub_category TEXT,
  level TEXT DEFAULT 'beginner',
  use_case TEXT,
  use_case_ar TEXT,
  industry TEXT,
  tags TEXT[] DEFAULT '{}',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create sync_logs table for tracking sync operations
CREATE TABLE public.prompt_pack_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  new_records INTEGER DEFAULT 0,
  updated_records INTEGER DEFAULT 0,
  executed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  notes TEXT,
  executed_by UUID
);

-- Enable RLS
ALTER TABLE public.prompt_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pack_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_pack_sync_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for prompt_packs
CREATE POLICY "Published prompt packs are viewable by everyone"
ON public.prompt_packs
FOR SELECT
USING (published = true);

CREATE POLICY "Admins can manage prompt packs"
ON public.prompt_packs
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for pack_prompts
CREATE POLICY "Pack prompts are viewable by everyone"
ON public.pack_prompts
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.prompt_packs 
    WHERE id = pack_prompts.pack_id AND published = true
  )
);

CREATE POLICY "Admins can manage pack prompts"
ON public.pack_prompts
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for sync_logs
CREATE POLICY "Admins can view sync logs"
ON public.prompt_pack_sync_logs
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can create sync logs"
ON public.prompt_pack_sync_logs
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create indexes for better performance
CREATE INDEX idx_prompt_packs_source ON public.prompt_packs(source);
CREATE INDEX idx_prompt_packs_published ON public.prompt_packs(published);
CREATE INDEX idx_pack_prompts_pack_id ON public.pack_prompts(pack_id);
CREATE INDEX idx_pack_prompts_sub_category ON public.pack_prompts(sub_category);

-- Add updated_at triggers
CREATE TRIGGER update_prompt_packs_updated_at
BEFORE UPDATE ON public.prompt_packs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pack_prompts_updated_at
BEFORE UPDATE ON public.pack_prompts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();