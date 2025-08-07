-- Fix pricing constraint and update ai_tools table
ALTER TABLE ai_tools DROP CONSTRAINT IF EXISTS ai_tools_pricing_check;

-- Add proper pricing constraint that accepts the values used in sijil.ai
ALTER TABLE ai_tools ADD CONSTRAINT ai_tools_pricing_check 
CHECK (pricing IN ('free', 'freemium', 'paid', 'Free', 'Freemium', 'Paid'));

-- Also ensure the table has all necessary columns with proper defaults
ALTER TABLE ai_tools ALTER COLUMN rating SET DEFAULT 4.5;
ALTER TABLE ai_tools ALTER COLUMN users SET DEFAULT '1000+';
ALTER TABLE ai_tools ALTER COLUMN country SET DEFAULT 'US';