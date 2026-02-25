
-- Create agent_resources table for tutorials, tools, templates, and frameworks
CREATE TABLE public.agent_resources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'tutorial', -- tutorial, tool, template, framework
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description TEXT,
  description_ar TEXT,
  category TEXT,
  category_ar TEXT,
  level TEXT, -- مبتدئ, متوسط, متقدم
  duration TEXT,
  tools_used TEXT[] DEFAULT '{}',
  features TEXT[] DEFAULT '{}',
  features_ar TEXT[] DEFAULT '{}',
  rating NUMERIC DEFAULT 4.5,
  downloads TEXT DEFAULT '0',
  language TEXT, -- Python, JavaScript, etc.
  tool_type TEXT, -- مفتوح المصدر, مجاني, تجاري
  tool_type_ar TEXT,
  url TEXT,
  image TEXT,
  published BOOLEAN NOT NULL DEFAULT true,
  featured BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.agent_resources ENABLE ROW LEVEL SECURITY;

-- Public read access for published resources
CREATE POLICY "Agent resources are viewable by everyone"
ON public.agent_resources
FOR SELECT
USING (published = true);

-- Admin management
CREATE POLICY "Admins can manage agent resources"
ON public.agent_resources
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_agent_resources_updated_at
BEFORE UPDATE ON public.agent_resources
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
