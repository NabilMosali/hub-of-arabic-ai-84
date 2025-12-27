import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Package, 
  RefreshCw, 
  Plus, 
  Edit, 
  Trash2, 
  Loader2, 
  CheckCircle, 
  XCircle,
  Clock,
  ExternalLink,
  History
} from 'lucide-react';
import { toast } from 'sonner';

interface PromptPack {
  id: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  source: string;
  source_url: string | null;
  version: string | null;
  prompts_count: number;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

interface SyncLog {
  id: string;
  source: string;
  status: string;
  new_records: number;
  updated_records: number;
  executed_at: string;
  notes: string | null;
}

const PromptPacksManager = () => {
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingPack, setEditingPack] = useState<PromptPack | null>(null);

  // Fetch prompt packs
  const { data: packs, isLoading } = useQuery({
    queryKey: ['admin-prompt-packs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prompt_packs')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as PromptPack[];
    }
  });

  // Fetch sync logs
  const { data: syncLogs, isLoading: loadingLogs } = useQuery({
    queryKey: ['prompt-pack-sync-logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prompt_pack_sync_logs')
        .select('*')
        .order('executed_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      return data as SyncLog[];
    }
  });

  // Sync mutation
  const syncMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('sync-prompt-packs');
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`تمت المزامنة: ${data.new_records} جديد، ${data.updated_records} محدث`);
      queryClient.invalidateQueries({ queryKey: ['admin-prompt-packs'] });
      queryClient.invalidateQueries({ queryKey: ['prompt-pack-sync-logs'] });
    },
    onError: (error: any) => {
      toast.error(`فشلت المزامنة: ${error.message}`);
    }
  });

  // Toggle publish mutation
  const togglePublishMutation = useMutation({
    mutationFn: async ({ id, published }: { id: string; published: boolean }) => {
      const { error } = await supabase
        .from('prompt_packs')
        .update({ published })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-prompt-packs'] });
      toast.success('تم تحديث الحالة');
    }
  });

  // Toggle featured mutation
  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, featured }: { id: string; featured: boolean }) => {
      const { error } = await supabase
        .from('prompt_packs')
        .update({ featured })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-prompt-packs'] });
      toast.success('تم تحديث الحالة');
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('prompt_packs')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-prompt-packs'] });
      toast.success('تم حذف الحزمة');
    }
  });

  // Add/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (pack: PromptPack) => {
      if (pack.id && editingPack) {
        const { error } = await supabase
          .from('prompt_packs')
          .update({
            title: pack.title,
            title_ar: pack.title_ar,
            description: pack.description,
            description_ar: pack.description_ar,
            source: pack.source,
            source_url: pack.source_url,
          })
          .eq('id', pack.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('prompt_packs')
          .insert({
            title: pack.title,
            title_ar: pack.title_ar,
            description: pack.description,
            description_ar: pack.description_ar,
            source: pack.source,
            source_url: pack.source_url,
            published: true,
            featured: false,
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-prompt-packs'] });
      setIsAddDialogOpen(false);
      setEditingPack(null);
      toast.success(editingPack ? 'تم تحديث الحزمة' : 'تم إضافة الحزمة');
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const pack: Partial<PromptPack> = {
      title: formData.get('title') as string,
      title_ar: formData.get('title_ar') as string,
      description: formData.get('description') as string,
      description_ar: formData.get('description_ar') as string,
      source: formData.get('source') as string || 'ai_hub',
      source_url: formData.get('source_url') as string || null,
      published: true,
      featured: false,
    };

    if (editingPack) {
      pack.id = editingPack.id;
    }

    saveMutation.mutate(pack as PromptPack);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-400"><CheckCircle className="h-3 w-3 mr-1" />مكتمل</Badge>;
      case 'failed':
        return <Badge className="bg-red-500/20 text-red-400"><XCircle className="h-3 w-3 mr-1" />فشل</Badge>;
      default:
        return <Badge className="bg-yellow-500/20 text-yellow-400"><Clock className="h-3 w-3 mr-1" />قيد التنفيذ</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="packs" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="packs" className="gap-2">
            <Package className="h-4 w-4" />
            Prompt Packs
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2">
            <History className="h-4 w-4" />
            سجل المزامنة
          </TabsTrigger>
        </TabsList>

        <TabsContent value="packs">
          {/* Actions */}
          <div className="flex flex-wrap gap-3 mb-6">
            <Button
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="gap-2"
            >
              {syncMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              مزامنة من OpenAI Academy
            </Button>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  إضافة حزمة يدوياً
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingPack ? 'تعديل الحزمة' : 'إضافة حزمة جديدة'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">العنوان (English)</Label>
                      <Input 
                        id="title" 
                        name="title" 
                        defaultValue={editingPack?.title}
                        required 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="title_ar">العنوان (العربية)</Label>
                      <Input 
                        id="title_ar" 
                        name="title_ar" 
                        defaultValue={editingPack?.title_ar}
                        required 
                        dir="rtl"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="description">الوصف (English)</Label>
                      <Textarea 
                        id="description" 
                        name="description" 
                        defaultValue={editingPack?.description || ''}
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description_ar">الوصف (العربية)</Label>
                      <Textarea 
                        id="description_ar" 
                        name="description_ar" 
                        defaultValue={editingPack?.description_ar || ''}
                        rows={3}
                        dir="rtl"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="source">المصدر</Label>
                      <Input 
                        id="source" 
                        name="source" 
                        defaultValue={editingPack?.source || 'ai_hub'}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="source_url">رابط المصدر</Label>
                      <Input 
                        id="source_url" 
                        name="source_url" 
                        defaultValue={editingPack?.source_url || ''}
                        type="url"
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => {
                      setIsAddDialogOpen(false);
                      setEditingPack(null);
                    }}>
                      إلغاء
                    </Button>
                    <Button type="submit" disabled={saveMutation.isPending}>
                      {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      {editingPack ? 'تحديث' : 'إضافة'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Packs Table */}
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>العنوان</TableHead>
                      <TableHead>المصدر</TableHead>
                      <TableHead>الأوامر</TableHead>
                      <TableHead>منشور</TableHead>
                      <TableHead>مميز</TableHead>
                      <TableHead>التاريخ</TableHead>
                      <TableHead>إجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : packs?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          لا توجد حزم أوامر
                        </TableCell>
                      </TableRow>
                    ) : (
                      packs?.map(pack => (
                        <TableRow key={pack.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{pack.title_ar}</p>
                              <p className="text-xs text-muted-foreground">{pack.title}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{pack.source}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{pack.prompts_count}</Badge>
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={pack.published}
                              onCheckedChange={(checked) => 
                                togglePublishMutation.mutate({ id: pack.id, published: checked })
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={pack.featured}
                              onCheckedChange={(checked) => 
                                toggleFeaturedMutation.mutate({ id: pack.id, featured: checked })
                              }
                            />
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(pack.created_at)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingPack(pack);
                                  setIsAddDialogOpen(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {pack.source_url && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => window.open(pack.source_url!, '_blank')}
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive"
                                onClick={() => {
                                  if (confirm('هل أنت متأكد من حذف هذه الحزمة؟')) {
                                    deleteMutation.mutate(pack.id);
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                سجل عمليات المزامنة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>المصدر</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>جديد</TableHead>
                      <TableHead>محدث</TableHead>
                      <TableHead>التاريخ</TableHead>
                      <TableHead>ملاحظات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingLogs ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : syncLogs?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          لا توجد عمليات مزامنة سابقة
                        </TableCell>
                      </TableRow>
                    ) : (
                      syncLogs?.map(log => (
                        <TableRow key={log.id}>
                          <TableCell>
                            <Badge variant="outline">{log.source}</Badge>
                          </TableCell>
                          <TableCell>{getStatusBadge(log.status)}</TableCell>
                          <TableCell>
                            <Badge className="bg-green-500/20 text-green-400">
                              +{log.new_records}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-blue-500/20 text-blue-400">
                              ↻{log.updated_records}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(log.executed_at)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                            {log.notes}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PromptPacksManager;