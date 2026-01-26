import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  useCommentCampaigns, 
  useSocialAccounts, 
  useCreateCampaign,
  useUpdateCampaign,
  useDeleteCampaign,
  useUserQuota,
  CommentCampaign
} from '@/hooks/useAutomation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Plus, 
  MoreVertical, 
  Play, 
  Pause, 
  Trash2, 
  Edit,
  MessageSquare,
  Target,
  Zap,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import CampaignRulesEditor from './CampaignRulesEditor';

const CampaignsManager = () => {
  const { isRTL } = useLanguage();
  const { data: campaigns = [], isLoading } = useCommentCampaigns();
  const { data: accounts = [] } = useSocialAccounts();
  const { data: quota } = useUserQuota();
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();
  const deleteCampaign = useDeleteCampaign();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<CommentCampaign | null>(null);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  const [formData, setFormData] = useState<{
    name: string;
    name_ar: string;
    description: string;
    social_account_id: string;
    campaign_type: 'keyword' | 'all_comments' | 'sentiment' | 'custom';
  }>({
    name: '',
    name_ar: '',
    description: '',
    social_account_id: '',
    campaign_type: 'keyword'
  });

  const canCreateMore = quota 
    ? campaigns.length < quota.max_campaigns 
    : true;

  const handleCreate = async () => {
    if (!formData.name) return;
    
    await createCampaign.mutateAsync({
      ...formData,
      social_account_id: formData.social_account_id || undefined
    });
    
    setFormData({ name: '', name_ar: '', description: '', social_account_id: '', campaign_type: 'keyword' });
    setIsCreateOpen(false);
  };

  const handleStatusChange = async (campaign: CommentCampaign, newStatus: 'active' | 'paused' | 'draft') => {
    await updateCampaign.mutateAsync({ id: campaign.id, status: newStatus });
  };

  const handleDelete = async (id: string) => {
    if (confirm(isRTL ? 'هل أنت متأكد من حذف هذه الحملة؟' : 'Are you sure you want to delete this campaign?')) {
      await deleteCampaign.mutateAsync(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'draft': return 'bg-gray-500';
      case 'completed': return 'bg-blue-500';
      case 'archived': return 'bg-gray-400';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      active: { ar: 'نشط', en: 'Active' },
      paused: { ar: 'متوقف', en: 'Paused' },
      draft: { ar: 'مسودة', en: 'Draft' },
      completed: { ar: 'مكتمل', en: 'Completed' },
      archived: { ar: 'مؤرشف', en: 'Archived' }
    };
    return isRTL ? labels[status]?.ar : labels[status]?.en;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            {isRTL ? 'حملات التعليقات التلقائية' : 'Auto-Reply Campaigns'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isRTL 
              ? 'أنشئ حملات للرد التلقائي على التعليقات'
              : 'Create campaigns for automatic comment replies'}
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button disabled={!canCreateMore} className="gap-2">
              <Plus className="h-4 w-4" />
              {isRTL ? 'حملة جديدة' : 'New Campaign'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {isRTL ? 'إنشاء حملة جديدة' : 'Create New Campaign'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{isRTL ? 'اسم الحملة' : 'Campaign Name'}</Label>
                <Input
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder={isRTL ? 'أدخل اسم الحملة...' : 'Enter campaign name...'}
                />
              </div>
              <div className="space-y-2">
                <Label>{isRTL ? 'الاسم بالعربية (اختياري)' : 'Arabic Name (optional)'}</Label>
                <Input
                  value={formData.name_ar}
                  onChange={e => setFormData({ ...formData, name_ar: e.target.value })}
                  placeholder={isRTL ? 'الاسم بالعربية...' : 'Arabic name...'}
                  dir="rtl"
                />
              </div>
              <div className="space-y-2">
                <Label>{isRTL ? 'الحساب المستهدف' : 'Target Account'}</Label>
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
                        {account.account_name} ({account.platform})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{isRTL ? 'نوع الحملة' : 'Campaign Type'}</Label>
                <Select
                  value={formData.campaign_type}
                  onValueChange={value => setFormData({ ...formData, campaign_type: value as 'keyword' | 'all_comments' | 'sentiment' | 'custom' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="keyword">
                      {isRTL ? 'بالكلمات المفتاحية' : 'Keyword-based'}
                    </SelectItem>
                    <SelectItem value="all_comments">
                      {isRTL ? 'جميع التعليقات' : 'All Comments'}
                    </SelectItem>
                    <SelectItem value="sentiment">
                      {isRTL ? 'بتحليل المشاعر' : 'Sentiment-based'}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{isRTL ? 'الوصف (اختياري)' : 'Description (optional)'}</Label>
                <Textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder={isRTL ? 'وصف مختصر للحملة...' : 'Brief campaign description...'}
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                {isRTL ? 'إلغاء' : 'Cancel'}
              </Button>
              <Button 
                onClick={handleCreate} 
                disabled={!formData.name || createCampaign.isPending}
              >
                {createCampaign.isPending 
                  ? (isRTL ? 'جاري الإنشاء...' : 'Creating...') 
                  : (isRTL ? 'إنشاء' : 'Create')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Campaigns List */}
      {isLoading ? (
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-5 bg-muted rounded w-1/3" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">
              {isRTL ? 'لا توجد حملات بعد' : 'No Campaigns Yet'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {isRTL 
                ? 'أنشئ أول حملة للبدء في الرد التلقائي على التعليقات'
                : 'Create your first campaign to start auto-replying to comments'}
            </p>
            <Button onClick={() => setIsCreateOpen(true)} disabled={!canCreateMore}>
              <Plus className="h-4 w-4 mr-2" />
              {isRTL ? 'إنشاء حملة' : 'Create Campaign'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {campaigns.map(campaign => (
            <Card key={campaign.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">
                        {isRTL ? campaign.name_ar || campaign.name : campaign.name}
                      </h3>
                      <Badge className={`${getStatusColor(campaign.status)} text-white`}>
                        {getStatusLabel(campaign.status)}
                      </Badge>
                      <Badge variant="outline" className="capitalize">
                        {campaign.campaign_type.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    {campaign.description && (
                      <p className="text-sm text-muted-foreground mb-3">
                        {campaign.description}
                      </p>
                    )}

                    {/* Stats */}
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        <span>{campaign.stats?.total_comments_processed || 0}</span>
                        <span className="text-muted-foreground">
                          {isRTL ? 'تعليق' : 'comments'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Zap className="h-4 w-4 text-muted-foreground" />
                        <span>{campaign.stats?.total_replies_sent || 0}</span>
                        <span className="text-muted-foreground">
                          {isRTL ? 'رد' : 'replies'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        <span>{campaign.stats?.success_rate || 0}%</span>
                        <span className="text-muted-foreground">
                          {isRTL ? 'نجاح' : 'success'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          {format(new Date(campaign.created_at), 'PP', { locale: isRTL ? ar : undefined })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedCampaign(campaign);
                        setIsRulesOpen(true);
                      }}
                    >
                      {isRTL ? 'القواعد' : 'Rules'}
                    </Button>

                    {campaign.status === 'active' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(campaign, 'paused')}
                      >
                        <Pause className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleStatusChange(campaign, 'active')}
                        disabled={!campaign.social_account_id}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="ghost">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="h-4 w-4 mr-2" />
                          {isRTL ? 'تعديل' : 'Edit'}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive"
                          onClick={() => handleDelete(campaign.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {isRTL ? 'حذف' : 'Delete'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rules Editor Dialog */}
      {selectedCampaign && (
        <Dialog open={isRulesOpen} onOpenChange={setIsRulesOpen}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {isRTL ? 'قواعد الحملة: ' : 'Campaign Rules: '}
                {isRTL ? selectedCampaign.name_ar || selectedCampaign.name : selectedCampaign.name}
              </DialogTitle>
            </DialogHeader>
            <CampaignRulesEditor campaignId={selectedCampaign.id} />
          </DialogContent>
        </Dialog>
      )}

      {/* Quota Warning */}
      {!canCreateMore && (
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              {isRTL 
                ? `وصلت للحد الأقصى من الحملات (${quota?.max_campaigns}). قم بالترقية لإنشاء المزيد.`
                : `You've reached the maximum campaigns limit (${quota?.max_campaigns}). Upgrade to create more.`}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CampaignsManager;
