import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTeamMembers } from '@/hooks/useTeamMembers';
import { teamMemberSchema, emptyTeamMember, type TeamMemberInput, type TeamMember } from '@/lib/teamMember';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import ImageUploader from '@/components/admin/ImageUploader';
import { Plus, Pencil, Trash2, Loader2, Users } from 'lucide-react';

export default function TeamMembersManager() {
  const { isRTL } = useLanguage();
  const local = (ar: string, en: string) => isRTL ? ar : en;
  const { data: members = [], isLoading, error: loadError, refetch } = useTeamMembers(true);
  const cache = useQueryClient();
  const [editing, setEditing] = useState<(TeamMemberInput & { id?: string }) | null>(null);
  const [deleting, setDeleting] = useState<TeamMember | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const update = (key: keyof TeamMemberInput, value: string | number | boolean) => setEditing(prev => prev ? { ...prev, [key]: value } : null);
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    const parsed = teamMemberSchema.safeParse(editing);
    if (!parsed.success) { setError(local('راجع الأسماء والمسميات المطلوبة وصحة البريد والروابط والترتيب.', 'Check required names, job titles, email, links and order.')); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...parsed.data, name: parsed.data.name ?? '', name_ar: parsed.data.name_ar ?? '', title: parsed.data.title ?? '', title_ar: parsed.data.title_ar ?? '' };
      const result = editing.id ? await supabase.from('team_members').update(payload).eq('id', editing.id).select('id').single() : await supabase.from('team_members').insert(payload).select('id').single();
      if (result.error) throw result.error;
      await cache.invalidateQueries({ queryKey: ['team-members'] }); setEditing(null);
    } catch (err) { setError(err instanceof Error ? err.message : local('تعذر الحفظ. تحقق من صلاحياتك.', 'Save failed. Check your permissions.')); }
    finally { setSaving(false); }
  };
  const remove = async () => {
    if (!deleting) return;
    setSaving(true); setError('');
    try {
      const { error } = await supabase.from('team_members').delete().eq('id', deleting.id).select('id').single();
      if (error) throw error;
      await cache.invalidateQueries({ queryKey: ['team-members'] }); setDeleting(null);
    } catch { setError(local('تعذر حذف العضو.', 'Could not delete member.')); }
    finally { setSaving(false); }
  };
  const fields: { key: 'name_ar' | 'name' | 'title_ar' | 'title' | 'email' | 'linkedin' | 'twitter' | 'facebook'; ar: string; en: string; required?: boolean }[] = [
    { key: 'name_ar', ar: 'الاسم بالعربية', en: 'Arabic name', required: true }, { key: 'name', ar: 'الاسم بالإنجليزية', en: 'English name', required: true },
    { key: 'title_ar', ar: 'المسمى بالعربية', en: 'Arabic job title', required: true }, { key: 'title', ar: 'المسمى بالإنجليزية', en: 'English job title', required: true },
    { key: 'email', ar: 'البريد الإلكتروني', en: 'Email' }, { key: 'linkedin', ar: 'رابط LinkedIn', en: 'LinkedIn URL' },
    { key: 'twitter', ar: 'رابط X', en: 'X URL' }, { key: 'facebook', ar: 'رابط Facebook', en: 'Facebook URL' },
  ];
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-lg font-semibold"><Users className="h-5 w-5" />{local('أعضاء فريق العمل', 'Team members')}</h2><Button onClick={() => { setError(''); setEditing({ ...emptyTeamMember, display_order: members.length }); }}><Plus className="h-4 w-4" />{local('إضافة عضو', 'Add member')}</Button></div>
    {isLoading && <Loader2 className="h-6 w-6 animate-spin" />}
    {loadError && <div role="alert" className="text-destructive">{local('تعذر تحميل الفريق', 'Could not load team')}<Button variant="link" onClick={() => refetch()}>{local('إعادة المحاولة', 'Retry')}</Button></div>}
    {!isLoading && !loadError && !members.length && <p className="py-8 text-muted-foreground">{local('لا يوجد أعضاء بعد.', 'No team members yet.')}</p>}
    <div className="divide-y divide-border border-y border-border">{members.map(member => <div key={member.id} className="flex flex-wrap items-center gap-4 py-4">
      <div className="min-w-0 flex-1"><p className="font-semibold">{isRTL ? member.name_ar : member.name}</p><p className="text-sm text-muted-foreground">{isRTL ? member.title_ar : member.title}</p></div>
      <Badge variant={member.published ? 'default' : 'outline'}>{member.published ? local('منشور', 'Published') : local('مخفي', 'Hidden')}</Badge><span className="text-sm text-muted-foreground">#{member.display_order}</span>
      <Button variant="outline" size="icon" title={local('تعديل العضو', 'Edit member')} aria-label={local('تعديل العضو', 'Edit member')} onClick={() => { setError(''); setEditing(member); }}><Pencil className="h-4 w-4" /></Button>
      <Button variant="outline" size="icon" title={local('حذف العضو', 'Delete member')} aria-label={local('حذف العضو', 'Delete member')} onClick={() => { setError(''); setDeleting(member); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
    </div>)}</div>
    <Dialog open={Boolean(editing)} onOpenChange={open => { if (!open && !saving) setEditing(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl" dir={isRTL ? 'rtl' : 'ltr'}><DialogHeader><DialogTitle>{local(editing?.id ? 'تعديل عضو الفريق' : 'إضافة عضو الفريق', editing?.id ? 'Edit team member' : 'Add team member')}</DialogTitle><DialogDescription>{local('فريق AI HUB', 'AI HUB team')}</DialogDescription></DialogHeader>
    {editing && <form onSubmit={save} className="space-y-4" noValidate><div className="grid gap-4 sm:grid-cols-2">{fields.map(field => <div key={field.key} className="space-y-2"><Label htmlFor={`team-${field.key}`}>{local(field.ar, field.en)}{field.required ? ' *' : ''}</Label><Input id={`team-${field.key}`} value={editing[field.key]} required={field.required} maxLength={field.key.includes('title') ? 150 : field.required ? 100 : field.key === 'email' ? 255 : 2000} dir={field.key.endsWith('_ar') ? 'rtl' : 'ltr'} onChange={e => update(field.key, e.target.value)} /></div>)}</div>
    <div className="space-y-2"><Label htmlFor="team-description-ar">{local('نبذة بالعربية', 'Arabic biography')}</Label><Textarea id="team-description-ar" maxLength={2000} value={editing.description_ar} onChange={e => update('description_ar', e.target.value)} /></div>
    <div className="space-y-2"><Label htmlFor="team-description">{local('نبذة بالإنجليزية', 'English biography')}</Label><Textarea id="team-description" dir="ltr" maxLength={2000} value={editing.description} onChange={e => update('description', e.target.value)} /></div>
    <ImageUploader label={local('صورة العضو', 'Member photo')} folder="team" value={editing.image} onChange={value => update('image', value)} />
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="team-order">{local('ترتيب العرض', 'Display order')}</Label><Input id="team-order" type="number" min={0} max={10000} value={editing.display_order} onChange={e => update('display_order', Number(e.target.value))} /></div><div className="flex items-center gap-3"><Switch id="team-published" checked={editing.published} onCheckedChange={value => update('published', value)} /><Label htmlFor="team-published">{local('إظهار في صفحة من نحن', 'Show on About page')}</Label></div></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}<div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={saving} onClick={() => setEditing(null)}>{local('إلغاء', 'Cancel')}</Button><Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}{local('حفظ العضو', 'Save member')}</Button></div></form>}</DialogContent></Dialog>
    <Dialog open={Boolean(deleting)} onOpenChange={open => { if (!open && !saving) setDeleting(null); }}><DialogContent dir={isRTL ? 'rtl' : 'ltr'}><DialogHeader><DialogTitle>{local('حذف عضو الفريق؟', 'Delete team member?')}</DialogTitle><DialogDescription>{deleting ? (isRTL ? deleting.name_ar : deleting.name) : ''}</DialogDescription></DialogHeader>{error && <p role="alert" className="text-destructive">{error}</p>}<div className="flex justify-end gap-2"><Button variant="outline" disabled={saving} onClick={() => setDeleting(null)}>{local('إلغاء', 'Cancel')}</Button><Button variant="destructive" disabled={saving} onClick={remove}>{local('حذف', 'Delete')}</Button></div></DialogContent></Dialog>
  </div>;
}