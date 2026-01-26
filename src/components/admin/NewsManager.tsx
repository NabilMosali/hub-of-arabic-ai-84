import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Plus, Edit, Trash2, Newspaper, Globe, Sparkles, Languages, 
  Image, Download, CheckCircle2, AlertCircle, Clock, Eye, 
  TrendingUp, Zap, FileText, Calendar, ExternalLink
} from 'lucide-react';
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
  results: {
    total?: number;
    success?: number;
    errors?: number;
    newItems?: number;
    translated?: number;
    imagesUpdated?: number;
    scraped?: number;
    deleted?: number;
    rewritten?: number;
  };
}

interface ImportOptions {
  smartRewrite: boolean;
  translateToEnglish: boolean;
  uploadImages: boolean;
  maxArticles: number;
  deleteExisting: boolean;
}

const NewsManager = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [importOptions, setImportOptions] = useState<ImportOptions>({
    smartRewrite: true,
    translateToEnglish: true,
    uploadImages: true,
    maxArticles: 20,
    deleteExisting: false
  });
  const [operationStatus, setOperationStatus] = useState<OperationStatus>({
    isRunning: false,
    progress: 0,
    message: '',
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

  const handleDeleteAllNews = async () => {
    try {
      // Delete all news one by one since we can't use raw SQL
      for (const item of news) {
        await supabase.from('news').delete().eq('id', item.id);
      }
      await fetchNews();
      toast.success('تم حذف جميع الأخبار');
    } catch (error) {
      console.error('Error deleting all news:', error);
      toast.error('حدث خطأ أثناء حذف الأخبار');
    }
  };

  const handleImportNews = async () => {
    setIsImportDialogOpen(false);
    
    if (importOptions.deleteExisting) {
      const confirmed = confirm('⚠️ تحذير: سيتم حذف جميع الأخبار الحالية. هل أنت متأكد؟');
      if (!confirmed) return;
    }

    setOperationStatus({
      isRunning: true,
      progress: 10,
      message: 'جاري تجهيز الاستيراد من ainewsarabia.com...',
      results: {}
    });

    try {
      setOperationStatus(prev => ({ 
        ...prev, 
        progress: 20, 
        message: importOptions.smartRewrite 
          ? 'جاري جلب الأخبار وإعادة صياغتها بالذكاء الاصطناعي...' 
          : 'جاري جلب الأخبار العربية...' 
      }));
      
      const { data, error } = await supabase.functions.invoke('import-ainewsarabia', {
        body: { 
          deleteExisting: importOptions.deleteExisting, 
          maxArticles: importOptions.maxArticles, 
          smartRewrite: importOptions.smartRewrite,
          translate: importOptions.translateToEnglish, 
          uploadImages: importOptions.uploadImages 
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
        results: {
          deleted: data?.deleted || 0,
          scraped: data?.scraped || 0,
          rewritten: data?.rewritten || 0,
          translated: data?.translated || 0,
          imagesUpdated: data?.imagesUploaded || 0,
          errors: data?.errors?.length || 0
        }
      });

      toast.success(data?.message || `تم استيراد ${data?.scraped || 0} خبر`);

      setTimeout(() => {
        setOperationStatus(prev => ({ ...prev, progress: 0 }));
      }, 8000);

    } catch (error: any) {
      console.error('Error importing:', error);
      setOperationStatus({
        isRunning: false,
        progress: 0,
        message: error.message || 'حدث خطأ!',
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
      source: formData.get('source') as string || 'manual',
      url: formData.get('url') as string,
      image: formData.get('image') as string,
      category: formData.get('category') as string || 'general',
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
      
      setIsAddDialogOpen(false);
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

  const handleEdit = (item: NewsItem) => {
    setEditingNews(item);
    setIsAddDialogOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Stats
  const publishedCount = news.filter(n => n.published).length;
  const trendingCount = news.filter(n => n.trending).length;
  const urgentCount = news.filter(n => n.urgent).length;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Newspaper className="h-6 w-6 text-primary" />
            </div>
            إدارة الأخبار
          </h2>
          <p className="text-muted-foreground mt-1">
            استورد الأخبار من المصادر العربية أو أضف أخباراً يدوياً
          </p>
        </div>
        
        <div className="flex gap-3">
          {/* Import Button */}
          <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="lg"
                disabled={operationStatus.isRunning}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg"
              >
                <Globe className={`h-5 w-5 ml-2 ${operationStatus.isRunning ? 'animate-spin' : ''}`} />
                استيراد الأخبار العربية
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <Globe className="h-6 w-6 text-primary" />
                  استيراد الأخبار العربية
                </DialogTitle>
                <DialogDescription>
                  استيراد أحدث أخبار الذكاء الاصطناعي من المصادر العربية
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-5 py-4">
                {/* Smart Rewrite Option */}
                <div className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                  <Checkbox 
                    id="smartRewrite" 
                    checked={importOptions.smartRewrite}
                    onCheckedChange={(checked) => 
                      setImportOptions(prev => ({ ...prev, smartRewrite: checked as boolean }))
                    }
                  />
                  <div className="flex-1">
                    <label htmlFor="smartRewrite" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-yellow-500" />
                      إعادة الصياغة الذكية
                    </label>
                    <p className="text-xs text-muted-foreground mt-1">
                      إنشاء محتوى حصري باستخدام الذكاء الاصطناعي
                    </p>
                  </div>
                </div>

                {/* Translate to English Option */}
                <div className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                  <Checkbox 
                    id="translateToEnglish" 
                    checked={importOptions.translateToEnglish}
                    onCheckedChange={(checked) => 
                      setImportOptions(prev => ({ ...prev, translateToEnglish: checked as boolean }))
                    }
                  />
                  <div className="flex-1">
                    <label htmlFor="translateToEnglish" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                      <Languages className="h-4 w-4 text-blue-500" />
                      الترجمة للإنجليزية
                    </label>
                    <p className="text-xs text-muted-foreground mt-1">
                      إنشاء نسخة إنجليزية لكل خبر
                    </p>
                  </div>
                </div>

                {/* Upload Images Option */}
                <div className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                  <Checkbox 
                    id="uploadImages" 
                    checked={importOptions.uploadImages}
                    onCheckedChange={(checked) => 
                      setImportOptions(prev => ({ ...prev, uploadImages: checked as boolean }))
                    }
                  />
                  <div className="flex-1">
                    <label htmlFor="uploadImages" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                      <Image className="h-4 w-4 text-purple-500" />
                      رفع الصور محلياً
                    </label>
                    <p className="text-xs text-muted-foreground mt-1">
                      حفظ الصور في السيرفر لضمان الاستقرار
                    </p>
                  </div>
                </div>

                {/* Delete Existing Option */}
                <div className="flex items-start gap-3 p-3 rounded-lg border border-destructive/30 bg-destructive/5 hover:bg-destructive/10 transition-colors">
                  <Checkbox 
                    id="deleteExisting" 
                    checked={importOptions.deleteExisting}
                    onCheckedChange={(checked) => 
                      setImportOptions(prev => ({ ...prev, deleteExisting: checked as boolean }))
                    }
                  />
                  <div className="flex-1">
                    <label htmlFor="deleteExisting" className="text-sm font-medium cursor-pointer flex items-center gap-2 text-destructive">
                      <Trash2 className="h-4 w-4" />
                      حذف الأخبار القديمة أولاً
                    </label>
                    <p className="text-xs text-muted-foreground mt-1">
                      حذف جميع الأخبار الحالية قبل الاستيراد
                    </p>
                  </div>
                </div>

                {/* Max Articles Input */}
                <div className="space-y-2">
                  <Label htmlFor="maxArticles" className="flex items-center gap-2">
                    <Download className="h-4 w-4 text-muted-foreground" />
                    عدد المقالات للاستيراد
                  </Label>
                  <Input 
                    id="maxArticles"
                    type="number"
                    min={1}
                    max={100}
                    value={importOptions.maxArticles}
                    onChange={(e) => 
                      setImportOptions(prev => ({ ...prev, maxArticles: parseInt(e.target.value) || 20 }))
                    }
                    className="text-center text-lg font-semibold"
                  />
                </div>

                <Button 
                  onClick={handleImportNews} 
                  className="w-full h-12 text-lg bg-gradient-to-r from-primary to-primary/80 shadow-lg"
                  disabled={operationStatus.isRunning}
                >
                  <Globe className="h-5 w-5 ml-2" />
                  بدء استيراد الأخبار
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Add News Button */}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => setEditingNews(null)}
              >
                <Plus className="h-5 w-5 ml-2" />
                إضافة خبر
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  {editingNews ? 'تعديل الخبر' : 'إضافة خبر جديد'}
                </DialogTitle>
              </DialogHeader>
              <ScrollArea className="max-h-[70vh] pr-4">
                <form onSubmit={handleSubmit} className="space-y-4 pb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title_ar">العنوان (عربي) *</Label>
                      <Input 
                        id="title_ar" 
                        name="title_ar" 
                        defaultValue={editingNews?.title_ar || ''} 
                        required 
                        dir="rtl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="title">العنوان (English)</Label>
                      <Input 
                        id="title" 
                        name="title" 
                        defaultValue={editingNews?.title || ''} 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="summary_ar">الملخص (عربي)</Label>
                      <Textarea 
                        id="summary_ar" 
                        name="summary_ar" 
                        defaultValue={editingNews?.summary_ar || ''} 
                        rows={3}
                        dir="rtl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="summary">الملخص (English)</Label>
                      <Textarea 
                        id="summary" 
                        name="summary" 
                        defaultValue={editingNews?.summary || ''} 
                        rows={3}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="content_ar">المحتوى (عربي)</Label>
                      <Textarea 
                        id="content_ar" 
                        name="content_ar" 
                        defaultValue={editingNews?.content_ar || ''} 
                        rows={5}
                        dir="rtl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="content">المحتوى (English)</Label>
                      <Textarea 
                        id="content" 
                        name="content" 
                        defaultValue={editingNews?.content || ''} 
                        rows={5}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">التصنيف</Label>
                      <Input 
                        id="category" 
                        name="category" 
                        defaultValue={editingNews?.category || 'general'} 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="source">المصدر</Label>
                      <Input 
                        id="source" 
                        name="source" 
                        defaultValue={editingNews?.source || 'manual'} 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="url">رابط المصدر</Label>
                      <Input 
                        id="url" 
                        name="url" 
                        type="url"
                        defaultValue={editingNews?.url || ''} 
                      />
                    </div>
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

                  <div className="flex flex-wrap gap-6 pt-2">
                    <div className="flex items-center gap-2">
                      <Switch 
                        id="published" 
                        name="published" 
                        defaultChecked={editingNews?.published ?? true} 
                        value="true"
                      />
                      <Label htmlFor="published" className="cursor-pointer">منشور</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch 
                        id="trending" 
                        name="trending" 
                        defaultChecked={editingNews?.trending ?? false} 
                        value="true"
                      />
                      <Label htmlFor="trending" className="cursor-pointer">رائج</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch 
                        id="urgent" 
                        name="urgent" 
                        defaultChecked={editingNews?.urgent ?? false} 
                        value="true"
                      />
                      <Label htmlFor="urgent" className="cursor-pointer">عاجل</Label>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="submit" className="flex-1">
                      <CheckCircle2 className="h-4 w-4 ml-2" />
                      {editingNews ? 'تحديث الخبر' : 'إضافة الخبر'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddDialogOpen(false)}
                    >
                      إلغاء
                    </Button>
                  </div>
                </form>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Operation Status */}
      {operationStatus.progress > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium flex items-center gap-2">
                  {operationStatus.isRunning ? (
                    <Clock className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  )}
                  {operationStatus.message}
                </span>
                <span className="text-sm text-muted-foreground">{operationStatus.progress}%</span>
              </div>
              <Progress value={operationStatus.progress} className="h-2" />
              
              {Object.keys(operationStatus.results).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {operationStatus.results.scraped !== undefined && operationStatus.results.scraped > 0 && (
                    <Badge variant="secondary" className="gap-1">
                      <Download className="h-3 w-3" />
                      {operationStatus.results.scraped} مستورد
                    </Badge>
                  )}
                  {operationStatus.results.rewritten !== undefined && operationStatus.results.rewritten > 0 && (
                    <Badge variant="secondary" className="gap-1 bg-yellow-500/10 text-yellow-600">
                      <Sparkles className="h-3 w-3" />
                      {operationStatus.results.rewritten} معاد صياغته
                    </Badge>
                  )}
                  {operationStatus.results.translated !== undefined && operationStatus.results.translated > 0 && (
                    <Badge variant="secondary" className="gap-1 bg-blue-500/10 text-blue-600">
                      <Languages className="h-3 w-3" />
                      {operationStatus.results.translated} مترجم
                    </Badge>
                  )}
                  {operationStatus.results.imagesUpdated !== undefined && operationStatus.results.imagesUpdated > 0 && (
                    <Badge variant="secondary" className="gap-1 bg-purple-500/10 text-purple-600">
                      <Image className="h-3 w-3" />
                      {operationStatus.results.imagesUpdated} صورة
                    </Badge>
                  )}
                  {operationStatus.results.deleted !== undefined && operationStatus.results.deleted > 0 && (
                    <Badge variant="secondary" className="gap-1 bg-red-500/10 text-red-600">
                      <Trash2 className="h-3 w-3" />
                      {operationStatus.results.deleted} محذوف
                    </Badge>
                  )}
                  {operationStatus.results.errors !== undefined && operationStatus.results.errors > 0 && (
                    <Badge variant="destructive" className="gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {operationStatus.results.errors} أخطاء
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{news.length}</p>
                <p className="text-xs text-muted-foreground">إجمالي الأخبار</p>
              </div>
              <Newspaper className="h-8 w-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">{publishedCount}</p>
                <p className="text-xs text-muted-foreground">منشور</p>
              </div>
              <Eye className="h-8 w-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-orange-600">{trendingCount}</p>
                <p className="text-xs text-muted-foreground">رائج</p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-red-600">{urgentCount}</p>
                <p className="text-xs text-muted-foreground">عاجل</p>
              </div>
              <Zap className="h-8 w-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* News Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">قائمة الأخبار</CardTitle>
          <CardDescription>
            {news.length > 0 ? `${news.length} خبر في قاعدة البيانات` : 'لا توجد أخبار حالياً'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : news.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Newspaper className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">لا توجد أخبار</p>
              <p className="text-sm">ابدأ باستيراد الأخبار أو أضف خبراً جديداً</p>
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-right w-12">الصورة</TableHead>
                    <TableHead className="text-right">العنوان</TableHead>
                    <TableHead className="text-right w-24">التصنيف</TableHead>
                    <TableHead className="text-right w-24">الحالة</TableHead>
                    <TableHead className="text-right w-28">التاريخ</TableHead>
                    <TableHead className="text-right w-24">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {news.slice(0, 50).map((item) => (
                    <TableRow key={item.id} className="hover:bg-muted/30">
                      <TableCell>
                        {item.image ? (
                          <img 
                            src={item.image} 
                            alt="" 
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                            <Image className="h-5 w-5 text-muted-foreground/50" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-md">
                          <p className="font-medium line-clamp-1">{item.title_ar}</p>
                          {item.title && item.title !== item.title_ar && (
                            <p className="text-xs text-muted-foreground line-clamp-1">{item.title}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {item.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {item.published && (
                            <Badge variant="secondary" className="text-xs bg-green-500/10 text-green-600">
                              منشور
                            </Badge>
                          )}
                          {item.trending && (
                            <Badge variant="secondary" className="text-xs bg-orange-500/10 text-orange-600">
                              رائج
                            </Badge>
                          )}
                          {item.urgent && (
                            <Badge variant="secondary" className="text-xs bg-red-500/10 text-red-600">
                              عاجل
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(item.created_at)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8"
                            onClick={() => handleEdit(item)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {item.url && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8"
                              onClick={() => window.open(item.url!, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-destructive hover:text-destructive"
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default NewsManager;
