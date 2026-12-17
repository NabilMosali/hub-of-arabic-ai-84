ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS video_url text;
CREATE INDEX IF NOT EXISTS videos_published_created_idx ON public.videos(published, created_at DESC);
GRANT SELECT ON public.videos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.videos TO authenticated;
GRANT ALL ON public.videos TO service_role;
CREATE OR REPLACE FUNCTION public.validate_video_upload() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.video_url IS NOT NULL AND NEW.video_url <> '' AND NEW.video_url !~ '^video-uploads/[0-9a-f-]{36}\.(mp4|webm|ogg)$' THEN RAISE EXCEPTION 'Invalid uploaded video path'; END IF;
 IF NEW.video_url IS NOT NULL AND NEW.video_url <> '' AND coalesce(NEW.youtube_url,'') <> '' THEN RAISE EXCEPTION 'Choose one video source'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER validate_video_upload_before_write BEFORE INSERT OR UPDATE ON public.videos FOR EACH ROW EXECUTE FUNCTION public.validate_video_upload();
CREATE POLICY "Staff can read private video files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='video-uploads' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')));
CREATE POLICY "Staff can upload private video files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='video-uploads' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')));
CREATE POLICY "Staff can delete private video files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='video-uploads' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')));