import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Pencil, Plus, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';

type Kind = 'courses' | 'news' | 'articles' | 'services';
const KINDS: { id: Kind; label: string }[] = [
  { id: 'courses', label: 'التدريبات' },
  { id: 'news', label: 'الأخبار' },
  { id: 'articles', label: 'المقالات' },
  { id: 'services', label: 'الخدمات' },
];

const emptyService = { title: '', title_ar: '', description: '', description_ar: '', image: '', link: '', display_order: 0, published: true };

const db = supabase as any;

export default function ContentHubManager({ onOpenEditor }: { onOpenEditor: (tab: string) => void }) {
  const [kind, setKind] = useState<Kind>('courses');
  const [status, setStatus] = useState<'all' | 'published' | 'hidden'>('all');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await db.from(kind).select('id,title,title_ar,published,created_at' + (kind === 'services' ? ',description,description_ar,image,link,display_order' : '')).order('created_at', { ascending: false }).limit(500);
    if (error) toast.error(error.message);
    setRows(data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, [kind]);

  const togglePublished = async (r: any) => {
    const { error } = await db.from(kind).update({ published: !r.published }).eq('id', r.id);
    if (error) return toast.error(error.message);
    setRows(rows.map((x) => (x.id === r.id ? { ...x, published: !r.published } : x)));
    toast.success(!r.published ? 'تم النشر' : 'تم التعطيل');
  };

  const remove = async (r: any) => {
    if (!confirm(`حذف "${r.title_ar || r.title}"؟`)) return;
    const { error } = await db.from(kind).delete().eq('id', r.id);
    if (error) return toast.error(error.message);
    setRows(rows.filter((x) => x.id !== r.id));
    toast.success('تم الحذف');
  };

  const saveService = async () => {
    if (!editing.title_ar || !editing.title) return toast.error('العنوان بالعربية والإنجليزية مطلوب');
    setSaving(true);
    const { id, created_at, ...payload } = editing;
    const res = id ? await db.from('services').update(payload).eq('id', id) : await db.from('services').insert(payload);
    setSaving(false);
    if (res.error) return toast.error(res.error.message);
    toast.success(id ? 'تم التعديل' : 'تمت الإضافة');
    setEditing(null);
    load();
  };

  const filtered = rows.filter((r) =>
    (status === 'all' || (status === 'published' ? r.published : !r.published)) &&
    (`${r.title} ${r.title_ar}`.toLowerCase().includes(q.toLowerCase()))
  );
  const pub = rows.filter((r) => r.published).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>إدارة محتوى الموقع</CardTitle>
        <p className="text-sm text-muted-foreground">التدريبات، الأخبار، المقالات، والخدمات — نشر وتعطيل وتعديل وحذف من مكان واحد.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <Button key={k.id} size="sm" variant={kind === k.id ? 'default' : 'outline'} onClick={() => setKind(k.id)}>{k.label}</Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'published', 'hidden'] as const).map((s) => (
            <Button key={s} size="sm" variant={status === s ? 'secondary' : 'ghost'} onClick={() => setStatus(s)}>
              {s === 'all' ? `الكل (${rows.length})` : s === 'published' ? `منشور (${pub})` : `معطّل (${rows.length - pub})`}
            </Button>
          ))}
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pr-9" placeholder="بحث بالعنوان..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Button size="sm" onClick={() => (kind === 'services' ? setEditing({ ...emptyService }) : onOpenEditor(kind))}>
            <Plus className="h-4 w-4 ml-1" /> إضافة
          </Button>
        </div>

        {loading ? (
          <div className="py-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">لا توجد عناصر.</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {filtered.map((r) => (
              <div key={r.id} className="flex items-center gap-3 p-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{r.title_ar || r.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.title}</p>
                </div>
                <Badge variant={r.published ? 'default' : 'outline'}>{r.published ? 'منشور' : 'معطّل'}</Badge>
                <Switch aria-label="نشر" checked={!!r.published} onCheckedChange={() => togglePublished(r)} />
                <Button size="icon" variant="ghost" aria-label="تعديل" onClick={() => (kind === 'services' ? setEditing({ ...r }) : onOpenEditor(kind))}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" aria-label="حذف" onClick={() => remove(r)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-xl" dir="rtl">
          <DialogHeader><DialogTitle>{editing?.id ? 'تعديل خدمة' : 'إضافة خدمة'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>العنوان (عربي)</Label><Input value={editing.title_ar} onChange={(e) => setEditing({ ...editing, title_ar: e.target.value })} /></div>
                <div><Label>Title (EN)</Label><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
              </div>
              <div><Label>الوصف (عربي)</Label><Textarea value={editing.description_ar || ''} onChange={(e) => setEditing({ ...editing, description_ar: e.target.value })} /></div>
              <div><Label>Description (EN)</Label><Textarea value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>رابط الصورة</Label><Input value={editing.image || ''} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></div>
                <div><Label>رابط الصفحة</Label><Input value={editing.link || ''} placeholder="/contact" onChange={(e) => setEditing({ ...editing, link: e.target.value })} /></div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><Label>الترتيب</Label><Input type="number" className="w-24" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} /></div>
                <div className="flex items-center gap-2"><Label>منشورة</Label><Switch checked={editing.published} onCheckedChange={(v) => setEditing({ ...editing, published: v })} /></div>
              </div>
              <Button onClick={saveService} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin ml-2" />}حفظ</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
