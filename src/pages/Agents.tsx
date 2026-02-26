import React, { useState, useRef, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Code, Workflow, Zap, Clock, Star, Download, ExternalLink, BookOpen, Play, Eye, MessageSquare, Send, Copy, Check, User, RotateCcw } from 'lucide-react';
import { useAgentResources, AgentResource } from '@/hooks/useAgentResources';
import { toast } from 'sonner';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const AGENT_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agent-chat`;

const Agents = () => {
  const { t } = useLanguage();
  const { tutorials, tools, templates, loading } = useAgentResources();
  const [tryTemplate, setTryTemplate] = useState<AgentResource | null>(null);
  const [userInput, setUserInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const getLevelColor = (level: string | null) => {
    switch (level) {
      case 'مبتدئ': return 'bg-green-500';
      case 'متوسط': return 'bg-yellow-500';
      case 'متقدم': return 'bg-red-500';
      default: return 'bg-muted';
    }
  };

  const getTypeColor = (type: string | null) => {
    switch (type) {
      case 'مفتوح المصدر': case 'Open Source': return 'text-green-600';
      case 'مجاني جزئياً': case 'Freemium': return 'text-blue-600';
      case 'تجاري': case 'Commercial': return 'text-purple-600';
      default: return 'text-muted-foreground';
    }
  };

  const handleTutorialClick = (tutorial: AgentResource) => {
    if (tutorial.url) {
      window.open(tutorial.url, '_blank');
    } else {
      toast.info('سيتم إضافة رابط الدرس قريباً');
    }
  };

  const handleToolClick = (tool: AgentResource) => {
    if (tool.url && tool.url !== '#') {
      window.open(tool.url, '_blank');
    } else {
      toast.info('سيتم إضافة رابط الأداة قريباً');
    }
  };

  const handleTryTemplate = (template: AgentResource) => {
    setTryTemplate(template);
    setUserInput('');
    setChatMessages([]);
    setIsStreaming(false);
  };

  const sendMessage = useCallback(async () => {
    if (!userInput.trim() || isStreaming) return;

    const userMsg: ChatMessage = { role: 'user', content: userInput.trim() };
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setUserInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let assistantContent = '';

    try {
      const resp = await fetch(AGENT_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: updatedMessages,
          category: tryTemplate?.category_ar || '',
          templateTitle: tryTemplate?.title_ar || '',
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.error || `خطأ: ${resp.status}`);
      }

      if (!resp.body) throw new Error('لا يوجد استجابة');

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';

      // Add empty assistant message
      setChatMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              const finalContent = assistantContent;
              setChatMessages(prev => {
                const newMsgs = [...prev];
                newMsgs[newMsgs.length - 1] = { role: 'assistant', content: finalContent };
                return newMsgs;
              });
              // Auto-scroll
              setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 50);
            }
          } catch {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') return;
      console.error('Agent chat error:', error);
      toast.error(error.message || 'حدث خطأ أثناء الاتصال بالعميل الذكي');
      // Remove empty assistant message if error
      if (!assistantContent) {
        setChatMessages(prev => prev.filter((_, i) => i !== prev.length - 1));
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  }, [userInput, chatMessages, isStreaming, tryTemplate]);

  const resetChat = () => {
    abortControllerRef.current?.abort();
    setChatMessages([]);
    setIsStreaming(false);
  };

  const copyLastResponse = () => {
    const lastAssistant = [...chatMessages].reverse().find(m => m.role === 'assistant');
    if (lastAssistant) {
      navigator.clipboard.writeText(lastAssistant.content);
      setCopied(true);
      toast.success('تم النسخ!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map(i => (
        <Card key={i} className="ai-card">
          <CardHeader><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-full mt-2" /></CardHeader>
          <CardContent><Skeleton className="h-10 w-full" /></CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              قسم تطوير العملاء الذكيين
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              تعلم كيفية بناء وتطوير العملاء الذكيين والأتمتة باستخدام أحدث التقنيات
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="tutorials" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-12">
              <TabsTrigger value="tutorials" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                دروس تعليمية ({tutorials.length})
              </TabsTrigger>
              <TabsTrigger value="tools" className="flex items-center gap-2">
                <Workflow className="h-4 w-4" />
                أدوات وأطر العمل ({tools.length})
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Code className="h-4 w-4" />
                قوالب جاهزة ({templates.length})
              </TabsTrigger>
            </TabsList>

            {/* Tutorials Tab */}
            <TabsContent value="tutorials">
              {loading ? <LoadingSkeleton /> : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {tutorials.map((tutorial) => (
                    <Card key={tutorial.id} className="ai-card group cursor-pointer" onClick={() => handleTutorialClick(tutorial)}>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-4">
                          <Badge className={getLevelColor(tutorial.level)}>
                            {tutorial.level}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{tutorial.rating}</span>
                          </div>
                        </div>
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {tutorial.title_ar}
                        </CardTitle>
                        <CardDescription className="text-base">
                          {tutorial.description_ar}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{tutorial.duration}</span>
                            </div>
                            <Badge variant="secondary">{tutorial.category_ar}</Badge>
                          </div>
                          <div>
                            <p className="text-sm font-medium mb-2">الأدوات المستخدمة:</p>
                            <div className="flex flex-wrap gap-1">
                              {(tutorial.tools_used || []).map((tool, index) => (
                                <Badge key={index} variant="outline" className="text-xs">{tool}</Badge>
                              ))}
                            </div>
                          </div>
                          <Button className="w-full ai-button-primary" onClick={(e) => { e.stopPropagation(); handleTutorialClick(tutorial); }}>
                            <Play className="h-4 w-4 mr-2" />
                            ابدأ التعلم
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools">
              {loading ? <LoadingSkeleton /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tools.map((tool) => (
                    <Card key={tool.id} className="ai-card group cursor-pointer" onClick={() => handleToolClick(tool)}>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-2">
                          <CardTitle className="group-hover:text-primary transition-colors">
                            {tool.title}
                          </CardTitle>
                          <Badge variant="secondary">{tool.category_ar}</Badge>
                        </div>
                        <CardDescription>{tool.description_ar}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className={`text-sm font-medium ${getTypeColor(tool.tool_type_ar)}`}>
                              {tool.tool_type_ar}
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{tool.rating}</span>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium mb-2">المميزات:</p>
                            <div className="space-y-1">
                              {(tool.features_ar || []).map((feature, index) => (
                                <div key={index} className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Zap className="h-3 w-3" />
                                  <span>{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-1">
                              <Download className="h-4 w-4" />
                              <span>{tool.downloads} تحميل</span>
                            </div>
                          </div>
                          <Button className="w-full ai-button-primary" onClick={(e) => { e.stopPropagation(); handleToolClick(tool); }}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            عرض التفاصيل
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Templates Tab */}
            <TabsContent value="templates">
              {loading ? <LoadingSkeleton /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {templates.map((template) => (
                    <Card key={template.id} className="ai-card group">
                      <CardHeader>
                        <div className="flex items-center justify-between mb-2">
                          <CardTitle className="group-hover:text-primary transition-colors">
                            {template.title_ar}
                          </CardTitle>
                          <Badge variant="secondary">{template.language}</Badge>
                        </div>
                        <CardDescription>{template.description_ar}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <p className="text-sm font-medium mb-2">المميزات:</p>
                            <div className="flex flex-wrap gap-1">
                              {(template.features_ar || []).map((feature, index) => (
                                <Badge key={index} variant="outline" className="text-xs">{feature}</Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Eye className="h-4 w-4" />
                            <span>{template.downloads} تجربة</span>
                          </div>
                          <Button className="w-full ai-button-primary" onClick={() => handleTryTemplate(template)}>
                            <Play className="h-4 w-4 mr-2" />
                            جرّب الآن
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary/10 to-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ابدأ رحلتك في تطوير العملاء الذكيين
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            انضم إلى مجتمع المطورين العرب وتعلم كيفية بناء العملاء الذكيين الثوريين
          </p>
          <Button size="lg" className="ai-button-primary" onClick={() => window.open('/join', '_self')}>
            <Bot className="h-5 w-5 mr-2" />
            ابدأ الآن مجاناً
          </Button>
        </div>
      </section>

      {/* Template Try Dialog */}
      <Dialog open={!!tryTemplate} onOpenChange={(open) => { if (!open) { abortControllerRef.current?.abort(); setTryTemplate(null); } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              تجربة: {tryTemplate?.title_ar}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col flex-1 min-h-0 space-y-3">
            {/* Template Info */}
            <div className="p-3 rounded-lg bg-muted/50 border">
              <p className="text-sm text-muted-foreground mb-2">{tryTemplate?.description_ar}</p>
              <div className="flex flex-wrap gap-1">
                {(tryTemplate?.features_ar || []).map((f, i) => (
                  <Badge key={i} variant="outline" className="text-xs">{f}</Badge>
                ))}
              </div>
            </div>

            {/* Chat Messages */}
            <div ref={scrollRef} className="flex-1 min-h-[250px] max-h-[400px] overflow-y-auto space-y-3 p-2">
              {chatMessages.length === 0 && (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  <div className="text-center space-y-2">
                    <Bot className="h-10 w-10 mx-auto opacity-30" />
                    <p>أرسل رسالة لبدء المحادثة مع العميل الذكي</p>
                  </div>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className={`max-w-[80%] p-3 rounded-lg text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted/70 border'}`} dir="rtl">
                    {msg.content}
                    {msg.role === 'assistant' && msg.content === '' && isStreaming && (
                      <span className="inline-block w-2 h-4 bg-foreground/50 animate-pulse" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions Bar */}
            {chatMessages.length > 0 && (
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" onClick={resetChat} disabled={isStreaming}>
                  <RotateCcw className="h-3 w-3 ml-1" />
                  محادثة جديدة
                </Button>
                <Button variant="ghost" size="sm" onClick={copyLastResponse}>
                  {copied ? <Check className="h-3 w-3 ml-1" /> : <Copy className="h-3 w-3 ml-1" />}
                  {copied ? 'تم النسخ' : 'نسخ آخر رد'}
                </Button>
              </div>
            )}

            {/* Chat Input */}
            <div className="flex gap-2">
              <Textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="مثال: أريد تحليل مبيعات الشهر الماضي..."
                className="flex-1 min-h-[60px] max-h-[100px]"
                dir="rtl"
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                disabled={isStreaming}
              />
              <Button onClick={sendMessage} disabled={isStreaming || !userInput.trim()} className="self-end ai-button-primary px-4">
                {isStreaming ? (
                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              🤖 هذا عميل ذكي حقيقي يعمل بتقنية الذكاء الاصطناعي — جرّبه الآن!
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agents;
