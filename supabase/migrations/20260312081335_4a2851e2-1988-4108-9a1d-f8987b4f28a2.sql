CREATE TABLE public.social_analyzer_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  company_name text NOT NULL,
  industry text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.social_analyzer_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit social analyzer lead"
  ON public.social_analyzer_leads
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Admins can view social analyzer leads"
  ON public.social_analyzer_leads
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.social_analyzer_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  platform text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.social_analyzer_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can log social analyzer usage"
  ON public.social_analyzer_usage
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can read social analyzer usage count"
  ON public.social_analyzer_usage
  FOR SELECT
  TO public
  USING (true);