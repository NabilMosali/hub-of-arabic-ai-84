CREATE TABLE public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id text NOT NULL UNIQUE,
  source text NOT NULL DEFAULT 'skillmds.dev',
  name text NOT NULL,
  description text,
  author text,
  author_avatar text,
  occupation text,
  github_url text,
  branch text,
  path text,
  stars integer NOT NULL DEFAULT 0,
  forks integer NOT NULL DEFAULT 0,
  installs integer NOT NULL DEFAULT 0,
  source_updated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX skills_stars_idx ON public.skills (stars DESC);
CREATE INDEX skills_author_idx ON public.skills (author);
CREATE INDEX skills_occupation_idx ON public.skills (occupation);
CREATE INDEX skills_search_idx ON public.skills USING gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(description,'')));
GRANT SELECT ON public.skills TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.skills TO authenticated;
GRANT ALL ON public.skills TO service_role;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Admins manage skills" ON public.skills FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER update_skills_updated_at BEFORE UPDATE ON public.skills FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.skill_import_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL DEFAULT 'skillmds.dev',
  start_page integer, end_page integer,
  fetched integer DEFAULT 0, upserted integer DEFAULT 0,
  status text NOT NULL DEFAULT 'success',
  errors text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.skill_import_logs TO authenticated;
GRANT ALL ON public.skill_import_logs TO service_role;
ALTER TABLE public.skill_import_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view import logs" ON public.skill_import_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));