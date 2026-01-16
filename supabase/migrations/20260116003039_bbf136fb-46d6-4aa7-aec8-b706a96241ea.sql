-- Update website URLs to use the actual tool websites (extract from aitoolsbot URL format)
-- For tools where website points to aitoolsbot.com/tool/ToolName, we'll construct the actual website

-- First, let's update some known tools with their correct websites
UPDATE public.ai_tools SET 
  website = 'https://output.com',
  image = 'https://logo.clearbit.com/output.com'
WHERE name = 'Output' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://homedesigns.ai',
  image = 'https://logo.clearbit.com/homedesigns.ai'
WHERE name = 'HomeDesignsAI' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://www.grammarly.com/grammarlygo',
  image = 'https://logo.clearbit.com/grammarly.com'
WHERE name = 'GrammarlyGO' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://talkpal.ai',
  image = 'https://logo.clearbit.com/talkpal.ai'
WHERE name = 'TalkPal' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://www.hyperwriteai.com',
  image = 'https://logo.clearbit.com/hyperwriteai.com'
WHERE name = 'HyperWrite' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://www.autodraw.com',
  image = 'https://logo.clearbit.com/autodraw.com'
WHERE name = 'AutoDraw' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://brandmark.io',
  image = 'https://logo.clearbit.com/brandmark.io'
WHERE name = 'Brandmark' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://scispace.com',
  image = 'https://logo.clearbit.com/scispace.com'
WHERE name = 'SciSpace' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://www.everypixel.com',
  image = 'https://logo.clearbit.com/everypixel.com'
WHERE name = 'Everypixel' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://parsio.io',
  image = 'https://logo.clearbit.com/parsio.io'
WHERE name = 'Parsio' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://aicodeconvert.com',
  image = 'https://logo.clearbit.com/aicodeconvert.com'
WHERE name = 'AICodeConvert' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://wisdolia.com',
  image = 'https://logo.clearbit.com/wisdolia.com'
WHERE name = 'Wisdolia' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://hubble.build',
  image = 'https://logo.clearbit.com/hubble.build'
WHERE name = 'Hubble' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://mylens.ai',
  image = 'https://logo.clearbit.com/mylens.ai'
WHERE name = 'MyLens' AND website LIKE '%aitoolsbot%';

UPDATE public.ai_tools SET 
  website = 'https://trae.ai',
  image = 'https://logo.clearbit.com/trae.ai'
WHERE name = 'Trae' AND website LIKE '%aitoolsbot%';

-- For all remaining tools with aitoolsbot URLs, update image to null so fallback kicks in
UPDATE public.ai_tools 
SET image = NULL 
WHERE website LIKE '%aitoolsbot%' AND image LIKE '%aitoolsbot%';