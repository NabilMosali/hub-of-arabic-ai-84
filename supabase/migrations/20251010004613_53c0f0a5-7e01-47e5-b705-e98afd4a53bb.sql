-- Fix critical security issue: Restrict newsletter_subscriptions SELECT access to admins only
-- This prevents public access to subscriber email addresses

-- Drop the overly permissive SELECT policy that allows anyone to view all subscriptions
DROP POLICY IF EXISTS "Users can view their own subscription" ON public.newsletter_subscriptions;

-- Create admin-only SELECT policy to protect email addresses
CREATE POLICY "Admins can view all subscriptions"
ON public.newsletter_subscriptions
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Update the UPDATE policy to be more restrictive (optional but recommended)
-- Only allow updates by admins or through backend processes
DROP POLICY IF EXISTS "Users can update their own subscription" ON public.newsletter_subscriptions;

CREATE POLICY "Admins can update subscriptions"
ON public.newsletter_subscriptions
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Keep the INSERT policy unchanged - public signups should still work
-- "Anyone can subscribe to newsletter" policy remains active