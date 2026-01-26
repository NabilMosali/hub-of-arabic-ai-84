-- Fix overly permissive RLS policies
-- Replace "true" with proper checks for comment_logs insert

-- Drop the permissive policy
DROP POLICY IF EXISTS "System can create comment logs" ON public.comment_logs;

-- Create proper policy that allows logged in users to create logs for their accounts
CREATE POLICY "Users can create logs for their accounts"
ON public.comment_logs FOR INSERT
WITH CHECK (
  social_account_id IS NULL OR
  EXISTS (
    SELECT 1 FROM public.social_accounts 
    WHERE id = comment_logs.social_account_id AND user_id = auth.uid()
  )
);

-- Add service role policy for edge functions to insert logs
-- This uses a function to check if called from service context