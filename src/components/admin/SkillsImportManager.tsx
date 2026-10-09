import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Download, Store } from 'lucide-react';

const db = supabase as any;

const SkillsImportManager = () => {
  const { toast } = useToast();
  const [count, setCount] = useState(0);
  const [logs, setLogs] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { count } = await db.from('skills').select('id', { count: 'exact', head: true });
    setCount(count ?? 0);
    const { data } = await db.from('skill_import_logs').select('*').order('created_at', { ascending: false }).limit(8);
    setLogs(data ?? []);
  };
  useEffect(() => { load(); }, []);

  const run = async () => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke('import-skills', { body: { pages: 2 } });
    setBusy(false);
    if (error || data?.errors?.length) toast({ title: 'تعذّر الاستيراد بالكامل', description: error?.message || data.errors.join('\n'), variant: 'destructive' });
    else toast({ title: `تم استيراد ${data.upserted} مهارة`, description: `الصفحات ${data.start}–${data.end}` });
    load();
  };

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Store className="w-5 h-5" />متجر المهارات</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm">المهارات المخزنة: <b>{count.toLocaleString()}</b> — المصدر: skillmds.dev (مرتبة بالنجوم).</p>
        <Button onClick={run} disabled={busy} className="gap-2">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          استيراد 100 مهارة تالية
        </Button>
        <div className="text-xs space-y-1 text-muted-foreground">
          {logs.map((l) => (
            <div key={l.id}>{new Date(l.created_at).toLocaleString('ar')} · صفحات {l.start_page}–{l.end_page} · {l.upserted} · {l.status}{l.errors ? ` · ${l.errors}` : ''}</div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
export default SkillsImportManager;
