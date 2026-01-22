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
import { Progress } from '@/components/ui/progress';
import { Plus, Edit, Trash2, Newspaper, TrendingUp, Zap, RefreshCw, Languages, CheckCircle2, AlertCircle, Clock, Image, Globe, Download } from 'lucide-react';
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

interface OperationStatus {
  isRunning: boolean;
  progress: number;
  message: string;
  type: 'fetch' | 'translate' | 'scrape' | 'import' | null;
  results: {
    total?: number;
    success?: number;
    errors?: number;
    newItems?: number;
    translated?: number;
    imagesUpdated?: number;
    scraped?: number;
    deleted?: number;
  };
}

const NewsManager = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [operationStatus, setOperationStatus] = useState<OperationStatus>({
    isRunning: false,
    progress: 0,
    message: '',
    type: null,
    results: {}
  });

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
    setOperationStatus({
      isRunning: true,
      progress: 10,
      message: 'جاري الاتصال بالمصادر الدولية...',
      type: 'fetch',
      results: {}
    });

    try {
      setOperationStatus(prev => ({ ...prev, progress: 30, message: 'جاري جلب الأخبار من RSS feeds...' }));
      
      const { data, error } = await supabase.functions.invoke('fetch-ai-news');
      
      if (error) throw error;
      
      setOperationStatus(prev => ({ 
        ...prev, 
        progress: 80, 
        message: 'جاري حفظ الأخبار في قاعدة البيانات...' 
      }));

      await fetchNews();

      setOperationStatus({
        isRunning: false,
        progress: 100,
        message: 'تم بنجاح!',
        type: 'fetch',
        results: {
          newItems: data?.newsCount || 0,
          total: data?.totalFetched || 0
        }
      });

      toast.success(`تم جلب ${data?.newsCount || 0} خبر جديد`);

      setTimeout(() => {
        setOperationStatus(prev => ({ ...prev, progress: 0, type: null }));
      }, 5000);

    } catch (error) {
      console.error('Error refreshing news:', error);
      setOperationStatus({
        isRunning: false,
        progress: 0,
        message: 'حدث خطأ!',
        type: null,
        results: { errors: 1 }
      });
      toast.error('حدث خطأ أثناء تحديث الأخبار');
    }
  };

  const handleRetranslateNews = async () => {
    setOperationStatus({
      isRunning: true,
      progress: 10,
      message: 'جاري فحص الأخبار التي تحتاج ترجمة...',
      type: 'translate',
      results: {}
    });

    try {
      setOperationStatus(prev => ({ ...prev, progress: 30, message: 'جاري ترجمة العناوين والملخصات...' }));
      
      const { data, error } = await supabase.functions.invoke('retranslate-news');
      
      if (error) throw error;
      
      setOperationStatus(prev => ({ 
        ...prev, 
        progress: 80, 
        message: 'جاري تحديث الصور...' 
      }));

      await fetchNews();

      setOperationStatus({
        isRunning: false,
        progress: 100,
        message: 'تم بنجاح!',
        type: 'translate',
        results: {
          total: data?.totalChecked || 0,
          translated: data?.translatedCount || 0,
          imagesUpdated: data?.imagesUpdated || 0,
          errors: data?.errors?.length || 0
        }
      });

      toast.success(`تم ترجمة ${data?.translatedCount || 0} خبر من أصل ${data?.totalChecked || 0}`);

      if (data?.errors && data.errors.length > 0) {
        toast.warning(`حدثت ${data.errors.length} أخطاء أثناء الترجمة`);
      }

      setTimeout(() => {
        setOperationStatus(prev => ({ ...prev, progress: 0, type: null }));
      }, 5000);

    } catch (error) {
      console.error('Error retranslating news:', error);
      setOperationStatus({
        isRunning: false,
        progress: 0,
        message: 'حدث خطأ!',
        type: null,
        results: { errors: 1 }
      });
      toast.error('حدث خطأ أثناء إعادة الترجمة');
    }
  };

  const handleFetchRSSNews = async () => {
    setOperationStatus({
      isRunning: true,
      progress: 10,
      message: 'جاري جلب أخبار AI من مصادر عالمية...',
      type: 'scrape',
      results: {}
    });

    try {
      setOperationStatus(prev => ({ ...prev, progress: 30, message: 'جاري سحب الأخبار وترجمتها...' }));
      
      const { data, error } = await supabase.functions.invoke('fetch-ai-news-rss', {
        body: { maxArticles: 15, translate: true, uploadImages: true }
      });
      
      if (error) throw error;
      
      setOperationStatus(prev => ({ 
        ...prev, 
        progress: 80, 
        message: 'جاري حفظ الأخبار...' 
      }));

      await fetchNews();

      setOperationStatus({
        isRunning: false,
        progress: 100,
        message: 'تم بنجاح!',
        type: 'scrape',
        results: {
          scraped: data?.scraped || 0,
          translated: data?.translated || 0,
          imagesUpdated: data?.imagesUploaded || 0,
          errors: data?.errors?.length || 0
        }
      });

      toast.success(`تم جلب ${data?.scraped || 0} خبر جديد`);

      setTimeout(() => {
        setOperationStatus(prev => ({ ...prev, progress: 0, type: null }));
      }, 5000);

    } catch (error: any) {
      console.error('Error fetching RSS news:', error);
      setOperationStatus({
        isRunning: false,
        progress: 0,
        message: error.message || 'حدث خطأ!',
        type: null,
        results: { errors: 1 }
      });
      toast.error('حدث خطأ أثناء جلب الأخبار');
    }
  };

  const handleImportAinewsarabia = async () => {
    if (!confirm('⚠️ تحذير: سيتم حذف جميع الأخبار الحالية واستيراد الأخبار من ainewsarabia.com. هل أنت متأكد؟')) {
      return;
    }

    setOperationStatus({
      isRunning: true,
      progress: 5,
      message: 'جاري تجهيز الاستيراد من ainewsarabia.com...',
      type: 'import',
      results: {}
    });

    try {
      setOperationStatus(prev => ({ ...prev, progress: 10, message: 'جاري حذف الأخبار القديمة...' }));
      
      const { data, error } = await supabase.functions.invoke('import-ainewsarabia', {
        body: { 
          deleteExisting: true, 
          maxArticles: 100, 
          translate: true, 
          uploadImages: true 
        }
      });
      
      if (error) throw error;
      
      setOperationStatus(prev => ({ 
        ...prev, 
        progress: 90, 
        message: 'جاري تحديث قاعدة البيانات...' 
      }));

      await fetchNews();

      setOperationStatus({
        isRunning: false,
        progress: 100,
        message: 'تم الاستيراد بنجاح!',
        type: 'import',
        results: {
          deleted: data?.deleted || 0,
          scraped: data?.scraped || 0,
          translated: data?.translated || 0,
          imagesUpdated: data?.imagesUploaded || 0,
          errors: data?.errors?.length || 0
        }
      });

      toast.success(data?.message || `تم استيراد ${data?.scraped || 0} خبر`);

      setTimeout(() => {
        setOperationStatus(prev => ({ ...prev, progress: 0, type: null }));
      }, 10000);

    } catch (error: any) {
      console.error('Error importing from ainewsarabia:', error);
      setOperationStatus({
        isRunning: false,
        progress: 0,
        message: error.message || 'حدث خطأ!',
        type: null,
        results: { errors: 1 }
      });
      toast.error('حدث خطأ أثناء الاستيراد');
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
      <CardHeader className="space-y-4">
        <div className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Newspaper className="h-5 w-5" />
            إدارة الأخبار
            <Badge variant="secondary" className="mr-2">{news.length} خبر</Badge>
          </CardTitle>
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant="destructive" 
              onClick={handleImportAinewsarabia} 
              disabled={operationStatus.isRunning}
              className="bg-gradient-to-r from-red-600 to-orange-500"
            >
              <Globe className={`h-4 w-4 ml-2 ${operationStatus.type === 'import' && operationStatus.isRunning ? 'animate-spin' : ''}`} />
              {operationStatus.type === 'import' && operationStatus.isRunning ? 'جاري الاستيراد...' : 'استيراد ainewsarabia'}
            </Button>
            <Button 
              variant="default" 
              onClick={handleFetchRSSNews} 
              disabled={operationStatus.isRunning}
              className="bg-gradient-to-r from-green-600 to-green-500"
            >
              <Download className={`h-4 w-4 ml-2 ${operationStatus.type === 'scrape' && operationStatus.isRunning ? 'animate-spin' : ''}`} />
              {operationStatus.type === 'scrape' && operationStatus.isRunning ? 'جاري الجلب...' : 'جلب أخبار AI'}
            </Button>
            <Button 
              variant="outline" 
              onClick={handleRetranslateNews} 
              disabled={operationStatus.isRunning}
              className="relative"
            >
              <Languages className={`h-4 w-4 ml-2 ${operationStatus.type === 'translate' && operationStatus.isRunning ? 'animate-pulse' : ''}`} />
              {operationStatus.type === 'translate' && operationStatus.isRunning ? 'جاري الترجمة...' : 'ترجمة + صور'}
            </Button>
            <Button 
              variant="outline" 
              onClick={handleRefreshNews} 
              disabled={operationStatus.isRunning}
            >
              <RefreshCw className={`h-4 w-4 ml-2 ${operationStatus.type === 'fetch' && operationStatus.isRunning ? 'animate-spin' : ''}`} />
              {operationStatus.type === 'fetch' && operationStatus.isRunning ? 'جاري الجلب...' : 'جلب RSS قديم'}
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
        </div>

        {/* Progress Status Panel */}
        {(operationStatus.isRunning || operationStatus.progress === 100) && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-3 border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {operationStatus.isRunning ? (
                  <Clock className="h-4 w-4 text-primary animate-pulse" />
                ) : operationStatus.results.errors ? (
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                )}
                <span className="font-medium text-sm">{operationStatus.message}</span>
              </div>
              <Badge variant={operationStatus.isRunning ? "secondary" : "default"}>
                {operationStatus.progress}%
              </Badge>
            </div>
            
            <Progress value={operationStatus.progress} className="h-2" />
            
            {/* Results Summary */}
            {!operationStatus.isRunning && operationStatus.progress === 100 && (
              <div className="flex flex-wrap gap-3 text-xs">
                {operationStatus.type === 'fetch' && (
                  <>
                    <Badge variant="outline" className="bg-green-500/10">
                      <CheckCircle2 className="h-3 w-3 ml-1" />
                      {operationStatus.results.newItems} خبر جديد
                    </Badge>
                  </>
                )}
                {operationStatus.type === 'translate' && (
                  <>
                    <Badge variant="outline" className="bg-blue-500/10">
                      <Languages className="h-3 w-3 ml-1" />
                      {operationStatus.results.translated} مترجم
                    </Badge>
                    <Badge variant="outline" className="bg-purple-500/10">
                      <Image className="h-3 w-3 ml-1" />
                      {operationStatus.results.imagesUpdated || 0} صورة محدثة
                    </Badge>
                    {operationStatus.results.errors ? (
                      <Badge variant="outline" className="bg-yellow-500/10">
                        <AlertCircle className="h-3 w-3 ml-1" />
                        {operationStatus.results.errors} أخطاء
                      </Badge>
                    ) : null}
                  </>
                )}
                {operationStatus.type === 'scrape' && (
                  <>
                    <Badge variant="outline" className="bg-green-500/10">
                      <Download className="h-3 w-3 ml-1" />
                      {operationStatus.results.scraped} خبر محفوظ
                    </Badge>
                    <Badge variant="outline" className="bg-blue-500/10">
                      <Languages className="h-3 w-3 ml-1" />
                      {operationStatus.results.translated} مترجم
                    </Badge>
                    <Badge variant="outline" className="bg-purple-500/10">
                      <Image className="h-3 w-3 ml-1" />
                      {operationStatus.results.imagesUpdated || 0} صورة مرفوعة
                    </Badge>
                    {operationStatus.results.errors ? (
                      <Badge variant="outline" className="bg-yellow-500/10">
                        <AlertCircle className="h-3 w-3 ml-1" />
                        {operationStatus.results.errors} أخطاء
                      </Badge>
                    ) : null}
                  </>
                )}
                {operationStatus.type === 'import' && (
                  <>
                    <Badge variant="outline" className="bg-red-500/10">
                      <Trash2 className="h-3 w-3 ml-1" />
                      {operationStatus.results.deleted || 0} خبر محذوف
                    </Badge>
                    <Badge variant="outline" className="bg-green-500/10">
                      <Download className="h-3 w-3 ml-1" />
                      {operationStatus.results.scraped} خبر مستورد
                    </Badge>
                    <Badge variant="outline" className="bg-blue-500/10">
                      <Languages className="h-3 w-3 ml-1" />
                      {operationStatus.results.translated} مترجم
                    </Badge>
                    <Badge variant="outline" className="bg-purple-500/10">
                      <Image className="h-3 w-3 ml-1" />
                      {operationStatus.results.imagesUpdated || 0} صورة مرفوعة
                    </Badge>
                    {operationStatus.results.errors ? (
                      <Badge variant="outline" className="bg-yellow-500/10">
                        <AlertCircle className="h-3 w-3 ml-1" />
                        {operationStatus.results.errors} أخطاء
                      </Badge>
                    ) : null}
                  </>
                )}
              </div>
            )}
          </div>
        )}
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
