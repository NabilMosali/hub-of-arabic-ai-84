-- Create a table for n8n lessons
CREATE TABLE public.n8n_lessons (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    file_url TEXT,
    image_url TEXT,
    category TEXT DEFAULT 'general',
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.n8n_lessons ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage n8n lessons" 
ON public.n8n_lessons 
FOR ALL 
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Everyone can view n8n lessons" 
ON public.n8n_lessons 
FOR SELECT 
USING (true);

-- Create bucket for lesson files if it doesn't exist (using admin-uploads for simplicity or creating specific)
-- We will use 'admin-uploads' which already exists and is public
