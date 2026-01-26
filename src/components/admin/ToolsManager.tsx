import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Bot, Loader2, Star, Globe, Download, RefreshCw } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface AITool {
  id: string;
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  detailed_description: string | null;
  detailed_description_ar: string | null;
  category: string;
  pricing: string;
  website: string;
  image: string | null;
  rating: number | null;
  users: string | null;
  country: string | null;
  arabic_support: boolean;
  featured: boolean;
  created_at: string;
}

const ToolsManager = () => {
  const { toast } = useToast();
  const [tools, setTools] = useState<AITool[]>([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [scrapeProgress, setScrapeProgress] = useState(0);
  const [scrapeStatus, setScrapeStatus] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<AITool | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    name_ar: '',
    description: '',
    description_ar: '',
    detailed_description: '',
    detailed_description_ar: '',
    category: '',
    pricing: 'Free',
    website: '',
    image: '',
    rating: 4.5,
    users: '1000+',
    country: 'US',
    arabic_support: false,
    featured: false,
  });

  const handleScrapeTools = async (limit: number = 10) => {
    setScraping(true);
    setScrapeProgress(0);
    setScrapeStatus('جاري بدء سحب الأدوات الجديدة...');

    try {
      const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
        body: { action: 'auto-scrape', limit }
      });

      if (error) throw error;

      if (data?.success) {
        const results = data.data || {};
        toast({ 
          title: 'تم سحب الأدوات بنجاح',
          description: `تم إضافة ${results.saved || 0} أداة جديدة`
        });
        fetchTools();
      } else {
        throw new Error(data?.error || 'فشل في سحب الأدوات');
      }
    } catch (error: any) {
      console.error('Error scraping tools:', error);
      toast({ 
        title: 'خطأ في سحب الأدوات', 
        description: error.message,
        variant: 'destructive' 
      });
    } finally {
      setScraping(false);
      setScrapeProgress(100);
      setScrapeStatus('');
    }
  };

  const handleScrapeDetails = async (limit: number = 10) => {
    setScraping(true);
    setScrapeProgress(0);
    setScrapeStatus('جاري سحب تفاصيل الأدوات...');

    try {
      const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
        body: { action: 'batch-scrape-details', limit, offset: 0 }
      });

      if (error) throw error;

      if (data?.success) {
        const results = data.data || {};
        toast({ 
          title: 'تم سحب التفاصيل بنجاح',
          description: `تم معالجة ${results.processed || 0} أداة، FAQ: ${results.faqAdded || 0}، خطوات: ${results.howItWorksAdded || 0}`
        });
        fetchTools();
      } else {
        throw new Error(data?.error || 'فشل في سحب التفاصيل');
      }
    } catch (error: any) {
      console.error('Error scraping details:', error);
      toast({ 
        title: 'خطأ في سحب التفاصيل', 
        description: error.message,
        variant: 'destructive' 
      });
    } finally {
      setScraping(false);
      setScrapeProgress(100);
      setScrapeStatus('');
    }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  const fetchTools = async () => {
    try {
      const { data, error } = await supabase
        .from('ai_tools')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTools(data || []);
    } catch (error) {
      console.error('Error fetching tools:', error);
      toast({ title: 'خطأ في جلب الأدوات', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dataToSave = {
        ...formData,
        image: formData.image || null,
        detailed_description: formData.detailed_description || null,
        detailed_description_ar: formData.detailed_description_ar || null,
      };

      if (editingTool) {
        const { error } = await supabase
          .from('ai_tools')
          .update(dataToSave)
          .eq('id', editingTool.id);

        if (error) throw error;
        toast({ title: 'تم تحديث الأداة بنجاح' });
      } else {
        const { error } = await supabase
          .from('ai_tools')
          .insert(dataToSave);

        if (error) throw error;
        toast({ title: 'تم إضافة الأداة بنجاح' });
      }

      setIsDialogOpen(false);
      resetForm();
      fetchTools();
    } catch (error) {
      console.error('Error saving tool:', error);
      toast({ title: 'خطأ في حفظ الأداة', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الأداة؟')) return;

    try {
      const { error } = await supabase
        .from('ai_tools')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast({ title: 'تم حذف الأداة بنجاح' });
      fetchTools();
    } catch (error) {
      console.error('Error deleting tool:', error);
      toast({ title: 'خطأ في حذف الأداة', variant: 'destructive' });
    }
  };

  const handleEdit = (tool: AITool) => {
    setEditingTool(tool);
    setFormData({
      name: tool.name,
      name_ar: tool.name_ar,
      description: tool.description,
      description_ar: tool.description_ar,
      detailed_description: tool.detailed_description || '',
      detailed_description_ar: tool.detailed_description_ar || '',
      category: tool.category,
      pricing: tool.pricing,
      website: tool.website,
      image: tool.image || '',
      rating: tool.rating || 4.5,
      users: tool.users || '1000+',
      country: tool.country || 'US',
      arabic_support: tool.arabic_support,
      featured: tool.featured,
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingTool(null);
    setFormData({
      name: '',
      name_ar: '',
      description: '',
      description_ar: '',
      detailed_description: '',
      detailed_description_ar: '',
      category: '',
      pricing: 'Free',
      website: '',
      image: '',
      rating: 4.5,
      users: '1000+',
      country: 'US',
      arabic_support: false,
      featured: false,
    });
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const categories = [
    'chatbot', 'image', 'video', 'audio', 'writing', 'coding', 
    'productivity', 'marketing', 'design', 'research', 'other'
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4">
        <div className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            إدارة أدوات الذكاء الاصطناعي ({tools.length})
          </CardTitle>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={() => handleScrapeTools(10)}
              disabled={scraping}
              className="gap-2"
            >
              {scraping ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  جاري السحب...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  سحب أدوات جديدة
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleScrapeDetails(10)}
              disabled={scraping}
              className="gap-2"
            >
              {scraping ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  سحب التفاصيل (10)
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleScrapeDetails(30)}
              disabled={scraping}
              className="gap-2"
            >
              {scraping ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  سحب التفاصيل (30)
                </>
              )}
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreateDialog} className="ai-button-primary">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة أداة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingTool ? 'تعديل الأداة' : 'إضافة أداة جديدة'}
                  </DialogTitle>
                </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>الاسم (عربي)</Label>
                  <Input
                    value={formData.name_ar}
                    onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>الاسم (إنجليزي)</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>الوصف المختصر (عربي)</Label>
                  <Textarea
                    value={formData.description_ar}
                    onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>الوصف المختصر (إنجليزي)</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>الوصف التفصيلي (عربي)</Label>
                  <Textarea
                    value={formData.detailed_description_ar}
                    onChange={(e) => setFormData({ ...formData, detailed_description_ar: e.target.value })}
                    rows={3}
                  />
                </div>
                <div>
                  <Label>الوصف التفصيلي (إنجليزي)</Label>
                  <Textarea
                    value={formData.detailed_description}
                    onChange={(e) => setFormData({ ...formData, detailed_description: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>التصنيف</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر التصنيف" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>التسعير</Label>
                  <Select value={formData.pricing} onValueChange={(value) => setFormData({ ...formData, pricing: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Free">مجاني</SelectItem>
                      <SelectItem value="Freemium">مجاني جزئياً</SelectItem>
                      <SelectItem value="Paid">مدفوع</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>البلد</Label>
                  <Input
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="US"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>الموقع الإلكتروني</Label>
                  <Input
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://..."
                    required
                  />
                </div>
                <div>
                  <Label>صورة الأداة</Label>
                  <Input
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>التقييم</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 4.5 })}
                  />
                </div>
                <div>
                  <Label>عدد المستخدمين</Label>
                  <Input
                    value={formData.users}
                    onChange={(e) => setFormData({ ...formData, users: e.target.value })}
                    placeholder="1M+"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.arabic_support}
                    onCheckedChange={(checked) => setFormData({ ...formData, arabic_support: checked })}
                  />
                  <Label>يدعم العربية</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.featured}
                    onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                  />
                  <Label>مميز</Label>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" className="ai-button-primary">
                  {editingTool ? 'تحديث' : 'إضافة'}
                </Button>
              </div>
            </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الأداة</TableHead>
                <TableHead>التصنيف</TableHead>
                <TableHead>التسعير</TableHead>
                <TableHead>التقييم</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tools.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    لا توجد أدوات
                  </TableCell>
                </TableRow>
              ) : (
                tools.map((tool) => (
                  <TableRow key={tool.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {tool.image && (
                          <img src={tool.image} alt={tool.name} className="w-10 h-10 rounded-lg object-cover" />
                        )}
                        <div>
                          <p className="font-medium">{tool.name_ar}</p>
                          <p className="text-sm text-muted-foreground">{tool.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{tool.category}</Badge>
                    </TableCell>
                    <TableCell>{tool.pricing}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-500" fill="currentColor" />
                        {tool.rating}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {tool.featured && (
                          <Badge variant="default">مميز</Badge>
                        )}
                        {tool.arabic_support && (
                          <Badge variant="outline">عربي</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <a href={tool.website} target="_blank" rel="noopener noreferrer">
                            <Globe className="h-4 w-4" />
                          </a>
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(tool)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(tool.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default ToolsManager;
