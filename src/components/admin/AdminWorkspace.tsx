import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowUpRight, BarChart3, BookOpen, Bot, ChevronLeft, ChevronRight, Cpu, FileText, Globe, GraduationCap, LayoutDashboard, Lightbulb, Mail, Megaphone, Menu, MessageSquare, Newspaper, Package, Rocket, Search, Shield, Sparkles, UserCheck, Users, Video, Workflow, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

type Section = { value: string; ar: string; en: string; icon: LucideIcon; adminOnly?: boolean };
const groups: { ar: string; en: string; sections: Section[] }[] = [
  { ar: 'مساحة العمل', en: 'Workspace', sections: [
    { value: 'overview', ar: 'نظرة عامة', en: 'Overview', icon: LayoutDashboard },
    { value: 'content-hub', ar: 'مركز المحتوى', en: 'Content hub', icon: FileText },
    { value: 'announcements', ar: 'الإعلانات والفعاليات', en: 'Announcements', icon: Megaphone },
  ] },
  { ar: 'المحتوى والتدريب', en: 'Content & training', sections: [
    { value: 'team-members', ar: 'فريق العمل', en: 'Team members', icon: Users },
    { value: 'articles', ar: 'المقالات', en: 'Articles', icon: FileText },
    { value: 'news', ar: 'الأخبار', en: 'News', icon: Newspaper },
    { value: 'courses', ar: 'الدورات التدريبية', en: 'Training courses', icon: GraduationCap },
    { value: 'videos', ar: 'الفيديوهات', en: 'Videos', icon: Video },
    { value: 'n8n-lessons', ar: 'دروس الأتمتة', en: 'Automation lessons', icon: Workflow },
  ] },
  { ar: 'الذكاء الاصطناعي والأتمتة', en: 'AI & automation', sections: [
    { value: 'ai-tools', ar: 'أدوات الذكاء الاصطناعي', en: 'AI tools', icon: Bot },
    { value: 'ai-agents-registry', ar: 'وكلاء الذكاء الاصطناعي', en: 'AI agents', icon: Cpu },
    { value: 'skills', ar: 'متجر المهارات', en: 'Skills catalog', icon: BookOpen },
    { value: 'agent-resources', ar: 'موارد الوكلاء', en: 'Agent resources', icon: Package },
    { value: 'prompts', ar: 'الأوامر الذكية', en: 'Prompts', icon: Sparkles },
    { value: 'prompt-packs', ar: 'حزم الأوامر', en: 'Prompt packs', icon: Package },
    { value: 'scraper', ar: 'استيراد الأدوات', en: 'Tool imports', icon: Globe },
    { value: 'tool-suggestions', ar: 'اقتراحات الأدوات', en: 'Tool suggestions', icon: Lightbulb },
  ] },
  { ar: 'التواصل والطلبات', en: 'Inbox & requests', sections: [
    { value: 'contact-messages', ar: 'رسائل التواصل', en: 'Contact messages', icon: MessageSquare },
    { value: 'course-registrations', ar: 'تسجيلات الدورات', en: 'Course registrations', icon: GraduationCap },
    { value: 'applications', ar: 'طلبات الانضمام', en: 'Join applications', icon: UserCheck },
    { value: 'trial-requests', ar: 'طلبات التجربة', en: 'Trial requests', icon: Rocket },
    { value: 'analyzer-leads', ar: 'طلبات أدوات التحليل', en: 'Analyzer leads', icon: BarChart3 },
    { value: 'agent-platform-leads', ar: 'طلبات منصة الوكلاء', en: 'Agent platform leads', icon: Cpu },
    { value: 'newsletter', ar: 'النشرة البريدية', en: 'Newsletter', icon: Mail },
  ] },
  { ar: 'الإدارة', en: 'Administration', sections: [
    { value: 'users', ar: 'المستخدمون والصلاحيات', en: 'Users & permissions', icon: Users, adminOnly: true },
  ] },
];

type WorkspaceProps = {
  activeTab: string;
  onNavigate: (value: string) => void;
  isAdmin: boolean;
  children: React.ReactNode;
};

export default function AdminWorkspace({ activeTab, onNavigate, isAdmin, children }: WorkspaceProps) {
  const { isRTL } = useLanguage();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const local = (ar: string, en: string) => isRTL ? ar : en;
  const visible = groups.map(group => ({ ...group, sections: group.sections.filter(section =>
    (!section.adminOnly || isAdmin) && `${section.ar} ${section.en}`.toLowerCase().includes(query.trim().toLowerCase()))
  })).filter(group => group.sections.length > 0);
  const active = groups.flatMap(group => group.sections).find(section => section.value === activeTab);
  const navigate = (value: string) => { onNavigate(value); setOpen(false); };
  const navigation = (
    <>
      <div className="flex items-center gap-3 border-b border-border px-5 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Workflow className="h-5 w-5" /></div>
        <div><p className="font-bold" dir="ltr">AI HUB</p><p className="text-xs text-muted-foreground">{local('مساحة الإدارة', 'Management workspace')}</p></div>
      </div>
      <div className="px-4 py-4">
        <div className="relative">
          <Search className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input aria-label={local('البحث في أقسام الإدارة', 'Search admin sections')} value={query} onChange={e => setQuery(e.target.value)} placeholder={local('ابحث عن قسم…', 'Find a section…')} className="h-10 ps-9 bg-background" />
        </div>
      </div>
      <nav aria-label={local('أقسام لوحة التحكم', 'Admin sections')} className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
        {visible.map(group => (
          <div key={group.en} className="mb-5">
            <p className="px-3 pb-2 text-xs font-semibold text-muted-foreground">{local(group.ar, group.en)}</p>
            <div className="space-y-1">
              {group.sections.map(section => (
                <Button key={section.value} variant="ghost" aria-current={activeTab === section.value ? 'page' : undefined} onClick={() => navigate(section.value)} className={cn('h-auto min-h-10 w-full justify-start gap-3 whitespace-normal px-3 py-2 text-start font-normal hover:bg-muted hover:text-foreground', activeTab === section.value && 'bg-primary/10 text-primary font-semibold border-s-2 border-primary')}>
                  <section.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{local(section.ar, section.en)}</span>
                </Button>
              ))}
            </div>
          </div>
        ))}
        {visible.length === 0 && <p role="status" className="px-3 py-6 text-sm text-muted-foreground">{local('لا توجد أقسام مطابقة', 'No matching sections')}</p>}
      </nav>
      <div className="border-t border-border px-5 py-4 flex items-center gap-2 text-sm"><Shield className="h-4 w-4 text-primary" />{local(isAdmin ? 'صلاحية المدير' : 'صلاحية المحرر', isAdmin ? 'Administrator' : 'Editor')}</div>
    </>
  );

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="admin-workspace min-h-screen bg-background pt-20">
      <div className="flex items-start">
        <aside className="sticky top-20 hidden h-[calc(100vh-5rem)] w-64 shrink-0 flex-col border-e border-border bg-card lg:flex">{navigation}</aside>
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/50 px-4 py-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label={local('فتح قائمة الإدارة', 'Open admin menu')}><Menu /></Button></SheetTrigger>
                <SheetContent side={isRTL ? 'right' : 'left'} className="flex w-80 max-w-[90vw] flex-col gap-0 p-0">
                  <SheetTitle className="sr-only">{local('أقسام لوحة التحكم', 'Admin sections')}</SheetTitle>
                  {navigation}
                </SheetContent>
              </Sheet>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>{local('لوحة التحكم', 'Control center')}</span>
                {isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                <span className="font-medium text-foreground">{active ? local(active.ar, active.en) : ''}</span>
              </div>
            </div>
            <Button asChild variant="outline" size="sm"><Link to="/">{local('عرض الموقع', 'View website')}<ArrowUpRight className="h-4 w-4" /></Link></Button>
          </header>
          <main className="min-w-0 px-4 py-7 sm:px-8 sm:py-8">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold">{active ? local(active.ar, active.en) : local('لوحة التحكم', 'Control center')}</h1>
              <Badge variant="outline" className="gap-2 py-1.5"><Shield className="h-3.5 w-3.5 text-primary" />{local(isAdmin ? 'مدير المنصة' : 'محرر المحتوى', isAdmin ? 'Administrator' : 'Content editor')}</Badge>
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export type AdminMetric = { ar: string; en: string; value: number; tab: string; icon: LucideIcon };
export type AdminRecentItem = { id: string; title: string; date: string; published: boolean; tab: string };

export function AdminOverview({ metrics, recent, onNavigate }: { metrics: AdminMetric[]; recent: AdminRecentItem[]; onNavigate: (value: string) => void }) {
  const { isRTL } = useLanguage();
  const local = (ar: string, en: string) => isRTL ? ar : en;
  const actions = [
    { tab: 'courses', ar: 'إدارة التدريبات', en: 'Manage training', icon: GraduationCap },
    { tab: 'ai-agents-registry', ar: 'إدارة الوكلاء', en: 'Manage agents', icon: Bot },
    { tab: 'skills', ar: 'إدارة المهارات', en: 'Manage skills', icon: BookOpen },
    { tab: 'content-hub', ar: 'إدارة المحتوى', en: 'Manage content', icon: FileText },
  ];
  return (
    <div className="space-y-9">
      <div className="flex items-center gap-3 border-s-2 border-primary ps-4">
        <Activity className="h-6 w-6 shrink-0 text-primary" />
        <div><h2 className="text-lg font-semibold">{local('مركز عمليات AI HUB', 'AI HUB operations')}</h2><p className="mt-1 text-sm text-muted-foreground">{local('المحتوى • التدريب • الأتمتة • وكلاء الذكاء الاصطناعي', 'Content • Training • Automation • AI agents')}</p></div>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        {metrics.map(metric => (
          <Button key={metric.tab} variant="outline" onClick={() => onNavigate(metric.tab)} className="h-auto min-h-28 items-start justify-between whitespace-normal rounded-lg border-border bg-card p-4 text-start hover:bg-muted hover:text-foreground sm:p-5">
            <div className="min-w-0"><span className="block text-xs font-medium text-muted-foreground sm:text-sm">{local(metric.ar, metric.en)}</span><span className="mt-3 block text-3xl font-semibold tabular-nums">{metric.value.toLocaleString(isRTL ? 'ar' : 'en')}</span></div>
            <metric.icon className="h-5 w-5 shrink-0 text-primary" />
          </Button>
        ))}
      </div>
      <section>
        <h2 className="mb-4 text-lg font-semibold">{local('إجراءات سريعة', 'Quick actions')}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {actions.map(action => <Button key={action.tab} variant="outline" onClick={() => onNavigate(action.tab)} className="h-14 justify-start gap-3 border-border bg-background hover:bg-muted hover:text-foreground"><action.icon className="text-primary" /><span className="flex-1 text-start">{local(action.ar, action.en)}</span><ArrowUpRight /></Button>)}
        </div>
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{local('أحدث المحتوى', 'Latest content')}</h2><Button variant="link" onClick={() => onNavigate('content-hub')}>{local('عرض الكل', 'View all')}<ArrowUpRight /></Button></div>
        <div className="divide-y divide-border border-y border-border">
          {recent.map(item => <div key={`${item.tab}-${item.id}`} className="flex flex-wrap items-center gap-3 py-4"><div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted"><FileText className="h-4 w-4 text-muted-foreground" /></div><div className="min-w-0 flex-1"><p className="line-clamp-1 text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(item.date).toLocaleDateString(isRTL ? 'ar' : 'en')}</p></div><Badge variant={item.published ? 'default' : 'outline'}>{item.published ? local('منشور', 'Published') : local('مسودة', 'Draft')}</Badge><Button variant="ghost" size="icon" onClick={() => onNavigate(item.tab)} aria-label={local('فتح قسم المحتوى', 'Open content section')}><ArrowUpRight /></Button></div>)}
          {recent.length === 0 && <p className="py-8 text-sm text-muted-foreground">{local('لا يوجد محتوى متاح للعرض', 'No content available')}</p>}
        </div>
      </section>
    </div>
  );
}