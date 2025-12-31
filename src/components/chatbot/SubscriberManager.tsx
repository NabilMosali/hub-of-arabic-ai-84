import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, Download, Upload, Filter, MoreHorizontal,
  UserPlus, Tag, Trash2, MessageSquare, UserX,
  Users, UserCheck, Clock
} from 'lucide-react';

const SubscriberManager = () => {
  const { isRTL } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Demo data
  const subscribers = [
    { id: 1, name: 'أحمد محمد', email: 'ahmed@example.com', phone: '+966501234567', status: 'active', label: 'VIP', joinedAt: '2024-01-15', lastActive: '2 دقيقة' },
    { id: 2, name: 'سارة علي', email: 'sara@example.com', phone: '+966509876543', status: 'active', label: 'Lead', joinedAt: '2024-01-20', lastActive: '5 دقائق' },
    { id: 3, name: 'محمد خالد', email: 'mohammed@example.com', phone: '+966502345678', status: 'inactive', label: null, joinedAt: '2024-02-01', lastActive: '1 ساعة' },
    { id: 4, name: 'فاطمة أحمد', email: 'fatima@example.com', phone: '+966503456789', status: 'active', label: 'Customer', joinedAt: '2024-02-10', lastActive: '3 ساعات' },
    { id: 5, name: 'خالد عبدالله', email: 'khaled@example.com', phone: '+966504567890', status: 'blocked', label: null, joinedAt: '2024-02-15', lastActive: '1 يوم' },
    { id: 6, name: 'نورة سعيد', email: 'noura@example.com', phone: '+966505678901', status: 'active', label: 'VIP', joinedAt: '2024-02-20', lastActive: '30 دقيقة' },
  ];

  const stats = [
    { icon: Users, label: isRTL ? 'إجمالي المشتركين' : 'Total Subscribers', value: '1,234', color: 'text-blue-500' },
    { icon: UserCheck, label: isRTL ? 'نشطين' : 'Active', value: '987', color: 'text-green-500' },
    { icon: UserX, label: isRTL ? 'غير نشطين' : 'Inactive', value: '200', color: 'text-yellow-500' },
    { icon: Clock, label: isRTL ? 'جدد اليوم' : 'New Today', value: '47', color: 'text-purple-500' },
  ];

  const labels = [
    { name: 'VIP', color: 'bg-yellow-500' },
    { name: 'Lead', color: 'bg-blue-500' },
    { name: 'Customer', color: 'bg-green-500' },
    { name: 'Support', color: 'bg-red-500' },
  ];

  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === subscribers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(subscribers.map(s => s.id));
    }
  };

  const filteredSubscribers = subscribers.filter(sub =>
    sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscribers Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>{isRTL ? 'قائمة المشتركين' : 'Subscribers List'}</CardTitle>
              <CardDescription>
                {isRTL ? 'إدارة جميع المشتركين والعملاء' : 'Manage all subscribers and customers'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                {isRTL ? 'استيراد' : 'Import'}
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                {isRTL ? 'تصدير' : 'Export'}
              </Button>
              <Button size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                {isRTL ? 'إضافة مشترك' : 'Add Subscriber'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={isRTL ? 'بحث بالاسم أو البريد...' : 'Search by name or email...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                {isRTL ? 'تصفية' : 'Filter'}
              </Button>
              {labels.map((label) => (
                <Badge
                  key={label.name}
                  variant="outline"
                  className="cursor-pointer hover:bg-muted"
                >
                  <span className={`w-2 h-2 rounded-full ${label.color} mr-1`} />
                  {label.name}
                </Badge>
              ))}
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-4 p-3 bg-muted rounded-lg mb-4">
              <span className="text-sm">
                {isRTL ? `تم تحديد ${selectedIds.length} مشترك` : `${selectedIds.length} selected`}
              </span>
              <Button variant="outline" size="sm">
                <Tag className="h-4 w-4 mr-2" />
                {isRTL ? 'إضافة تصنيف' : 'Add Label'}
              </Button>
              <Button variant="outline" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                {isRTL ? 'إرسال رسالة' : 'Send Message'}
              </Button>
              <Button variant="outline" size="sm" className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                {isRTL ? 'حذف' : 'Delete'}
              </Button>
            </div>
          )}

          {/* Table */}
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedIds.length === subscribers.length}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>{isRTL ? 'الاسم' : 'Name'}</TableHead>
                  <TableHead>{isRTL ? 'البريد الإلكتروني' : 'Email'}</TableHead>
                  <TableHead>{isRTL ? 'الهاتف' : 'Phone'}</TableHead>
                  <TableHead>{isRTL ? 'الحالة' : 'Status'}</TableHead>
                  <TableHead>{isRTL ? 'التصنيف' : 'Label'}</TableHead>
                  <TableHead>{isRTL ? 'آخر نشاط' : 'Last Active'}</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscribers.map((subscriber) => (
                  <TableRow key={subscriber.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(subscriber.id)}
                        onCheckedChange={() => toggleSelect(subscriber.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-sm font-semibold">
                          {subscriber.name.charAt(0)}
                        </div>
                        <span className="font-medium">{subscriber.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{subscriber.email}</TableCell>
                    <TableCell className="text-muted-foreground">{subscriber.phone}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          subscriber.status === 'active'
                            ? 'bg-green-500/10 text-green-600 border-green-500/30'
                            : subscriber.status === 'inactive'
                            ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30'
                            : 'bg-red-500/10 text-red-600 border-red-500/30'
                        }
                      >
                        {subscriber.status === 'active'
                          ? isRTL ? 'نشط' : 'Active'
                          : subscriber.status === 'inactive'
                          ? isRTL ? 'غير نشط' : 'Inactive'
                          : isRTL ? 'محظور' : 'Blocked'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {subscriber.label ? (
                        <Badge variant="secondary">{subscriber.label}</Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{subscriber.lastActive}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <MessageSquare className="h-4 w-4 mr-2" />
                            {isRTL ? 'إرسال رسالة' : 'Send Message'}
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Tag className="h-4 w-4 mr-2" />
                            {isRTL ? 'تغيير التصنيف' : 'Change Label'}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            {isRTL ? 'حذف' : 'Delete'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubscriberManager;
