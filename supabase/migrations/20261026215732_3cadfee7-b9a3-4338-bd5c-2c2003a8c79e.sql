DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['agent_platform_leads','ai_agent_messages','ai_agents','analyzer_leads','automation_templates','contact_messages','course_registrations','free_trial_requests','join_applications','media_buyer_leads','newsletter_subscriptions','social_analyzer_leads','tool_suggestions','prompt_pack_sync_logs','skill_import_logs'] LOOP
    EXECUTE format('CREATE POLICY "Moderators can manage %1$s" ON public.%1$I FOR ALL TO authenticated USING (public.has_role(auth.uid(), ''moderator'')) WITH CHECK (public.has_role(auth.uid(), ''moderator''))', t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Service role can upload news images" ON storage.objects;
CREATE POLICY "Staff can upload news images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'news-images' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')));
CREATE POLICY "Moderators can upload images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'admin-uploads' AND public.has_role(auth.uid(),'moderator'));
CREATE POLICY "Moderators can update images" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'admin-uploads' AND public.has_role(auth.uid(),'moderator'));
CREATE POLICY "Moderators can delete images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'admin-uploads' AND public.has_role(auth.uid(),'moderator'));

-- Replace open insert checks with basic validation
DO $$
DECLARE r record; chk text;
BEGIN
  FOR r IN SELECT tablename, policyname FROM pg_policies WHERE schemaname='public' AND cmd='INSERT' AND with_check='true'
    AND tablename IN ('agent_platform_leads','analyzer_leads','media_buyer_leads','social_analyzer_leads','contact_messages','course_registrations','free_trial_requests','join_applications','tool_suggestions','newsletter_subscriptions','website_analyzer_usage','social_analyzer_usage') LOOP
    chk := CASE r.tablename
      WHEN 'contact_messages' THEN 'length(trim(first_name)) between 1 and 100 AND length(email) between 5 and 255 AND length(subject) between 1 and 200 AND length(message) between 1 and 5000 AND status = ''new'''
      WHEN 'course_registrations' THEN 'length(trim(full_name)) between 2 and 100 AND length(email) between 5 and 255 AND length(course_title) <= 300 AND status = ''pending'''
      WHEN 'free_trial_requests' THEN 'length(trim(business_name)) between 1 and 200 AND length(email) between 5 and 255 AND coalesce(length(description),0) <= 5000 AND status = ''pending'''
      WHEN 'join_applications' THEN 'length(trim(full_name)) between 2 and 100 AND length(email) between 5 and 255 AND agree_to_terms AND coalesce(length(motivation),0) <= 5000 AND status = ''pending'''
      WHEN 'tool_suggestions' THEN 'length(trim(tool_name)) between 1 and 200 AND tool_url ~ ''^https?://'' AND length(tool_url) <= 2000 AND length(suggested_by_email) between 5 and 255 AND status = ''pending'''
      WHEN 'newsletter_subscriptions' THEN 'length(email) between 5 and 255 AND email ~ ''@'''
      WHEN 'website_analyzer_usage' THEN 'length(url) between 4 and 2000'
      WHEN 'social_analyzer_usage' THEN 'length(url) between 4 and 2000'
      ELSE 'length(trim(full_name)) between 2 and 100 AND length(email) between 5 and 255 AND length(phone) between 5 and 30 AND length(company_name) between 1 and 200'
    END;
    EXECUTE format('ALTER POLICY %I ON public.%I WITH CHECK (%s)', r.policyname, r.tablename, chk);
  END LOOP;
END $$;