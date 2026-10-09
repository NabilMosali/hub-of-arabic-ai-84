DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT tablename, policyname FROM pg_policies
    WHERE schemaname='public' AND (qual ILIKE '%has_role%' OR with_check ILIKE '%has_role%')
      AND NOT ('authenticated' = ANY(roles))
      AND NOT (tablename='ai_agents' AND policyname='Anyone can view published agents')
  LOOP
    EXECUTE format('ALTER POLICY %I ON public.%I TO authenticated', r.policyname, r.tablename);
  END LOOP;
END $$;
DROP POLICY "Anyone can view published agents" ON public.ai_agents;
CREATE POLICY "Anyone can view published agents" ON public.ai_agents FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Admins can view all agents" ON public.ai_agents FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, public;