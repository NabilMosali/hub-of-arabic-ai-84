-- =====================================================
-- SaaS Marketing Automation System - Complete ERD
-- Multi-tenant architecture with full campaign management
-- =====================================================

-- 1. Social Accounts: Connected Facebook/Instagram accounts
CREATE TABLE public.social_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram')),
  account_id TEXT NOT NULL,
  account_name TEXT NOT NULL,
  account_type TEXT NOT NULL DEFAULT 'page' CHECK (account_type IN ('page', 'business', 'personal')),
  access_token TEXT,
  token_expires_at TIMESTAMP WITH TIME ZONE,
  profile_picture TEXT,
  followers_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  last_synced_at TIMESTAMP WITH TIME ZONE,
  permissions TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, platform, account_id)
);

-- 2. Comment Campaigns: Auto-reply campaign management
CREATE TABLE public.comment_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  social_account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_ar TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed', 'archived')),
  campaign_type TEXT NOT NULL DEFAULT 'keyword' CHECK (campaign_type IN ('keyword', 'all_comments', 'sentiment', 'custom')),
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  target_posts TEXT[] DEFAULT '{}',
  settings JSONB DEFAULT '{
    "delay_min_seconds": 5,
    "delay_max_seconds": 30,
    "daily_limit": 100,
    "enable_public_reply": true,
    "enable_private_reply": false,
    "working_hours_only": false,
    "working_hours_start": "09:00",
    "working_hours_end": "17:00"
  }',
  stats JSONB DEFAULT '{
    "total_comments_processed": 0,
    "total_replies_sent": 0,
    "total_private_messages": 0,
    "success_rate": 0
  }',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. Campaign Rules: Keyword matching and response rules
CREATE TABLE public.campaign_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES public.comment_campaigns(id) ON DELETE CASCADE,
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL DEFAULT 'keyword' CHECK (rule_type IN ('keyword', 'exact_match', 'regex', 'sentiment', 'contains_any', 'contains_all')),
  keywords TEXT[] DEFAULT '{}',
  match_case_sensitive BOOLEAN DEFAULT false,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  public_reply_template TEXT,
  public_reply_template_ar TEXT,
  private_reply_template TEXT,
  private_reply_template_ar TEXT,
  reply_variations TEXT[] DEFAULT '{}',
  use_ai_response BOOLEAN DEFAULT false,
  ai_prompt TEXT,
  action_tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Scheduled Posts: Social media post scheduling
CREATE TABLE public.scheduled_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  social_account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  content_ar TEXT,
  media_urls TEXT[] DEFAULT '{}',
  media_type TEXT CHECK (media_type IN ('image', 'video', 'carousel', 'link', 'text')),
  link_url TEXT,
  link_preview JSONB,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  timezone TEXT DEFAULT 'Asia/Riyadh',
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('draft', 'scheduled', 'publishing', 'published', 'failed', 'cancelled')),
  publish_result JSONB,
  post_id TEXT,
  post_url TEXT,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_rule JSONB,
  source TEXT DEFAULT 'manual' CHECK (source IN ('manual', 'csv', 'rss', 'api')),
  source_reference TEXT,
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  error_message TEXT,
  engagement_stats JSONB DEFAULT '{
    "likes": 0,
    "comments": 0,
    "shares": 0,
    "reach": 0
  }',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. RSS Feeds: Auto-posting from RSS sources
CREATE TABLE public.rss_feeds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  social_account_id UUID REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  feed_url TEXT NOT NULL,
  feed_name TEXT NOT NULL,
  feed_name_ar TEXT,
  is_active BOOLEAN DEFAULT true,
  check_interval_minutes INTEGER DEFAULT 60,
  last_checked_at TIMESTAMP WITH TIME ZONE,
  last_item_published_at TIMESTAMP WITH TIME ZONE,
  auto_post BOOLEAN DEFAULT false,
  post_template TEXT DEFAULT '{title}\n\n{description}\n\n{link}',
  include_image BOOLEAN DEFAULT true,
  hashtags TEXT[] DEFAULT '{}',
  filters JSONB DEFAULT '{
    "keywords_include": [],
    "keywords_exclude": [],
    "min_content_length": 0
  }',
  stats JSONB DEFAULT '{
    "total_items_fetched": 0,
    "total_posts_created": 0
  }',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. Comment Logs: Track all processed comments
CREATE TABLE public.comment_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES public.comment_campaigns(id) ON DELETE SET NULL,
  rule_id UUID REFERENCES public.campaign_rules(id) ON DELETE SET NULL,
  social_account_id UUID REFERENCES public.social_accounts(id) ON DELETE SET NULL,
  post_id TEXT,
  comment_id TEXT NOT NULL,
  commenter_id TEXT,
  commenter_name TEXT,
  comment_text TEXT,
  comment_sentiment TEXT CHECK (comment_sentiment IN ('positive', 'negative', 'neutral', 'unknown')),
  matched_keywords TEXT[] DEFAULT '{}',
  action_taken TEXT CHECK (action_taken IN ('public_reply', 'private_reply', 'both', 'ignored', 'error')),
  public_reply_text TEXT,
  private_reply_text TEXT,
  reply_sent_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  processing_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 7. User Quotas: Freemium limits tracking
CREATE TABLE public.user_quotas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  plan_type TEXT NOT NULL DEFAULT 'free' CHECK (plan_type IN ('free', 'starter', 'pro', 'enterprise')),
  max_social_accounts INTEGER DEFAULT 1,
  max_campaigns INTEGER DEFAULT 2,
  max_scheduled_posts_per_month INTEGER DEFAULT 5,
  max_auto_replies_per_month INTEGER DEFAULT 50,
  max_rss_feeds INTEGER DEFAULT 0,
  current_social_accounts INTEGER DEFAULT 0,
  current_campaigns INTEGER DEFAULT 0,
  current_month_posts INTEGER DEFAULT 0,
  current_month_replies INTEGER DEFAULT 0,
  quota_reset_date TIMESTAMP WITH TIME ZONE DEFAULT (date_trunc('month', now()) + interval '1 month'),
  features JSONB DEFAULT '{
    "csv_import": false,
    "rss_feeds": false,
    "ai_responses": false,
    "analytics": false,
    "api_access": false
  }',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 8. Activity Logs: Audit trail
CREATE TABLE public.automation_activity_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  action_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB DEFAULT '{}',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comment_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rss_feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comment_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_activity_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for social_accounts
CREATE POLICY "Users can view their own social accounts"
ON public.social_accounts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own social accounts"
ON public.social_accounts FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own social accounts"
ON public.social_accounts FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own social accounts"
ON public.social_accounts FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for comment_campaigns
CREATE POLICY "Users can view their own campaigns"
ON public.comment_campaigns FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own campaigns"
ON public.comment_campaigns FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own campaigns"
ON public.comment_campaigns FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own campaigns"
ON public.comment_campaigns FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for campaign_rules
CREATE POLICY "Users can view rules of their campaigns"
ON public.campaign_rules FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.comment_campaigns 
  WHERE id = campaign_rules.campaign_id AND user_id = auth.uid()
));

CREATE POLICY "Users can create rules for their campaigns"
ON public.campaign_rules FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.comment_campaigns 
  WHERE id = campaign_rules.campaign_id AND user_id = auth.uid()
));

CREATE POLICY "Users can update rules of their campaigns"
ON public.campaign_rules FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.comment_campaigns 
  WHERE id = campaign_rules.campaign_id AND user_id = auth.uid()
));

CREATE POLICY "Users can delete rules of their campaigns"
ON public.campaign_rules FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.comment_campaigns 
  WHERE id = campaign_rules.campaign_id AND user_id = auth.uid()
));

-- RLS Policies for scheduled_posts
CREATE POLICY "Users can view their own scheduled posts"
ON public.scheduled_posts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own scheduled posts"
ON public.scheduled_posts FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scheduled posts"
ON public.scheduled_posts FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scheduled posts"
ON public.scheduled_posts FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for rss_feeds
CREATE POLICY "Users can view their own RSS feeds"
ON public.rss_feeds FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own RSS feeds"
ON public.rss_feeds FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own RSS feeds"
ON public.rss_feeds FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own RSS feeds"
ON public.rss_feeds FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for comment_logs
CREATE POLICY "Users can view logs of their campaigns"
ON public.comment_logs FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.social_accounts 
  WHERE id = comment_logs.social_account_id AND user_id = auth.uid()
));

CREATE POLICY "System can create comment logs"
ON public.comment_logs FOR INSERT
WITH CHECK (true);

-- RLS Policies for user_quotas
CREATE POLICY "Users can view their own quotas"
ON public.user_quotas FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own quotas"
ON public.user_quotas FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own quotas"
ON public.user_quotas FOR UPDATE
USING (auth.uid() = user_id);

-- RLS Policies for activity_logs
CREATE POLICY "Users can view their own activity logs"
ON public.automation_activity_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own activity logs"
ON public.automation_activity_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_social_accounts_user ON public.social_accounts(user_id);
CREATE INDEX idx_social_accounts_platform ON public.social_accounts(platform);
CREATE INDEX idx_comment_campaigns_user ON public.comment_campaigns(user_id);
CREATE INDEX idx_comment_campaigns_status ON public.comment_campaigns(status);
CREATE INDEX idx_campaign_rules_campaign ON public.campaign_rules(campaign_id);
CREATE INDEX idx_scheduled_posts_user ON public.scheduled_posts(user_id);
CREATE INDEX idx_scheduled_posts_scheduled ON public.scheduled_posts(scheduled_for);
CREATE INDEX idx_scheduled_posts_status ON public.scheduled_posts(status);
CREATE INDEX idx_rss_feeds_user ON public.rss_feeds(user_id);
CREATE INDEX idx_comment_logs_campaign ON public.comment_logs(campaign_id);
CREATE INDEX idx_comment_logs_created ON public.comment_logs(created_at);
CREATE INDEX idx_activity_logs_user ON public.automation_activity_logs(user_id);

-- Create updated_at triggers
CREATE TRIGGER update_social_accounts_updated_at
BEFORE UPDATE ON public.social_accounts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_comment_campaigns_updated_at
BEFORE UPDATE ON public.comment_campaigns
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_campaign_rules_updated_at
BEFORE UPDATE ON public.campaign_rules
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_scheduled_posts_updated_at
BEFORE UPDATE ON public.scheduled_posts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rss_feeds_updated_at
BEFORE UPDATE ON public.rss_feeds
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_quotas_updated_at
BEFORE UPDATE ON public.user_quotas
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to initialize user quotas on signup
CREATE OR REPLACE FUNCTION public.initialize_user_quotas()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_quotas (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to auto-create quotas for new users
CREATE TRIGGER on_user_created_init_quotas
AFTER INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.initialize_user_quotas();