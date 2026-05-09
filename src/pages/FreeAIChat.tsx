import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import jsPDF from 'jspdf';
import {
  Send, Plus, Trash2, Download, Maximize2, Minimize2, MessageSquare,
  Bot, Sparkles, FileText, FileDown, Loader2, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type Role = 'user' | 'assistant';
interface Msg { role: Role; content: string }
interface Conversation {
  id: string;
  title: string;
  model: string;
  messages: Msg[];
  createdAt: number;
}

const MODELS: { id: string; label: string; tag: string }[] = [
  { id: 'chatgpt', label: 'ChatGPT', tag: 'GPT-5 mini' },
  { id: 'gemini', label: 'Gemini', tag: '2.5 Flash' },
  { id: 'claude', label: 'Claude', tag: 'Pro' },
  { id: 'deepseek', label: 'DeepSeek', tag: 'Fast' },
  { id: 'grok', label: 'xAI: Grok', tag: 'Fast' },
  { id: 'perplexity', label: 'Perplexity', tag: 'Fast' },
  { id: 'meta', label: 'Meta AI', tag: 'Fast' },
  { id: 'qwen', label: 'Qwen', tag: 'Fast' },
];

const STORAGE_KEY = 'free-ai-chat:conversations';
const SUPABASE_URL = 'https://ytipvfrlsmazamdyfidk.supabase.co';

const newId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const FreeAIChat: React.FC = () => {
  const { isRTL } = useLanguage();
  const L = (ar: string, en: string) => (isRTL ? ar : en);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeModel, setActiveModel] = useState<string>('chatgpt');
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [consent, setConsent] = useState<boolean>(() => localStorage.getItem('free-ai-chat:consent') === '1');
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Conversation[];
        setConversations(parsed);
        if (parsed.length > 0) {
          setActiveId(parsed[0].id);
          setActiveModel(parsed[0].model);
        }
      }
    } catch {}
  }, []);

  // persist
  useEffect(() => {
    if (conversations.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  // autoscroll
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  });

  const active = useMemo(
    () => conversations.find(c => c.id === activeId) || null,
    [conversations, activeId]
  );

  // SEO
  useEffect(() => {
    document.title = L('محادثة AI مجانية بدون تسجيل | AI HUB', 'Free AI Chat – No Login | AI HUB');
    const desc = L(
      'محادثة AI مجانية وغير محدودة بدون تسجيل: ChatGPT، Gemini، Claude، DeepSeek، Grok، Perplexity وأكثر.',
      'Unlimited free AI chat with no login: ChatGPT, Gemini, Claude, DeepSeek, Grok, Perplexity and more.'
    );
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'description'); document.head.appendChild(m); }
    m.setAttribute('content', desc);
  }, [isRTL]);

  const ensureConversation = (model: string): Conversation => {
    if (active && active.model === model) return active;
    const conv: Conversation = {
      id: newId(),
      title: L('محادثة جديدة', 'New Chat'),
      model,
      messages: [],
      createdAt: Date.now(),
    };
    setConversations(prev => [conv, ...prev]);
    setActiveId(conv.id);
    return conv;
  };

  const newChat = () => {
    const conv: Conversation = {
      id: newId(),
      title: L('محادثة جديدة', 'New Chat'),
      model: activeModel,
      messages: [],
      createdAt: Date.now(),
    };
    setConversations(prev => [conv, ...prev]);
    setActiveId(conv.id);
  };

  const deleteChat = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const acceptConsent = () => {
    localStorage.setItem('free-ai-chat:consent', '1');
    setConsent(true);
  };

  const send = async () => {
    if (!input.trim() || isStreaming) return;
    if (!consent) { toast.error(L('يرجى الموافقة على الشروط أولاً', 'Please accept terms first')); return; }

    const text = input.trim();
    setInput('');
    let conv = active;
    if (!conv || conv.model !== activeModel) conv = ensureConversation(activeModel);

    const userMsg: Msg = { role: 'user', content: text };
    const newMsgs = [...conv.messages, userMsg, { role: 'assistant' as Role, content: '' }];
    const convId = conv.id;
    const titleAuto = conv.messages.length === 0 ? text.slice(0, 40) : conv.title;

    setConversations(prev => prev.map(c =>
      c.id === convId ? { ...c, messages: newMsgs, title: titleAuto } : c
    ));

    setIsStreaming(true);
    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/free-ai-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ac.signal,
        body: JSON.stringify({
          model: activeModel,
          messages: [...conv.messages, userMsg].map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Error' }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let acc = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith('data:')) continue;
          const data = t.slice(5).trim();
          if (data === '[DONE]') continue;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              acc += delta;
              setConversations(prev => prev.map(c => {
                if (c.id !== convId) return c;
                const ms = [...c.messages];
                ms[ms.length - 1] = { role: 'assistant', content: acc };
                return { ...c, messages: ms };
              }));
            }
          } catch {}
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        toast.error(e.message || L('حدث خطأ', 'An error occurred'));
        setConversations(prev => prev.map(c => {
          if (c.id !== convId) return c;
          const ms = [...c.messages];
          if (ms[ms.length - 1]?.role === 'assistant' && !ms[ms.length - 1].content) ms.pop();
          return { ...c, messages: ms };
        }));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const stopStream = () => abortRef.current?.abort();

  const exportTxt = () => {
    if (!active) return;
    const text = active.messages.map(m => `${m.role === 'user' ? 'You' : 'AI'}:\n${m.content}\n`).join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${active.title || 'chat'}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    if (!active) return;
    const doc = new jsPDF();
    let y = 14;
    doc.setFontSize(14);
    doc.text(active.title || 'AI Chat', 14, y); y += 10;
    doc.setFontSize(10);
    active.messages.forEach(m => {
      const label = m.role === 'user' ? 'You:' : 'AI:';
      doc.setFont('helvetica', 'bold'); doc.text(label, 14, y); y += 6;
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(m.content, 180);
      lines.forEach((ln: string) => {
        if (y > 280) { doc.addPage(); y = 14; }
        doc.text(ln, 14, y); y += 5;
      });
      y += 4;
    });
    doc.save(`${active.title || 'chat'}.pdf`);
  };

  const Sidebar = (
    <aside className="w-full md:w-72 shrink-0 border-r border-border bg-card/50 flex flex-col">
      <div className="p-3 border-b border-border">
        <Button onClick={newChat} className="w-full ai-button-primary">
          <Plus className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" />
          {L('محادثة جديدة', 'New Chat')}
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {conversations.length === 0 && (
            <p className="text-xs text-muted-foreground px-3 py-4 text-center">
              {L('لا توجد محادثات بعد', 'No conversations yet')}
            </p>
          )}
          {conversations.map(c => (
            <div
              key={c.id}
              className={cn(
                'group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm hover:bg-muted',
                activeId === c.id && 'bg-muted'
              )}
              onClick={() => { setActiveId(c.id); setActiveModel(c.model); }}
            >
              <MessageSquare className="w-4 h-4 shrink-0 text-muted-foreground" />
              <span className="truncate flex-1">{c.title}</span>
              <button
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                onClick={(e) => { e.stopPropagation(); deleteChat(c.id); }}
                aria-label="delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </aside>
  );

  const ChatBody = (
    <div className="flex-1 flex flex-col min-w-0 bg-background">
      {/* Model tabs */}
      <div className="border-b border-border px-2 md:px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {MODELS.map(m => (
          <button
            key={m.id}
            onClick={() => { setActiveModel(m.id); }}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs whitespace-nowrap border transition',
              activeModel === m.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-muted/50 text-muted-foreground border-border hover:bg-muted'
            )}
          >
            {m.label}
          </button>
        ))}
        <div className="ml-auto rtl:mr-auto rtl:ml-0 flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" disabled={!active || active.messages.length === 0}>
                <Download className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={exportTxt}><FileText className="w-4 h-4 mr-2" /> TXT</DropdownMenuItem>
              <DropdownMenuItem onClick={exportPdf}><FileDown className="w-4 h-4 mr-2" /> PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="sm" onClick={() => setFullscreen(f => !f)}>
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 md:px-6 py-4">
        {(!active || active.messages.length === 0) ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {L('كيف يمكنني مساعدتك اليوم؟', 'How can I help you today?')}
            </h2>
            <p className="text-muted-foreground text-sm">
              {L(
                `تحدث مع ${MODELS.find(m => m.id === activeModel)?.label} مجاناً وبدون تسجيل`,
                `Chat with ${MODELS.find(m => m.id === activeModel)?.label} for free, no login required`
              )}
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-4">
            {active.messages.map((m, i) => (
              <div key={i} className={cn('flex gap-3', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div
                  className={cn(
                    'rounded-2xl px-4 py-3 max-w-[85%] text-sm leading-relaxed',
                    m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                  )}
                >
                  {m.role === 'assistant' ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-pre:my-2">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content || '…'}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </div>
            ))}
            {isStreaming && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="w-3 h-3 animate-spin" />
                {L('يكتب...', 'Typing...')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border p-3 md:p-4">
        {!consent ? (
          <div className="max-w-3xl mx-auto rounded-xl border border-border bg-muted/40 p-4 text-center">
            <p className="text-sm mb-3">
              {L(
                'قبل بدء المحادثة، يرجى الموافقة على شروط الاستخدام وسياسة الخصوصية.',
                'Before starting, please agree to our Terms of Service and Privacy Policy.'
              )}
            </p>
            <Button onClick={acceptConsent} className="ai-button-primary">
              <Check className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" />
              {L('أوافق', 'I Agree')}
            </Button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
              }}
              placeholder={L('اكتب رسالتك هنا...', 'Type your message...')}
              className="resize-none min-h-[52px] max-h-40"
              rows={1}
            />
            {isStreaming ? (
              <Button onClick={stopStream} variant="destructive" size="lg">
                {L('إيقاف', 'Stop')}
              </Button>
            ) : (
              <Button onClick={send} disabled={!input.trim()} size="lg" className="ai-button-primary">
                <Send className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
        <p className="text-[11px] text-muted-foreground text-center mt-2">
          {L('قد يرتكب الذكاء الاصطناعي أخطاء. تحقق من المعلومات الهامة.', 'AI may make mistakes. Verify important info.')}
        </p>
      </div>
    </div>
  );

  const ChatShell = (
    <div className="flex flex-col md:flex-row h-full bg-card rounded-2xl overflow-hidden border border-border shadow-elegant">
      {Sidebar}
      {ChatBody}
    </div>
  );

  return (
    <div className="min-h-screen pt-16 md:pt-20 pb-10">
      {/* Hero */}
      <section className="py-8 md:py-12 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {L('مجاني • غير محدود • بدون تسجيل', 'Free • Unlimited • No Login')}
          </div>
          <h1 className="heading-xl mb-3">
            {L('محادثة AI مجانية وغير محدودة', 'Free & Unlimited AI Chat')}
          </h1>
          <p className="text-muted-foreground">
            {L(
              'تحدث مع ChatGPT, Gemini, Claude, DeepSeek, Grok وأكثر مجاناً وبدون تسجيل.',
              'Chat with ChatGPT, Gemini, Claude, DeepSeek, Grok and more — free, no signup.'
            )}
          </p>
        </div>
      </section>

      <section className="container mx-auto px-2 md:px-4 mt-4 md:mt-6">
        <div className="h-[70vh] md:h-[78vh]">
          {ChatShell}
        </div>
      </section>

      {/* Fullscreen modal */}
      <Dialog open={fullscreen} onOpenChange={setFullscreen}>
        <DialogContent className="max-w-[100vw] w-screen h-screen p-0 rounded-none border-0 sm:rounded-none">
          <div className="h-full w-full">{ChatShell}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FreeAIChat;
