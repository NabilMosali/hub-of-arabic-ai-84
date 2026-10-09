DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'courses','articles','news','services','skills','announcements','videos',
    'ai_tools','gallery','portfolio','prompt_packs','pack_prompts',
    'engineering_prompts','n8n_lessons','agent_resources',
    'tool_faqs','tool_how_it_works','tool_screenshots'
  ]
  LOOP
    EXECUTE format(
      'CREATE POLICY "Moderators can manage %I" ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(), ''moderator'')) WITH CHECK (public.has_role(auth.uid(), ''moderator''))',
      t, t
    );
  END LOOP;
END $$;