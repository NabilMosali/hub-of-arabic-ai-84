-- جدول إعدادات الشات بوت
CREATE TABLE public.chatbot_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  bot_name TEXT DEFAULT 'المساعد الذكي',
  welcome_message TEXT DEFAULT 'مرحباً! 👋 كيف يمكنني مساعدتك؟',
  primary_color TEXT DEFAULT '#7c3aed',
  bot_enabled BOOLEAN DEFAULT true,
  after_hours_reply BOOLEAN DEFAULT true,
  notifications_enabled BOOLEAN DEFAULT true,
  human_handoff BOOLEAN DEFAULT true,
  conversation_logging BOOLEAN DEFAULT true,
  sentiment_analysis BOOLEAN DEFAULT false,
  working_hours_start TIME DEFAULT '09:00',
  working_hours_end TIME DEFAULT '17:00',
  timezone TEXT DEFAULT 'Asia/Riyadh',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id)
);

-- جدول الردود التلقائية
CREATE TABLE public.chatbot_auto_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  keywords TEXT[] NOT NULL,
  response TEXT NOT NULL,
  match_type TEXT DEFAULT 'contains' CHECK (match_type IN ('exact', 'contains', 'starts_with', 'regex')),
  category TEXT DEFAULT 'general' CHECK (category IN ('sales', 'support', 'info', 'general')),
  priority INTEGER DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
  send_private_reply BOOLEAN DEFAULT true,
  send_comment BOOLEAN DEFAULT false,
  delay_seconds INTEGER DEFAULT 0,
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- جدول المحادثات
CREATE TABLE public.chatbot_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subscriber_name TEXT,
  subscriber_email TEXT,
  subscriber_avatar TEXT,
  platform TEXT DEFAULT 'web',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed', 'pending')),
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- جدول الرسائل
CREATE TABLE public.chatbot_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.chatbot_conversations(id) ON DELETE CASCADE NOT NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('user', 'bot', 'agent')),
  content TEXT NOT NULL,
  is_ai_generated BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- جدول المشتركين
CREATE TABLE public.chatbot_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT,
  email TEXT,
  phone TEXT,
  avatar TEXT,
  platform TEXT DEFAULT 'web',
  labels TEXT[] DEFAULT '{}',
  is_subscribed BOOLEAN DEFAULT true,
  last_interaction_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- تفعيل RLS
ALTER TABLE public.chatbot_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_auto_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_subscribers ENABLE ROW LEVEL SECURITY;

-- سياسات chatbot_settings
CREATE POLICY "Users can view their own settings" ON public.chatbot_settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own settings" ON public.chatbot_settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings" ON public.chatbot_settings
  FOR UPDATE USING (auth.uid() = user_id);

-- سياسات chatbot_auto_replies
CREATE POLICY "Users can view their own auto replies" ON public.chatbot_auto_replies
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own auto replies" ON public.chatbot_auto_replies
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own auto replies" ON public.chatbot_auto_replies
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own auto replies" ON public.chatbot_auto_replies
  FOR DELETE USING (auth.uid() = user_id);

-- سياسات chatbot_conversations
CREATE POLICY "Users can view their own conversations" ON public.chatbot_conversations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own conversations" ON public.chatbot_conversations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversations" ON public.chatbot_conversations
  FOR UPDATE USING (auth.uid() = user_id);

-- سياسات chatbot_messages
CREATE POLICY "Users can view messages from their conversations" ON public.chatbot_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.chatbot_conversations 
      WHERE id = chatbot_messages.conversation_id 
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create messages in their conversations" ON public.chatbot_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chatbot_conversations 
      WHERE id = chatbot_messages.conversation_id 
      AND user_id = auth.uid()
    )
  );

-- سياسات chatbot_subscribers
CREATE POLICY "Users can view their own subscribers" ON public.chatbot_subscribers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscribers" ON public.chatbot_subscribers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscribers" ON public.chatbot_subscribers
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subscribers" ON public.chatbot_subscribers
  FOR DELETE USING (auth.uid() = user_id);

-- Trigger لتحديث updated_at
CREATE TRIGGER update_chatbot_settings_updated_at
  BEFORE UPDATE ON public.chatbot_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_chatbot_auto_replies_updated_at
  BEFORE UPDATE ON public.chatbot_auto_replies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_chatbot_conversations_updated_at
  BEFORE UPDATE ON public.chatbot_conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_chatbot_subscribers_updated_at
  BEFORE UPDATE ON public.chatbot_subscribers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();