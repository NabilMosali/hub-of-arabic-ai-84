import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  useScheduledPosts, 
  useSocialAccounts, 
  useCreateScheduledPost,
  useDeleteScheduledPost,
  useUserQuota
} from '@/hooks/useAutomation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { 
  Plus, 
  Calendar,
  Clock,
  Trash2,
  Facebook,
  Instagram,
  Image,
  Video,
  Link,
  FileText,
  Upload,
  Rss,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const PostScheduler = () => {
  const { isRTL } = useLanguage();
  const { data: posts = [], isLoading } = useScheduledPosts();
  const { data: accounts = [] } = useSocialAccounts();
  const { data: quota } = useUserQuota();
  const createPost = useCreateScheduledPost();
  const deletePost = useDeleteScheduledPost();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    content: '',
    content_ar: '',
    social_account_id: '',
    scheduled_for: '',
    media_type: 'text' as 'text' | 'image' | 'video' | 'link',
    link_url: ''
  });

  const canScheduleMore = quota 
    ? posts.filter(p => p.status === 'scheduled').length < quota.max_scheduled_posts_per_month 
    : true;

  const handleCreate = async () => {
    if (!formData.content || !formData.scheduled_for) return;
    
    await createPost.mutateAsync({
      content: formData.content,
      content_ar: formData.content_ar || undefined,
      social_account_id: formData.social_account_id || undefined,
      scheduled_for: new Date(formData.scheduled_for).toISOString(),
      media_type: formData.media_type,
      link_url: formData.link_url || undefined,
      status: 'scheduled',
      source: 'manual'
    });
    
    setFormData({
      content: '',
      content_ar: '',
      social_account_id: '',
      scheduled_for: '',
      media_type: 'text',
      link_url: ''
    });
    setIsCreateOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm(isRTL ? 'هل أنت متأكد من حذف هذا المنشور؟' : 'Delete this post?')) {
      await deletePost.mutateAsync(id);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'published': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      scheduled: { ar: 'مجدول', en: 'Scheduled' },
      publishing: { ar: 'جاري النشر', en: 'Publishing' },
      published: { ar: 'منشور', en: 'Published' },
      failed: { ar: 'فشل', en: 'Failed' },
      cancelled: { ar: 'ملغي', en: 'Cancelled' },
      draft: { ar: 'مسودة', en: 'Draft' }
    };
    return isRTL ? labels[status]?.ar : labels[status]?.en;
  };

  const scheduledPosts = posts.filter(p => p.status === 'scheduled');
  const publishedPosts = posts.filter(p => p.status === 'published');
  const failedPosts = posts.filter(p => p.status === 'failed' || p.status === 'cancelled');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            {isRTL ? 'جدولة المنشورات' : 'Post Scheduler'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isRTL 
              ? 'جدول منشوراتك على Facebook و Instagram'
              : 'Schedule your posts on Facebook and Instagram'}
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button disabled={!canScheduleMore} className="gap-2">
              <Plus className="h-4 w-4" />
              {isRTL ? 'جدولة منشور' : 'Schedule Post'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {isRTL ? 'جدولة منشور جديد' : 'Schedule New Post'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{isRTL ? 'الحساب' : 'Account'}</Label>
                <Select
                  value={formData.social_account_id}
                  onValueChange={value => setFormData({ ...formData, social_account_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={isRTL ? 'اختر حساباً...' : 'Select account...'} />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map(account => (
                      <SelectItem key={account.id} value={account.id}>
                        <span className="flex items-center gap-2">
                          {account.platform === 'facebook' 
                            ? <Facebook className="h-4 w-4" />
                            : <Instagram className="h-4 w-4" />
                          }
                          {account.account_name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{isRTL ? 'المحتوى' : 'Content'}</Label>
                <Textarea
                  value={formData.content}
                  onChange={e => setFormData({ ...formData, content: e.target.value })}
                  placeholder={isRTL ? 'اكتب محتوى المنشور...' : 'Write your post content...'}
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">
                  {formData.content.length} / 2200 {isRTL ? 'حرف' : 'characters'}
                </p>
              </div>

              <div className="space-y-2">
                <Label>{isRTL ? 'نوع المحتوى' : 'Content Type'}</Label>
                <div className="flex gap-2">
                  {[
                    { value: 'text', icon: FileText, label: isRTL ? 'نص' : 'Text' },
                    { value: 'image', icon: Image, label: isRTL ? 'صورة' : 'Image' },
                    { value: 'video', icon: Video, label: isRTL ? 'فيديو' : 'Video' },
                    { value: 'link', icon: Link, label: isRTL ? 'رابط' : 'Link' }
                  ].map(type => (
                    <Button
                      key={type.value}
                      type="button"
                      variant={formData.media_type === type.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFormData({ ...formData, media_type: type.value as any })}
                      className="flex-1"
                    >
                      <type.icon className="h-4 w-4 mr-1" />
                      {type.label}
                    </Button>
                  ))}
                </div>
              </div>

              {formData.media_type === 'link' && (
                <div className="space-y-2">
                  <Label>{isRTL ? 'الرابط' : 'Link URL'}</Label>
                  <Input
                    type="url"
                    value={formData.link_url}
                    onChange={e => setFormData({ ...formData, link_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>{isRTL ? 'تاريخ ووقت النشر' : 'Publish Date & Time'}</Label>
                <Input
                  type="datetime-local"
                  value={formData.scheduled_for}
                  onChange={e => setFormData({ ...formData, scheduled_for: e.target.value })}
                  min={new Date().toISOString().slice(0, 16)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                {isRTL ? 'إلغاء' : 'Cancel'}
              </Button>
              <Button 
                onClick={handleCreate}
                disabled={!formData.content || !formData.scheduled_for || createPost.isPending}
              >
                {createPost.isPending 
                  ? (isRTL ? 'جاري الجدولة...' : 'Scheduling...') 
                  : (isRTL ? 'جدولة' : 'Schedule')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Feature Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="border-dashed">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <FileSpreadsheet className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <h4 className="font-medium text-sm">
                {isRTL ? 'استيراد CSV' : 'CSV Import'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {quota?.features?.csv_import 
                  ? (isRTL ? 'متاح' : 'Available')
                  : (isRTL ? 'قريباً' : 'Coming soon')}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <Rss className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <h4 className="font-medium text-sm">
                {isRTL ? 'خلاصات RSS' : 'RSS Feeds'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {quota?.features?.rss_feeds 
                  ? (isRTL ? 'متاح' : 'Available')
                  : (isRTL ? 'قريباً' : 'Coming soon')}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Upload className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <h4 className="font-medium text-sm">
                {isRTL ? 'جدولة جماعية' : 'Bulk Scheduling'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {isRTL ? 'قريباً' : 'Coming soon'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Posts Tabs */}
      <Tabs defaultValue="scheduled">
        <TabsList>
          <TabsTrigger value="scheduled" className="gap-2">
            <Clock className="h-4 w-4" />
            {isRTL ? 'مجدولة' : 'Scheduled'} ({scheduledPosts.length})
          </TabsTrigger>
          <TabsTrigger value="published" className="gap-2">
            <CheckCircle className="h-4 w-4" />
            {isRTL ? 'منشورة' : 'Published'} ({publishedPosts.length})
          </TabsTrigger>
          <TabsTrigger value="failed" className="gap-2">
            <XCircle className="h-4 w-4" />
            {isRTL ? 'فشلت' : 'Failed'} ({failedPosts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="scheduled" className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-24 bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : scheduledPosts.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">
                  {isRTL ? 'لا توجد منشورات مجدولة' : 'No Scheduled Posts'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {isRTL 
                    ? 'جدول أول منشور لك للنشر التلقائي'
                    : 'Schedule your first post for automatic publishing'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {scheduledPosts.map(post => (
                <Card key={post.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusIcon(post.status)}
                          <span className="text-sm font-medium">
                            {getStatusLabel(post.status)}
                          </span>
                          {post.social_account && (
                            <Badge variant="outline" className="text-xs">
                              {post.social_account.platform === 'facebook' 
                                ? <Facebook className="h-3 w-3 mr-1" />
                                : <Instagram className="h-3 w-3 mr-1" />
                              }
                              {post.social_account.account_name}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm line-clamp-2">
                          {isRTL ? post.content_ar || post.content : post.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(post.scheduled_for), 'PPpp', { locale: isRTL ? ar : undefined })}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => handleDelete(post.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="published" className="mt-4">
          {publishedPosts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                {isRTL ? 'لا توجد منشورات منشورة بعد' : 'No published posts yet'}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {publishedPosts.map(post => (
                <Card key={post.id} className="opacity-75">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {getStatusIcon(post.status)}
                      <div className="flex-1">
                        <p className="text-sm line-clamp-2">{post.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(post.scheduled_for), 'PPpp', { locale: isRTL ? ar : undefined })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="failed" className="mt-4">
          {failedPosts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                {isRTL ? 'لا توجد منشورات فاشلة' : 'No failed posts'}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {failedPosts.map(post => (
                <Card key={post.id} className="border-destructive/50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {getStatusIcon(post.status)}
                      <div className="flex-1">
                        <p className="text-sm line-clamp-2">{post.content}</p>
                        {post.error_message && (
                          <p className="text-xs text-destructive mt-1">{post.error_message}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Quota Warning */}
      {!canScheduleMore && (
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              {isRTL 
                ? `وصلت للحد الأقصى من المنشورات الشهرية (${quota?.max_scheduled_posts_per_month}). قم بالترقية لجدولة المزيد.`
                : `You've reached the monthly posts limit (${quota?.max_scheduled_posts_per_month}). Upgrade to schedule more.`}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PostScheduler;
