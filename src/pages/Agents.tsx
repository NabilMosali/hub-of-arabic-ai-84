import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, Code, Workflow, Zap, Clock, Star, Download, ExternalLink, BookOpen, Play } from 'lucide-react';
import { useAgentResources, AgentResource } from '@/hooks/useAgentResources';
import { toast } from 'sonner';

const Agents = () => {
  const { t } = useLanguage();
  const { tutorials, tools, templates, loading } = useAgentResources();

  const getLevelColor = (level: string | null) => {
    switch (level) {
      case 'مبتدئ': return 'bg-green-500';
      case 'متوسط': return 'bg-yellow-500';
      case 'متقدم': return 'bg-red-500';
      default: return 'bg-muted';
    }
  };

  const getTypeColor = (type: string | null) => {
    switch (type) {
      case 'مفتوح المصدر': case 'Open Source': return 'text-green-600';
      case 'مجاني جزئياً': case 'Freemium': return 'text-blue-600';
      case 'تجاري': case 'Commercial': return 'text-purple-600';
      default: return 'text-muted-foreground';
    }
  };

  const handleTutorialClick = (tutorial: AgentResource) => {
    if (tutorial.url) {
      window.open(tutorial.url, '_blank');
    } else {
      toast.info('سيتم إضافة رابط الدرس قريباً');
    }
  };

  const handleToolClick = (tool: AgentResource) => {
    if (tool.url && tool.url !== '#') {
      window.open(tool.url, '_blank');
    } else {
      toast.info('سيتم إضافة رابط الأداة قريباً');
    }
  };

  const handleTemplateDownload = (template: AgentResource) => {
    if (template.url) {
      window.open(template.url, '_blank');
    } else {
      toast.info('سيتم إضافة رابط التحميل قريباً');
    }
  };

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map(i => (
        <Card key={i} className="ai-card">
          <CardHeader><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-full mt-2" /></CardHeader>
          <CardContent><Skeleton className="h-10 w-full" /></CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              قسم تطوير العملاء الذكيين
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              تعلم كيفية بناء وتطوير العملاء الذكيين والأتمتة باستخدام أحدث التقنيات
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="tutorials" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-12">
              <TabsTrigger value="tutorials" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                دروس تعليمية ({tutorials.length})
              </TabsTrigger>
              <TabsTrigger value="tools" className="flex items-center gap-2">
                <Workflow className="h-4 w-4" />
                أدوات وأطر العمل ({tools.length})
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Code className="h-4 w-4" />
                قوالب جاهزة ({templates.length})
              </TabsTrigger>
            </TabsList>

            {/* Tutorials Tab */}
            <TabsContent value="tutorials">
              {loading ? <LoadingSkeleton /> : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {tutorials.map((tutorial) => (
                    <Card key={tutorial.id} className="ai-card group cursor-pointer" onClick={() => handleTutorialClick(tutorial)}>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-4">
                          <Badge className={getLevelColor(tutorial.level)}>
                            {tutorial.level}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{tutorial.rating}</span>
                          </div>
                        </div>
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {tutorial.title_ar}
                        </CardTitle>
                        <CardDescription className="text-base">
                          {tutorial.description_ar}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{tutorial.duration}</span>
                            </div>
                            <Badge variant="secondary">{tutorial.category_ar}</Badge>
                          </div>
                          <div>
                            <p className="text-sm font-medium mb-2">الأدوات المستخدمة:</p>
                            <div className="flex flex-wrap gap-1">
                              {(tutorial.tools_used || []).map((tool, index) => (
                                <Badge key={index} variant="outline" className="text-xs">{tool}</Badge>
                              ))}
                            </div>
                          </div>
                          <Button className="w-full ai-button-primary" onClick={(e) => { e.stopPropagation(); handleTutorialClick(tutorial); }}>
                            <Play className="h-4 w-4 mr-2" />
                            ابدأ التعلم
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools">
              {loading ? <LoadingSkeleton /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tools.map((tool) => (
                    <Card key={tool.id} className="ai-card group cursor-pointer" onClick={() => handleToolClick(tool)}>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-2">
                          <CardTitle className="group-hover:text-primary transition-colors">
                            {tool.title}
                          </CardTitle>
                          <Badge variant="secondary">{tool.category_ar}</Badge>
                        </div>
                        <CardDescription>{tool.description_ar}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className={`text-sm font-medium ${getTypeColor(tool.tool_type_ar)}`}>
                              {tool.tool_type_ar}
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{tool.rating}</span>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium mb-2">المميزات:</p>
                            <div className="space-y-1">
                              {(tool.features_ar || []).map((feature, index) => (
                                <div key={index} className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Zap className="h-3 w-3" />
                                  <span>{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-1">
                              <Download className="h-4 w-4" />
                              <span>{tool.downloads} تحميل</span>
                            </div>
                          </div>
                          <Button className="w-full ai-button-primary" onClick={(e) => { e.stopPropagation(); handleToolClick(tool); }}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            عرض التفاصيل
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Templates Tab */}
            <TabsContent value="templates">
              {loading ? <LoadingSkeleton /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {templates.map((template) => (
                    <Card key={template.id} className="ai-card group cursor-pointer">
                      <CardHeader>
                        <div className="flex items-center justify-between mb-2">
                          <CardTitle className="group-hover:text-primary transition-colors">
                            {template.title_ar}
                          </CardTitle>
                          <Badge variant="secondary">{template.language}</Badge>
                        </div>
                        <CardDescription>{template.description_ar}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <p className="text-sm font-medium mb-2">المميزات:</p>
                            <div className="flex flex-wrap gap-1">
                              {(template.features_ar || []).map((feature, index) => (
                                <Badge key={index} variant="outline" className="text-xs">{feature}</Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Download className="h-4 w-4" />
                            <span>{template.downloads} تحميل</span>
                          </div>
                          <div className="flex gap-2">
                            <Button className="flex-1 ai-button-primary" onClick={() => handleTemplateDownload(template)}>
                              <Download className="h-4 w-4 mr-2" />
                              تحميل
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => handleTemplateDownload(template)}>
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary/10 to-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ابدأ رحلتك في تطوير العملاء الذكيين
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            انضم إلى مجتمع المطورين العرب وتعلم كيفية بناء العملاء الذكيين الثوريين
          </p>
          <Button size="lg" className="ai-button-primary" onClick={() => window.open('/join', '_self')}>
            <Bot className="h-5 w-5 mr-2" />
            ابدأ الآن مجاناً
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Agents;
