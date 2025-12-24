-- Add sharing columns to saved_prompts
ALTER TABLE public.saved_prompts 
ADD COLUMN is_public BOOLEAN DEFAULT false,
ADD COLUMN share_id TEXT UNIQUE;

-- Create index for share_id lookups
CREATE INDEX idx_saved_prompts_share_id ON public.saved_prompts(share_id) WHERE share_id IS NOT NULL;

-- Add policy for viewing public shared prompts
CREATE POLICY "Anyone can view public shared prompts"
ON public.saved_prompts
FOR SELECT
USING (is_public = true AND share_id IS NOT NULL);