-- إنشاء جدول لقوالب الأتمتة من n8n
CREATE TABLE IF NOT EXISTS public.automation_templates (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  name_ar text NOT NULL,
  description text NOT NULL,
  description_ar text NOT NULL,
  category text NOT NULL,
  image text,
  n8n_workflow_id text,
  n8n_url text,
  author text,
  nodes_count integer DEFAULT 0,
  popularity integer DEFAULT 0,
  tags text[],
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  published boolean NOT NULL DEFAULT true
);

-- Enable RLS
ALTER TABLE public.automation_templates ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "القوالب متاحة للجميع للقراءة" 
ON public.automation_templates 
FOR SELECT 
USING (published = true);

CREATE POLICY "Admins can manage automation templates" 
ON public.automation_templates 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_automation_templates_updated_at
BEFORE UPDATE ON public.automation_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- إضافة 50 قالب أتمتة متنوع من n8n
INSERT INTO public.automation_templates (name, name_ar, description, description_ar, category, image, n8n_url, author, nodes_count, popularity, tags) VALUES

-- AI Category (10 templates)
('Build Your First AI Agent', 'بناء أول وكيل ذكاء اصطناعي', 'Create your first AI agent using n8n workflows with basic conversational capabilities', 'أنشئ أول وكيل ذكاء اصطناعي باستخدام n8n مع قدرات محادثة أساسية', 'AI', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80', 'https://n8n.io/workflows/6270-build-your-first-ai-agent/', 'Lucas Peyrin', 12, 950, ARRAY['AI', 'ChatBot', 'Beginner']),

('Personal Life Manager with Telegram & AI', 'مدير الحياة الشخصية مع تليجرام والذكاء الاصطناعي', 'Manage your personal life with Telegram, Google Services and Voice-Enabled AI', 'أدر حياتك الشخصية مع تليجرام وخدمات جوجل والذكاء الاصطناعي الصوتي', 'AI', 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80', 'https://n8n.io/workflows/8237-personal-life-manager/', 'Derek Cheung', 25, 820, ARRAY['AI', 'Telegram', 'Voice', 'Productivity']),

('Talk to Google Sheets Using ChatGPT', 'تحدث مع جداول جوجل باستخدام ChatGPT', 'Use ChatGPT to query and analyze your Google Sheets data with natural language', 'استخدم ChatGPT للاستعلام وتحليل بيانات جداول جوجل بلغة طبيعية', 'AI', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', 'https://n8n.io/workflows/talk-to-google-sheets/', 'n8n Team', 15, 750, ARRAY['AI', 'Google Sheets', 'ChatGPT', 'Data Analysis']),

('AI Content Generator for Social Media', 'مولد محتوى ذكاء اصطناعي لوسائل التواصل', 'Automatically generate engaging social media content using AI models', 'أنشئ محتوى جذاب لوسائل التواصل الاجتماعي تلقائياً باستخدام نماذج الذكاء الاصطناعي', 'AI', 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800&q=80', 'https://n8n.io/workflows/ai-content-generator/', 'Social Media Team', 18, 890, ARRAY['AI', 'Content Creation', 'Social Media', 'Marketing']),

('Intelligent Document Processor', 'معالج المستندات الذكي', 'Extract and process information from documents using AI OCR and NLP', 'استخرج ومعالج المعلومات من المستندات باستخدام التعرف الضوئي ومعالجة اللغة', 'AI', 'https://images.unsplash.com/photo-1618044733300-9472054094ee?w=800&q=80', 'https://n8n.io/workflows/intelligent-document-processor/', 'AI Labs', 22, 680, ARRAY['AI', 'OCR', 'NLP', 'Document Processing']),

('AI Email Assistant & Auto-Reply', 'مساعد البريد الإلكتروني الذكي', 'Automatically categorize and reply to emails using AI', 'صنف والرد على رسائل البريد الإلكتروني تلقائياً باستخدام الذكاء الاصطناعي', 'AI', 'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=800&q=80', 'https://n8n.io/workflows/ai-email-assistant/', 'Email Team', 14, 720, ARRAY['AI', 'Email', 'Automation', 'Productivity']),

('AI-Powered Customer Support Bot', 'بوت دعم العملاء الذكي', 'Provide intelligent customer support 24/7 with AI chatbot', 'قدم دعماً ذكياً للعملاء على مدار الساعة باستخدام روبوت المحادثة', 'AI', 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&q=80', 'https://n8n.io/workflows/ai-customer-support/', 'Support Team', 20, 840, ARRAY['AI', 'Customer Support', 'ChatBot', 'Service']),

('Smart Meeting Scheduler', 'جدولة الاجتماعات الذكية', 'Automatically schedule meetings based on participant availability using AI', 'جدولة الاجتماعات تلقائياً بناءً على توفر المشاركين باستخدام الذكاء الاصطناعي', 'AI', 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80', 'https://n8n.io/workflows/smart-meeting-scheduler/', 'Calendar Team', 16, 690, ARRAY['AI', 'Calendar', 'Scheduling', 'Meetings']),

('AI Image Analysis & Tagging', 'تحليل ووسم الصور بالذكاء الاصطناعي', 'Automatically analyze and tag images using computer vision AI', 'حلل ووسم الصور تلقائياً باستخدام الذكاء الاصطناعي للرؤية الحاسوبية', 'AI', 'https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=800&q=80', 'https://n8n.io/workflows/ai-image-analysis/', 'Vision Team', 17, 630, ARRAY['AI', 'Computer Vision', 'Image Processing', 'Tagging']),

('Voice-to-Text Meeting Notes', 'تحويل الصوت لنص لاجتماعات', 'Convert meeting recordings to text and generate summaries with AI', 'حول تسجيلات الاجتماعات إلى نص وأنشئ ملخصات باستخدام الذكاء الاصطناعي', 'AI', 'https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=800&q=80', 'https://n8n.io/workflows/voice-to-text-notes/', 'Meeting Team', 19, 710, ARRAY['AI', 'Voice Recognition', 'Transcription', 'Meetings']),

-- Sales Category (10 templates)
('Lead Enrichment Automation', 'إثراء بيانات العملاء المحتملين', 'Automatically enrich lead data from multiple sources', 'إثراء بيانات العملاء المحتملين تلقائياً من مصادر متعددة', 'Sales', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80', 'https://n8n.io/workflows/lead-enrichment/', 'Sales Ops', 14, 870, ARRAY['Sales', 'CRM', 'Lead Generation', 'Data Enrichment']),

('Sales Pipeline Tracker', 'متتبع مسار المبيعات', 'Track and update sales pipeline stages automatically', 'تتبع وتحديث مراحل مسار المبيعات تلقائياً', 'Sales', 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&q=80', 'https://n8n.io/workflows/sales-pipeline/', 'Sales Team', 16, 790, ARRAY['Sales', 'Pipeline', 'CRM', 'Tracking']),

('Automated Follow-up Emails', 'رسائل المتابعة التلقائية', 'Send personalized follow-up emails based on customer interactions', 'أرسل رسائل متابعة مخصصة بناءً على تفاعلات العملاء', 'Sales', 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80', 'https://n8n.io/workflows/automated-followup/', 'Email Marketing', 12, 820, ARRAY['Sales', 'Email', 'Follow-up', 'Automation']),

('LinkedIn Lead Capture', 'التقاط عملاء LinkedIn', 'Capture and sync LinkedIn leads to your CRM automatically', 'التقط ومزامنة عملاء LinkedIn مع نظام CRM تلقائياً', 'Sales', 'https://images.unsplash.com/photo-1611944212129-29977ae1398c?w=800&q=80', 'https://n8n.io/workflows/linkedin-leads/', 'Social Sales', 15, 760, ARRAY['Sales', 'LinkedIn', 'Lead Capture', 'Social Selling']),

('Quote Generator & Sender', 'مولد وراسل عروض الأسعار', 'Generate and send professional quotes automatically', 'أنشئ وأرسل عروض أسعار احترافية تلقائياً', 'Sales', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80', 'https://n8n.io/workflows/quote-generator/', 'Sales Automation', 18, 690, ARRAY['Sales', 'Quotes', 'Proposals', 'Automation']),

('Deal Stage Notifications', 'إشعارات مراحل الصفقات', 'Get notified when deals move through pipeline stages', 'احصل على إشعارات عندما تتحرك الصفقات عبر مراحل المسار', 'Sales', 'https://images.unsplash.com/photo-1551135049-8a33b5883817?w=800&q=80', 'https://n8n.io/workflows/deal-notifications/', 'Sales Management', 11, 650, ARRAY['Sales', 'Notifications', 'Pipeline', 'Alerts']),

('Customer Onboarding Workflow', 'سير عمل تأهيل العملاء', 'Automate customer onboarding process from signup to activation', 'أتمتة عملية تأهيل العملاء من التسجيل إلى التفعيل', 'Sales', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80', 'https://n8n.io/workflows/customer-onboarding/', 'Customer Success', 20, 780, ARRAY['Sales', 'Onboarding', 'Customer Success', 'Workflow']),

('Sales Report Generator', 'مولد تقارير المبيعات', 'Generate comprehensive sales reports automatically', 'أنشئ تقارير مبيعات شاملة تلقائياً', 'Sales', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', 'https://n8n.io/workflows/sales-reports/', 'Analytics Team', 17, 720, ARRAY['Sales', 'Reports', 'Analytics', 'Dashboard']),

('Win/Loss Analysis Tracker', 'متتبع تحليل الفوز والخسارة', 'Track and analyze reasons for won and lost deals', 'تتبع وحلل أسباب الصفقات الرابحة والخاسرة', 'Sales', 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80', 'https://n8n.io/workflows/win-loss-analysis/', 'Sales Insights', 14, 640, ARRAY['Sales', 'Analysis', 'Win/Loss', 'Insights']),

('Territory Management System', 'نظام إدارة المناطق', 'Automatically assign leads to sales reps based on territory', 'تعيين العملاء المحتملين لممثلي المبيعات تلقائياً حسب المنطقة', 'Sales', 'https://images.unsplash.com/photo-1559526324-593bc073d938?w=800&q=80', 'https://n8n.io/workflows/territory-management/', 'Sales Ops', 13, 610, ARRAY['Sales', 'Territory', 'Lead Assignment', 'Management']),

-- Marketing Category (10 templates)
('Social Media Post Scheduler', 'جدولة منشورات وسائل التواصل', 'Schedule and publish posts across multiple social platforms', 'جدولة ونشر المنشورات عبر منصات التواصل المتعددة', 'Marketing', 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80', 'https://n8n.io/workflows/social-scheduler/', 'Social Team', 16, 910, ARRAY['Marketing', 'Social Media', 'Scheduling', 'Content']),

('Email Campaign Automation', 'أتمتة حملات البريد الإلكتروني', 'Create and send personalized email campaigns automatically', 'أنشئ وأرسل حملات بريد إلكتروني مخصصة تلقائياً', 'Marketing', 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80', 'https://n8n.io/workflows/email-campaigns/', 'Email Team', 19, 850, ARRAY['Marketing', 'Email', 'Campaigns', 'Automation']),

('Content Calendar Manager', 'مدير تقويم المحتوى', 'Manage and track content across all marketing channels', 'أدر وتتبع المحتوى عبر جميع قنوات التسويق', 'Marketing', 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&q=80', 'https://n8n.io/workflows/content-calendar/', 'Content Team', 15, 770, ARRAY['Marketing', 'Content', 'Calendar', 'Planning']),

('Lead Scoring System', 'نظام تقييم العملاء المحتملين', 'Automatically score leads based on engagement and behavior', 'قيم العملاء المحتملين تلقائياً بناءً على التفاعل والسلوك', 'Marketing', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80', 'https://n8n.io/workflows/lead-scoring/', 'Marketing Ops', 17, 730, ARRAY['Marketing', 'Lead Scoring', 'Analytics', 'Qualification']),

('A/B Testing Tracker', 'متتبع اختبارات A/B', 'Track and analyze A/B test results across campaigns', 'تتبع وحلل نتائج اختبارات A/B عبر الحملات', 'Marketing', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', 'https://n8n.io/workflows/ab-testing/', 'Growth Team', 14, 680, ARRAY['Marketing', 'A/B Testing', 'Analytics', 'Optimization']),

('SEO Content Optimizer', 'محسن محتوى SEO', 'Optimize content for search engines automatically', 'حسن المحتوى لمحركات البحث تلقائياً', 'Marketing', 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800&q=80', 'https://n8n.io/workflows/seo-optimizer/', 'SEO Team', 13, 700, ARRAY['Marketing', 'SEO', 'Content', 'Optimization']),

('Influencer Outreach Manager', 'مدير التواصل مع المؤثرين', 'Manage influencer relationships and campaigns', 'أدر علاقات وحملات المؤثرين', 'Marketing', 'https://images.unsplash.com/photo-1611926653458-09294b3142bf?w=800&q=80', 'https://n8n.io/workflows/influencer-outreach/', 'Influencer Team', 16, 660, ARRAY['Marketing', 'Influencer', 'Outreach', 'Campaigns']),

('Customer Feedback Collector', 'جامع ملاحظات العملاء', 'Collect and analyze customer feedback automatically', 'اجمع وحلل ملاحظات العملاء تلقائياً', 'Marketing', 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&q=80', 'https://n8n.io/workflows/feedback-collector/', 'Customer Insights', 12, 640, ARRAY['Marketing', 'Feedback', 'Surveys', 'Analytics']),

('Marketing Attribution Tracker', 'متتبع إسناد التسويق', 'Track marketing attribution across all channels', 'تتبع إسناد التسويق عبر جميع القنوات', 'Marketing', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80', 'https://n8n.io/workflows/attribution-tracker/', 'Analytics Team', 18, 710, ARRAY['Marketing', 'Attribution', 'Analytics', 'ROI']),

('Webinar Automation System', 'نظام أتمتة الندوات الإلكترونية', 'Automate webinar registration, reminders, and follow-ups', 'أتمتة تسجيل الندوات والتذكيرات والمتابعة', 'Marketing', 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&q=80', 'https://n8n.io/workflows/webinar-automation/', 'Events Team', 20, 750, ARRAY['Marketing', 'Webinar', 'Events', 'Automation']),

-- IT Ops Category (10 templates)
('Server Monitoring & Alerts', 'مراقبة الخوادم والتنبيهات', 'Monitor server health and send alerts for issues', 'راقب صحة الخوادم وأرسل تنبيهات للمشاكل', 'IT Ops', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80', 'https://n8n.io/workflows/server-monitoring/', 'DevOps Team', 15, 880, ARRAY['IT Ops', 'Monitoring', 'Alerts', 'Infrastructure']),

('Backup Automation System', 'نظام أتمتة النسخ الاحتياطي', 'Automatically backup critical data and verify backups', 'نسخ احتياطي تلقائي للبيانات الحساسة والتحقق من النسخ', 'IT Ops', 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800&q=80', 'https://n8n.io/workflows/backup-automation/', 'Infrastructure Team', 17, 820, ARRAY['IT Ops', 'Backup', 'Data Protection', 'Automation']),

('Incident Response Workflow', 'سير عمل الاستجابة للحوادث', 'Automate incident detection, notification, and response', 'أتمتة كشف الحوادث والإخطار والاستجابة', 'IT Ops', 'https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=800&q=80', 'https://n8n.io/workflows/incident-response/', 'Security Team', 22, 790, ARRAY['IT Ops', 'Incident', 'Security', 'Response']),

('Asset Management Tracker', 'متتبع إدارة الأصول', 'Track and manage IT assets automatically', 'تتبع وإدارة أصول تقنية المعلومات تلقائياً', 'IT Ops', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80', 'https://n8n.io/workflows/asset-management/', 'IT Management', 14, 690, ARRAY['IT Ops', 'Asset Management', 'Inventory', 'Tracking']),

('Log Aggregation & Analysis', 'تجميع وتحليل السجلات', 'Aggregate and analyze logs from multiple systems', 'جمع وتحليل السجلات من أنظمة متعددة', 'IT Ops', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', 'https://n8n.io/workflows/log-aggregation/', 'DevOps Team', 19, 740, ARRAY['IT Ops', 'Logging', 'Analytics', 'Monitoring']),

('Deployment Pipeline Automation', 'أتمتة خط نشر التطبيقات', 'Automate code deployment from commit to production', 'أتمتة نشر الكود من الالتزام إلى الإنتاج', 'IT Ops', 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&q=80', 'https://n8n.io/workflows/deployment-pipeline/', 'DevOps Team', 21, 860, ARRAY['IT Ops', 'CI/CD', 'Deployment', 'Automation']),

('Security Patch Manager', 'مدير التحديثات الأمنية', 'Automatically identify and apply security patches', 'تحديد وتطبيق التحديثات الأمنية تلقائياً', 'IT Ops', 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80', 'https://n8n.io/workflows/security-patches/', 'Security Team', 16, 770, ARRAY['IT Ops', 'Security', 'Patches', 'Updates']),

('Database Health Checker', 'فاحص صحة قواعد البيانات', 'Monitor database performance and health metrics', 'راقب أداء ومقاييس صحة قواعد البيانات', 'IT Ops', 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80', 'https://n8n.io/workflows/database-health/', 'Database Team', 15, 710, ARRAY['IT Ops', 'Database', 'Monitoring', 'Performance']),

('Cloud Cost Optimizer', 'محسن تكاليف السحابة', 'Track and optimize cloud infrastructure costs', 'تتبع وتحسين تكاليف البنية التحتية السحابية', 'IT Ops', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80', 'https://n8n.io/workflows/cloud-cost/', 'FinOps Team', 18, 680, ARRAY['IT Ops', 'Cloud', 'Cost', 'Optimization']),

('API Monitoring & Testing', 'مراقبة واختبار API', 'Monitor API endpoints and test for availability', 'راقب نقاط API واختبر التوفر', 'IT Ops', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80', 'https://n8n.io/workflows/api-monitoring/', 'API Team', 13, 720, ARRAY['IT Ops', 'API', 'Monitoring', 'Testing']),

-- Support Category (10 templates)
('Ticket Routing System', 'نظام توجيه التذاكر', 'Automatically route support tickets to the right team', 'توجيه تذاكر الدعم تلقائياً للفريق المناسب', 'Support', 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=80', 'https://n8n.io/workflows/ticket-routing/', 'Support Team', 14, 830, ARRAY['Support', 'Tickets', 'Routing', 'Helpdesk']),

('Customer Satisfaction Survey', 'استطلاع رضا العملاء', 'Send automated satisfaction surveys after ticket resolution', 'إرسال استطلاعات رضا تلقائية بعد حل التذكرة', 'Support', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80', 'https://n8n.io/workflows/csat-survey/', 'Customer Success', 12, 750, ARRAY['Support', 'CSAT', 'Survey', 'Feedback']),

('Knowledge Base Auto-Update', 'تحديث قاعدة المعرفة التلقائي', 'Automatically update knowledge base from resolved tickets', 'تحديث قاعدة المعرفة تلقائياً من التذاكر المحلولة', 'Support', 'https://images.unsplash.com/photo-1586281380117-5a60ae2050cc?w=800&q=80', 'https://n8n.io/workflows/kb-update/', 'Knowledge Team', 16, 690, ARRAY['Support', 'Knowledge Base', 'Documentation', 'Automation']),

('SLA Monitor & Alerts', 'مراقب وتنبيهات SLA', 'Monitor SLA compliance and alert for breaches', 'مراقبة الامتثال لـ SLA والتنبيه للانتهاكات', 'Support', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', 'https://n8n.io/workflows/sla-monitor/', 'Support Ops', 13, 710, ARRAY['Support', 'SLA', 'Monitoring', 'Alerts']),

('Escalation Manager', 'مدير التصعيد', 'Automatically escalate tickets based on priority and time', 'تصعيد التذاكر تلقائياً بناءً على الأولوية والوقت', 'Support', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80', 'https://n8n.io/workflows/escalation-manager/', 'Support Management', 15, 730, ARRAY['Support', 'Escalation', 'Priority', 'Management']),

('Multi-Channel Support Hub', 'مركز الدعم متعدد القنوات', 'Centralize support requests from email, chat, and social media', 'مركزة طلبات الدعم من البريد والدردشة ووسائل التواصل', 'Support', 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&q=80', 'https://n8n.io/workflows/omnichannel-support/', 'Support Platform', 20, 800, ARRAY['Support', 'Omnichannel', 'Integration', 'Hub']),

('Auto-Response Generator', 'مولد الردود التلقائية', 'Generate intelligent auto-responses for common queries', 'توليد ردود تلقائية ذكية للاستفسارات الشائعة', 'Support', 'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=800&q=80', 'https://n8n.io/workflows/auto-response/', 'Support Automation', 11, 670, ARRAY['Support', 'Auto-Response', 'AI', 'Automation']),

('Team Performance Dashboard', 'لوحة أداء الفريق', 'Track support team metrics and performance', 'تتبع مقاييس وأداء فريق الدعم', 'Support', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', 'https://n8n.io/workflows/team-dashboard/', 'Support Analytics', 17, 720, ARRAY['Support', 'Dashboard', 'Analytics', 'Performance']),

('Bug Report Tracker', 'متتبع تقارير الأخطاء', 'Track and sync bug reports between support and development', 'تتبع ومزامنة تقارير الأخطاء بين الدعم والتطوير', 'Support', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80', 'https://n8n.io/workflows/bug-tracker/', 'Support & Dev', 14, 680, ARRAY['Support', 'Bug Tracking', 'Development', 'Integration']),

('Customer Churn Predictor', 'متنبئ بتسرب العملاء', 'Predict customer churn based on support interactions', 'التنبؤ بتسرب العملاء بناءً على تفاعلات الدعم', 'Support', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', 'https://n8n.io/workflows/churn-predictor/', 'Customer Success', 19, 750, ARRAY['Support', 'Churn', 'Prediction', 'Analytics']);