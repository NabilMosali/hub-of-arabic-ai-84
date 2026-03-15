
CREATE TABLE public.media_buyer_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  company_name text NOT NULL,
  industry text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.media_buyer_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit media buyer lead"
  ON public.media_buyer_leads FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Admins can view media buyer leads"
  ON public.media_buyer_leads FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
