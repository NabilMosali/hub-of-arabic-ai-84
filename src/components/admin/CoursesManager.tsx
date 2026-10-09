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
import { Plus, Edit, Trash2, BookOpen, Loader2, Clock, Users } from 'lucide-react';
import ImageUploader from './ImageUploader';

interface Course {
  id: string;
  title: string;
  title_ar: string;
  description: string;
  description_ar: string;
  category: string;
  level: string;
  duration: string;
  instructor: string;
  max_students: number;
  price: string | null;
  price_ar: string | null;
  image: string | null;
  featured: boolean;
  published: boolean;
  created_at: string;
}

const CoursesManager = () => {
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    title_ar: '',
    description: '',
    description_ar: '',
    category: '',
    level: 'مبتدئ',
    duration: 'أسبوع',
    instructor: 'نبيل موصلي',
    max_students: 30,
    price: '',
    price_ar: '',
    image: '',
    featured: false,
    published: true,
    course_type: 'online',
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast({ title: 'خطأ في جلب الدورات', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dataToSave = {
        ...formData,
        price: formData.price || null,
        price_ar: formData.price_ar || null,
        image: formData.image || null,
      };

      if (editingCourse) {
        const { error } = await supabase
          .from('courses')
          .update(dataToSave)
          .eq('id', editingCourse.id);

        if (error) throw error;
        toast({ title: 'تم تحديث الدورة بنجاح' });
      } else {
        const { error } = await supabase
          .from('courses')
          .insert(dataToSave);

        if (error) throw error;
        toast({ title: 'تم إضافة الدورة بنجاح' });
      }

      setIsDialogOpen(false);
      resetForm();
      fetchCourses();
    } catch (error) {
      console.error('Error saving course:', error);
      toast({ title: 'خطأ في حفظ الدورة', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الدورة؟')) return;

    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast({ title: 'تم حذف الدورة بنجاح' });
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      toast({ title: 'خطأ في حذف الدورة', variant: 'destructive' });
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      title_ar: course.title_ar,
      description: course.description,
      description_ar: course.description_ar,
      category: course.category,
      level: course.level,
      duration: course.duration,
      instructor: course.instructor,
      max_students: course.max_students,
      price: course.price || '',
      price_ar: course.price_ar || '',
      image: course.image || '',
      featured: course.featured,
      published: course.published,
      course_type: (course as any).course_type || 'online',
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingCourse(null);
    setFormData({
      title: '',
      title_ar: '',
      description: '',
      description_ar: '',
      category: '',
      level: 'مبتدئ',
      duration: 'أسبوع',
      instructor: 'نبيل موصلي',
      max_students: 30,
      price: '',
      price_ar: '',
      image: '',
      featured: false,
      published: true,
      course_type: 'online',
    });
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          إدارة الدورات ({courses.length})
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog} className="ai-button-primary">
              <Plus className="h-4 w-4 ml-2" />
              إضافة دورة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCourse ? 'تعديل الدورة' : 'إضافة دورة جديدة'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>العنوان (عربي)</Label>
                  <Input
                    value={formData.title_ar}
                    onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>العنوان (إنجليزي)</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>الوصف (عربي)</Label>
                  <Textarea
                    value={formData.description_ar}
                    onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>الوصف (إنجليزي)</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>التصنيف</Label>
                  <Input
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="الذكاء الاصطناعي"
                    required
                  />
                </div>
                <div>
                  <Label>المستوى</Label>
                  <Select value={formData.level} onValueChange={(value) => setFormData({ ...formData, level: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="مبتدئ">مبتدئ</SelectItem>
                      <SelectItem value="متوسط">متوسط</SelectItem>
                      <SelectItem value="متقدم">متقدم</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>نوع التدريب</Label>
                  <Select value={formData.course_type} onValueChange={(value) => setFormData({ ...formData, course_type: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">أونلاين</SelectItem>
                      <SelectItem value="in_person">حضوري</SelectItem>
                      <SelectItem value="workshop">ورشة عمل</SelectItem>
                      <SelectItem value="corporate">تدريب مؤسسي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>المدة</Label>
                  <Input
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="أسبوعين"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>المدرب</Label>
                  <Input
                    value={formData.instructor}
                    onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                  />
                </div>
                <div>
                  <Label>الحد الأقصى للطلاب</Label>
                  <Input
                    type="number"
                    value={formData.max_students}
                    onChange={(e) => setFormData({ ...formData, max_students: parseInt(e.target.value) || 30 })}
                  />
                </div>
                <div>
                  <Label>السعر</Label>
                  <Input
                    value={formData.price_ar}
                    onChange={(e) => setFormData({ ...formData, price_ar: e.target.value, price: e.target.value })}
                    placeholder="مجاني أو 100$"
                  />
                </div>
              </div>

              <ImageUploader
                label="صورة الدورة"
                value={formData.image}
                onChange={(url) => setFormData({ ...formData, image: url })}
                folder="courses"
              />

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.featured}
                    onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                  />
                  <Label>مميزة</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.published}
                    onCheckedChange={(checked) => setFormData({ ...formData, published: checked })}
                  />
                  <Label>منشورة</Label>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" className="ai-button-primary">
                  {editingCourse ? 'تحديث' : 'إضافة'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الدورة</TableHead>
                <TableHead>التصنيف</TableHead>
                <TableHead>المستوى</TableHead>
                <TableHead>المدة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    لا توجد دورات
                  </TableCell>
                </TableRow>
              ) : (
                courses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{course.title_ar}</p>
                        <p className="text-sm text-muted-foreground">{course.instructor}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{course.category}</Badge>
                    </TableCell>
                    <TableCell>{course.level}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {course.duration}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {course.published ? (
                          <Badge variant="default">منشورة</Badge>
                        ) : (
                          <Badge variant="secondary">مسودة</Badge>
                        )}
                        {course.featured && (
                          <Badge variant="outline">مميزة</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(course)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(course.id)}>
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

export default CoursesManager;
