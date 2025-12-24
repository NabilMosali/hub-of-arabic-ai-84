import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { JoinApplication, NewsletterSubscription } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Eye, FileText, Video, Mail, Users, Trash2, Shield, UserCheck, Plus, Edit, Newspaper, Bot, Check, X, Send, Loader2, Sparkles } from 'lucide-react';
import UpdateToolImages from '@/components/admin/UpdateToolImages';
import GenerateToolDetails from '@/components/admin/GenerateToolDetails';
import NewsManager from '@/components/admin/NewsManager';
import PromptsManager from '@/components/admin/PromptsManager';
import NewsletterManager from '@/components/admin/NewsletterManager';
import { useToast } from '@/hooks/use-toast';

type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  role?: string;
};

const Admin = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [joinApplications, setJoinApplications] = useState<JoinApplication[]>([]);
  const [newsletterSubscriptions, setNewsletterSubscriptions] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [aiTools, setAiTools] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchJoinApplications = async () => {
    const { data } = await supabase.from('join_applications').select('*');
    setJoinApplications(data || []);
  };

  const fetchNewsletterSubscriptions = async () => {
    const { data } = await supabase.from('newsletter_subscriptions').select('*');
    setNewsletterSubscriptions(data || []);
  };

  const fetchArticles = async () => {
    const { data } = await supabase.from('articles').select('*').order('created_at', { ascending: false });
    setArticles(data || []);
  };

  const fetchAiTools = async () => {
    const { data } = await supabase.from('ai_tools').select('*').order('created_at', { ascending: false });
    setAiTools(data || []);
  };

  const fetchVideos = async () => {
    const { data } = await supabase.from('videos').select('*').order('created_at', { ascending: false });
    setVideos(data || []);
  };

  const fetchNews = async () => {
    const { data } = await supabase.from('news').select('*').order('created_at', { ascending: false });
    setNews(data || []);
  };

  React.useEffect(() => {
    fetchJoinApplications();
    fetchNewsletterSubscriptions();
    fetchUsers();
    fetchArticles();
    fetchAiTools();
    fetchVideos();
    fetchNews();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch user roles
      const usersWithRoles = await Promise.all(
        profiles.map(async (profile) => {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', profile.id)
            .single();
          
          return {
            ...profile,
            role: roleData?.role || 'user'
          };
        })
      );

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: 'user' | 'moderator' | 'admin') => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .upsert({ 
          user_id: userId, 
          role: newRole,
          assigned_by: user?.id
        });

      if (error) throw error;
      
      fetchUsers(); // Refresh the list
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const handleApplicationStatusChange = async (applicationId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('join_applications')
        .update({ status: newStatus })
        .eq('id', applicationId);

      if (error) throw error;
      
      fetchJoinApplications(); // Refresh the list
    } catch (error) {
      console.error('Error updating application status:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'moderator': return 'default';
      default: return 'secondary';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'مدير';
      case 'moderator': return 'مشرف';
      default: return 'مستخدم';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved': return 'موافق عليه';
      case 'rejected': return 'مرفوض';
      default: return 'في الانتظار';
    }
  };

  // CRUD Functions
  const handleCreate = async (table: 'articles' | 'ai_tools' | 'videos' | 'news', data: any) => {
    try {
      const { error } = await supabase.from(table).insert(data);
      if (error) throw error;
      
      // Refresh data
      switch (table) {
        case 'articles': fetchArticles(); break;
        case 'ai_tools': fetchAiTools(); break;
        case 'videos': fetchVideos(); break;
        case 'news': fetchNews(); break;
      }
      setIsDialogOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error creating:', error);
    }
  };

  const handleUpdate = async (table: 'articles' | 'ai_tools' | 'videos' | 'news', id: string, data: any) => {
    try {
      const { error } = await supabase.from(table).update(data).eq('id', id);
      if (error) throw error;
      
      // Refresh data
      switch (table) {
        case 'articles': fetchArticles(); break;
        case 'ai_tools': fetchAiTools(); break;
        case 'videos': fetchVideos(); break;
        case 'news': fetchNews(); break;
      }
      setIsDialogOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error updating:', error);
    }
  };

  const handleDelete = async (table: 'articles' | 'ai_tools' | 'videos' | 'news', id: string) => {
    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      
      // Refresh data
      switch (table) {
        case 'articles': fetchArticles(); break;
        case 'ai_tools': fetchAiTools(); break;
        case 'videos': fetchVideos(); break;
        case 'news': fetchNews(); break;
      }
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const openCreateDialog = (table: string) => {
    setEditingItem({ table, isNew: true });
    setIsDialogOpen(true);
  };

  const openEditDialog = (table: string, item: any) => {
    setEditingItem({ ...item, table, isNew: false });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data: any = {};
    
    formData.forEach((value, key) => {
      if (key === 'published' || key === 'featured' || key === 'arabic_support') {
        data[key] = value === 'true';
      } else if (key === 'supported_languages' || key === 'features') {
        data[key] = value ? (value as string).split(',').map(s => s.trim()) : [];
      } else {
        data[key] = value;
      }
    });

    if (editingItem.isNew) {
      handleCreate(editingItem.table, data);
    } else {
      handleUpdate(editingItem.table, editingItem.id, data);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">
            لوحة التحكم
          </h1>
          <p className="text-muted-foreground">
            إدارة منصة مركز الذكاء الاصطناعي
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-9 mb-8">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              نظرة عامة
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              المستخدمين
            </TabsTrigger>
            <TabsTrigger value="articles" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              المقالات
            </TabsTrigger>
            <TabsTrigger value="ai-tools" className="flex items-center gap-2">
              <Bot className="h-4 w-4" />
              أدوات الذكاء
            </TabsTrigger>
            <TabsTrigger value="videos" className="flex items-center gap-2">
              <Video className="h-4 w-4" />
              الفيديوهات
            </TabsTrigger>
            <TabsTrigger value="news" className="flex items-center gap-2">
              <Newspaper className="h-4 w-4" />
              الأخبار
            </TabsTrigger>
            <TabsTrigger value="prompts" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              الأوامر
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              الطلبات
            </TabsTrigger>
            <TabsTrigger value="newsletter" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              النشرة
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="ai-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">إجمالي المستخدمين</p>
                      <p className="text-3xl font-bold">{users.length}</p>
                    </div>
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="ai-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">طلبات الانضمام</p>
                      <p className="text-3xl font-bold">{joinApplications.length}</p>
                    </div>
                    <UserCheck className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="ai-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">المشتركين في النشرة</p>
                      <p className="text-3xl font-bold">{newsletterSubscriptions.length}</p>
                    </div>
                    <Mail className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="ai-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">المديرين</p>
                      <p className="text-3xl font-bold">
                        {users.filter(u => u.role === 'admin').length}
                      </p>
                    </div>
                    <Shield className="h-8 w-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  إدارة المستخدمين والصلاحيات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>الاسم</TableHead>
                        <TableHead>البريد الإلكتروني</TableHead>
                        <TableHead>الصلاحية</TableHead>
                        <TableHead>تاريخ التسجيل</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>إجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            جاري التحميل...
                          </TableCell>
                        </TableRow>
                      ) : users.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            لا توجد مستخدمين
                          </TableCell>
                        </TableRow>
                      ) : (
                        users.map((userProfile) => (
                          <TableRow key={userProfile.id}>
                            <TableCell className="font-medium">
                              {userProfile.full_name || 'غير محدد'}
                            </TableCell>
                            <TableCell>{userProfile.email}</TableCell>
                            <TableCell>
                              <Select
                                value={userProfile.role}
                                onValueChange={(value) => handleRoleChange(userProfile.id, value as 'user' | 'moderator' | 'admin')}
                                disabled={userProfile.id === user?.id}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="user">مستخدم</SelectItem>
                                  <SelectItem value="moderator">مشرف</SelectItem>
                                  <SelectItem value="admin">مدير</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              {formatDate(userProfile.created_at)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getRoleBadgeVariant(userProfile.role || 'user')}>
                                {getRoleLabel(userProfile.role || 'user')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={async () => {
                                  if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
                                    try {
                                      const { error } = await supabase.auth.admin.deleteUser(userProfile.id);
                                      if (error) throw error;
                                      fetchUsers();
                                    } catch (error) {
                                      console.error('Error deleting user:', error);
                                    }
                                  }
                                }}
                                disabled={userProfile.id === user?.id}
                              >
                                <Trash2 className="h-4 w-4 ml-1" />
                                حذف
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="applications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  طلبات الانضمام
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>الاسم</TableHead>
                        <TableHead>البريد الإلكتروني</TableHead>
                        <TableHead>الهاتف</TableHead>
                        <TableHead>الدور</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>تاريخ التقديم</TableHead>
                        <TableHead>إجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {joinApplications.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            لا توجد طلبات انضمام
                          </TableCell>
                        </TableRow>
                      ) : (
                        joinApplications.map((application) => (
                          <TableRow key={application.id}>
                            <TableCell className="font-medium">
                              {application.full_name}
                            </TableCell>
                            <TableCell>{application.email}</TableCell>
                            <TableCell>{application.phone || 'غير محدد'}</TableCell>
                            <TableCell>{application.role}</TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(application.status)}>
                                {getStatusLabel(application.status)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {formatDate(application.created_at)}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                {application.status !== 'approved' && (
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleApplicationStatusChange(application.id, 'approved')}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <Check className="h-4 w-4 ml-1" />
                                    قبول
                                  </Button>
                                )}
                                {application.status !== 'rejected' && (
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleApplicationStatusChange(application.id, 'rejected')}
                                  >
                                    <X className="h-4 w-4 ml-1" />
                                    رفض
                                  </Button>
                                )}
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
          </TabsContent>

          <TabsContent value="articles">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    إدارة المقالات
                  </div>
                  <Button onClick={() => openCreateDialog('articles')}>
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة مقال
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>العنوان</TableHead>
                        <TableHead>الكاتب</TableHead>
                        <TableHead>القسم</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>تاريخ الإنشاء</TableHead>
                        <TableHead>إجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {articles.map((article) => (
                        <TableRow key={article.id}>
                          <TableCell className="font-medium">{article.title}</TableCell>
                          <TableCell>{article.author}</TableCell>
                          <TableCell>{article.category}</TableCell>
                          <TableCell>
                            <Badge variant={article.published ? 'default' : 'secondary'}>
                              {article.published ? 'منشور' : 'مسودة'}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(article.created_at)}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => openEditDialog('articles', article)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleDelete('articles', article.id)}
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai-tools">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="h-5 w-5" />
                    إدارة أدوات الذكاء الاصطناعي
                  </div>
                  <Button onClick={() => openCreateDialog('ai_tools')}>
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة أداة
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>الاسم</TableHead>
                        <TableHead>القسم</TableHead>
                        <TableHead>السعر</TableHead>
                        <TableHead>التقييم</TableHead>
                        <TableHead>مميز</TableHead>
                        <TableHead>إجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {aiTools.map((tool) => (
                        <TableRow key={tool.id}>
                          <TableCell className="font-medium">{tool.name}</TableCell>
                          <TableCell>{tool.category}</TableCell>
                          <TableCell>{tool.pricing}</TableCell>
                          <TableCell>{tool.rating || 'غير مقيم'}</TableCell>
                          <TableCell>
                            <Badge variant={tool.featured ? 'default' : 'secondary'}>
                              {tool.featured ? 'مميز' : 'عادي'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => openEditDialog('ai_tools', tool)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleDelete('ai_tools', tool.id)}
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
              </CardContent>
            </Card>
            
            <div className="mt-6 space-y-4">
              <UpdateToolImages />
              <GenerateToolDetails />
            </div>
          </TabsContent>

          <TabsContent value="videos">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <Video className="h-5 w-5" />
                    إدارة الفيديوهات
                  </div>
                  <Button onClick={() => openCreateDialog('videos')}>
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة فيديو
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>العنوان</TableHead>
                        <TableHead>المدة</TableHead>
                        <TableHead>القسم</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>المشاهدات</TableHead>
                        <TableHead>إجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {videos.map((video) => (
                        <TableRow key={video.id}>
                          <TableCell className="font-medium">{video.title}</TableCell>
                          <TableCell>{video.duration}</TableCell>
                          <TableCell>{video.category}</TableCell>
                          <TableCell>
                            <Badge variant={video.published ? 'default' : 'secondary'}>
                              {video.published ? 'منشور' : 'مسودة'}
                            </Badge>
                          </TableCell>
                          <TableCell>{video.views || '0'}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => openEditDialog('videos', video)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleDelete('videos', video.id)}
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="news">
            <div className="space-y-6">
              {/* News Fetching Controls */}
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Newspaper className="h-5 w-5 text-primary" />
                    جلب الأخبار التلقائي
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        يتم جلب أخبار الذكاء الاصطناعي تلقائياً مرتين يومياً (8 صباحاً و 8 مساءً)
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="default" className="bg-green-500">
                          <Check className="h-3 w-3 mr-1" />
                          الجدولة نشطة
                        </Badge>
                        <Badge variant="secondary">
                          المصادر: TechCrunch, The Verge, VentureBeat
                        </Badge>
                      </div>
                    </div>
                    <Button 
                      onClick={async () => {
                        try {
                          setLoading(true);
                          const { data, error } = await supabase.functions.invoke('fetch-ai-news');
                          if (error) throw error;
                          toast({
                            title: "تم جلب الأخبار بنجاح",
                            description: `تم جلب ${data.newsCount} خبر جديد`,
                          });
                          fetchNews();
                        } catch (error: any) {
                          toast({
                            title: "خطأ في جلب الأخبار",
                            description: error.message,
                            variant: "destructive",
                          });
                        } finally {
                          setLoading(false);
                        }
                      }}
                      disabled={loading}
                      className="ai-button-primary"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Newspaper className="h-4 w-4 mr-2" />
                      )}
                      {loading ? 'جاري الجلب...' : 'جلب الأخبار الآن'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* News List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 justify-between">
                    <div className="flex items-center gap-2">
                      <Newspaper className="h-5 w-5" />
                      إدارة الأخبار ({news.length})
                    </div>
                    <Button onClick={() => openCreateDialog('news')}>
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة خبر يدوياً
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>العنوان</TableHead>
                          <TableHead>المصدر</TableHead>
                          <TableHead>القسم</TableHead>
                          <TableHead>الحالة</TableHead>
                          <TableHead>رائج</TableHead>
                          <TableHead>عاجل</TableHead>
                          <TableHead>التاريخ</TableHead>
                          <TableHead>إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {news.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                              لا توجد أخبار. اضغط على "جلب الأخبار الآن" لجلب أخبار جديدة.
                            </TableCell>
                          </TableRow>
                        ) : (
                          news.map((newsItem) => (
                            <TableRow key={newsItem.id}>
                              <TableCell className="font-medium max-w-xs truncate" title={newsItem.title}>
                                {newsItem.title?.substring(0, 50)}...
                              </TableCell>
                              <TableCell>{newsItem.source}</TableCell>
                              <TableCell>{newsItem.category}</TableCell>
                              <TableCell>
                                <Badge 
                                  variant={newsItem.published ? 'default' : 'secondary'}
                                  className="cursor-pointer"
                                  onClick={async () => {
                                    await supabase.from('news').update({ published: !newsItem.published }).eq('id', newsItem.id);
                                    fetchNews();
                                  }}
                                >
                                  {newsItem.published ? 'منشور' : 'مخفي'}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={newsItem.trending ? 'default' : 'outline'}
                                  className="cursor-pointer"
                                  onClick={async () => {
                                    await supabase.from('news').update({ trending: !newsItem.trending }).eq('id', newsItem.id);
                                    fetchNews();
                                  }}
                                >
                                  {newsItem.trending ? '✓' : '-'}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={newsItem.urgent ? 'destructive' : 'outline'}
                                  className="cursor-pointer"
                                  onClick={async () => {
                                    await supabase.from('news').update({ urgent: !newsItem.urgent }).eq('id', newsItem.id);
                                    fetchNews();
                                  }}
                                >
                                  {newsItem.urgent ? 'عاجل' : '-'}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-xs">
                                {formatDate(newsItem.created_at)}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => openEditDialog('news', newsItem)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="destructive" 
                                    size="sm"
                                    onClick={() => handleDelete('news', newsItem.id)}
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
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="newsletter">
            <div className="space-y-6">
              {/* زر إرسال النشرة البريدية */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      إرسال نشرة بريدية
                    </span>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="ai-button-primary">
                          <Send className="h-4 w-4 mr-2" />
                          إرسال نشرة جديدة
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>إرسال نشرة بريدية للمشتركين</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={async (e) => {
                          e.preventDefault();
                          const formData = new FormData(e.currentTarget);
                          
                          try {
                            setLoading(true);
                            const { data: { session } } = await supabase.auth.getSession();
                            
                            const response = await fetch(
                              'https://ytipvfrlsmazamdyfidk.supabase.co/functions/v1/send-newsletter',
                              {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${session?.access_token}`,
                                },
                                body: JSON.stringify({
                                  subject: formData.get('subject'),
                                  content: formData.get('content'),
                                  subject_ar: formData.get('subject_ar'),
                                  content_ar: formData.get('content_ar'),
                                }),
                              }
                            );

                            const result = await response.json();
                            
                            if (response.ok) {
                              toast({
                                title: "تم إرسال النشرة بنجاح",
                                description: `تم إرسال ${result.sent} رسالة من أصل ${result.total}`,
                              });
                              e.currentTarget.reset();
                            } else {
                              throw new Error(result.error || 'فشل الإرسال');
                            }
                          } catch (error: any) {
                            toast({
                              title: "خطأ في إرسال النشرة",
                              description: error.message,
                              variant: "destructive",
                            });
                          } finally {
                            setLoading(false);
                          }
                        }} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="subject">الموضوع (English)</Label>
                              <Input 
                                id="subject" 
                                name="subject" 
                                placeholder="Newsletter Subject" 
                                required 
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="subject_ar">الموضوع (عربي)</Label>
                              <Input 
                                id="subject_ar" 
                                name="subject_ar" 
                                placeholder="موضوع النشرة" 
                                required 
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="content">المحتوى (English)</Label>
                            <Textarea 
                              id="content" 
                              name="content" 
                              placeholder="Newsletter content in English..."
                              rows={8}
                              required 
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="content_ar">المحتوى (عربي)</Label>
                            <Textarea 
                              id="content_ar" 
                              name="content_ar" 
                              placeholder="محتوى النشرة بالعربية..."
                              rows={8}
                              required 
                            />
                          </div>

                          <div className="flex justify-end gap-2">
                            <DialogTrigger asChild>
                              <Button type="button" variant="outline">
                                إلغاء
                              </Button>
                            </DialogTrigger>
                            <Button type="submit" disabled={loading}>
                              {loading ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  جاري الإرسال...
                                </>
                              ) : (
                                <>
                                  <Send className="h-4 w-4 mr-2" />
                                  إرسال النشرة
                                </>
                              )}
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </CardTitle>
                </CardHeader>
              </Card>

              {/* قائمة المشتركين */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    مشتركي القائمة البريدية ({newsletterSubscriptions.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>الاسم</TableHead>
                          <TableHead>البريد الإلكتروني</TableHead>
                          <TableHead>تاريخ الاشتراك</TableHead>
                          <TableHead>الحالة</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {newsletterSubscriptions.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center py-8">
                              لا توجد اشتراكات في القائمة البريدية
                            </TableCell>
                          </TableRow>
                        ) : (
                          newsletterSubscriptions.map((subscription) => (
                            <TableRow key={subscription.id}>
                              <TableCell className="font-medium">
                                {subscription.name || 'غير محدد'}
                              </TableCell>
                              <TableCell>{subscription.email}</TableCell>
                              <TableCell>
                                {formatDate(subscription.subscribed_at)}
                              </TableCell>
                              <TableCell>
                                <Badge variant={subscription.is_active ? 'default' : 'secondary'}>
                                  {subscription.is_active ? 'نشط' : 'غير نشط'}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Prompts Tab */}
          <TabsContent value="prompts">
            <PromptsManager />
          </TabsContent>

          {/* News Tab - using enhanced component */}
          <TabsContent value="news">
            <NewsManager />
          </TabsContent>

          {/* Newsletter Tab */}
          <TabsContent value="newsletter">
            <NewsletterManager />
          </TabsContent>

        </Tabs>
        {/* Edit/Create Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingItem?.isNew ? 'إضافة جديد' : 'تعديل'}
              </DialogTitle>
            </DialogHeader>
            {editingItem && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {editingItem.table === 'articles' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">العنوان</label>
                        <Input name="title" defaultValue={editingItem.title || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">العنوان بالعربية</label>
                        <Input name="title_ar" defaultValue={editingItem.title_ar || ''} required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">المحتوى</label>
                      <Textarea name="content" defaultValue={editingItem.content || ''} rows={4} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">المحتوى بالعربية</label>
                      <Textarea name="content_ar" defaultValue={editingItem.content_ar || ''} rows={4} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">الملخص</label>
                        <Textarea name="excerpt" defaultValue={editingItem.excerpt || ''} rows={2} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الملخص بالعربية</label>
                        <Textarea name="excerpt_ar" defaultValue={editingItem.excerpt_ar || ''} rows={2} />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">الكاتب</label>
                        <Input name="author" defaultValue={editingItem.author || 'نبيل موصلي'} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">القسم</label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">رابط الصورة</label>
                        <Input name="image" defaultValue={editingItem.image || ''} />
                      </div>
                    </div>
                    <div>
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="published" 
                          value="true"
                          defaultChecked={editingItem.published || false} 
                        />
                        منشور
                      </label>
                    </div>
                  </>
                )}

                {editingItem.table === 'ai_tools' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">الاسم</label>
                        <Input name="name" defaultValue={editingItem.name || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الاسم بالعربية</label>
                        <Input name="name_ar" defaultValue={editingItem.name_ar || ''} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">الوصف</label>
                        <Textarea name="description" defaultValue={editingItem.description || ''} rows={3} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الوصف بالعربية</label>
                        <Textarea name="description_ar" defaultValue={editingItem.description_ar || ''} rows={3} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">القسم</label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الموقع</label>
                        <Input name="website" defaultValue={editingItem.website || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">السعر</label>
                        <Input name="pricing" defaultValue={editingItem.pricing || 'Free'} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">التقييم</label>
                        <Input name="rating" type="number" step="0.1" min="0" max="5" defaultValue={editingItem.rating || ''} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">عدد المستخدمين</label>
                        <Input name="users" defaultValue={editingItem.users || ''} />
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="featured" 
                          value="true"
                          defaultChecked={editingItem.featured || false} 
                        />
                        مميز
                      </label>
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="arabic_support" 
                          value="true"
                          defaultChecked={editingItem.arabic_support || false} 
                        />
                        يدعم العربية
                      </label>
                    </div>
                  </>
                )}

                {editingItem.table === 'videos' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">العنوان</label>
                        <Input name="title" defaultValue={editingItem.title || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">العنوان بالعربية</label>
                        <Input name="title_ar" defaultValue={editingItem.title_ar || ''} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">الوصف</label>
                        <Textarea name="description" defaultValue={editingItem.description || ''} rows={3} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الوصف بالعربية</label>
                        <Textarea name="description_ar" defaultValue={editingItem.description_ar || ''} rows={3} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">المدة</label>
                        <Input name="duration" defaultValue={editingItem.duration || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">القسم</label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">المشاهدات</label>
                        <Input name="views" defaultValue={editingItem.views || '0'} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الإعجابات</label>
                        <Input name="likes" defaultValue={editingItem.likes || '0'} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">رابط يوتيوب</label>
                        <Input name="youtube_url" defaultValue={editingItem.youtube_url || ''} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الصورة المصغرة</label>
                        <Input name="thumbnail" defaultValue={editingItem.thumbnail || ''} />
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="published" 
                          value="true"
                          defaultChecked={editingItem.published || false} 
                        />
                        منشور
                      </label>
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="featured" 
                          value="true"
                          defaultChecked={editingItem.featured || false} 
                        />
                        مميز
                      </label>
                    </div>
                  </>
                )}

                {editingItem.table === 'news' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">العنوان</label>
                        <Input name="title" defaultValue={editingItem.title || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">العنوان بالعربية</label>
                        <Input name="title_ar" defaultValue={editingItem.title_ar || ''} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">المحتوى</label>
                        <Textarea name="content" defaultValue={editingItem.content || ''} rows={4} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">المحتوى بالعربية</label>
                        <Textarea name="content_ar" defaultValue={editingItem.content_ar || ''} rows={4} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">الملخص</label>
                        <Textarea name="summary" defaultValue={editingItem.summary || ''} rows={2} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">الملخص بالعربية</label>
                        <Textarea name="summary_ar" defaultValue={editingItem.summary_ar || ''} rows={2} />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">المصدر</label>
                        <Input name="source" defaultValue={editingItem.source || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">القسم</label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">رابط الخبر</label>
                        <Input name="url" defaultValue={editingItem.url || ''} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">رابط الصورة</label>
                      <Input name="image" defaultValue={editingItem.image || ''} />
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="published" 
                          value="true"
                          defaultChecked={editingItem.published || false} 
                        />
                        منشور
                      </label>
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="trending" 
                          value="true"
                          defaultChecked={editingItem.trending || false} 
                        />
                        متداول
                      </label>
                      <label className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          name="urgent" 
                          value="true"
                          defaultChecked={editingItem.urgent || false} 
                        />
                        عاجل
                      </label>
                    </div>
                  </>
                )}

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    إلغاء
                  </Button>
                  <Button type="submit">
                    {editingItem.isNew ? 'إضافة' : 'تحديث'}
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Admin;
