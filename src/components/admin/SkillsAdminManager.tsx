import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import occupations from '@/data/skillOccupations.json';

const db = supabase as any;
const OCC = (occupations as [string, number][]).map(([o]) => o).sort();
const label = (o: string) => o.replace(/-\d{6}$/, '').replace(/-/g, ' ');
const empty = { id: '', name: '', description: '', author: 'AI HUB', occupation: '', tags: '', content: '', github_url: '', published: true };

const SkillsAdminManager = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [src, setSrc] = useState('custom');
  const [occ, setOcc] = useState('all');
  const [form, setForm] = useState<typeof empty | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    let qy = db.from('skills').select('id,name,description,author,occupation,tags,content,github_url,published,source,stars').order('updated_at', { ascending: false }).limit(100);
    if (src !== 'all') qy = src === 'custom' ? qy.eq('source', 'custom') : qy.neq('source', 'custom');
    if (occ !== 'all') qy = qy.eq('occupation', occ);
    const term = q.replace(/[%,()]/g, ' ').trim();
    if (term) qy = qy.or(`name.ilike.%${term}%,description.ilike.%${term}%`);
    const { data, error } = await qy;
    if (error) toast({ title: 'خطأ', description: error.message, variant: 'destructive' });
    setRows(data ?? []);
  };
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [q, src, occ]);

  const save = async () => {
    if (!form || !form.name.trim()) return toast({ title: 'الاسم مطلوب', variant: 'destructive' });
    setSaving(true);
    const row = {
      name: form.name.trim().slice(0, 200), description: form.description.trim() || null, author: form.author.trim() || null,
      occupation: form.occupation || null, content: form.content || null, github_url: form.github_url.trim() || null,
      tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean), published: form.published,
      source_updated_at: new Date().toISOString(),
    };
    const { error } = form.id
      ? await db.from('skills').update(row).eq('id', form.id)
      : await db.from('skills').insert({ ...row, source: 'custom', external_id: `custom-${crypto.randomUUID()}` });
    setSaving(false);
    if (error) return toast({ title: 'تعذّر الحفظ', description: error.message, variant: 'destructive' });
    toast({ title: 'تم الحفظ' }); setForm(null); load();
  };

  const del = async (id: string) => {
    if (!confirm('حذف هذه المهارة نهائياً؟')) return;
    const { error } = await db.from('skills').delete().eq('id', id);
    if (error) toast({ title: 'تعذّر الحذف', description: error.message, variant: 'destructive' }); else load();
  };

  const edit = (r: any) => setForm({ id: r.id, name: r.name ?? '', description: r.description ?? '', author: r.author ?? '', occupation: r.occupation ?? '',
    tags: (r.tags ?? []).join(', '), content: r.content ?? '', github_url: r.github_url ?? '', published: r.published });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>إدارة المهارات</CardTitle>
        <Button onClick={() => setForm({ ...empty })} className="gap-2"><Plus className="w-4 h-4" />إضافة مهارة</Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col md:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} className="ps-9" placeholder="بحث…" />
          </div>
          <Select value={src} onValueChange={setSrc}>
            <SelectTrigger className="md:w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="custom">مهاراتي الخاصة</SelectItem>
              <SelectItem value="github">من GitHub</SelectItem>
              <SelectItem value="all">الكل</SelectItem>
            </SelectContent>
          </Select>
          <Select value={occ} onValueChange={setOcc}>
            <SelectTrigger className="md:w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل التصنيفات</SelectItem>
              {OCC.map((o) => <SelectItem key={o} value={o} className="capitalize">{label(o)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="divide-y border rounded-lg">
          {rows.map((r) => (
            <div key={r.id} className="p-3 flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate" dir="auto">{r.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {r.source === 'custom' ? 'خاصة' : 'GitHub'} · {r.occupation ? label(r.occupation) : 'بدون تصنيف'}
                </p>
              </div>
              {!r.published && <Badge variant="secondary">مخفية</Badge>}
              <Button size="icon" variant="ghost" onClick={() => edit(r)}><Pencil className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => del(r.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
            </div>
          ))}
          {!rows.length && <p className="p-6 text-center text-sm text-muted-foreground">لا توجد مهارات</p>}
        </div>
      </CardContent>

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader><DialogTitle>{form?.id ? 'تعديل مهارة' : 'مهارة جديدة'}</DialogTitle></DialogHeader>
          {form && (
            <div className="space-y-3">
              <Input placeholder="اسم المهارة *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Textarea placeholder="الوصف" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div className="grid md:grid-cols-2 gap-3">
                <Input placeholder="المؤلف" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
                <Select value={form.occupation || 'none'} onValueChange={(v) => setForm({ ...form, occupation: v === 'none' ? '' : v })}>
                  <SelectTrigger><SelectValue placeholder="التصنيف" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون تصنيف</SelectItem>
                    {OCC.map((o) => <SelectItem key={o} value={o} className="capitalize">{label(o)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Input placeholder="وسوم مفصولة بفواصل" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
              <Input placeholder="رابط GitHub (اختياري)" dir="ltr" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
              <Textarea placeholder="محتوى SKILL.md" dir="ltr" className="font-mono text-xs min-h-[220px]" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              <label className="flex items-center gap-2 text-sm"><Switch checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} />منشورة في المتجر</label>
              <Button onClick={save} disabled={saving} className="w-full">{saving ? 'جارٍ الحفظ…' : 'حفظ'}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};
export default SkillsAdminManager;
