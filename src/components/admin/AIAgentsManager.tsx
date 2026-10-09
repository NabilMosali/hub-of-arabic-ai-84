import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Bot, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const db = supabase as any;

export const AGENT_TOOLS = [
  { id: 'search_skills', label: 'البحث في كتالوج المهارات' },
  { id: 'get_skill', label: 'تفاصيل المهارة' },
  { id: 'list_categories', label: 'استعراض التصنيفات' },
  { id: 'list_tools', label: 'استعراض الأدوات' },
  { id: 'read_webpage', label: 'قراءة صفحات الويب' },
];

type Agent = {
  id?: string;
  slug: string;
  name: string;
  name_ar: string;
  description: string | null;
  description_ar: string | null;
  system_prompt: string | null;
  enabled_tools: string[];
  quick_prompts: { ar: string; en: string }[];
  image: string | null;
  published: boolean;
  display_order: number;
};

const empty: Agent = {
  slug: '', name: '', name_ar: '', description: '', description_ar: '', system_prompt: '',
  enabled_tools: AGENT_TOOLS.map((t) => t.id), quick_prompts: [], image: '', published: true, display_order: 0,
};

const AIAgentsManager: React.FC = () => {
  const { toast } = useToast();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [editing, setEditing] = useState<Agent | null>(null);
  const [promptsText, setPromptsText] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data, error } = await db.from('ai_agents').select('*').order('display_order');
    if (error) toast({ title: 'خطأ في التحميل', description: error.message, variant: 'destructive' });
    setAgents(data ?? []);
  };
  useEffect(() => { load(); }, []);

  const open = (a: Agent) => {
    setEditing({ ...a });
    setPromptsText((a.quick_prompts ?? []).map((p) => `${p.ar} | ${p.en}`).join('\n'));
  };

  const save = async () => {
    if (!editing) return;
    const slug = editing.slug.trim().toLowerCase();
    if (!/^[a-z0-9-]{1,64}$/.test(slug) || !editing.name.trim() || !editing.name_ar.trim()) {
      toast({ title: 'بيانات ناقصة', description: 'المعرّف (حروف إنجليزية صغيرة وأرقام و-) والاسمان مطلوبة', variant: 'destructive' });
      return;
    }
    const quick_prompts = promptsText.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
      const [ar, en] = l.split('|').map((x) => x.trim());
      return { ar, en: en || ar };
    });
    const { id, ...rest } = editing;
    const payload = { ...rest, slug, quick_prompts };
    setSaving(true);
    const { error } = id ? await db.from('ai_agents').update(payload).eq('id', id) : await db.from('ai_agents').insert(payload);
    setSaving(false);
    if (error) return toast({ title: 'فشل الحفظ', description: error.message, variant: 'destructive' });
    toast({ title: 'تم الحفظ' });
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('حذف هذا الوكيل؟')) return;
    const { error } = await db.from('ai_agents').delete().eq('id', id);
    if (error) return toast({ title: 'فشل الحذف', description: error.message, variant: 'destructive' });
    load();
  };

  const toggleTool = (tid: string) => {
    if (!editing) return;
    const has = editing.enabled_tools.includes(tid);
    setEditing({ ...editing, enabled_tools: has ? editing.enabled_tools.filter((t) => t !== tid) : [...editing.enabled_tools, tid] });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><Bot className="w-5 h-5" /> وكلاء الذكاء الاصطناعي</CardTitle>
        <Button onClick={() => open(empty)} className="gap-2"><Plus className="w-4 h-4" /> وكيل جديد</Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {agents.length === 0 && <p className="text-muted-foreground text-sm">لا يوجد وكلاء بعد. الوكيل العام يعمل دائماً.</p>}
        {agents.map((a) => (
          <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl border p-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold">{a.name_ar} <span className="text-muted-foreground text-sm">/ {a.name}</span></p>
                <Badge variant={a.published ? 'default' : 'secondary'}>{a.published ? 'منشور' : 'مخفي'}</Badge>
                <Badge variant="outline">{a.enabled_tools.length} أدوات</Badge>
              </div>
              <p className="text-xs text-muted-foreground truncate">/services/ai-agent?agent={a.slug}</p>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button size="icon" variant="ghost" onClick={() => window.open(`/services/ai-agent?agent=${a.slug}`, '_blank')}><ExternalLink className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => open(a)}><Edit className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => remove(a.id!)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader><DialogTitle>{editing?.id ? 'تعديل وكيل' : 'وكيل جديد'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>الاسم بالعربية *</Label><Input value={editing.name_ar} onChange={(e) => setEditing({ ...editing, name_ar: e.target.value })} /></div>
                <div><Label>الاسم بالإنجليزية *</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
                <div><Label>المعرّف (slug) *</Label><Input dir="ltr" placeholder="marketing-agent" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></div>
                <div><Label>الترتيب</Label><Input type="number" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) || 0 })} /></div>
              </div>
              <div><Label>الوصف بالعربية</Label><Textarea rows={2} value={editing.description_ar ?? ''} onChange={(e) => setEditing({ ...editing, description_ar: e.target.value })} /></div>
              <div><Label>الوصف بالإنجليزية</Label><Textarea rows={2} value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
              <div><Label>تعليمات التخصص (System Prompt)</Label><Textarea rows={5} placeholder="مثال: أنت خبير تسويق رقمي متخصص في الحملات الإعلانية..." value={editing.system_prompt ?? ''} onChange={(e) => setEditing({ ...editing, system_prompt: e.target.value })} /></div>
              <div>
                <Label>الأدوات المفعّلة</Label>
                <div className="grid sm:grid-cols-2 gap-2 mt-2">
                  {AGENT_TOOLS.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 text-sm rounded-lg border p-2 cursor-pointer">
                      <Checkbox checked={editing.enabled_tools.includes(t.id)} onCheckedChange={() => toggleTool(t.id)} />
                      {t.label}
                    </label>
                  ))}
                </div>
              </div>
              <div><Label>اقتراحات سريعة (سطر لكل اقتراح: عربي | English)</Label><Textarea rows={4} value={promptsText} onChange={(e) => setPromptsText(e.target.value)} /></div>
              <div><Label>رابط صورة (اختياري)</Label><Input dir="ltr" value={editing.image ?? ''} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></div>
              <div className="flex items-center gap-2"><Switch checked={editing.published} onCheckedChange={(v) => setEditing({ ...editing, published: v })} /><Label>منشور</Label></div>
              <Button onClick={save} disabled={saving} className="w-full">{saving ? 'جارٍ الحفظ…' : 'حفظ'}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AIAgentsManager;
