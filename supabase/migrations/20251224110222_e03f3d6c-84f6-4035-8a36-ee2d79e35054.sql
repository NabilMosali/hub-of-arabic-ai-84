-- Add confirmation fields to newsletter_subscriptions
ALTER TABLE public.newsletter_subscriptions 
ADD COLUMN IF NOT EXISTS confirmation_token TEXT,
ADD COLUMN IF NOT EXISTS confirmed BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMP WITH TIME ZONE;

-- Create index for confirmation token lookup
CREATE INDEX IF NOT EXISTS idx_newsletter_confirmation_token 
ON public.newsletter_subscriptions(confirmation_token) 
WHERE confirmation_token IS NOT NULL;