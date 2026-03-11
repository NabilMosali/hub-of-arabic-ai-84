
CREATE TABLE public.analyzer_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  company_name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.analyzer_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit analyzer lead"
  ON public.analyzer_leads
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Admins can view analyzer leads"
  ON public.analyzer_leads
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
