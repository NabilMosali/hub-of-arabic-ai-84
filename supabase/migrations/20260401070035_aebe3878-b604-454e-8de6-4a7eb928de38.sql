CREATE TABLE public.agent_platform_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT NOT NULL,
  agent_type TEXT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_platform_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit agent platform lead" ON public.agent_platform_leads FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Admins can view agent platform leads" ON public.agent_platform_leads FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));