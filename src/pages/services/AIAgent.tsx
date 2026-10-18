import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import type { UIMessage, ToolUIPart } from 'ai';
import { Link, useSearchParams } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { BadgeCheck, Bot, ChevronLeft, FileSearch, Globe, ListTree, RefreshCw, Search, ShieldCheck, Sparkles, Trash2, Wrench } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
} from '@/components/ai-elements/tool';
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@/components/ai-elements/prompt-input';
import { Shimmer } from '@/components/ai-elements/shimmer';
import agentLogo from '@/assets/ai-agent-logo.png';

const SESSION_KEY_STORAGE = 'ai-hub-agent-session-key';

const TOOL_LABELS: Record<string, { ar: string; en: string }> = {
  search_skills: { ar: 'البحث في كتالوج المهارات', en: 'Searching skill catalog' },
  get_skill: { ar: 'جلب تفاصيل المهارة', en: 'Fetching skill details' },
  list_categories: { ar: 'استعراض التصنيفات', en: 'Listing categories' },
  list_tools: { ar: 'استعراض الأدوات', en: 'Listing AI tools' },
  read_webpage: { ar: 'قراءة صفحة ويب', en: 'Reading a webpage' },
};

const QUICK_PROMPTS = [
  { ar: 'أريد خطة إطلاق حملة تسويقية لمتجر إلكتروني', en: 'Plan a marketing campaign for my online store' },
  { ar: 'ابحث لي عن مهارة جاهزة لتحسين SEO موقعي', en: 'Find a ready-made skill for SEO optimization' },
  { ar: 'حلل لي هذه الصفحة وأخبرني بما فيها', en: 'Read and analyze this page for me' },
  { ar: 'كيف أصنع فيديو دعوي بالذكاء الاصطناعي؟', en: 'How do I create an AI promo video?' },
];

const AgentPage: React.FC = () => {
  const { isRTL } = useLanguage();
  const { session } = useAuth();
  const { toast } = useToast();

  const [loaded, setLoaded] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const agentSlug = searchParams.get('agent') || '';
  const [agents, setAgents] = useState<Array<{ slug: string; name: string; name_ar: string; description: string | null; description_ar: string | null; quick_prompts: { ar: string; en: string }[]; enabled_tools: string[] }>>([]);
  useEffect(() => {
    (supabase as any)
      .from('ai_agents')
      .select('slug, name, name_ar, description, description_ar, quick_prompts, enabled_tools')
      .eq('published', true)
      .order('display_order')
      .then(({ data }: any) => setAgents(data ?? []));
  }, []);
  const activeAgent = agents.find((a) => a.slug === agentSlug) || null;
  const quickPrompts = activeAgent?.quick_prompts?.length ? activeAgent.quick_prompts : QUICK_PROMPTS;
  const [draft, setDraft] = useState('');
  const missingInfoHint = useMemo(() => {
    const t = draft.trim();
    if (!t) return null;
    const words = t.split(/\s+/).length;
    if (words < 4) return isRTL ? 'طلبك قصير — أضف الهدف، الجمهور أو المنصة لنتيجة أدق.' : 'Short request — add goal, audience or platform for better results.';
    return null;
  }, [draft, isRTL]);
  const [clearing, setClearing] = useState(false);

  const sessionKey = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const existing = window.localStorage.getItem(SESSION_KEY_STORAGE);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const next = (crypto.randomUUID?.() ?? `${Date.now()}${Math.random().toString(36).slice(2)}`).replace(/-/g, '');
    window.localStorage.setItem(SESSION_KEY_STORAGE, next);
    return next;
  }, []);

  // Database client: authenticated users read/write with their own session;
  // visitors use a device key that scopes every query to their own browser.
  const dbClient = useMemo(() => {
    if (session) return supabase;
    return createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers: { 'x-session-key': sessionKey } },
      },
    );
  }, [session, sessionKey]);

  const transport = useMemo(() => {
    const token = session?.access_token;
    return new DefaultChatTransport({
      api: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-agent`,
      headers: () => ({
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      }),
      body: () => ({ sessionKey: session ? undefined : sessionKey, agentSlug: agentSlug || undefined }),
    });
  }, [session, sessionKey, agentSlug]);

  const savedIds = useRef<Set<string>>(new Set());

  const { messages, sendMessage, status, error, stop, setMessages, regenerate } = useChat({
    id: 'aihub-agent',
    transport,
    onError: (err) => {
      const message = err.message || '';
      let description = isRTL ? 'تعذر الاتصال بالوكيل، حاول مرة أخرى.' : 'Could not reach the agent, please try again.';
      if (message.includes('429')) description = isRTL ? 'تم تجاوز حد الطلبات، يرجى المحاولة لاحقاً.' : 'Rate limit reached, please try again later.';
      else if (message.includes('402')) description = isRTL ? 'يرجى إضافة رصيد للمتابعة.' : 'Please add credits to continue.';
      toast({ title: isRTL ? 'خطأ' : 'Error', description, variant: 'destructive' });
    },
  });

  // Restore the saved conversation on load.
  useEffect(() => {
    if (loaded) return;
    let cancelled = false;
    (async () => {
      try {
        const { data, error: dbError } = await dbClient
          .from('ai_agent_messages')
          .select('msg_id, role, parts, created_at')
          .order('created_at', { ascending: true })
          .limit(200);
        if (cancelled) return;
        if (dbError) throw dbError;
        const restored: UIMessage[] = (data ?? [])
          .filter((row) => (row.role === 'user' || row.role === 'assistant') && Array.isArray(row.parts))
          .map((row) => ({
            id: row.msg_id || crypto.randomUUID(),
            role: row.role as 'user' | 'assistant',
            parts: row.parts as UIMessage['parts'],
          }));
        restored.forEach((m) => savedIds.current.add(m.id));
        if (restored.length > 0) setMessages(restored);
      } catch (loadError) {
        console.error('Failed to load agent history:', loadError);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loaded, dbClient, setMessages]);

  // User messages are persisted server-side by the ai-agent function;
  // the client only restores history and triggers a fresh chat.

  const handleSend = useCallback(
    (message: { text?: string }) => {
      const text = message.text?.trim();
      if (!text || status === 'submitted' || status === 'streaming') return;
      sendMessage({ text });
      setDraft('');
    },
    [status, sendMessage],
  );

  const handleClear = useCallback(async () => {
    if (clearing) return;
    setClearing(true);
    try {
      const { error: deleteError } = await dbClient.from('ai_agent_messages').delete().not('id', 'is', null);
      if (deleteError) throw deleteError;
      savedIds.current.clear();
      setMessages([]);
      toast({ title: isRTL ? 'تم المسح' : 'Cleared', description: isRTL ? 'بدأت محادثة جديدة.' : 'Started a fresh conversation.' });
    } catch (clearError) {
      console.error('Failed to clear conversation:', clearError);
      toast({ title: isRTL ? 'تعذر المسح' : 'Could not clear', variant: 'destructive' });
    } finally {
      setClearing(false);
    }
  }, [clearing, dbClient, setMessages, toast, isRTL]);

  const busy = status === 'submitted' || status === 'streaming';

  const renderToolTitle = (toolName: string) => {
    const label = TOOL_LABELS[toolName];
    return label ? (isRTL ? label.ar : label.en) : toolName;
  };

  return (
    <div className="min-h-screen bg-background" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 sm:px-5 md:px-6 py-10 md:py-16">
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 rtl:flex-row-reverse"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            {isRTL ? 'عودة إلى الخدمات' : 'Back to Services'}
          </Link>
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-2xl" aria-hidden />
              <img src={agentLogo} alt={isRTL ? 'وكيل AI HUB' : 'AI HUB Agent'} width={96} height={96} className="relative w-24 h-24 rounded-3xl border border-primary/20 bg-card shadow-glow" loading="lazy" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-primary/10 text-primary mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                {isRTL ? 'وكيل تنفيذي جديد' : 'New execution agent'}
              </div>
              <h1 className="heading-md mb-3">{isRTL ? 'وكيل الذكاء الاصطناعي' : 'AI Agent'}</h1>
              <p className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl">
                {isRTL
                  ? 'وكيل ذكي يحلل طلبك، يقسّمه إلى مهام، يبحث لك عن أفضل المهارات الجاهزة من كتالوج المهارات العام، يقرأ صفحات الويب للتحقق، وينفّذ ما يمكن تنفيذه فعلياً — مع صراحة كاملة حول ما يحتاج تدخلك.'
                  : 'An intelligent agent that analyzes your request, breaks it into tasks, searches the public skills catalog, reads web pages for verification, and executes what can actually be executed — with full honesty about what needs you.'}
              </p>
            </div>
            <div className="shrink-0 flex md:flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => regenerate()}
                disabled={busy || messages.length === 0}
                className="gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                {isRTL ? 'إعادة المحاولة' : 'Retry'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                disabled={clearing || messages.length === 0}
                className="gap-2 text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
                {isRTL ? 'محادثة جديدة' : 'New chat'}
              </Button>
            </div>
          </div>

          {/* Capability tiers */}
          <div className="grid sm:grid-cols-3 gap-3 md:gap-4 mt-8">
            <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur p-4 md:p-5">
              <div className="flex items-center gap-2 mb-2">
                <BadgeCheck className="w-4 h-4 text-emerald-500" />
                <h3 className="font-semibold text-sm">{isRTL ? 'ينفّذه الآن' : 'Executes now'}</h3>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {isRTL
                  ? 'البحث في كتالوج المهارات، جلب خطوات التنفيذ، قراءة صفحات الويب، التخطيط، الصياغة والتحليل.'
                  : 'Searching the skills catalog, fetching execution steps, reading web pages, planning, drafting and analysis.'}
              </p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur p-4 md:p-5">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-sm">{isRTL ? 'يحتاج موافقتك' : 'Needs your approval'}</h3>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {isRTL
                  ? 'أي خطوة حساسة أو غير قابلة للعكس تُعرض عليك أولاً قبل التنفيذ، ولا تُطلب كلمات مرور أو رموز تحقق أبداً.'
                  : 'Any sensitive or irreversible step is presented first before execution, and passwords or codes are never requested.'}
              </p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur p-4 md:p-5">
              <div className="flex items-center gap-2 mb-2">
                <Bot className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">{isRTL ? 'عبر فريق AI HUB' : 'Via AI HUB team'}</h3>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {isRTL
                  ? 'الدخول لحساباتك أو النشر أو الأتمتة داخل المنصات الخارجية تُبنى كحل مخصص — تواصل مع الفريق لبنائها لك.'
                  : 'Signing into your accounts, publishing, or cross-platform automation is built as a custom solution — contact the team.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Chat */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4 sm:px-5 md:px-6">
          {agents.length > 0 && (
            <div className="mx-auto max-w-4xl mb-4 flex flex-wrap gap-2">
              {[{ slug: '', name: 'General agent', name_ar: 'الوكيل العام' }, ...agents].map((a) => (
                <button
                  key={a.slug || 'general'}
                  type="button"
                  disabled={busy}
                  onClick={() => setSearchParams(a.slug ? { agent: a.slug } : {})}
                  className={`rounded-full border px-4 py-1.5 text-sm transition ${agentSlug === a.slug ? 'bg-primary text-primary-foreground border-primary' : 'bg-card/60 border-border/60 hover:border-primary/40'}`}
                >
                  {isRTL ? a.name_ar : a.name}
                </button>
              ))}
            </div>
          )}
          {activeAgent && (activeAgent.description_ar || activeAgent.description) && (
            <p className="mx-auto max-w-4xl mb-4 text-sm text-muted-foreground">{isRTL ? activeAgent.description_ar : activeAgent.description}</p>
          )}
          <div className="mx-auto max-w-4xl rounded-3xl border border-border/60 bg-card/50 backdrop-blur-xl overflow-hidden shadow-soft">
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-border/60 bg-card/80">
              <div className="flex items-center gap-2 min-w-0">
                <img src={agentLogo} alt="" width={28} height={28} className="w-7 h-7 rounded-lg bg-background" loading="lazy" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{activeAgent ? (isRTL ? activeAgent.name_ar : activeAgent.name) : isRTL ? 'وكيل AI HUB' : 'AI HUB Agent'}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {busy
                      ? isRTL ? 'يعمل الآن…' : 'Working…'
                      : isRTL ? 'جاهز لمساعدتك' : 'Ready to help'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                <Wrench className="w-3.5 h-3.5" />
                {activeAgent ? activeAgent.enabled_tools.length : 5} {isRTL ? 'أدوات نشطة' : 'active tools'}
              </div>
            </div>

            <div className="h-[520px] sm:h-[560px] md:h-[620px] flex flex-col">
              <Conversation className="flex-1">
                <ConversationContent className="px-4 sm:px-6">
                  {messages.length === 0 && !busy ? (
                    <ConversationEmptyState
                      icon={<img src={agentLogo} alt="" width={72} height={72} className="w-18 h-18 rounded-2xl" loading="lazy" />}
                      title={isRTL ? 'كيف يساعدك الوكيل اليوم؟' : 'How can the agent help you today?'}
                      description={isRTL ? 'اكتب مهمتك، وسيحللها ويقسّمها وينفّذ ما يمكن تنفيذه.' : 'Describe your task and the agent will break it down and execute what it can.'}
                    >
                      <div className="mt-6 grid sm:grid-cols-2 gap-2 w-full max-w-2xl">
                        {quickPrompts.map((prompt) => (
                          <button
                            key={prompt.en}
                            type="button"
                            disabled={busy}
                            onClick={() => handleSend({ text: prompt[isRTL ? 'ar' : 'en'] })}
                            className="text-start rounded-xl border border-border/60 bg-background/60 hover:bg-accent/10 hover:border-primary/40 px-4 py-3 text-sm text-foreground/90 transition disabled:opacity-50"
                          >
                            {prompt[isRTL ? 'ar' : 'en']}
                          </button>
                        ))}
                      </div>
                    </ConversationEmptyState>
                  ) : null}

                  {messages.map((message) => (
                    <Message key={message.id} from={message.role}>
                      <MessageContent>
                        {message.parts.map((part, index) => {
                          const key = `${message.id}-${index}`;
                          if (part.type === 'text') {
                            return part.text ? (
                              <MessageResponse key={key}>{part.text}</MessageResponse>
                            ) : null;
                          }
                          if (part.type.startsWith('tool-')) {
                            const toolName = part.type.replace('tool-', '');
                            const toolPart = part as unknown as ToolUIPart;
                            return (
                              <Tool key={key} defaultOpen={false}>
                                <ToolHeader
                                  type={toolPart.type}
                                  state={toolPart.state}
                                  title={renderToolTitle(toolName)}
                                />
                                <ToolContent>
                                  <ToolInput input={toolPart.input} />
                                  <ToolOutput output={toolPart.output} errorText={toolPart.errorText} />
                                </ToolContent>
                              </Tool>
                            );
                          }
                          return null;
                        })}
                      </MessageContent>
                    </Message>
                  ))}

                  {status === 'submitted' ? (
                    <Message from="assistant">
                      <MessageContent>
                        <Shimmer className="text-sm text-muted-foreground">
                          {isRTL ? 'يحلل طلبك وينفذ المهام…' : 'Analyzing your request and executing tasks…'}
                        </Shimmer>
                      </MessageContent>
                    </Message>
                  ) : null}

                  {error && status !== 'streaming' ? (
                    <Message from="assistant">
                      <MessageContent>
                        <p className="text-sm text-destructive">
                          {isRTL ? 'حدث خطأ في الاتصال بالوكيل. جرّب إعادة المحاولة.' : 'Something went wrong reaching the agent. Try again.'}
                        </p>
                      </MessageContent>
                    </Message>
                  ) : null}
                </ConversationContent>
                <ConversationScrollButton />
              </Conversation>

              <div className="border-t border-border/60 bg-card/80 p-3 sm:p-4">
                {missingInfoHint && !busy ? (
                  <p className="mb-2 text-xs text-amber-600 dark:text-amber-400">⚠️ {missingInfoHint}</p>
                ) : null}
                <PromptInput
                  onSubmit={(message) => handleSend(message)}
                  className="rounded-2xl border-border/60 bg-background/80"
                >
                  <PromptInputTextarea
                    placeholder={isRTL ? 'اكتب مهمتك… مثال: خطط لي إطلاق متجر إلكتروني وابحث لي عن المهارات الجاهزة' : 'Describe your task… e.g. plan my store launch and find ready-made skills'}
                    autoFocus
                    rows={2}
                    onChange={(e) => setDraft(e.currentTarget.value)}
                  />
                  <PromptInputFooter className="justify-end items-center gap-2">
                    <span className="text-[11px] text-muted-foreground me-auto hidden sm:block">
                      {isRTL ? 'لا تشارك كلمات المرور — لن يطلبها الوكيل أبداً' : 'Never share passwords — the agent will never ask'}
                    </span>
                    <PromptInputSubmit status={status} onStop={stop} disabled={status === 'error'} />
                  </PromptInputFooter>
                </PromptInput>
              </div>
            </div>
          </div>

          {/* Feature strip */}
          <div className="mx-auto max-w-4xl mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: Search, ar: 'بحث في كتالوج سجل', en: 'Skills catalog search' },
              { icon: FileSearch, ar: 'تفاصيل المهارة وخطواتها', en: 'Skill details & steps' },
              { icon: Globe, ar: 'قراءة صفحات الويب', en: 'Web page reading' },
              { icon: ListTree, ar: 'تقسيم المهام والتخطيط', en: 'Task breakdown & planning' },
            ].map(({ icon: Icon, ar, en }) => (
              <div key={en} className="flex items-center gap-2 rounded-xl border border-border/50 bg-card/40 px-3 py-2.5">
                <Icon className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs text-muted-foreground leading-snug">{isRTL ? ar : en}</span>
              </div>
            ))}
          </div>

          <p className="mx-auto max-w-4xl mt-4 text-xs text-muted-foreground text-center leading-relaxed">
            {isRTL
              ? 'محادثتك محفوظة تلقائياً وتظهر عند عودتك. الوكيل لا يطلب كلمات المرور ولا ينفذ إجراءات حساسة بدون تأكيدك.'
              : 'Your conversation is saved automatically and restored when you return. The agent never asks for passwords and never takes sensitive actions without your confirmation.'}
          </p>
        </div>
      </section>
    </div>
  );
};

export default AgentPage;
