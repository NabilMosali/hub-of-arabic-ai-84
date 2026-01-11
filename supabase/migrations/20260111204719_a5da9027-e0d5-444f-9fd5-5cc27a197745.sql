-- Create table for tool FAQs
CREATE TABLE public.tool_faqs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tool_id UUID NOT NULL REFERENCES public.ai_tools(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  question_ar TEXT,
  answer TEXT NOT NULL,
  answer_ar TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for how it works steps
CREATE TABLE public.tool_how_it_works (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tool_id UUID NOT NULL REFERENCES public.ai_tools(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  title_ar TEXT,
  description TEXT,
  description_ar TEXT,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_tool_faqs_tool_id ON public.tool_faqs(tool_id);
CREATE INDEX idx_tool_how_it_works_tool_id ON public.tool_how_it_works(tool_id);

-- Enable RLS
ALTER TABLE public.tool_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_how_it_works ENABLE ROW LEVEL SECURITY;

-- RLS policies for tool_faqs
CREATE POLICY "FAQs are viewable by everyone" 
ON public.tool_faqs 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage FAQs" 
ON public.tool_faqs 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for tool_how_it_works
CREATE POLICY "How it works are viewable by everyone" 
ON public.tool_how_it_works 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage how it works" 
ON public.tool_how_it_works 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));