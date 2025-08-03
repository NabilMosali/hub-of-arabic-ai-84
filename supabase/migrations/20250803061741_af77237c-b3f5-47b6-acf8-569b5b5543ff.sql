-- Add admin policies for content management

-- Articles policies for admins
CREATE POLICY "Admins can manage articles" 
ON public.articles 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- AI Tools policies for admins  
CREATE POLICY "Admins can manage ai_tools" 
ON public.ai_tools 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Videos policies for admins
CREATE POLICY "Admins can manage videos" 
ON public.videos 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- News policies for admins
CREATE POLICY "Admins can manage news" 
ON public.news 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Join applications policies for admins
CREATE POLICY "Admins can manage join applications" 
ON public.join_applications 
FOR UPDATE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete join applications" 
ON public.join_applications 
FOR DELETE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));