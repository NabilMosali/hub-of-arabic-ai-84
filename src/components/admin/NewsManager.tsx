import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Newspaper, TrendingUp, Zap, RefreshCw, Languages } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface NewsItem {
  id: string;
  title: string;
  title_ar: string;
  content: string | null;
  content_ar: string | null;
  summary: string | null;
  summary_ar: string | null;
  source: string;
  url: string | null;
  image: string | null;
  category: string;
  published: boolean;
  trending: boolean;
  urgent: boolean;
  created_at: string;
}

const NewsManager = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [translating, setTranslating] = useState(false);

  const fetchNews = async () => {
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setNews(data || []);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleRefreshNews = async () => {
    setRefreshing(true);
    try {
      const { data, error } = await supabase.functions.invoke('fetch-ai-news');
      if (error) throw error;
      toast.success(`تم جلب ${data.newsCount} خبر جديد`);
      await fetchNews();
    } catch (error) {
      console.error('Error refreshing news:', error);
      toast.error('حدث خطأ أثناء تحديث الأخبار');
    } finally {
      setRefreshing(false);
    }
  };

  const handleRetranslateNews = async () => {
    setTranslating(true);
    try {
      const { data, error } = await supabase.functions.invoke('retranslate-news');
      if (error) throw error;
      toast.success(`تم ترجمة ${data.translatedCount} خبر من أصل ${data.totalChecked}`);
      if (data.errors && data.errors.length > 0) {
        toast.warning(`حدثت ${data.errors.length} أخطاء أثناء الترجمة`);
      }
      await fetchNews();
    } catch (error) {
      console.error('Error retranslating news:', error);
      toast.error('حدث خطأ أثناء إعادة الترجمة');
    } finally {
      setTranslating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newsData = {
      title: formData.get('title') as string,
      title_ar: formData.get('title_ar') as string,
      content: formData.get('content') as string,
      content_ar: formData.get('content_ar') as string,
      summary: formData.get('summary') as string,
      summary_ar: formData.get('summary_ar') as string,
      source: formData.get('source') as string,
      url: formData.get('url') as string,
      image: formData.get('image') as string,
      category: formData.get('category') as string,
      published: formData.get('published') === 'true',
      trending: formData.get('trending') === 'true',
      urgent: formData.get('urgent') === 'true',
    };

    try {
      if (editingNews) {
        const { error } = await supabase
          .from('news')
          .update(newsData)
          .eq('id', editingNews.id);
        if (error) throw error;
        toast.success('تم تحديث الخبر بنجاح');
      } else {
        const { error } = await supabase
          .from('news')
          .insert(newsData);
        if (error) throw error;
        toast.success('تم إضافة الخبر بنجاح');
      }
      
      setIsDialogOpen(false);
      setEditingNews(null);
      fetchNews();
    } catch (error) {
      console.error('Error saving news:', error);
      toast.error('حدث خطأ أثناء حفظ الخبر');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الخبر؟')) return;
    
    try {
      const { error } = await supabase.from('news').delete().eq('id', id);
      if (error) throw error;
      toast.success('تم حذف الخبر بنجاح');
      fetchNews();
    } catch (error) {
      console.error('Error deleting news:', error);
      toast.error('حدث خطأ أثناء حذف الخبر');
    }
  };

  const handleTogglePublished = async (id: string, currentValue: boolean) => {
    try {
      const { error } = await supabase
        .from('news')
        .update({ published: !currentValue })
        .eq('id', id);
      if (error) throw error;
      fetchNews();
    } catch (error) {
      console.error('Error updating news:', error);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Newspaper className="h-5 w-5" />
          إدارة الأخبار
        </CardTitle>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleRetranslateNews} 
            disabled={translating}
          >
            <Languages className={`h-4 w-4 ml-2 ${translating ? 'animate-pulse' : ''}`} />
            {translating ? 'جاري الترجمة...' : 'إعادة ترجمة الأخبار'}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleRefreshNews} 
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 ml-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'جاري التحديث...' : 'جلب أخبار جديدة'}
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingNews(null)}>
                <Plus className="h-4 w-4 ml-2" />
                إضافة خبر
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingNews ? 'تعديل الخبر' : 'إضافة خبر جديد'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">العنوان (English)</Label>
                    <Input 
                      id="title" 
                      name="title" 
                      defaultValue={editingNews?.title || ''} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_ar">العنوان (عربي)</Label>
                    <Input 
                      id="title_ar" 
                      name="title_ar" 
                      defaultValue={editingNews?.title_ar || ''} 
                      required 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="summary">الملخص (English)</Label>
                    <Textarea 
                      id="summary" 
                      name="summary" 
                      defaultValue={editingNews?.summary || ''} 
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="summary_ar">الملخص (عربي)</Label>
                    <Textarea 
                      id="summary_ar" 
                      name="summary_ar" 
                      defaultValue={editingNews?.summary_ar || ''} 
                      rows={2}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="content">المحتوى (English)</Label>
                    <Textarea 
                      id="content" 
                      name="content" 
                      defaultValue={editingNews?.content || ''} 
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content_ar">المحتوى (عربي)</Label>
                    <Textarea 
                      id="content_ar" 
                      name="content_ar" 
                      defaultValue={editingNews?.content_ar || ''} 
                      rows={4}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="source">المصدر</Label>
                    <Input 
                      id="source" 
                      name="source" 
                      defaultValue={editingNews?.source || ''} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">الفئة</Label>
                    <Input 
                      id="category" 
                      name="category" 
                      defaultValue={editingNews?.category || ''} 
                      required 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="url">الرابط</Label>
                    <Input 
                      id="url" 
                      name="url" 
                      type="url"
                      defaultValue={editingNews?.url || ''} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="image">رابط الصورة</Label>
                    <Input 
                      id="image" 
                      name="image" 
                      type="url"
                      defaultValue={editingNews?.image || ''} 
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Switch 
                      id="published" 
                      name="published" 
                      defaultChecked={editingNews?.published ?? true}
                      onCheckedChange={(checked) => {
                        const input = document.getElementById('published') as HTMLInputElement;
                        input.value = checked ? 'true' : 'false';
                      }}
                    />
                    <input type="hidden" name="published" id="published" defaultValue={editingNews?.published ? 'true' : 'false'} />
                    <Label htmlFor="published">منشور</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch 
                      id="trending" 
                      name="trending" 
                      defaultChecked={editingNews?.trending ?? false}
                      onCheckedChange={(checked) => {
                        const input = document.getElementById('trending-hidden') as HTMLInputElement;
                        input.value = checked ? 'true' : 'false';
                      }}
                    />
                    <input type="hidden" name="trending" id="trending-hidden" defaultValue={editingNews?.trending ? 'true' : 'false'} />
                    <Label htmlFor="trending">رائج</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch 
                      id="urgent" 
                      name="urgent" 
                      defaultChecked={editingNews?.urgent ?? false}
                      onCheckedChange={(checked) => {
                        const input = document.getElementById('urgent-hidden') as HTMLInputElement;
                        input.value = checked ? 'true' : 'false';
                      }}
                    />
                    <input type="hidden" name="urgent" id="urgent-hidden" defaultValue={editingNews?.urgent ? 'true' : 'false'} />
                    <Label htmlFor="urgent">عاجل</Label>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    إلغاء
                  </Button>
                  <Button type="submit">
                    {editingNews ? 'تحديث' : 'إضافة'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">جاري التحميل...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>العنوان</TableHead>
                <TableHead>المصدر</TableHead>
                <TableHead>الفئة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {news.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    {item.title_ar || item.title}
                  </TableCell>
                  <TableCell>{item.source}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{item.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {item.published ? (
                        <Badge variant="default">منشور</Badge>
                      ) : (
                        <Badge variant="secondary">مسودة</Badge>
                      )}
                      {item.trending && (
                        <Badge variant="outline" className="text-yellow-600">
                          <TrendingUp className="h-3 w-3" />
                        </Badge>
                      )}
                      {item.urgent && (
                        <Badge variant="destructive">
                          <Zap className="h-3 w-3" />
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(item.created_at).toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingNews(item);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default NewsManager;
