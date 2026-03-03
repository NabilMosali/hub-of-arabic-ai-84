import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Plus, Edit, Trash2, FileText, Upload, Image } from 'lucide-react';
import ImageUploader from './ImageUploader';

interface N8NLesson {
  id: string;
  title: string;
  description: string;
  file_url: string;
  image_url: string;
  category: string;
  display_order: number;
}

const N8NLessonsManager = () => {
  const { toast } = useToast();
  const [lessons, setLessons] = useState<N8NLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<N8NLesson | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('general');

  useEffect(() => {
    fetchLessons();
  }, []);

  const fetchLessons = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('n8n_lessons')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setLessons(data || []);
    } catch (error) {
      console.error('Error fetching lessons:', error);
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "فشل في تحميل الدروس"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "حجم الملف يجب أن يكون أقل من 20 ميجابايت"
      });
      return;
    }

    setUploadingFile(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `n8n-lessons/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

      const { data, error } = await supabase.storage
        .from('admin-uploads')
        .upload(fileName, file, { cacheControl: '3600', upsert: false });

      if (error) throw error;

      const { data: publicData } = supabase.storage
        .from('admin-uploads')
        .getPublicUrl(data.path);

      setFileUrl(publicData.publicUrl);
      toast({
        title: "تم الرفع",
        description: "تم رفع الملف بنجاح"
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "حدث خطأ أثناء رفع الملف"
      });
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const lessonData = {
        title,
        description,
        file_url: fileUrl,
        image_url: imageUrl,
        category,
        display_order: lessons.length + 1
      };

      if (editingLesson) {
        const { error } = await supabase
          .from('n8n_lessons')
          .update(lessonData)
          .eq('id', editingLesson.id);
        
        if (error) throw error;
        toast({ title: "تم التحديث", description: "تم تحديث الدرس بنجاح" });
      } else {
        const { error } = await supabase
          .from('n8n_lessons')
          .insert(lessonData);
        
        if (error) throw error;
        toast({ title: "تم الإضافة", description: "تم إضافة الدرس بنجاح" });
      }

      setIsDialogOpen(false);
      resetForm();
      fetchLessons();
    } catch (error) {
      console.error('Error saving lesson:', error);
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "حدث خطأ أثناء حفظ الدرس"
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الدرس؟')) return;

    try {
      const { error } = await supabase
        .from('n8n_lessons')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({ title: "تم الحذف", description: "تم حذف الدرس بنجاح" });
      fetchLessons();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "حدث خطأ أثناء حذف الدرس"
      });
    }
  };

  const openEditDialog = (lesson: N8NLesson) => {
    setEditingLesson(lesson);
    setTitle(lesson.title);
    setDescription(lesson.description || '');
    setFileUrl(lesson.file_url || '');
    setImageUrl(lesson.image_url || '');
    setCategory(lesson.category || 'general');
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingLesson(null);
    setTitle('');
    setDescription('');
    setFileUrl('');
    setImageUrl('');
    setCategory('general');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">إدارة الدروس والشروحات</h2>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة درس جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingLesson ? 'تعديل الدرس' : 'إضافة درس جديد'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>عنوان الدرس</Label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: مقدمة في n8n"
                />
              </div>

              <div className="space-y-2">
                <Label>وصف الدرس</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="وصف مختصر لمحتوى الدرس..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>صورة الانفوجرافيك</Label>
                <ImageUploader
                  value={imageUrl}
                  onChange={setImageUrl}
                  folder="n8n-lessons"
                  label="صورة الدرس"
                />
              </div>

              <div className="space-y-2">
                <Label>ملف الدرس (PDF, etc)</Label>
                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 text-center">
                  {fileUrl ? (
                    <div className="flex items-center justify-between bg-muted p-2 rounded">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <FileText className="h-4 w-4 shrink-0" />
                        <span className="text-sm truncate max-w-[200px]">{fileUrl.split('/').pop()}</span>
                      </div>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setFileUrl('')}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="file"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        disabled={uploadingFile}
                      />
                      <div className="flex flex-col items-center gap-2 cursor-pointer">
                        {uploadingFile ? (
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        ) : (
                          <Upload className="h-8 w-8 text-muted-foreground" />
                        )}
                        <span className="text-sm text-muted-foreground">
                          {uploadingFile ? 'جاري الرفع...' : 'اضغط لرفع الملف'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading || uploadingFile}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (editingLesson ? 'تحديث' : 'حفظ')}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الصورة</TableHead>
              <TableHead>العنوان</TableHead>
              <TableHead>الملف</TableHead>
              <TableHead className="text-left">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : lessons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  لا توجد دروس مضافة بعد
                </TableCell>
              </TableRow>
            ) : (
              lessons.map((lesson) => (
                <TableRow key={lesson.id}>
                  <TableCell>
                    {lesson.image_url ? (
                      <img src={lesson.image_url} alt={lesson.title} className="h-12 w-12 object-cover rounded" />
                    ) : (
                      <div className="h-12 w-12 bg-muted rounded flex items-center justify-center">
                        <Image className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{lesson.title}</TableCell>
                  <TableCell>
                    {lesson.file_url ? (
                      <a href={lesson.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                        <FileText className="h-4 w-4" />
                        تحميل
                      </a>
                    ) : (
                      <span className="text-muted-foreground text-sm">لا يوجد ملف</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(lesson)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(lesson.id)}>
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
    </div>
  );
};

export default N8NLessonsManager;
