import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bot, Send, User, Loader2, Sparkles, RefreshCw, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const ChatbotDemo = () => {
  const { isRTL } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Welcome message on mount
  useEffect(() => {
    const welcomeMessage: Message = {
      role: 'assistant',
      content: isRTL 
        ? 'مرحباً بك! 👋 أنا المساعد الذكي لـ AI HUB. جرّب التحدث معي لتختبر قوة الشات بوت الذكي. يمكنني مساعدتك في:\n\n• التعرف على خدماتنا\n• الإجابة عن أسئلتك\n• حجز استشارة مجانية\n\nكيف يمكنني مساعدتك اليوم؟'
        : 'Hello! 👋 I\'m the AI HUB Smart Assistant. Try chatting with me to experience the power of AI chatbot. I can help you with:\n\n• Learn about our services\n• Answer your questions\n• Book a free consultation\n\nHow can I help you today?',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  }, [isRTL]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('chat-ai', {
        body: {
          message: userMessage.content,
          conversationHistory: conversationHistory
        }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      setConversationHistory(data.conversationHistory || []);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: isRTL 
          ? 'عذراً، حدث خطأ أثناء معالجة رسالتك. يرجى المحاولة مرة أخرى.'
          : 'Sorry, an error occurred while processing your message. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const resetChat = () => {
    setConversationHistory([]);
    const welcomeMessage: Message = {
      role: 'assistant',
      content: isRTL 
        ? 'مرحباً بك مجدداً! 👋 كيف يمكنني مساعدتك؟'
        : 'Welcome back! 👋 How can I help you?',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  };

  const transferToWhatsApp = () => {
    // Format conversation for WhatsApp
    const conversationText = messages
      .map(msg => {
        const sender = msg.role === 'user' 
          ? (isRTL ? 'أنا' : 'Me') 
          : (isRTL ? 'المساعد' : 'Assistant');
        return `${sender}: ${msg.content}`;
      })
      .join('\n\n');
    
    const whatsappMessage = isRTL
      ? `مرحباً، أود متابعة المحادثة التالية:\n\n${conversationText}\n\n---\nأريد التحدث مع شخص من الفريق.`
      : `Hello, I'd like to continue the following conversation:\n\n${conversationText}\n\n---\nI'd like to speak with someone from the team.`;
    
    // WhatsApp number - replace with actual business number
    const whatsappNumber = '966500000000';
    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    
    toast.success(
      isRTL 
        ? 'جاري تحويلك إلى واتساب...' 
        : 'Redirecting to WhatsApp...',
      {
        description: isRTL 
          ? 'سيتم نقل المحادثة تلقائياً' 
          : 'Your conversation will be transferred'
      }
    );
  };

  const suggestedQuestions = isRTL 
    ? [
        'ما هي خدمات AI HUB؟',
        'أريد معرفة أسعار الشات بوت',
        'كيف يمكن للشات بوت مساعدة عملي؟'
      ]
    : [
        'What are AI HUB services?',
        'I want to know chatbot pricing',
        'How can chatbot help my business?'
      ];

  return (
    <Card className="overflow-hidden border-2 border-primary/20 shadow-2xl max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-purple-600 p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold">{isRTL ? 'مساعد AI HUB الذكي' : 'AI HUB Smart Assistant'}</h4>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <p className="text-sm opacity-80">{isRTL ? 'متصل الآن • جرّبني مباشرة!' : 'Online now • Try me live!'}</p>
              </div>
            </div>
          </div>
          <Badge className="bg-white/20 hover:bg-white/30 text-white border-0">
            <Sparkles className="h-3 w-3 mr-1" />
            {isRTL ? 'ديمو مباشر' : 'Live Demo'}
          </Badge>
        </div>
      </div>

      <CardContent className="p-0">
        {/* Messages Area */}
        <div className="h-[400px] overflow-y-auto p-4 bg-muted/20 space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shrink-0 shadow-md">
                  <Bot className="h-4 w-4 text-white" />
                </div>
              )}
              
              <div
                className={`rounded-2xl p-4 max-w-[80%] shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-none'
                    : 'bg-background rounded-tl-none border'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                <span className="text-[10px] opacity-60 mt-1 block">
                  {msg.timestamp.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </span>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 border">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="bg-background rounded-2xl rounded-tl-none p-4 border">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">
                    {isRTL ? 'جاري الكتابة...' : 'Typing...'}
                  </span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length <= 1 && (
          <div className="px-4 py-2 bg-muted/30 border-t flex gap-2 flex-wrap">
            {suggestedQuestions.map((question, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="text-xs hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => {
                  setInputMessage(question);
                }}
              >
                {question}
              </Button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 bg-background border-t">
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={resetChat}
              className="shrink-0"
              title={isRTL ? 'محادثة جديدة' : 'New chat'}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isRTL ? 'اكتب رسالتك هنا...' : 'Type your message here...'}
              className="flex-1"
              disabled={isLoading}
            />
            <Button 
              size="icon" 
              onClick={sendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          {/* WhatsApp Transfer Button */}
          {messages.length > 2 && (
            <Button
              variant="outline"
              size="sm"
              onClick={transferToWhatsApp}
              className="w-full mt-3 gap-2 text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950"
            >
              <MessageCircle className="h-4 w-4" />
              {isRTL ? 'تحويل المحادثة إلى واتساب' : 'Transfer conversation to WhatsApp'}
            </Button>
          )}
          
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            {isRTL 
              ? 'هذا ديمو تفاعلي حقيقي • مدعوم بالذكاء الاصطناعي من AI HUB'
              : 'This is a real interactive demo • Powered by AI HUB'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChatbotDemo;
