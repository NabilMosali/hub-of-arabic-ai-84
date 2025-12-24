import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Mail, Send, Trash2, Check, X, Loader2, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  confirmed: boolean;
  is_active: boolean;
  subscribed_at: string;
  confirmed_at: string | null;
}

const NewsletterManager = () => {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchSubscribers = async () => {
    try {
      const { data, error } = await supabase
        .from('newsletter_subscriptions')
        .select('*')
        .order('subscribed_at', { ascending: false });
      
      if (error) throw error;
      setSubscribers(data || []);
    } catch (error) {
      console.error('Error fetching subscribers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const handleSendNewsletter = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    
    const formData = new FormData(e.currentTarget);
    const subject = formData.get('subject') as string;
    const content = formData.get('content') as string;

    try {
      const { data, error } = await supabase.functions.invoke('send-newsletter', {
        body: { subject, content }
      });
      
      if (error) throw error;
      
      toast.success(`تم إرسال النشرة إلى ${data.sent} مشترك بنجاح`);
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error sending newsletter:', error);
      toast.error('حدث خطأ أثناء إرسال النشرة');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المشترك؟')) return;
    
    try {
      const { error } = await supabase
        .from('newsletter_subscriptions')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
      toast.success('تم إلغاء اشتراك المستخدم');
      fetchSubscribers();
    } catch (error) {
      console.error('Error deleting subscriber:', error);
      toast.error('حدث خطأ');
    }
  };

  const confirmedCount = subscribers.filter(s => s.confirmed && s.is_active).length;
  const pendingCount = subscribers.filter(s => !s.confirmed && s.is_active).length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            إدارة القائمة البريدية
          </CardTitle>
          <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {confirmedCount} مشترك مؤكد
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              {pendingCount} في الانتظار
            </span>
          </div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Send className="h-4 w-4 ml-2" />
              إرسال نشرة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إرسال نشرة بريدية</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSendNewsletter} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">عنوان الرسالة</Label>
                <Input 
                  id="subject" 
                  name="subject" 
                  placeholder="مثال: أحدث أخبار الذكاء الاصطناعي"
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">محتوى الرسالة (HTML مدعوم)</Label>
                <Textarea 
                  id="content" 
                  name="content" 
                  placeholder="اكتب محتوى النشرة هنا..."
                  rows={10}
                  required
                />
              </div>
              <div className="bg-muted p-3 rounded-lg text-sm">
                <p className="font-medium mb-1">ملاحظة:</p>
                <p className="text-muted-foreground">
                  سيتم إرسال الرسالة إلى {confirmedCount} مشترك مؤكد فقط.
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" disabled={sending}>
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 ml-2" />
                      إرسال ({confirmedCount} مشترك)
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">جاري التحميل...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>البريد الإلكتروني</TableHead>
                <TableHead>الاسم</TableHead>
                <TableHead>حالة التأكيد</TableHead>
                <TableHead>تاريخ الاشتراك</TableHead>
                <TableHead>تاريخ التأكيد</TableHead>
                <TableHead>إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subscribers.map((subscriber) => (
                <TableRow key={subscriber.id} className={!subscriber.is_active ? 'opacity-50' : ''}>
                  <TableCell className="font-medium">
                    {subscriber.email}
                  </TableCell>
                  <TableCell>
                    {subscriber.name || '-'}
                  </TableCell>
                  <TableCell>
                    {subscriber.confirmed ? (
                      <Badge variant="default" className="gap-1">
                        <Check className="h-3 w-3" />
                        مؤكد
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1">
                        <X className="h-3 w-3" />
                        في الانتظار
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(subscriber.subscribed_at).toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell>
                    {subscriber.confirmed_at 
                      ? new Date(subscriber.confirmed_at).toLocaleDateString('ar-SA')
                      : '-'
                    }
                  </TableCell>
                  <TableCell>
                    {subscriber.is_active && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(subscriber.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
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

export default NewsletterManager;
