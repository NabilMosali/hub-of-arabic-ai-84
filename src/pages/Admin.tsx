import React, { useState } from 'react';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from '@/components/ui/alert-dialog';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { JoinApplication, NewsletterSubscription } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Eye, FileText, Video, Mail, Users, Trash2, Shield, UserCheck, Plus, Edit, Newspaper, Bot, Check, X, Send, Loader2, Sparkles, BookOpen, Package, Globe, Rocket, MessageSquare, GraduationCap, Megaphone, Cpu, BarChart3, Search, Lightbulb } from 'lucide-react';
import ImageUploader from '@/components/admin/ImageUploader';
import ToolsScraper from '@/components/admin/ToolsScraper';
import UpdateToolImages from '@/components/admin/UpdateToolImages';
import GenerateToolDetails from '@/components/admin/GenerateToolDetails';
import NewsManager from '@/components/admin/NewsManager';
import PromptsManager from '@/components/admin/PromptsManager';
import NewsletterManager from '@/components/admin/NewsletterManager';
import VideosManager from '@/components/admin/VideosManager';
import CoursesManager from '@/components/admin/CoursesManager';
import ToolsManager from '@/components/admin/ToolsManager';
import PromptPacksManager from '@/components/admin/PromptPacksManager';
import TrialRequestsManager from '@/components/admin/TrialRequestsManager';
import ContactMessagesManager from '@/components/admin/ContactMessagesManager';
import CourseRegistrationsManager from '@/components/admin/CourseRegistrationsManager';
import JoinApplicationsManager from '@/components/admin/JoinApplicationsManager';
import AnnouncementsManager from '@/components/admin/AnnouncementsManager';
import AgentResourcesManager from '@/components/admin/AgentResourcesManager';
import N8NLessonsManager from '@/components/admin/N8NLessonsManager';
import AllAnalyzerLeadsManager from '@/components/admin/AllAnalyzerLeadsManager';
import AgentPlatformLeadsManager from '@/components/admin/AgentPlatformLeadsManager';
import ToolSuggestionsManager from '@/components/admin/ToolSuggestionsManager';
import AIAgentsManager from '@/components/admin/AIAgentsManager';
import AgentDashboard from '@/components/admin/AgentDashboard';
import SkillsImportManager from '@/components/admin/SkillsImportManager';
import SkillsAdminManager from '@/components/admin/SkillsAdminManager';
import ContentHubManager from '@/components/admin/ContentHubManager';
import TeamMembersManager from '@/components/admin/TeamMembersManager';
import { useToast } from '@/hooks/use-toast';
import AdminWorkspace, { AdminOverview } from '@/components/admin/AdminWorkspace';
import { useLanguage } from '@/contexts/LanguageContext';

type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  role?: string;
};

const Admin = () => {
  const { user, isAdmin } = useAuth();
  const { isRTL } = useLanguage();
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
  const [articleImage, setArticleImage] = useState('');
  const [deletingUser, setDeletingUser] = useState<UserProfile | null>(null);
  const [deletingUserBusy, setDeletingUserBusy] = useState(false);
  const [deleteUserError, setDeleteUserError] = useState('');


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
    if (isAdmin) fetchUsers();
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
      fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const confirmUserDeletion = async () => {
    if (!isAdmin || !deletingUser || deletingUser.id === user?.id || deletingUserBusy) return;
    setDeletingUserBusy(true);
    setDeleteUserError('');
    try {
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { userId: deletingUser.id, confirmed: true },
      });
      if (error) {
        let message = error.message;
        if (error instanceof FunctionsHttpError) {
          const details = await error.context.json().catch(() => null);
          if (typeof details?.error === 'string') message = details.error;
        }
        throw new Error(message);
      }
      if (data?.success !== true) throw new Error(isRTL ? 'لم يكتمل حذف المستخدم.' : 'User deletion did not complete.');
      setUsers(current => current.filter(profile => profile.id !== deletingUser.id));
      setDeletingUser(null);
      toast({ title: isRTL ? 'تم حذف المستخدم' : 'User deleted' });
      await fetchUsers();
    } catch (error) {
      setDeleteUserError(error instanceof Error ? error.message : isRTL ? 'تعذر حذف المستخدم.' : 'Could not delete user.');
    } finally {
      setDeletingUserBusy(false);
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

  // CRUD Functions
  const handleCreate = async (table: 'articles' | 'ai_tools' | 'videos' | 'news', data: any) => {
    try {
      const { error } = await supabase.from(table).insert(data);
      if (error) throw error;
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
    setArticleImage('');
    setIsDialogOpen(true);
  };

  const openEditDialog = (table: string, item: any) => {
    setEditingItem({ ...item, table, isNew: false });
    if (table === 'articles') setArticleImage(item.image || '');
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data: any = {};
    
    formData.forEach((value, key) => {
      if (key === 'published' || key === 'featured' || key === 'arabic_support' || key === 'trending' || key === 'urgent') {
        data[key] = value === 'true';
      } else if (key === 'supported_languages' || key === 'features') {
        data[key] = value ? (value as string).split(',').map(s => s.trim()) : [];
      } else {
        data[key] = value;
      }
    });

    if (editingItem.table === 'articles' && articleImage) {
      data.image = articleImage;
    }

    if (editingItem.isNew) {
      handleCreate(editingItem.table, data);
    } else {
      handleUpdate(editingItem.table, editingItem.id, data);
    }
    setArticleImage('');
  };

  const recentContent = [
    ...articles.map(item => ({ id: item.id, title: (isRTL ? item.title_ar : item.title) || item.title, date: item.created_at, published: item.published, tab: 'articles' })),
    ...news.map(item => ({ id: item.id, title: (isRTL ? item.title_ar : item.title) || item.title, date: item.created_at, published: item.published, tab: 'news' })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);
  const metrics = [
    { ar: 'أدوات الذكاء الاصطناعي', en: 'AI tools', value: aiTools.length, tab: 'ai-tools', icon: Bot },
    { ar: 'المقالات', en: 'Articles', value: articles.length, tab: 'articles', icon: FileText },
    { ar: 'الأخبار', en: 'News', value: news.length, tab: 'news', icon: Newspaper },
    { ar: 'الفيديوهات', en: 'Videos', value: videos.length, tab: 'videos', icon: Video },
    { ar: 'طلبات الانضمام', en: 'Join applications', value: joinApplications.length, tab: 'applications', icon: UserCheck },
    { ar: 'مشتركو النشرة', en: 'Newsletter subscribers', value: newsletterSubscriptions.length, tab: 'newsletter', icon: Mail },
    ...(isAdmin ? [{ ar: 'المستخدمون', en: 'Users', value: users.length, tab: 'users', icon: Users }] : []),
  ];

  return (
    <AdminWorkspace activeTab={activeTab} onNavigate={setActiveTab} isAdmin={isAdmin}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full min-w-0">
          <TabsContent value="overview" className="mt-0">
            <AdminOverview metrics={metrics} recent={recentContent} onNavigate={setActiveTab} />
          </TabsContent>

          {/* Users */}
          <TabsContent value="team-members"><TeamMembersManager /></TabsContent>
          {isAdmin && <TabsContent value="users">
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
                          <TableCell colSpan={6} className="text-center py-8">جاري التحميل...</TableCell>
                        </TableRow>
                      ) : users.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">لا توجد مستخدمين</TableCell>
                        </TableRow>
                      ) : (
                        users.map((userProfile) => (
                          <TableRow key={userProfile.id}>
                            <TableCell className="font-medium">{userProfile.full_name || 'غير محدد'}</TableCell>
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
                            <TableCell>{formatDate(userProfile.created_at)}</TableCell>
                            <TableCell>
                              <Badge variant={getRoleBadgeVariant(userProfile.role || 'user')}>
                                {getRoleLabel(userProfile.role || 'user')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => { setDeleteUserError(''); setDeletingUser(userProfile); }}
                                disabled={!isAdmin || deletingUserBusy || userProfile.id === user?.id}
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
          </TabsContent>}

          <TabsContent value="announcements">
            <AnnouncementsManager />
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
                          <TableCell className="font-medium max-w-[200px] truncate">{article.title_ar || article.title}</TableCell>
                          <TableCell>{article.author}</TableCell>
                          <TableCell><Badge variant="outline">{article.category}</Badge></TableCell>
                          <TableCell>
                            <Badge variant={article.published ? 'default' : 'secondary'}>
                              {article.published ? 'منشور' : 'مسودة'}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(article.created_at)}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => openEditDialog('articles', article)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="destructive" size="sm" onClick={() => handleDelete('articles', article.id)}>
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
            <NewsManager />
          </TabsContent>

          <TabsContent value="videos">
            <VideosManager />
          </TabsContent>

          <TabsContent value="content-hub">
            <ContentHubManager onOpenEditor={setActiveTab} />
          </TabsContent>

          <TabsContent value="courses">
            <CoursesManager />
          </TabsContent>

          <TabsContent value="n8n-lessons">
            <N8NLessonsManager />
          </TabsContent>

          <TabsContent value="ai-tools">
            <ToolsManager />
            <div className="mt-6 space-y-4">
              <UpdateToolImages />
              <GenerateToolDetails />
            </div>
          </TabsContent>

          <TabsContent value="ai-agents-registry">
            <div className="space-y-6">
              <AgentDashboard />
              <AIAgentsManager />

            </div>
          </TabsContent>

          <TabsContent value="skills">
            <div className="space-y-6">
              <SkillsAdminManager />
              <SkillsImportManager />
            </div>
          </TabsContent>

          <TabsContent value="tool-suggestions">
            <ToolSuggestionsManager />
          </TabsContent>

          <TabsContent value="scraper">
            <ToolsScraper />
          </TabsContent>

          <TabsContent value="prompts">
            <PromptsManager />
          </TabsContent>

          <TabsContent value="prompt-packs">
            <PromptPacksManager />
          </TabsContent>

          <TabsContent value="contact-messages">
            <ContactMessagesManager />
          </TabsContent>

          <TabsContent value="applications">
            <JoinApplicationsManager />
          </TabsContent>

          <TabsContent value="course-registrations">
            <CourseRegistrationsManager />
          </TabsContent>

          <TabsContent value="trial-requests">
            <TrialRequestsManager />
          </TabsContent>

          <TabsContent value="analyzer-leads">
            <AllAnalyzerLeadsManager />
          </TabsContent>

          <TabsContent value="agent-platform-leads">
            <AgentPlatformLeadsManager />
          </TabsContent>

          <TabsContent value="agent-resources">
            <AgentResourcesManager />
          </TabsContent>

          <TabsContent value="newsletter">
            <NewsletterManager />
          </TabsContent>
        </Tabs>

        {/* Edit/Create Dialog */}
        <AlertDialog open={isAdmin && Boolean(deletingUser)} onOpenChange={open => { if (!open && !deletingUserBusy) setDeletingUser(null); }}>
          <AlertDialogContent dir={isRTL ? 'rtl' : 'ltr'}>
            <AlertDialogHeader>
              <AlertDialogTitle>{isRTL ? 'حذف المستخدم نهائيًا؟' : 'Permanently delete user?'}</AlertDialogTitle>
              <AlertDialogDescription>
                {isRTL ? 'سيُحذف حساب الدخول والملف الشخصي، ولا يمكن التراجع عن هذه العملية.' : 'The sign-in account and profile will be deleted. This cannot be undone.'}
                <span className="mt-2 block font-medium">{deletingUser?.full_name}</span>
                <span className="block" dir="ltr">{deletingUser?.email}</span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            {deleteUserError && <p role="alert" className="text-sm text-destructive">{deleteUserError}</p>}
            <AlertDialogFooter>
              <Button variant="outline" disabled={deletingUserBusy} onClick={() => setDeletingUser(null)}>{isRTL ? 'إلغاء' : 'Cancel'}</Button>
              <Button variant="destructive" disabled={deletingUserBusy} onClick={confirmUserDeletion}>
                {deletingUserBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {isRTL ? 'تأكيد الحذف' : 'Confirm deletion'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem?.isNew ? 'إضافة جديد' : 'تعديل'}</DialogTitle>
            </DialogHeader>
            {editingItem && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {editingItem.table === 'articles' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>العنوان</Label>
                        <Input name="title" defaultValue={editingItem.title || ''} required />
                      </div>
                      <div>
                        <Label>العنوان بالعربية</Label>
                        <Input name="title_ar" defaultValue={editingItem.title_ar || ''} required />
                      </div>
                    </div>
                    <div>
                      <Label>المحتوى</Label>
                      <Textarea name="content" defaultValue={editingItem.content || ''} rows={4} required />
                    </div>
                    <div>
                      <Label>المحتوى بالعربية</Label>
                      <Textarea name="content_ar" defaultValue={editingItem.content_ar || ''} rows={4} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>الملخص</Label>
                        <Textarea name="excerpt" defaultValue={editingItem.excerpt || ''} rows={2} />
                      </div>
                      <div>
                        <Label>الملخص بالعربية</Label>
                        <Textarea name="excerpt_ar" defaultValue={editingItem.excerpt_ar || ''} rows={2} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>الكاتب</Label>
                        <Input name="author" defaultValue={editingItem.author || 'نبيل موصلي'} />
                      </div>
                      <div>
                        <Label>القسم</Label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                    </div>
                    <ImageUploader label="صورة المقال" value={articleImage} onChange={setArticleImage} folder="articles" />
                    <div>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="published" value="true" defaultChecked={editingItem.published || false} />
                        منشور
                      </label>
                    </div>
                  </>
                )}

                {editingItem.table === 'ai_tools' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>الاسم</Label>
                        <Input name="name" defaultValue={editingItem.name || ''} required />
                      </div>
                      <div>
                        <Label>الاسم بالعربية</Label>
                        <Input name="name_ar" defaultValue={editingItem.name_ar || ''} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>الوصف</Label>
                        <Textarea name="description" defaultValue={editingItem.description || ''} rows={3} required />
                      </div>
                      <div>
                        <Label>الوصف بالعربية</Label>
                        <Textarea name="description_ar" defaultValue={editingItem.description_ar || ''} rows={3} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label>القسم</Label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                      <div>
                        <Label>الموقع</Label>
                        <Input name="website" defaultValue={editingItem.website || ''} required />
                      </div>
                      <div>
                        <Label>السعر</Label>
                        <Input name="pricing" defaultValue={editingItem.pricing || 'Free'} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>التقييم</Label>
                        <Input name="rating" type="number" step="0.1" min="0" max="5" defaultValue={editingItem.rating || ''} />
                      </div>
                      <div>
                        <Label>عدد المستخدمين</Label>
                        <Input name="users" defaultValue={editingItem.users || ''} />
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="featured" value="true" defaultChecked={editingItem.featured || false} />
                        مميز
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="arabic_support" value="true" defaultChecked={editingItem.arabic_support || false} />
                        يدعم العربية
                      </label>
                    </div>
                  </>
                )}

                {editingItem.table === 'videos' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>العنوان</Label>
                        <Input name="title" defaultValue={editingItem.title || ''} required />
                      </div>
                      <div>
                        <Label>العنوان بالعربية</Label>
                        <Input name="title_ar" defaultValue={editingItem.title_ar || ''} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>الوصف</Label>
                        <Textarea name="description" defaultValue={editingItem.description || ''} rows={3} required />
                      </div>
                      <div>
                        <Label>الوصف بالعربية</Label>
                        <Textarea name="description_ar" defaultValue={editingItem.description_ar || ''} rows={3} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <Label>المدة</Label>
                        <Input name="duration" defaultValue={editingItem.duration || ''} required />
                      </div>
                      <div>
                        <Label>القسم</Label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                      <div>
                        <Label>المشاهدات</Label>
                        <Input name="views" defaultValue={editingItem.views || '0'} />
                      </div>
                      <div>
                        <Label>الإعجابات</Label>
                        <Input name="likes" defaultValue={editingItem.likes || '0'} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>رابط يوتيوب</Label>
                        <Input name="youtube_url" defaultValue={editingItem.youtube_url || ''} />
                      </div>
                      <div>
                        <Label>الصورة المصغرة</Label>
                        <Input name="thumbnail" defaultValue={editingItem.thumbnail || ''} />
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="published" value="true" defaultChecked={editingItem.published || false} />
                        منشور
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="featured" value="true" defaultChecked={editingItem.featured || false} />
                        مميز
                      </label>
                    </div>
                  </>
                )}

                {editingItem.table === 'news' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>العنوان</Label>
                        <Input name="title" defaultValue={editingItem.title || ''} required />
                      </div>
                      <div>
                        <Label>العنوان بالعربية</Label>
                        <Input name="title_ar" defaultValue={editingItem.title_ar || ''} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>المحتوى</Label>
                        <Textarea name="content" defaultValue={editingItem.content || ''} rows={4} />
                      </div>
                      <div>
                        <Label>المحتوى بالعربية</Label>
                        <Textarea name="content_ar" defaultValue={editingItem.content_ar || ''} rows={4} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>الملخص</Label>
                        <Textarea name="summary" defaultValue={editingItem.summary || ''} rows={2} />
                      </div>
                      <div>
                        <Label>الملخص بالعربية</Label>
                        <Textarea name="summary_ar" defaultValue={editingItem.summary_ar || ''} rows={2} />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label>المصدر</Label>
                        <Input name="source" defaultValue={editingItem.source || ''} required />
                      </div>
                      <div>
                        <Label>القسم</Label>
                        <Input name="category" defaultValue={editingItem.category || ''} required />
                      </div>
                      <div>
                        <Label>رابط الخبر</Label>
                        <Input name="url" defaultValue={editingItem.url || ''} />
                      </div>
                    </div>
                    <div>
                      <Label>رابط الصورة</Label>
                      <Input name="image" defaultValue={editingItem.image || ''} />
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="published" value="true" defaultChecked={editingItem.published || false} />
                        منشور
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="trending" value="true" defaultChecked={editingItem.trending || false} />
                        متداول
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="urgent" value="true" defaultChecked={editingItem.urgent || false} />
                        عاجل
                      </label>
                    </div>
                  </>
                )}

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
                  <Button type="submit">{editingItem.isNew ? 'إضافة' : 'تحديث'}</Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
    </AdminWorkspace>
  );
};

export default Admin;
