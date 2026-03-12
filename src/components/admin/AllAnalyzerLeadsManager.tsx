import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Search, Download, RefreshCw, Loader2, Users, Mail, Phone, Building2, Globe, BarChart3 } from 'lucide-react';

type Lead = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  company_name: string;
  created_at: string;
};

const LeadsTable = ({ leads, loading, searchTerm }: { leads: Lead[]; loading: boolean; searchTerm: string }) => {
  const filtered = leads.filter(lead =>
    lead.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.phone.includes(searchTerm)
  );

  if (loading) return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (filtered.length === 0) return <p className="text-center text-muted-foreground py-8">لا توجد بيانات</p>;

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right">#</TableHead>
            <TableHead className="text-right">الاسم الكامل</TableHead>
            <TableHead className="text-right">البريد الإلكتروني</TableHead>
            <TableHead className="text-right">الهاتف</TableHead>
            <TableHead className="text-right">الشركة</TableHead>
            <TableHead className="text-right">تاريخ التسجيل</TableHead>
            <TableHead className="text-right">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((lead, index) => (
            <TableRow key={lead.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell className="font-medium">{lead.full_name}</TableCell>
              <TableCell><a href={`mailto:${lead.email}`} className="text-primary hover:underline">{lead.email}</a></TableCell>
              <TableCell><a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target="_blank" className="text-green-600 hover:underline">{lead.phone}</a></TableCell>
              <TableCell>{lead.company_name}</TableCell>
              <TableCell><Badge variant="outline">{new Date(lead.created_at).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })}</Badge></TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" asChild><a href={`mailto:${lead.email}`}><Mail className="h-4 w-4" /></a></Button>
                  <Button size="sm" variant="ghost" asChild><a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target="_blank"><Phone className="h-4 w-4" /></a></Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

const AllAnalyzerLeadsManager = () => {
  const { toast } = useToast();
  const [websiteLeads, setWebsiteLeads] = useState<Lead[]>([]);
  const [socialLeads, setSocialLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchLeads = async () => {
    setLoading(true);
    const [websiteRes, socialRes] = await Promise.all([
      supabase.from('analyzer_leads').select('*').order('created_at', { ascending: false }),
      supabase.from('social_analyzer_leads' as any).select('*').order('created_at', { ascending: false }),
    ]);
    if (websiteRes.error) toast({ title: 'خطأ', description: websiteRes.error.message, variant: 'destructive' });
    else setWebsiteLeads(websiteRes.data || []);
    if (socialRes.error) toast({ title: 'خطأ', description: socialRes.error.message, variant: 'destructive' });
    else setSocialLeads((socialRes.data as unknown as Lead[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchLeads(); }, []);

  const exportCSV = (leads: Lead[], name: string) => {
    const headers = ['الاسم', 'البريد الإلكتروني', 'الهاتف', 'الشركة', 'تاريخ التسجيل'];
    const rows = leads.map(l => [l.full_name, l.email, l.phone, l.company_name, new Date(l.created_at).toLocaleDateString('ar-SA')]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const totalLeads = websiteLeads.length + socialLeads.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 text-center"><Users className="h-8 w-8 mx-auto text-primary mb-2" /><p className="text-2xl font-bold">{totalLeads}</p><p className="text-sm text-muted-foreground">إجمالي المسجلين</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><Globe className="h-8 w-8 mx-auto text-emerald-500 mb-2" /><p className="text-2xl font-bold">{websiteLeads.length}</p><p className="text-sm text-muted-foreground">محلل المواقع</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><BarChart3 className="h-8 w-8 mx-auto text-pink-500 mb-2" /><p className="text-2xl font-bold">{socialLeads.length}</p><p className="text-sm text-muted-foreground">محلل السوشيال ميديا</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><Building2 className="h-8 w-8 mx-auto text-orange-500 mb-2" /><p className="text-2xl font-bold">{new Set([...websiteLeads, ...socialLeads].map(l => l.company_name)).size}</p><p className="text-sm text-muted-foreground">شركة فريدة</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> مسجلي أدوات التحليل</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="بحث..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pr-9 w-64" />
              </div>
              <Button variant="outline" size="sm" onClick={fetchLeads}><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="website" className="space-y-4">
            <TabsList>
              <TabsTrigger value="website" className="flex items-center gap-2"><Globe className="h-4 w-4" /> محلل المواقع ({websiteLeads.length})</TabsTrigger>
              <TabsTrigger value="social" className="flex items-center gap-2"><BarChart3 className="h-4 w-4" /> محلل السوشيال ({socialLeads.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="website">
              <div className="flex justify-end mb-3">
                <Button variant="outline" size="sm" onClick={() => exportCSV(websiteLeads, 'website-leads')}><Download className="h-4 w-4 ml-1" /> تصدير CSV</Button>
              </div>
              <LeadsTable leads={websiteLeads} loading={loading} searchTerm={searchTerm} />
            </TabsContent>
            <TabsContent value="social">
              <div className="flex justify-end mb-3">
                <Button variant="outline" size="sm" onClick={() => exportCSV(socialLeads, 'social-leads')}><Download className="h-4 w-4 ml-1" /> تصدير CSV</Button>
              </div>
              <LeadsTable leads={socialLeads} loading={loading} searchTerm={searchTerm} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default AllAnalyzerLeadsManager;
