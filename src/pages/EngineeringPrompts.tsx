import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, Filter, Copy, Check, Eye, Bookmark, Sparkles, Code, Target, Users, Loader2, Zap, MessageSquare, PenTool, BarChart3, GraduationCap, Briefcase } from 'lucide-react';
import { useEngineeringPrompts, EngineeringPrompt } from '@/hooks/useEngineeringPrompts';
import { toast } from 'sonner';

const EngineeringPrompts = () => {
  const { isRTL, t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { prompts, loading, error } = useEngineeringPrompts();

  const categories = [
    { id: 'all', name: 'الكل', nameEn: 'All', icon: Sparkles },
    { id: 'تسويق', name: 'التسويق', nameEn: 'Marketing', icon: BarChart3 },
    { id: 'كتابة', name: 'الكتابة', nameEn: 'Writing', icon: PenTool },
    { id: 'برمجة', name: 'البرمجة', nameEn: 'Programming', icon: Code },
    { id: 'تعليم', name: 'التعليم', nameEn: 'Education', icon: GraduationCap },
    { id: 'أعمال', name: 'الأعمال', nameEn: 'Business', icon: Briefcase },
    { id: 'إنتاجية', name: 'الإنتاجية', nameEn: 'Productivity', icon: Zap },
    { id: 'محادثة', name: 'المحادثة', nameEn: 'Conversation', icon: MessageSquare },
  ];

  const filteredPrompts = prompts.filter(prompt => {
    const title = language === 'ar' ? prompt.title_ar : prompt.title;
    const purpose = language === 'ar' ? prompt.purpose_ar : prompt.purpose;
    const matchesSearch = title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         purpose?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || prompt.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCopy = async (prompt: EngineeringPrompt) => {
    const text = language === 'ar' ? prompt.prompt_example_ar : prompt.prompt_example;
    await navigator.clipboard.writeText(text);
    setCopiedId(prompt.id);
    toast.success(language === 'ar' ? 'تم نسخ الأمر!' : 'Prompt copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">
              {language === 'ar' ? `${prompts.length}+ أمر هندسي` : `${prompts.length}+ Prompts`}
            </span>
          </div>
          <h1 className="heading-xl mb-4">
            {language === 'ar' ? 'الأوامر الهندسية' : 'Engineering Prompts'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            {language === 'ar' 
              ? 'مكتبة شاملة من الأوامر الهندسية المُحسّنة لتحقيق أفضل النتائج مع أدوات الذكاء الاصطناعي'
              : 'Comprehensive library of optimized prompts for best results with AI tools'}
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-8 space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={language === 'ar' ? 'ابحث في الأوامر الهندسية...' : 'Search prompts...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rtl:pr-10 rtl:pl-3"
              />
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="flex items-center gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {language === 'ar' ? category.name : category.nameEn}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            {language === 'ar' 
              ? `عرض ${filteredPrompts.length} من ${prompts.length} أمر`
              : `Showing ${filteredPrompts.length} of ${prompts.length} prompts`}
          </p>
        </div>

        {/* Prompts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPrompts.map((prompt, index) => (
            <PromptCard 
              key={prompt.id} 
              prompt={prompt} 
              language={language}
              onCopy={handleCopy}
              copiedId={copiedId}
              index={index}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredPrompts.length === 0 && !loading && (
          <div className="text-center py-12">
            <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
            </h3>
            <p className="text-muted-foreground">
              {language === 'ar' ? 'جرب كلمات بحث مختلفة' : 'Try different search terms'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

interface PromptCardProps {
  prompt: EngineeringPrompt;
  language: string;
  onCopy: (prompt: EngineeringPrompt) => void;
  copiedId: string | null;
  index: number;
}

const PromptCard: React.FC<PromptCardProps> = ({ prompt, language, onCopy, copiedId, index }) => {
  const title = language === 'ar' ? prompt.title_ar : prompt.title;
  const purpose = language === 'ar' ? prompt.purpose_ar : prompt.purpose;
  const promptExample = language === 'ar' ? prompt.prompt_example_ar : prompt.prompt_example;
  const structure = language === 'ar' ? prompt.structure_ar : prompt.structure;
  const expectedOutcome = language === 'ar' ? prompt.expected_outcome_ar : prompt.expected_outcome;
  const targetAudience = language === 'ar' ? prompt.target_audience_ar : prompt.target_audience;

  return (
    <Card 
      className="group hover:shadow-lg transition-all duration-300 animate-fade-in overflow-hidden"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </CardTitle>
          <Badge variant="secondary" className="shrink-0">
            {prompt.category}
          </Badge>
        </div>
        {purpose && (
          <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
            {purpose}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Target Audience */}
        {targetAudience && targetAudience.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {targetAudience.slice(0, 3).map((audience, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                <Users className="h-3 w-3 mr-1" />
                {audience}
              </Badge>
            ))}
          </div>
        )}

        {/* Compatible Tools */}
        <div className="flex flex-wrap gap-1">
          {prompt.compatible_tools?.slice(0, 3).map((tool, i) => (
            <Badge key={i} variant="secondary" className="text-xs bg-primary/10">
              {tool}
            </Badge>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            {prompt.views}
          </span>
          <span className="flex items-center gap-1">
            <Bookmark className="h-4 w-4" />
            {prompt.bookmarks}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onCopy(prompt)}
          >
            {copiedId === prompt.id ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'تم النسخ' : 'Copied'}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'نسخ' : 'Copy'}
              </>
            )}
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="default" size="sm" className="flex-1">
                <Eye className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'عرض' : 'View'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl">{title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 mt-4">
                {purpose && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Target className="h-4 w-4 text-primary" />
                      {language === 'ar' ? 'الغرض' : 'Purpose'}
                    </h4>
                    <p className="text-muted-foreground">{purpose}</p>
                  </div>
                )}
                
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Code className="h-4 w-4 text-primary" />
                    {language === 'ar' ? 'الأمر' : 'Prompt'}
                  </h4>
                  <div className="bg-muted p-4 rounded-lg relative group">
                    <pre className="whitespace-pre-wrap text-sm">{promptExample}</pre>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onCopy(prompt)}
                    >
                      {copiedId === prompt.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                {structure && (
                  <div>
                    <h4 className="font-semibold mb-2">
                      {language === 'ar' ? 'تركيبة الأمر' : 'Structure'}
                    </h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">{structure}</p>
                  </div>
                )}

                {expectedOutcome && (
                  <div>
                    <h4 className="font-semibold mb-2">
                      {language === 'ar' ? 'النتيجة المتوقعة' : 'Expected Outcome'}
                    </h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">{expectedOutcome}</p>
                  </div>
                )}

                {targetAudience && targetAudience.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Users className="h-4 w-4 text-primary" />
                      {language === 'ar' ? 'المستفيدون' : 'Target Audience'}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {targetAudience.map((audience, i) => (
                        <Badge key={i} variant="outline">{audience}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default EngineeringPrompts;
