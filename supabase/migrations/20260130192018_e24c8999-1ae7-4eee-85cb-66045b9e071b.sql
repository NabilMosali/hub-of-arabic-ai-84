-- Allow admins to update trial requests
CREATE POLICY "Admins can update trial requests" 
ON public.free_trial_requests 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Allow admins to delete trial requests
CREATE POLICY "Admins can delete trial requests" 
ON public.free_trial_requests 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);