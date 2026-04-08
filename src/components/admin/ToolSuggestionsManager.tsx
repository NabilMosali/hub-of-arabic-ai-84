import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Check, X, ExternalLink, Loader2 } from 'lucide-react';

const ToolSuggestionsManager = () => {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchSuggestions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tool_suggestions' as any)
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error) setSuggestions(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchSuggestions(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('tool_suggestions' as any)
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    
    if (!error) {
      toast({ title: `تم تحديث الحالة إلى ${status === 'approved' ? 'مقبول' : 'مرفوض'}` });
      fetchSuggestions();
    }
  };

  const deleteSuggestion = async (id: string) => {
    const { error } = await supabase.from('tool_suggestions' as any).delete().eq('id', id);
    if (!error) {
      toast({ title: 'تم الحذف بنجاح' });
      fetchSuggestions();
    }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      pending: { label: 'قيد المراجعة', variant: 'secondary' },
      approved: { label: 'مقبول', variant: 'default' },
      rejected: { label: 'مرفوض', variant: 'destructive' },
    };
    const s = map[status] || map.pending;
    return <Badge variant={s.variant}>{s.label}</Badge>;
  };

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>اقتراحات الأدوات ({suggestions.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {suggestions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">لا توجد اقتراحات حتى الآن</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الأداة</TableHead>
                  <TableHead>الرابط</TableHead>
                  <TableHead>التصنيف</TableHead>
                  <TableHead>المقترح</TableHead>
                  <TableHead>البريد</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suggestions.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.tool_name}</TableCell>
                    <TableCell>
                      <a href={s.tool_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                        <ExternalLink className="h-3 w-3" /> زيارة
                      </a>
                    </TableCell>
                    <TableCell>{s.category || '-'}</TableCell>
                    <TableCell>{s.suggested_by_name}</TableCell>
                    <TableCell className="text-xs">{s.suggested_by_email}</TableCell>
                    <TableCell>{statusBadge(s.status)}</TableCell>
                    <TableCell className="text-xs">{new Date(s.created_at).toLocaleDateString('ar')}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {s.status === 'pending' && (
                          <>
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600" onClick={() => updateStatus(s.id, 'approved')}>
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-red-600" onClick={() => updateStatus(s.id, 'rejected')}>
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteSuggestion(s.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ToolSuggestionsManager;
