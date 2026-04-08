CREATE TABLE public.tool_suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tool_name TEXT NOT NULL,
  tool_url TEXT NOT NULL,
  category TEXT,
  description TEXT,
  suggested_by_name TEXT NOT NULL,
  suggested_by_email TEXT NOT NULL,
  suggested_by_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.tool_suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can suggest tools" ON public.tool_suggestions FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Admins can view suggestions" ON public.tool_suggestions FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update suggestions" ON public.tool_suggestions FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete suggestions" ON public.tool_suggestions FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));