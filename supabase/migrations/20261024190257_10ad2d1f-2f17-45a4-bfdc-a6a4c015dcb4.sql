CREATE TABLE public.team_members (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, name_ar text NOT NULL, title text NOT NULL, title_ar text NOT NULL, description text NOT NULL DEFAULT '', description_ar text NOT NULL DEFAULT '', image text NOT NULL DEFAULT '', linkedin text NOT NULL DEFAULT '', twitter text NOT NULL DEFAULT '', facebook text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '', published boolean NOT NULL DEFAULT true, display_order integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.team_members TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_members TO authenticated;
GRANT ALL ON public.team_members TO service_role;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read published team" ON public.team_members FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Staff manage team" ON public.team_members FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator')) WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));
CREATE FUNCTION public.validate_team_member() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE field text; val text;
BEGIN
 NEW.name=trim(NEW.name); NEW.name_ar=trim(NEW.name_ar); NEW.title=trim(NEW.title); NEW.title_ar=trim(NEW.title_ar);
 IF length(NEW.name)<2 OR length(NEW.name)>100 OR length(NEW.name_ar)<2 OR length(NEW.name_ar)>100 OR length(NEW.title)<2 OR length(NEW.title)>150 OR length(NEW.title_ar)<2 OR length(NEW.title_ar)>150 THEN RAISE EXCEPTION 'Invalid member name or job title'; END IF;
 IF length(NEW.description)>2000 OR length(NEW.description_ar)>2000 OR NEW.display_order<0 OR NEW.display_order>10000 THEN RAISE EXCEPTION 'Invalid biography or display order'; END IF;
 FOREACH field IN ARRAY ARRAY['linkedin','twitter','facebook','image'] LOOP
 val=to_jsonb(NEW)->>field;
 IF length(val)>2000 OR (val<>'' AND val !~ '^https://[^[:space:]]+$' AND NOT (field='image' AND val ~ '^/[^/[:space:]][^[:space:]]*$')) THEN RAISE EXCEPTION 'Invalid member URL'; END IF;
 END LOOP;
 IF length(NEW.email)>255 OR (NEW.email<>'' AND NEW.email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') THEN RAISE EXCEPTION 'Invalid member email'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER validate_team_member BEFORE INSERT OR UPDATE ON public.team_members FOR EACH ROW EXECUTE FUNCTION public.validate_team_member();
CREATE TRIGGER update_team_members_updated_at BEFORE UPDATE ON public.team_members FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.team_members (name,name_ar,title,title_ar,description,description_ar,image,linkedin,twitter,facebook,email,display_order) VALUES
('Nabil Mosali','نبيل موصلي','Founder & CEO','المؤسس والرئيس التنفيذي','AI expert and tech entrepreneur, passionate about spreading technical knowledge in the Arab region.','خبير في الذكاء الاصطناعي وريادة الأعمال التقنية، يسعى لنشر المعرفة التقنية في المنطقة العربية.','/nabil-mosali.jpg','https://www.linkedin.com/in/nabilmosali/','https://x.com/nabilmosali','https://www.facebook.com/nabilmosali','nabil@aihub.com',0),
('Mohammed Al-Makhlafi','محمد المخلافي','Business Intelligence Consultant','استشاري ذكاء الأعمال','Business intelligence consultant specializing in building profitable project models, innovative systems, and process automation using analytical methodology.','استشاري ذكاء الأعمال ومختص في بناء النماذج الربحية للمشاريع وبناء الأنظمة المبتكرة، وأتمتة العمليات وفق المنهجية التحليلية.','/mohammed-almakhlafi.jpg','','','','mohammed@aihub.com',1),
('Omar Al-Ayoubi','عمر الأيوبي','Technical Consultant','استشاري تقني','Technical consultant specializing in providing innovative technical solutions and advanced consultations in AI and digital transformation.','استشاري تقني متخصص في تقديم الحلول التقنية المبتكرة والاستشارات المتقدمة في مجال الذكاء الاصطناعي والتحول الرقمي.','/omar-alayoubi.jpg','','','','omar@aihub.com',2),
('Karam qutran','كرم قطران','Software Engineer','مطور برمجيات','Software engineer specializing in developing systems and applications, with experience in building innovative solutions that enhance efficiency and performance.','مهندسة برمجيات متخصصة في تطوير الأنظمة والتطبيقات، تمتلك خبرة في بناء حلول تقنية مبتكرة تعزز الكفاءة والأداء.','/karam-qatran.jpg','','','','karm02013.kq@gmail.com',3),
('Sumaya Ahmed','سمية أحمد','Graphic Designer','مصممة جرافيك','Creative designer specializing in visual identity and digital design, combining art and technology to create innovative designs.','مصممة مبدعة متخصصة في تصميم الهوية البصرية والتصميم الرقمي، تجمع بين الفن والتقنية لإنشاء تصاميم مبتكرة.','/sumaya-ahmed.jpg','','','','sumaya@aihub.com',4),
('Sahar Homeid','سحر حميد','Administrative Assistant','مساعدة إدارية','Professional administrative assistant with excellent organizational skills and the ability to efficiently manage multiple tasks.','مساعدة إدارية محترفة تتميز بمهارات تنظيمية عالية وقدرة على إدارة المهام المتعددة بكفاءة.','/sahar-homeid.jpg','','','','sahar@aihub.com',5);