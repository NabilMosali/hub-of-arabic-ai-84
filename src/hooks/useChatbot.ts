import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface AutoReply {
  id: string;
  keywords: string[];
  response: string;
  match_type: 'exact' | 'contains' | 'starts_with' | 'regex';
  category: 'sales' | 'support' | 'info' | 'general';
  priority: number;
  send_private_reply: boolean;
  send_comment: boolean;
  delay_seconds: number;
  enabled: boolean;
}

interface ChatbotSettings {
  id: string;
  bot_name: string;
  welcome_message: string;
  primary_color: string;
  bot_enabled: boolean;
  after_hours_reply: boolean;
  notifications_enabled: boolean;
  human_handoff: boolean;
  conversation_logging: boolean;
  sentiment_analysis: boolean;
  working_hours_start: string;
  working_hours_end: string;
  timezone: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const useChatbotSettings = () => {
  const [settings, setSettings] = useState<ChatbotSettings | null>(null);
  const [autoReplies, setAutoReplies] = useState<AutoReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('chatbot_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings(data as unknown as ChatbotSettings);
      } else {
        // Create default settings
        const defaultSettings = {
          user_id: user.id,
          bot_name: 'المساعد الذكي',
          welcome_message: 'مرحباً! 👋 كيف يمكنني مساعدتك؟',
          primary_color: '#7c3aed',
          bot_enabled: true,
          after_hours_reply: true,
          notifications_enabled: true,
          human_handoff: true,
          conversation_logging: true,
          sentiment_analysis: false,
          working_hours_start: '09:00',
          working_hours_end: '17:00',
          timezone: 'Asia/Riyadh'
        };

        const { data: newSettings, error: createError } = await supabase
          .from('chatbot_settings')
          .insert(defaultSettings)
          .select()
          .single();

        if (createError) throw createError;
        setSettings(newSettings as unknown as ChatbotSettings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  }, []);

  const fetchAutoReplies = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('chatbot_auto_replies')
        .select('*')
        .eq('user_id', user.id)
        .order('priority', { ascending: true });

      if (error) throw error;
      setAutoReplies((data || []) as unknown as AutoReply[]);
    } catch (error) {
      console.error('Error fetching auto replies:', error);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchSettings(), fetchAutoReplies()]);
      setLoading(false);
    };
    loadData();
  }, [fetchSettings, fetchAutoReplies]);

  const updateSettings = async (updates: Partial<ChatbotSettings>) => {
    if (!settings) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('chatbot_settings')
        .update(updates)
        .eq('id', settings.id);

      if (error) throw error;
      
      setSettings(prev => prev ? { ...prev, ...updates } : null);
      toast({
        title: 'تم الحفظ',
        description: 'تم حفظ الإعدادات بنجاح'
      });
    } catch (error) {
      console.error('Error updating settings:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في حفظ الإعدادات',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const addAutoReply = async (reply: Omit<AutoReply, 'id'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('chatbot_auto_replies')
        .insert({
          ...reply,
          user_id: user.id
        })
        .select()
        .single();

      if (error) throw error;

      setAutoReplies(prev => [...prev, data as unknown as AutoReply]);
      toast({
        title: 'تمت الإضافة',
        description: 'تم إضافة الرد التلقائي بنجاح'
      });
      return data;
    } catch (error) {
      console.error('Error adding auto reply:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في إضافة الرد التلقائي',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const updateAutoReply = async (id: string, updates: Partial<AutoReply>) => {
    try {
      const { error } = await supabase
        .from('chatbot_auto_replies')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      setAutoReplies(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث الرد التلقائي بنجاح'
      });
    } catch (error) {
      console.error('Error updating auto reply:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في تحديث الرد التلقائي',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const deleteAutoReply = async (id: string) => {
    try {
      const { error } = await supabase
        .from('chatbot_auto_replies')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setAutoReplies(prev => prev.filter(r => r.id !== id));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف الرد التلقائي'
      });
    } catch (error) {
      console.error('Error deleting auto reply:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في حذف الرد التلقائي',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const toggleAutoReply = async (id: string, enabled: boolean) => {
    await updateAutoReply(id, { enabled });
  };

  return {
    settings,
    autoReplies,
    loading,
    saving,
    updateSettings,
    addAutoReply,
    updateAutoReply,
    deleteAutoReply,
    toggleAutoReply,
    refetch: () => Promise.all([fetchSettings(), fetchAutoReplies()])
  };
};

export const useChatbotAI = () => {
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (
    messages: ChatMessage[], 
    autoReplies?: AutoReply[],
    context?: string
  ): Promise<{ response: string; isKeywordMatch: boolean; isAIGenerated: boolean }> => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('chatbot-ai', {
        body: {
          messages,
          context,
          autoReplies: autoReplies?.filter(r => r.enabled).map(r => ({
            keywords: r.keywords,
            response: r.response,
            matchType: r.match_type
          }))
        }
      });

      if (error) throw error;

      if (data.error) {
        if (data.errorCode === 'RATE_LIMITED') {
          toast({
            title: 'تم تجاوز الحد',
            description: data.error,
            variant: 'destructive'
          });
        } else if (data.errorCode === 'PAYMENT_REQUIRED') {
          toast({
            title: 'يرجى إضافة رصيد',
            description: data.error,
            variant: 'destructive'
          });
        }
        throw new Error(data.error);
      }

      return {
        response: data.response,
        isKeywordMatch: data.isKeywordMatch || false,
        isAIGenerated: data.isAIGenerated || false
      };
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    sendMessage,
    isLoading
  };
};
