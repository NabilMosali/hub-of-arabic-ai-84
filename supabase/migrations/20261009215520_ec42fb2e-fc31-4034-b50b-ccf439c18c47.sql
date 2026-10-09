DROP POLICY IF EXISTS "Admins can view all join applications" ON public.join_applications;
CREATE POLICY "Admins can view all join applications" ON public.join_applications FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Users can insert own agent messages" ON public.ai_agent_messages;
DROP POLICY IF EXISTS "Users can read own agent messages" ON public.ai_agent_messages;
DROP POLICY IF EXISTS "Users can delete own agent messages" ON public.ai_agent_messages;
CREATE POLICY "Users can read own agent messages" ON public.ai_agent_messages FOR SELECT TO authenticated USING (user_id IS NOT NULL AND user_id = auth.uid());
CREATE POLICY "Users can delete own agent messages" ON public.ai_agent_messages FOR DELETE TO authenticated USING (user_id IS NOT NULL AND user_id = auth.uid());
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS course_type text NOT NULL DEFAULT 'online';