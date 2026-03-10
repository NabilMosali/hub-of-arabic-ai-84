CREATE TABLE public.website_analyzer_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.website_analyzer_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert usage" ON public.website_analyzer_usage FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can read usage count" ON public.website_analyzer_usage FOR SELECT TO anon, authenticated USING (true);