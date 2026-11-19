DROP POLICY IF EXISTS "Anyone can read usage count" ON public.website_analyzer_usage;
DROP POLICY IF EXISTS "Anyone can read social analyzer usage count" ON public.social_analyzer_usage;
CREATE POLICY "Staff can read website analyzer usage" ON public.website_analyzer_usage FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'));
CREATE POLICY "Staff can read social analyzer usage" ON public.social_analyzer_usage FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'));
CREATE OR REPLACE FUNCTION public.get_website_analyzer_usage_count() RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT count(*) FROM public.website_analyzer_usage $$;
CREATE OR REPLACE FUNCTION public.get_social_analyzer_usage_count() RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT count(*) FROM public.social_analyzer_usage $$;
GRANT EXECUTE ON FUNCTION public.get_website_analyzer_usage_count() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_social_analyzer_usage_count() TO anon, authenticated;