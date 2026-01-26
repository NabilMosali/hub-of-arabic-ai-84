import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

// Types
export interface SocialAccount {
  id: string;
  user_id: string;
  platform: 'facebook' | 'instagram';
  account_id: string;
  account_name: string;
  account_type: 'page' | 'business' | 'personal';
  profile_picture?: string;
  followers_count: number;
  is_active: boolean;
  last_synced_at?: string;
  created_at: string;
}

export interface CommentCampaign {
  id: string;
  user_id: string;
  social_account_id?: string;
  name: string;
  name_ar?: string;
  description?: string;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  campaign_type: 'keyword' | 'all_comments' | 'sentiment' | 'custom';
  start_date?: string;
  end_date?: string;
  target_posts: string[];
  settings: CampaignSettings;
  stats: CampaignStats;
  created_at: string;
  updated_at: string;
  social_account?: SocialAccount;
}

export interface CampaignSettings {
  delay_min_seconds: number;
  delay_max_seconds: number;
  daily_limit: number;
  enable_public_reply: boolean;
  enable_private_reply: boolean;
  working_hours_only: boolean;
  working_hours_start: string;
  working_hours_end: string;
}

export interface CampaignStats {
  total_comments_processed: number;
  total_replies_sent: number;
  total_private_messages: number;
  success_rate: number;
}

export interface CampaignRule {
  id: string;
  campaign_id: string;
  rule_name: string;
  rule_type: 'keyword' | 'exact_match' | 'regex' | 'sentiment' | 'contains_any' | 'contains_all';
  keywords: string[];
  match_case_sensitive: boolean;
  priority: number;
  is_active: boolean;
  public_reply_template?: string;
  public_reply_template_ar?: string;
  private_reply_template?: string;
  private_reply_template_ar?: string;
  reply_variations: string[];
  use_ai_response: boolean;
  ai_prompt?: string;
  created_at: string;
}

export interface ScheduledPost {
  id: string;
  user_id: string;
  social_account_id?: string;
  content: string;
  content_ar?: string;
  media_urls: string[];
  media_type?: 'image' | 'video' | 'carousel' | 'link' | 'text';
  link_url?: string;
  scheduled_for: string;
  timezone: string;
  status: 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed' | 'cancelled';
  source: 'manual' | 'csv' | 'rss' | 'api';
  error_message?: string;
  created_at: string;
  social_account?: SocialAccount;
}

export interface UserQuota {
  id: string;
  user_id: string;
  plan_type: 'free' | 'starter' | 'pro' | 'enterprise';
  max_social_accounts: number;
  max_campaigns: number;
  max_scheduled_posts_per_month: number;
  max_auto_replies_per_month: number;
  max_rss_feeds: number;
  current_social_accounts: number;
  current_campaigns: number;
  current_month_posts: number;
  current_month_replies: number;
  quota_reset_date: string;
  features: QuotaFeatures;
}

export interface QuotaFeatures {
  csv_import: boolean;
  rss_feeds: boolean;
  ai_responses: boolean;
  analytics: boolean;
  api_access: boolean;
}

// Helper to safely parse JSONB
const parseSettings = (settings: unknown): CampaignSettings => {
  const defaultSettings: CampaignSettings = {
    delay_min_seconds: 5,
    delay_max_seconds: 30,
    daily_limit: 100,
    enable_public_reply: true,
    enable_private_reply: false,
    working_hours_only: false,
    working_hours_start: "09:00",
    working_hours_end: "17:00"
  };
  if (typeof settings === 'object' && settings !== null) {
    return { ...defaultSettings, ...settings as Partial<CampaignSettings> };
  }
  return defaultSettings;
};

const parseStats = (stats: unknown): CampaignStats => {
  const defaultStats: CampaignStats = {
    total_comments_processed: 0,
    total_replies_sent: 0,
    total_private_messages: 0,
    success_rate: 0
  };
  if (typeof stats === 'object' && stats !== null) {
    return { ...defaultStats, ...stats as Partial<CampaignStats> };
  }
  return defaultStats;
};

const parseFeatures = (features: unknown): QuotaFeatures => {
  const defaultFeatures: QuotaFeatures = {
    csv_import: false,
    rss_feeds: false,
    ai_responses: false,
    analytics: false,
    api_access: false
  };
  if (typeof features === 'object' && features !== null) {
    return { ...defaultFeatures, ...features as Partial<QuotaFeatures> };
  }
  return defaultFeatures;
};

// Hooks
export function useSocialAccounts() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['social-accounts', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('social_accounts')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as SocialAccount[];
    },
    enabled: !!user
  });
}

export function useCommentCampaigns() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['comment-campaigns', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('comment_campaigns')
        .select(`
          *,
          social_account:social_accounts(*)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []).map(campaign => ({
        ...campaign,
        settings: parseSettings(campaign.settings),
        stats: parseStats(campaign.stats),
        target_posts: campaign.target_posts || []
      })) as CommentCampaign[];
    },
    enabled: !!user
  });
}

export function useCampaignRules(campaignId: string) {
  return useQuery({
    queryKey: ['campaign-rules', campaignId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaign_rules')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('priority', { ascending: true });
      
      if (error) throw error;
      return (data || []).map(rule => ({
        ...rule,
        keywords: rule.keywords || [],
        reply_variations: rule.reply_variations || []
      })) as CampaignRule[];
    },
    enabled: !!campaignId
  });
}

export function useScheduledPosts() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['scheduled-posts', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('scheduled_posts')
        .select(`
          *,
          social_account:social_accounts(*)
        `)
        .order('scheduled_for', { ascending: true });
      
      if (error) throw error;
      return (data || []).map(post => ({
        ...post,
        media_urls: post.media_urls || []
      })) as ScheduledPost[];
    },
    enabled: !!user
  });
}

export function useUserQuota() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['user-quota', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_quotas')
        .select('*')
        .single();
      
      if (error) {
        // If no quota exists, create one
        if (error.code === 'PGRST116') {
          const { data: newQuota, error: insertError } = await supabase
            .from('user_quotas')
            .insert({ user_id: user!.id })
            .select()
            .single();
          
          if (insertError) throw insertError;
          return {
            ...newQuota,
            features: parseFeatures(newQuota.features)
          } as UserQuota;
        }
        throw error;
      }
      return {
        ...data,
        features: parseFeatures(data.features)
      } as UserQuota;
    },
    enabled: !!user
  });
}

// Mutations
export function useCreateCampaign() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (campaign: { 
      name: string; 
      name_ar?: string; 
      description?: string; 
      social_account_id?: string;
      campaign_type?: 'keyword' | 'all_comments' | 'sentiment' | 'custom';
    }) => {
      const { data, error } = await supabase
        .from('comment_campaigns')
        .insert({
          name: campaign.name,
          name_ar: campaign.name_ar,
          description: campaign.description,
          social_account_id: campaign.social_account_id,
          campaign_type: campaign.campaign_type || 'keyword',
          user_id: user!.id
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comment-campaigns'] });
      toast.success('تم إنشاء الحملة بنجاح');
    },
    onError: (error) => {
      toast.error('فشل إنشاء الحملة: ' + error.message);
    }
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status?: 'draft' | 'active' | 'paused' | 'completed' | 'archived' }) => {
      const updateData: Record<string, unknown> = {};
      if (status) updateData.status = status;
      
      const { data, error } = await supabase
        .from('comment_campaigns')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comment-campaigns'] });
      toast.success('تم تحديث الحملة');
    },
    onError: (error) => {
      toast.error('فشل تحديث الحملة: ' + error.message);
    }
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('comment_campaigns')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comment-campaigns'] });
      toast.success('تم حذف الحملة');
    },
    onError: (error) => {
      toast.error('فشل حذف الحملة: ' + error.message);
    }
  });
}

export function useCreateRule() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (rule: {
      campaign_id: string;
      rule_name: string;
      rule_type?: 'keyword' | 'exact_match' | 'regex' | 'sentiment' | 'contains_any' | 'contains_all';
      keywords?: string[];
      public_reply_template?: string | null;
      public_reply_template_ar?: string | null;
      private_reply_template?: string | null;
      private_reply_template_ar?: string | null;
      priority?: number;
      is_active?: boolean;
    }) => {
      const { data, error } = await supabase
        .from('campaign_rules')
        .insert({
          campaign_id: rule.campaign_id,
          rule_name: rule.rule_name,
          rule_type: rule.rule_type || 'keyword',
          keywords: rule.keywords || [],
          public_reply_template: rule.public_reply_template,
          public_reply_template_ar: rule.public_reply_template_ar,
          private_reply_template: rule.private_reply_template,
          private_reply_template_ar: rule.private_reply_template_ar,
          priority: rule.priority || 1,
          is_active: rule.is_active !== false
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['campaign-rules', variables.campaign_id] });
      toast.success('تم إنشاء القاعدة بنجاح');
    },
    onError: (error) => {
      toast.error('فشل إنشاء القاعدة: ' + error.message);
    }
  });
}

export function useCreateScheduledPost() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (post: {
      content: string;
      content_ar?: string;
      social_account_id?: string;
      scheduled_for: string;
      media_type?: 'image' | 'video' | 'carousel' | 'link' | 'text';
      link_url?: string;
      status?: 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed' | 'cancelled';
      source?: 'manual' | 'csv' | 'rss' | 'api';
    }) => {
      const { data, error } = await supabase
        .from('scheduled_posts')
        .insert({
          content: post.content,
          content_ar: post.content_ar,
          social_account_id: post.social_account_id,
          scheduled_for: post.scheduled_for,
          media_type: post.media_type || 'text',
          link_url: post.link_url,
          status: post.status || 'scheduled',
          source: post.source || 'manual',
          user_id: user!.id
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('تم جدولة المنشور بنجاح');
    },
    onError: (error) => {
      toast.error('فشل جدولة المنشور: ' + error.message);
    }
  });
}

export function useDeleteScheduledPost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('scheduled_posts')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('تم حذف المنشور');
    },
    onError: (error) => {
      toast.error('فشل حذف المنشور: ' + error.message);
    }
  });
}

// Demo data for testing without Meta API
export function useAddDemoAccount() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (platform: 'facebook' | 'instagram') => {
      const demoAccount = {
        user_id: user!.id,
        platform,
        account_id: `demo_${platform}_${Date.now()}`,
        account_name: platform === 'facebook' ? 'صفحة تجريبية' : 'حساب انستغرام تجريبي',
        account_type: 'page' as const,
        profile_picture: `https://ui-avatars.com/api/?name=${platform}&background=random`,
        followers_count: Math.floor(Math.random() * 10000) + 1000,
        is_active: true
      };
      
      const { data, error } = await supabase
        .from('social_accounts')
        .insert(demoAccount)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-accounts'] });
      toast.success('تم إضافة الحساب التجريبي');
    },
    onError: (error) => {
      toast.error('فشل إضافة الحساب: ' + error.message);
    }
  });
}
