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
import { Plus, Edit, Trash2, Sparkles, Eye, Bookmark, Download, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Prompt {
  id: string;
  title: string;
  title_ar: string;
  purpose: string | null;
  purpose_ar: string | null;
  prompt_example: string;
  prompt_example_ar: string;
  structure: string | null;
  structure_ar: string | null;
  expected_outcome: string | null;
  expected_outcome_ar: string | null;
  category: string;
  compatible_tools: string[] | null;
  target_audience: string[] | null;
  target_audience_ar: string[] | null;
  supported_languages: string[] | null;
  views: number | null;
  bookmarks: number | null;
  featured: boolean;
  published: boolean;
  created_at: string;
}

const PromptsManager = () => {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [isScraping, setIsScraping] = useState(false);
  const [isScrapingPromptHero, setIsScrapingPromptHero] = useState(false);

  const fetchPrompts = async () => {
    try {
      const { data, error } = await supabase
        .from('engineering_prompts')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setPrompts(data || []);
    } catch (error) {
      console.error('Error fetching prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const promptData = {
      title: formData.get('title') as string,
      title_ar: formData.get('title_ar') as string,
      purpose: formData.get('purpose') as string,
      purpose_ar: formData.get('purpose_ar') as string,
      prompt_example: formData.get('prompt_example') as string,
      prompt_example_ar: formData.get('prompt_example_ar') as string,
      structure: formData.get('structure') as string,
      structure_ar: formData.get('structure_ar') as string,
      expected_outcome: formData.get('expected_outcome') as string,
      expected_outcome_ar: formData.get('expected_outcome_ar') as string,
      category: formData.get('category') as string,
      compatible_tools: (formData.get('compatible_tools') as string)?.split(',').map(s => s.trim()).filter(Boolean) || [],
      supported_languages: (formData.get('supported_languages') as string)?.split(',').map(s => s.trim()).filter(Boolean) || ['العربية'],
      featured: formData.get('featured') === 'true',
      published: formData.get('published') === 'true',
    };

    try {
      if (editingPrompt) {
        const { error } = await supabase
          .from('engineering_prompts')
          .update(promptData)
          .eq('id', editingPrompt.id);
        if (error) throw error;
        toast.success('تم تحديث الأمر بنجاح');
      } else {
        const { error } = await supabase
          .from('engineering_prompts')
          .insert(promptData);
        if (error) throw error;
        toast.success('تم إضافة الأمر بنجاح');
      }
      
      setIsDialogOpen(false);
      setEditingPrompt(null);
      fetchPrompts();
    } catch (error) {
      console.error('Error saving prompt:', error);
      toast.error('حدث خطأ أثناء حفظ الأمر');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الأمر؟')) return;
    
    try {
      const { error } = await supabase.from('engineering_prompts').delete().eq('id', id);
      if (error) throw error;
      toast.success('تم حذف الأمر بنجاح');
      fetchPrompts();
    } catch (error) {
      console.error('Error deleting prompt:', error);
      toast.error('حدث خطأ أثناء حذف الأمر');
    }
  };

  const categories = [
    'كتابة المحتوى',
    'البرمجة',
    'التسويق',
    'التعليم',
    'الأعمال',
    'الإبداع',
    'البحث',
    'أخرى'
  ];

  const handleScrapePrompts = async () => {
    setIsScraping(true);
    try {
      const { data, error } = await supabase.functions.invoke('scrape-prompts');
      
      if (error) throw error;
      
      if (data?.success) {
        toast.success(`تم جلب ${data.count} أمر من youmind.com`);
        fetchPrompts();
      } else {
        throw new Error(data?.error || 'فشل في جلب الأوامر');
      }
    } catch (error: any) {
      console.error('Error scraping prompts:', error);
      toast.error(error.message || 'حدث خطأ أثناء جلب الأوامر');
    } finally {
      setIsScraping(false);
    }
  };

  const handleScrapePromptHero = async () => {
    setIsScrapingPromptHero(true);
    try {
      const { data, error } = await supabase.functions.invoke('scrape-prompthero');
      
      if (error) throw error;
      
      if (data?.success) {
        toast.success('تم بدء جلب الأوامر من PromptHero في الخلفية');
        // Refresh after a delay
        setTimeout(() => fetchPrompts(), 10000);
      } else {
        throw new Error(data?.error || 'فشل في جلب الأوامر من PromptHero');
      }
    } catch (error: any) {
      console.error('Error scraping PromptHero:', error);
      toast.error(error.message || 'حدث خطأ أثناء جلب الأوامر من PromptHero');
    } finally {
      setIsScrapingPromptHero(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          إدارة الأوامر (Prompts)
        </CardTitle>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleScrapePrompts}
            disabled={isScraping}
          >
            {isScraping ? (
              <Loader2 className="h-4 w-4 ml-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 ml-2" />
            )}
            {isScraping ? 'جاري الجلب...' : 'جلب من youmind.com'}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleScrapePromptHero}
            disabled={isScrapingPromptHero}
            className="bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20"
          >
            {isScrapingPromptHero ? (
              <Loader2 className="h-4 w-4 ml-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 ml-2" />
            )}
            {isScrapingPromptHero ? 'جاري الجلب...' : 'جلب من PromptHero'}
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingPrompt(null)}>
                <Plus className="h-4 w-4 ml-2" />
                إضافة أمر
              </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPrompt ? 'تعديل الأمر' : 'إضافة أمر جديد'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">العنوان (English)</Label>
                  <Input 
                    id="title" 
                    name="title" 
                    defaultValue={editingPrompt?.title || ''} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title_ar">العنوان (عربي)</Label>
                  <Input 
                    id="title_ar" 
                    name="title_ar" 
                    defaultValue={editingPrompt?.title_ar || ''} 
                    required 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="purpose">الغرض (English)</Label>
                  <Textarea 
                    id="purpose" 
                    name="purpose" 
                    defaultValue={editingPrompt?.purpose || ''} 
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purpose_ar">الغرض (عربي)</Label>
                  <Textarea 
                    id="purpose_ar" 
                    name="purpose_ar" 
                    defaultValue={editingPrompt?.purpose_ar || ''} 
                    rows={2}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prompt_example">مثال الأمر (English)</Label>
                  <Textarea 
                    id="prompt_example" 
                    name="prompt_example" 
                    defaultValue={editingPrompt?.prompt_example || ''} 
                    rows={4}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prompt_example_ar">مثال الأمر (عربي)</Label>
                  <Textarea 
                    id="prompt_example_ar" 
                    name="prompt_example_ar" 
                    defaultValue={editingPrompt?.prompt_example_ar || ''} 
                    rows={4}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="structure">البنية (English)</Label>
                  <Textarea 
                    id="structure" 
                    name="structure" 
                    defaultValue={editingPrompt?.structure || ''} 
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="structure_ar">البنية (عربي)</Label>
                  <Textarea 
                    id="structure_ar" 
                    name="structure_ar" 
                    defaultValue={editingPrompt?.structure_ar || ''} 
                    rows={2}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expected_outcome">النتيجة المتوقعة (English)</Label>
                  <Textarea 
                    id="expected_outcome" 
                    name="expected_outcome" 
                    defaultValue={editingPrompt?.expected_outcome || ''} 
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expected_outcome_ar">النتيجة المتوقعة (عربي)</Label>
                  <Textarea 
                    id="expected_outcome_ar" 
                    name="expected_outcome_ar" 
                    defaultValue={editingPrompt?.expected_outcome_ar || ''} 
                    rows={2}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">الفئة</Label>
                  <select 
                    id="category" 
                    name="category" 
                    defaultValue={editingPrompt?.category || 'أخرى'}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="compatible_tools">الأدوات المتوافقة (مفصولة بفاصلة)</Label>
                  <Input 
                    id="compatible_tools" 
                    name="compatible_tools" 
                    defaultValue={editingPrompt?.compatible_tools?.join(', ') || 'ChatGPT, Claude, Gemini'}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supported_languages">اللغات المدعومة (مفصولة بفاصلة)</Label>
                  <Input 
                    id="supported_languages" 
                    name="supported_languages" 
                    defaultValue={editingPrompt?.supported_languages?.join(', ') || 'العربية, English'}
                  />
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch 
                    id="published" 
                    defaultChecked={editingPrompt?.published ?? true}
                    onCheckedChange={(checked) => {
                      const input = document.getElementById('published-hidden') as HTMLInputElement;
                      input.value = checked ? 'true' : 'false';
                    }}
                  />
                  <input type="hidden" name="published" id="published-hidden" defaultValue={editingPrompt?.published ? 'true' : 'false'} />
                  <Label htmlFor="published">منشور</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch 
                    id="featured" 
                    defaultChecked={editingPrompt?.featured ?? false}
                    onCheckedChange={(checked) => {
                      const input = document.getElementById('featured-hidden') as HTMLInputElement;
                      input.value = checked ? 'true' : 'false';
                    }}
                  />
                  <input type="hidden" name="featured" id="featured-hidden" defaultValue={editingPrompt?.featured ? 'true' : 'false'} />
                  <Label htmlFor="featured">مميز</Label>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit">
                  {editingPrompt ? 'تحديث' : 'إضافة'}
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
                <TableHead>الفئة</TableHead>
                <TableHead>الأدوات</TableHead>
                <TableHead>الإحصائيات</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {prompts.map((prompt) => (
                <TableRow key={prompt.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    {prompt.title_ar || prompt.title}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{prompt.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {prompt.compatible_tools?.slice(0, 2).map((tool) => (
                        <Badge key={tool} variant="outline" className="text-xs">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {prompt.views || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bookmark className="h-3 w-3" />
                        {prompt.bookmarks || 0}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {prompt.published ? (
                        <Badge variant="default">منشور</Badge>
                      ) : (
                        <Badge variant="secondary">مسودة</Badge>
                      )}
                      {prompt.featured && (
                        <Badge variant="outline" className="text-yellow-600">مميز</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingPrompt(prompt);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(prompt.id)}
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

export default PromptsManager;
