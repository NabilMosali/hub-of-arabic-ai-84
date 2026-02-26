import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, Bot, BookOpen, Code, Workflow } from 'lucide-react';
import { toast } from 'sonner';
import ImageUploader from './ImageUploader';

interface AgentResource {
  id: string;
  type: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  category: string | null;
  category_ar: string | null;
  level: string | null;
  duration: string | null;
  tools_used: string[] | null;
  features: string[] | null;
  features_ar: string[] | null;
  rating: number | null;
  downloads: string | null;
  language: string | null;
  tool_type: string | null;
  tool_type_ar: string | null;
  url: string | null;
  image: string | null;
  published: boolean;
  featured: boolean;
  display_order: number | null;
  created_at: string;
}

const emptyResource: Partial<AgentResource> = {
  type: 'tutorial',
  title: '',
  title_ar: '',
  description: '',
  description_ar: '',
  category: '',
  category_ar: '',
  level: 'مبتدئ',
  duration: '',
  tools_used: [],
  features: [],
  features_ar: [],
  rating: 4.5,
  downloads: '0',
  language: 'Python',
  tool_type: '',
  tool_type_ar: '',
  url: '',
  image: '',
  published: true,
  featured: false,
  display_order: 0,
};

const AgentResourcesManager = () => {
  const [resources, setResources] = useState<AgentResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Partial<AgentResource> | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  const fetchResources = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('agent_resources')
      .select('*')
      .order('type')
      .order('display_order', { ascending: true });

    if (error) {
      toast.error('خطأ في تحميل الموارد');
      console.error(error);
    } else {
      setResources(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchResources(); }, []);

  const handleSave = async () => {
    if (!editingResource?.title || !editingResource?.title_ar) {
      toast.error('يرجى ملء العنوان بالإنجليزية والعربية');
      return;
    }

    const payload = {
      type: editingResource.type || 'tutorial',
      title: editingResource.title,
      title_ar: editingResource.title_ar,
      description: editingResource.description || null,
      description_ar: editingResource.description_ar || null,
      category: editingResource.category || null,
      category_ar: editingResource.category_ar || null,
      level: editingResource.level || null,
      duration: editingResource.duration || null,
      tools_used: editingResource.tools_used || [],
      features: editingResource.features || [],
      features_ar: editingResource.features_ar || [],
      rating: editingResource.rating || 4.5,
      downloads: editingResource.downloads || '0',
      language: editingResource.language || null,
      tool_type: editingResource.tool_type || null,
      tool_type_ar: editingResource.tool_type_ar || null,
      url: editingResource.url || null,
      image: editingResource.image || null,
      published: editingResource.published ?? true,
      featured: editingResource.featured ?? false,
      display_order: editingResource.display_order || 0,
    };

    if (editingResource.id) {
      const { error } = await supabase
        .from('agent_resources')
        .update(payload)
        .eq('id', editingResource.id);
      if (error) { toast.error('خطأ في التحديث'); return; }
      toast.success('تم التحديث بنجاح');
    } else {
      const { error } = await supabase
        .from('agent_resources')
        .insert(payload);
      if (error) { toast.error('خطأ في الإضافة'); return; }
      toast.success('تمت الإضافة بنجاح');
    }

    setIsDialogOpen(false);
    setEditingResource(null);
    fetchResources();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    const { error } = await supabase.from('agent_resources').delete().eq('id', id);
    if (error) { toast.error('خطأ في الحذف'); return; }
    toast.success('تم الحذف بنجاح');
    fetchResources();
  };

  const openCreate = () => {
    setEditingResource({ ...emptyResource });
    setIsDialogOpen(true);
  };

  const openEdit = (resource: AgentResource) => {
    setEditingResource({ ...resource });
    setIsDialogOpen(true);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'tutorial': return <BookOpen className="h-4 w-4" />;
      case 'tool': return <Workflow className="h-4 w-4" />;
      case 'template': return <Code className="h-4 w-4" />;
      default: return <Bot className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'tutorial': return 'درس تعليمي';
      case 'tool': return 'أداة';
      case 'template': return 'قالب';
      default: return type;
    }
  };

  const filtered = filterType === 'all' ? resources : resources.filter(r => r.type === filterType);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          إدارة موارد وكلاء الذكاء الاصطناعي ({resources.length})
        </CardTitle>
        <div className="flex gap-2">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="tutorial">دروس</SelectItem>
              <SelectItem value="tool">أدوات</SelectItem>
              <SelectItem value="template">قوالب</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openCreate}><Plus className="h-4 w-4 ml-2" /> إضافة مورد</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>النوع</TableHead>
              <TableHead>العنوان</TableHead>
              <TableHead>الفئة</TableHead>
              <TableHead>التقييم</TableHead>
              <TableHead>منشور</TableHead>
              <TableHead>إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((resource) => (
              <TableRow key={resource.id}>
                <TableCell>
                  <Badge variant="outline" className="flex items-center gap-1 w-fit">
                    {getTypeIcon(resource.type)}
                    {getTypeLabel(resource.type)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{resource.title_ar}</p>
                    <p className="text-xs text-muted-foreground">{resource.title}</p>
                  </div>
                </TableCell>
                <TableCell>{resource.category_ar || resource.category}</TableCell>
                <TableCell>{resource.rating}</TableCell>
                <TableCell>
                  <Badge variant={resource.published ? 'default' : 'secondary'}>
                    {resource.published ? 'منشور' : 'مسودة'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(resource)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(resource.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Edit/Create Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingResource?.id ? 'تعديل المورد' : 'إضافة مورد جديد'}</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>النوع</Label>
                <Select value={editingResource?.type || 'tutorial'} onValueChange={(v) => setEditingResource(prev => prev ? { ...prev, type: v } : prev)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tutorial">درس تعليمي</SelectItem>
                    <SelectItem value="tool">أداة</SelectItem>
                    <SelectItem value="template">قالب</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>المستوى</Label>
                <Select value={editingResource?.level || ''} onValueChange={(v) => setEditingResource(prev => prev ? { ...prev, level: v } : prev)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="مبتدئ">مبتدئ</SelectItem>
                    <SelectItem value="متوسط">متوسط</SelectItem>
                    <SelectItem value="متقدم">متقدم</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>العنوان (EN)</Label>
                <Input value={editingResource?.title || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, title: e.target.value } : prev)} />
              </div>
              <div>
                <Label>العنوان (AR)</Label>
                <Input value={editingResource?.title_ar || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, title_ar: e.target.value } : prev)} dir="rtl" />
              </div>

              <div>
                <Label>الوصف (EN)</Label>
                <Textarea value={editingResource?.description || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, description: e.target.value } : prev)} />
              </div>
              <div>
                <Label>الوصف (AR)</Label>
                <Textarea value={editingResource?.description_ar || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, description_ar: e.target.value } : prev)} dir="rtl" />
              </div>

              <div>
                <Label>الفئة (EN)</Label>
                <Input value={editingResource?.category || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, category: e.target.value } : prev)} />
              </div>
              <div>
                <Label>الفئة (AR)</Label>
                <Input value={editingResource?.category_ar || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, category_ar: e.target.value } : prev)} dir="rtl" />
              </div>

              <div>
                <Label>المدة</Label>
                <Input value={editingResource?.duration || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, duration: e.target.value } : prev)} placeholder="مثال: ساعة واحدة" />
              </div>
              <div>
                <Label>اللغة</Label>
                <Input value={editingResource?.language || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, language: e.target.value } : prev)} placeholder="Python, JavaScript..." />
              </div>

              <div>
                <Label>نوع الأداة (EN)</Label>
                <Input value={editingResource?.tool_type || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, tool_type: e.target.value } : prev)} placeholder="Open Source, Freemium..." />
              </div>
              <div>
                <Label>نوع الأداة (AR)</Label>
                <Input value={editingResource?.tool_type_ar || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, tool_type_ar: e.target.value } : prev)} dir="rtl" placeholder="مفتوح المصدر، مجاني جزئياً..." />
              </div>

              <div>
                <Label>الرابط (URL)</Label>
                <Input value={editingResource?.url || ''} onChange={(e) => setEditingResource(prev => prev ? { ...prev, url: e.target.value } : prev)} placeholder="https://..." dir="ltr" />
              </div>
              <div>
                <Label>التقييم</Label>
                <Input type="number" step="0.1" min="0" max="5" value={editingResource?.rating || 4.5} onChange={(e) => setEditingResource(prev => prev ? { ...prev, rating: parseFloat(e.target.value) } : prev)} />
              </div>

              <div>
                <Label>التحميلات</Label>
                <Input value={editingResource?.downloads || '0'} onChange={(e) => setEditingResource(prev => prev ? { ...prev, downloads: e.target.value } : prev)} />
              </div>
              <div>
                <Label>ترتيب العرض</Label>
                <Input type="number" value={editingResource?.display_order || 0} onChange={(e) => setEditingResource(prev => prev ? { ...prev, display_order: parseInt(e.target.value) } : prev)} />
              </div>

              <div className="md:col-span-2">
                <Label>الأدوات المستخدمة (مفصولة بفاصلة)</Label>
                <Input
                  value={(editingResource?.tools_used || []).join(', ')}
                  onChange={(e) => setEditingResource(prev => prev ? { ...prev, tools_used: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : prev)}
                  placeholder="LangChain, OpenAI, Python..."
                />
              </div>

              <div>
                <Label>المميزات (EN) - مفصولة بفاصلة</Label>
                <Textarea
                  value={(editingResource?.features || []).join(', ')}
                  onChange={(e) => setEditingResource(prev => prev ? { ...prev, features: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : prev)}
                />
              </div>
              <div>
                <Label>المميزات (AR) - مفصولة بفاصلة</Label>
                <Textarea
                  value={(editingResource?.features_ar || []).join(', ')}
                  onChange={(e) => setEditingResource(prev => prev ? { ...prev, features_ar: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : prev)}
                  dir="rtl"
                />
              </div>

              <div className="md:col-span-2">
                <Label>الصورة</Label>
                <ImageUploader value={editingResource?.image || ''} onChange={(url) => setEditingResource(prev => prev ? { ...prev, image: url } : prev)} folder="agents" />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch checked={editingResource?.published ?? true} onCheckedChange={(v) => setEditingResource(prev => prev ? { ...prev, published: v } : prev)} />
                  <Label>منشور</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={editingResource?.featured ?? false} onCheckedChange={(v) => setEditingResource(prev => prev ? { ...prev, featured: v } : prev)} />
                  <Label>مميز</Label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleSave}>{editingResource?.id ? 'تحديث' : 'إضافة'}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default AgentResourcesManager;
