import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSocialAccounts, useAddDemoAccount, useUserQuota } from '@/hooks/useAutomation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Facebook, 
  Instagram, 
  Plus, 
  Trash2, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Users,
  ExternalLink
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const AccountsManager = () => {
  const { isRTL } = useLanguage();
  const { data: accounts = [], isLoading, refetch } = useSocialAccounts();
  const { data: quota } = useUserQuota();
  const addDemoAccount = useAddDemoAccount();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canAddMore = quota 
    ? accounts.length < quota.max_social_accounts 
    : true;

  const handleDeleteAccount = async (id: string) => {
    setDeletingId(id);
    try {
      const { error } = await supabase
        .from('social_accounts')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      toast.success(isRTL ? 'تم حذف الحساب' : 'Account deleted');
      refetch();
    } catch (error: unknown) {
      toast.error(isRTL ? 'فشل حذف الحساب' : 'Failed to delete account');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            {isRTL ? 'الحسابات المتصلة' : 'Connected Accounts'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isRTL 
              ? 'اربط حسابات Facebook و Instagram لاستخدام الأتمتة'
              : 'Connect Facebook and Instagram accounts for automation'}
          </p>
        </div>
        {quota && (
          <Badge variant="outline">
            {accounts.length} / {quota.max_social_accounts} {isRTL ? 'حساب' : 'accounts'}
          </Badge>
        )}
      </div>

      {/* Demo Mode Notice */}
      <Card className="border-blue-500/50 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-4">
          <AlertCircle className="h-6 w-6 text-blue-500 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-blue-700 dark:text-blue-300">
              {isRTL ? 'وضع العرض التجريبي' : 'Demo Mode'}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {isRTL 
                ? 'يمكنك إضافة حسابات تجريبية لاختبار النظام. للربط الحقيقي، تحتاج إلى تكوين Facebook App.'
                : 'You can add demo accounts to test the system. For real integration, you need to configure a Facebook App.'}
            </p>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => addDemoAccount.mutate('facebook')}
                disabled={!canAddMore || addDemoAccount.isPending}
                className="gap-2"
              >
                <Facebook className="h-4 w-4" />
                {isRTL ? 'إضافة صفحة فيسبوك تجريبية' : 'Add Demo Facebook Page'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addDemoAccount.mutate('instagram')}
                disabled={!canAddMore || addDemoAccount.isPending}
                className="gap-2"
              >
                <Instagram className="h-4 w-4" />
                {isRTL ? 'إضافة حساب انستغرام تجريبي' : 'Add Demo Instagram'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accounts Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-muted" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">
              {isRTL ? 'لا توجد حسابات متصلة' : 'No Connected Accounts'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {isRTL 
                ? 'أضف حساباً تجريبياً للبدء في استكشاف الأتمتة'
                : 'Add a demo account to start exploring automation'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map(account => (
            <Card key={account.id} className="group hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={account.profile_picture || undefined} />
                    <AvatarFallback>
                      {account.platform === 'facebook' 
                        ? <Facebook className="h-6 w-6" />
                        : <Instagram className="h-6 w-6" />
                      }
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{account.account_name}</h3>
                      {account.is_active ? (
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-yellow-500 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {account.platform === 'facebook' ? (
                          <><Facebook className="h-3 w-3 mr-1" /> Facebook</>
                        ) : (
                          <><Instagram className="h-3 w-3 mr-1" /> Instagram</>
                        )}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {account.followers_count.toLocaleString()} {isRTL ? 'متابع' : 'followers'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => refetch()}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDeleteAccount(account.id)}
                    disabled={deletingId === account.id}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Add Account Card */}
          {canAddMore && (
            <Card className="border-dashed hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-6 flex flex-col items-center justify-center h-full min-h-[140px]">
                <Plus className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground text-center">
                  {isRTL ? 'ربط حساب جديد' : 'Connect New Account'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Meta Integration Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {isRTL ? 'كيفية ربط حساب حقيقي' : 'How to Connect a Real Account'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            {isRTL 
              ? 'للربط الحقيقي مع Facebook/Instagram، تحتاج إلى:'
              : 'For real Facebook/Instagram integration, you need:'}
          </p>
          <ol className={`list-decimal ${isRTL ? 'list-inside' : 'ml-4'} space-y-1`}>
            <li>{isRTL ? 'إنشاء Facebook App في Meta for Developers' : 'Create a Facebook App on Meta for Developers'}</li>
            <li>{isRTL ? 'تفعيل صلاحيات Graph API المطلوبة' : 'Enable required Graph API permissions'}</li>
            <li>{isRTL ? 'إضافة App ID و App Secret في الإعدادات' : 'Add App ID and App Secret in settings'}</li>
            <li>{isRTL ? 'ربط صفحاتك عبر OAuth' : 'Connect your pages via OAuth'}</li>
          </ol>
          <Button variant="link" className="p-0 h-auto gap-1" asChild>
            <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer">
              Meta for Developers <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccountsManager;
