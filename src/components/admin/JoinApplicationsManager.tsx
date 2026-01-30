import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { UserCheck, Trash2, Eye, Mail, Phone, Search, Filter, ExternalLink } from 'lucide-react';

interface JoinApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: string;
  experience: string | null;
  skills: string[] | null;
  portfolio_url: string | null;
  motivation: string | null;
  availability: string | null;
  agree_to_terms: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

const JoinApplicationsManager = () => {
  const { toast } = useToast();
  const [applications, setApplications] = useState<JoinApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedApplication, setSelectedApplication] = useState<JoinApplication | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('join_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل طلبات الانضمام",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('join_applications')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "تم التحديث",
        description: "تم تحديث حالة الطلب بنجاح",
      });
      
      fetchApplications();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحديث حالة الطلب",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (applicationId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;

    try {
      const { error } = await supabase
        .from('join_applications')
        .delete()
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "تم الحذف",
        description: "تم حذف الطلب بنجاح",
      });
      
      fetchApplications();
    } catch (error) {
      console.error('Error deleting application:', error);
      toast({
        title: "خطأ",
        description: "فشل في حذف الطلب",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'reviewed': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved': return 'موافق عليه';
      case 'rejected': return 'مرفوض';
      case 'reviewed': return 'تمت المراجعة';
      default: return 'في الانتظار';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'writer': return 'كاتب محتوى';
      case 'reviewer': return 'مراجع تقني';
      case 'video': return 'منشئ فيديوهات';
      case 'developer': return 'مطور';
      default: return role;
    }
  };

  const getExperienceLabel = (experience: string | null) => {
    switch (experience) {
      case 'entry': return 'أقل من سنة';
      case 'junior': return '1-3 سنوات';
      case 'mid': return '3-5 سنوات';
      case 'senior': return 'أكثر من 5 سنوات';
      default: return experience || '-';
    }
  };

  const getAvailabilityLabel = (availability: string | null) => {
    switch (availability) {
      case 'part-time': return '5-10 ساعات';
      case 'moderate': return '10-20 ساعة';
      case 'full-time': return '20+ ساعة';
      default: return availability || '-';
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesRole = roleFilter === 'all' || app.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-primary">{stats.total}</div>
            <div className="text-sm text-muted-foreground">إجمالي الطلبات</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
            <div className="text-sm text-muted-foreground">في الانتظار</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-500">{stats.approved}</div>
            <div className="text-sm text-muted-foreground">موافق عليه</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-500">{stats.rejected}</div>
            <div className="text-sm text-muted-foreground">مرفوض</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            إدارة طلبات الانضمام
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث بالاسم أو البريد الإلكتروني..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="pending">في الانتظار</SelectItem>
                <SelectItem value="reviewed">تمت المراجعة</SelectItem>
                <SelectItem value="approved">موافق عليه</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="الدور" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأدوار</SelectItem>
                <SelectItem value="writer">كاتب محتوى</SelectItem>
                <SelectItem value="reviewer">مراجع تقني</SelectItem>
                <SelectItem value="video">منشئ فيديوهات</SelectItem>
                <SelectItem value="developer">مطور</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>البريد</TableHead>
                  <TableHead>الدور</TableHead>
                  <TableHead>الخبرة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      جاري التحميل...
                    </TableCell>
                  </TableRow>
                ) : filteredApplications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      لا توجد طلبات مطابقة
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredApplications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.full_name}</TableCell>
                      <TableCell>
                        <a 
                          href={`mailto:${app.email}`} 
                          className="text-primary hover:underline flex items-center gap-1"
                        >
                          <Mail className="h-3 w-3" />
                          {app.email}
                        </a>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getRoleLabel(app.role)}</Badge>
                      </TableCell>
                      <TableCell>{getExperienceLabel(app.experience)}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(app.status)}>
                          {getStatusLabel(app.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(app.created_at)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedApplication(app);
                              setIsDetailDialogOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Select
                            value={app.status}
                            onValueChange={(value) => handleStatusChange(app.id, value)}
                          >
                            <SelectTrigger className="w-28 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">انتظار</SelectItem>
                              <SelectItem value="reviewed">مراجعة</SelectItem>
                              <SelectItem value="approved">موافقة</SelectItem>
                              <SelectItem value="rejected">رفض</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(app.id)}
                            className="text-destructive hover:text-destructive"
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

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل طلب الانضمام</DialogTitle>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">الاسم الكامل</label>
                  <p className="font-medium">{selectedApplication.full_name}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">البريد الإلكتروني</label>
                  <p className="font-medium">
                    <a href={`mailto:${selectedApplication.email}`} className="text-primary hover:underline">
                      {selectedApplication.email}
                    </a>
                  </p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">رقم الهاتف</label>
                  <p className="font-medium">
                    {selectedApplication.phone ? (
                      <a href={`tel:${selectedApplication.phone}`} className="text-primary hover:underline flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {selectedApplication.phone}
                      </a>
                    ) : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">الدور المطلوب</label>
                  <p className="font-medium">{getRoleLabel(selectedApplication.role)}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">سنوات الخبرة</label>
                  <p className="font-medium">{getExperienceLabel(selectedApplication.experience)}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">الوقت المتاح أسبوعياً</label>
                  <p className="font-medium">{getAvailabilityLabel(selectedApplication.availability)}</p>
                </div>
              </div>

              {/* Skills */}
              {selectedApplication.skills && selectedApplication.skills.length > 0 && (
                <div>
                  <label className="text-sm text-muted-foreground">المهارات</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedApplication.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Portfolio */}
              {selectedApplication.portfolio_url && (
                <div>
                  <label className="text-sm text-muted-foreground">رابط الأعمال</label>
                  <p className="font-medium">
                    <a 
                      href={selectedApplication.portfolio_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {selectedApplication.portfolio_url}
                    </a>
                  </p>
                </div>
              )}

              {/* Motivation */}
              {selectedApplication.motivation && (
                <div>
                  <label className="text-sm text-muted-foreground">الدافع للانضمام</label>
                  <p className="mt-2 p-4 bg-muted/50 rounded-lg">{selectedApplication.motivation}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4 pt-4 border-t">
                <Select
                  value={selectedApplication.status}
                  onValueChange={(value) => {
                    handleStatusChange(selectedApplication.id, value);
                    setSelectedApplication({ ...selectedApplication, status: value });
                  }}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">في الانتظار</SelectItem>
                    <SelectItem value="reviewed">تمت المراجعة</SelectItem>
                    <SelectItem value="approved">موافق عليه</SelectItem>
                    <SelectItem value="rejected">مرفوض</SelectItem>
                  </SelectContent>
                </Select>
                <a 
                  href={`mailto:${selectedApplication.email}`}
                  className="inline-flex"
                >
                  <Button variant="outline">
                    <Mail className="h-4 w-4 ml-2" />
                    إرسال بريد
                  </Button>
                </a>
                {selectedApplication.phone && (
                  <a 
                    href={`https://wa.me/${selectedApplication.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline">
                      <Phone className="h-4 w-4 ml-2" />
                      واتساب
                    </Button>
                  </a>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default JoinApplicationsManager;
