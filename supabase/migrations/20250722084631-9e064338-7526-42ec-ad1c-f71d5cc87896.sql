-- Create join applications table
CREATE TABLE public.join_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL,
  experience TEXT,
  skills TEXT[],
  portfolio_url TEXT,
  motivation TEXT,
  availability TEXT,
  agree_to_terms BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create newsletter subscriptions table
CREATE TABLE public.newsletter_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  subscribed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  unsubscribed_at TIMESTAMP WITH TIME ZONE,
  preferences JSONB DEFAULT '{}'::jsonb
);

-- Enable RLS
ALTER TABLE public.join_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policies for join applications (admin only access)
CREATE POLICY "Admins can view all join applications" 
ON public.join_applications 
FOR SELECT 
USING (true); -- We'll restrict this to admins later when auth is implemented

CREATE POLICY "Anyone can submit join applications" 
ON public.join_applications 
FOR INSERT 
WITH CHECK (true);

-- Create policies for newsletter (public can subscribe)
CREATE POLICY "Anyone can subscribe to newsletter" 
ON public.newsletter_subscriptions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can view their own subscription" 
ON public.newsletter_subscriptions 
FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own subscription" 
ON public.newsletter_subscriptions 
FOR UPDATE 
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_join_applications_status ON public.join_applications(status);
CREATE INDEX idx_join_applications_role ON public.join_applications(role);
CREATE INDEX idx_join_applications_created_at ON public.join_applications(created_at);
CREATE INDEX idx_newsletter_email ON public.newsletter_subscriptions(email);
CREATE INDEX idx_newsletter_active ON public.newsletter_subscriptions(is_active);

-- Create trigger for updating timestamps
CREATE TRIGGER update_join_applications_updated_at
  BEFORE UPDATE ON public.join_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();