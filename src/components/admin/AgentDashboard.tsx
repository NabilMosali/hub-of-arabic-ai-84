import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Activity, MessageSquare, Users, Wrench, RefreshCw, Trash2, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const db = supabase as any;

type Row = { id: string; user_id: string | null; session_key: string | null; role: string; parts: any[]; created_at: string };
type Convo = { key: string; isUser: boolean; rows: Row[]; last: string; firstText: string; tools: number };

const textOf = (parts: any[]) => (parts ?? []).filter((p) => p?.type === 'text').map((p) => p.text).join(' ').trim();
const toolCount = (parts: any[]) => (parts ?? []).filter((p) => typeof p?.type === 'string' && p.type.startsWith('tool-')).length;

const AgentDashboard: React.FC = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<Convo | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await db.from('ai_agent_messages').select('*').order('created_at', { ascending: false }).limit(1000);
    if (error) toast({ title: 'خطأ في التحميل', description: error.message, variant: 'destructive' });
    setRows(data ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const convos = useMemo<Convo[]>(() => {
    const map = new Map<string, Convo>();
    for (const r of rows) {
      const key = r.user_id ?? r.session_key ?? 'unknown';
      const c = map.get(key) ?? { key, isUser: !!r.user_id, rows: [], last: r.created_at, firstText: '', tools: 0 };
      c.rows.push(r);
      c.tools += toolCount(r.parts);
      if (r.created_at > c.last) c.last = r.created_at;
      map.set(key, c);
    }
    for (const c of map.values()) {
      c.rows.sort((a, b) => a.created_at.localeCompare(b.created_at));
      c.firstText = textOf(c.rows.find((r) => r.role === 'user')?.parts ?? []).slice(0, 120);
    }
    return [...map.values()].sort((a, b) => b.last.localeCompare(a.last));
  }, [rows]);

  const today = new Date().toISOString().slice(0, 10);
  const stats = [
    { label: 'إجمالي الرسائل', value: rows.length, icon: MessageSquare },
    { label: 'المحادثات', value: convos.length, icon: Users },
    { label: 'رسائل اليوم', value: rows.filter((r) => r.created_at.startsWith(today)).length, icon: Activity },
    { label: 'استدعاءات الأدوات', value: rows.reduce((s, r) => s + toolCount(r.parts), 0), icon: Wrench },
  ];

  const removeConvo = async (c: Convo) => {
    if (!confirm('حذف هذه المحادثة بالكامل؟')) return;
    const { error } = await db.from('ai_agent_messages').delete().in('id', c.rows.map((r) => r.id));
    if (error) return toast({ title: 'فشل الحذف', description: error.message, variant: 'destructive' });
    toast({ title: 'تم الحذف' });
    setView(null);
    load();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><Activity className="w-5 h-5" /> لوحة تحكم الوكيل</CardTitle>
        <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-2"><RefreshCw className="w-4 h-4" /> تحديث</Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border p-4">
              <s.icon className="w-5 h-5 text-primary mb-2" />
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold">أحدث المحادثات</h3>
          {!loading && convos.length === 0 && <p className="text-sm text-muted-foreground">لا توجد محادثات بعد.</p>}
          {convos.slice(0, 50).map((c) => (
            <div key={c.key} className="flex items-center justify-between gap-3 rounded-xl border p-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={c.isUser ? 'default' : 'secondary'}>{c.isUser ? 'مستخدم مسجل' : 'زائر'}</Badge>
                  <Badge variant="outline">{c.rows.length} رسالة</Badge>
                  {c.tools > 0 && <Badge variant="outline">{c.tools} أداة</Badge>}
                  <span className="text-xs text-muted-foreground">{new Date(c.last).toLocaleString('ar-SA')}</span>
                </div>
                <p className="text-sm truncate mt-1">{c.firstText || '—'}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="icon" variant="ghost" onClick={() => setView(c)}><Eye className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => removeConvo(c)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" dir="rtl">
          <DialogHeader><DialogTitle>تفاصيل المحادثة</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {view?.rows.map((r) => (
              <div key={r.id} className={`rounded-xl p-3 text-sm ${r.role === 'user' ? 'bg-primary/10' : 'bg-muted'}`}>
                <p className="text-xs text-muted-foreground mb-1">{r.role === 'user' ? 'المستخدم' : 'الوكيل'} · {new Date(r.created_at).toLocaleString('ar-SA')}</p>
                <p className="whitespace-pre-wrap">{textOf(r.parts) || (toolCount(r.parts) ? `(${toolCount(r.parts)} استدعاء أداة)` : '—')}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AgentDashboard;
