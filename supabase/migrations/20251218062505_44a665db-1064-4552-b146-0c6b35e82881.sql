-- Create portfolio table for storing portfolio/works items
CREATE TABLE public.portfolio (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description TEXT,
  description_ar TEXT,
  category TEXT NOT NULL DEFAULT 'infographic',
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Portfolio items are viewable by everyone"
ON public.portfolio
FOR SELECT
USING (published = true);

CREATE POLICY "Admins can manage portfolio"
ON public.portfolio
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at
CREATE TRIGGER update_portfolio_updated_at
BEFORE UPDATE ON public.portfolio
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial infographic portfolio items
INSERT INTO public.portfolio (title, title_ar, description, description_ar, category, image_url, display_order, featured, published) VALUES
('Integrated Project Plan', 'خطوات إنشاء خطة مشروع متكاملة', 'Infographic showing the steps for creating an integrated project plan', 'إنفوجرافيك يوضح خطوات إنشاء خطة مشروع متكاملة', 'infographic', '/portfolio/infographic-project-plan.png', 1, true, true),
('Digital Strategy Plan', 'الخطة الرقمية الشاملة', 'Comprehensive digital marketing strategy infographic', 'إنفوجرافيك استراتيجيات المحتوى المبتكرة للخطة الرقمية الشاملة', 'infographic', '/portfolio/infographic-digital-strategy.png', 2, true, true),
('Customer Journey', 'رحلة العميل', 'Customer journey mapping infographic for e-commerce', 'إنفوجرافيك رحلة العميل لمتجر إلكتروني', 'infographic', '/portfolio/infographic-customer-journey.png', 3, true, true),
('Business Infographic', 'تصميم إنفوجرافيك', 'Professional business infographic design', 'تصميم إنفوجرافيك احترافي للأعمال', 'infographic', '/portfolio/infographic-4.png', 4, true, true);