-- Create table for free trial requests
CREATE TABLE public.free_trial_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  business_name TEXT NOT NULL,
  business_type TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.free_trial_requests ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public form)
CREATE POLICY "Anyone can submit trial request" 
ON public.free_trial_requests 
FOR INSERT 
WITH CHECK (true);

-- Only admins can view requests
CREATE POLICY "Admins can view trial requests" 
ON public.free_trial_requests 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Add trigger for updated_at
CREATE TRIGGER update_free_trial_requests_updated_at
BEFORE UPDATE ON public.free_trial_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add comment
COMMENT ON TABLE public.free_trial_requests IS 'Stores free trial requests from business solutions page';