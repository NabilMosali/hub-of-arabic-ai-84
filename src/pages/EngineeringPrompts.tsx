import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Search, Copy, Check, Eye, Bookmark, Sparkles, Code, Target, Users, Loader2, 
  Zap, MessageSquare, PenTool, BarChart3, GraduationCap, Briefcase, 
  Image, Video, FileText, Bot, TrendingUp, Star, ArrowRight, Wand2
} from 'lucide-react';
import { useEngineeringPrompts, EngineeringPrompt } from '@/hooks/useEngineeringPrompts';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const EngineeringPrompts = () => {
  const { isRTL, t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTool, setSelectedTool] = useState('all');
  const [selectedModelType, setSelectedModelType] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { prompts, loading, error } = useEngineeringPrompts();

  const categories = [
    { id: 'all', name: 'الكل', nameEn: 'All', icon: Sparkles, color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
    { id: 'Prompt Hero', name: 'Prompt Hero', nameEn: 'Prompt Hero', icon: Star, color: 'bg-gradient-to-r from-amber-500 to-orange-500' },
    { id: 'تسويق', name: 'التسويق', nameEn: 'Marketing', icon: BarChart3, color: 'bg-blue-500' },
    { id: 'كتابة', name: 'الكتابة', nameEn: 'Writing', icon: PenTool, color: 'bg-green-500' },
    { id: 'برمجة', name: 'البرمجة', nameEn: 'Programming', icon: Code, color: 'bg-orange-500' },
    { id: 'تعليم', name: 'التعليم', nameEn: 'Education', icon: GraduationCap, color: 'bg-cyan-500' },
    { id: 'أعمال', name: 'الأعمال', nameEn: 'Business', icon: Briefcase, color: 'bg-indigo-500' },
    { id: 'إنتاجية', name: 'الإنتاجية', nameEn: 'Productivity', icon: Zap, color: 'bg-yellow-500' },
    { id: 'محادثة', name: 'المحادثة', nameEn: 'Conversation', icon: MessageSquare, color: 'bg-pink-500' },
    { id: 'صور', name: 'توليد الصور', nameEn: 'Image Generation', icon: Image, color: 'bg-purple-500' },
    { id: 'فيديو', name: 'الفيديو', nameEn: 'Video', icon: Video, color: 'bg-red-500' },
  ];

  const modelTypes = [
    { id: 'all', name: 'جميع الأنواع', nameEn: 'All Types', icon: Bot },
    { id: 'text', name: 'نماذج النصوص', nameEn: 'Text Models', icon: FileText, tools: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4', 'Llama'] },
    { id: 'image', name: 'نماذج الصور', nameEn: 'Image Models', icon: Image, tools: ['Midjourney', 'DALL-E', 'Stable Diffusion', 'FLUX', 'Leonardo AI'] },
    { id: 'video', name: 'نماذج الفيديو', nameEn: 'Video Models', icon: Video, tools: ['Runway', 'Pika', 'Sora', 'Kling', 'Luma'] },
    { id: 'music', name: 'نماذج الموسيقى', nameEn: 'Music Models', icon: FileText, tools: ['Suno', 'Udio'] },
    { id: '3d', name: 'نماذج 3D', nameEn: '3D Models', icon: Bot, tools: ['Meshy', 'Tripo', 'Rodin'] },
  ];

  const aiTools = [
    { id: 'all', name: 'جميع الأدوات', nameEn: 'All Tools', category: 'all' },
    // Text Models
    { id: 'ChatGPT', name: 'ChatGPT', nameEn: 'ChatGPT', category: 'text' },
    { id: 'Claude', name: 'Claude', nameEn: 'Claude', category: 'text' },
    { id: 'Gemini', name: 'Gemini', nameEn: 'Gemini', category: 'text' },
    // Image Models
    { id: 'Midjourney', name: 'Midjourney', nameEn: 'Midjourney', category: 'image' },
    { id: 'DALL-E', name: 'DALL-E', nameEn: 'DALL-E', category: 'image' },
    { id: 'Stable Diffusion', name: 'Stable Diffusion', nameEn: 'Stable Diffusion', category: 'image' },
    { id: 'FLUX', name: 'FLUX', nameEn: 'FLUX', category: 'image' },
    { id: 'Leonardo AI', name: 'Leonardo AI', nameEn: 'Leonardo AI', category: 'image' },
    // Video Models
    { id: 'Runway', name: 'Runway', nameEn: 'Runway', category: 'video' },
    { id: 'Pika', name: 'Pika', nameEn: 'Pika', category: 'video' },
    { id: 'Sora', name: 'Sora', nameEn: 'Sora', category: 'video' },
    { id: 'Kling', name: 'Kling', nameEn: 'Kling', category: 'video' },
    { id: 'Luma', name: 'Luma', nameEn: 'Luma', category: 'video' },
    // Music Models
    { id: 'Suno', name: 'Suno', nameEn: 'Suno', category: 'music' },
    { id: 'Udio', name: 'Udio', nameEn: 'Udio', category: 'music' },
    // 3D Models
    { id: 'Meshy', name: 'Meshy', nameEn: 'Meshy', category: '3d' },
    { id: 'Tripo', name: 'Tripo', nameEn: 'Tripo', category: '3d' },
    { id: 'Rodin', name: 'Rodin', nameEn: 'Rodin', category: '3d' },
  ];

  const filteredPrompts = prompts.filter(prompt => {
    const title = language === 'ar' ? prompt.title_ar : prompt.title;
    const purpose = language === 'ar' ? prompt.purpose_ar : prompt.purpose;
    const matchesSearch = title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         purpose?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || prompt.category === selectedCategory;
    const matchesTool = selectedTool === 'all' || prompt.compatible_tools?.includes(selectedTool);
    
    // Filter by model type
    let matchesModelType = selectedModelType === 'all';
    if (!matchesModelType && prompt.compatible_tools) {
      const modelType = modelTypes.find(m => m.id === selectedModelType);
      if (modelType && modelType.tools) {
        matchesModelType = prompt.compatible_tools.some(tool => modelType.tools?.includes(tool));
      }
    }
    
    return matchesSearch && matchesCategory && matchesTool && matchesModelType;
  });

  const featuredPrompts = prompts.filter(p => p.featured).slice(0, 4);
  const trendingPrompts = [...prompts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 6);

  const handleCopy = async (prompt: EngineeringPrompt) => {
    const text = language === 'ar' ? prompt.prompt_example_ar : prompt.prompt_example;
    await navigator.clipboard.writeText(text);
    setCopiedId(prompt.id);
    toast.success(language === 'ar' ? 'تم نسخ الأمر!' : 'Prompt copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-background">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{language === 'ar' ? 'جاري تحميل الأوامر...' : 'Loading prompts...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section - PromptHero Style */}
      <section className="relative py-20 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/10 to-pink-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-6 py-2 rounded-full mb-6 animate-fade-in">
              <Wand2 className="h-5 w-5" />
              <span className="font-medium">
                {language === 'ar' ? `${prompts.length}+ أمر هندسي احترافي` : `${prompts.length}+ Professional Prompts`}
              </span>
            </div>
            
            {/* Title */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <span className="gradient-text">
                {language === 'ar' ? 'هندسة الأوامر' : 'Prompt Engineering'}
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              {language === 'ar' 
                ? 'اكتشف مكتبة شاملة من الأوامر الهندسية المُحسّنة للحصول على أفضل النتائج من ChatGPT, Claude, Gemini, Midjourney والمزيد'
                : 'Discover a comprehensive library of optimized prompts for best results with ChatGPT, Claude, Gemini, Midjourney and more'}
            </p>

            {/* CTA to Tools */}
            <div className="flex flex-wrap justify-center gap-4 mb-10 animate-fade-in" style={{ animationDelay: '0.25s' }}>
              <Link to="/prompt-maker">
                <Button size="lg" className="rounded-full px-8 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                  <Wand2 className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                  {language === 'ar' ? 'مولّد الأوامر' : 'Prompt Maker'}
                </Button>
              </Link>
              <Button 
                size="lg" 
                className="rounded-full px-8 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                onClick={() => setSelectedCategory('Prompt Hero')}
              >
                <Star className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                Prompt Hero
              </Button>
              <Link to="/prompt-packs">
                <Button size="lg" className="rounded-full px-8 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                  <FileText className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                  {language === 'ar' ? 'حزم البرومبتات' : 'Prompt Packs'}
                </Button>
              </Link>
              <Link to="/prompt-services">
                <Button size="lg" variant="outline" className="rounded-full px-8 border-2 border-primary/50 hover:bg-primary/10">
                  <Sparkles className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                  {language === 'ar' ? 'أدوات متقدمة' : 'Advanced Tools'}
                </Button>
              </Link>
              <Link to="/image-studio">
                <Button size="lg" variant="outline" className="rounded-full px-8 border-2 border-violet-500/50 hover:bg-violet-500/10">
                  <Image className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                  {language === 'ar' ? 'استوديو الصور' : 'Image Studio'}
                </Button>
              </Link>
            </div>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="relative">
                <Search className="absolute left-4 rtl:right-4 rtl:left-auto top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  placeholder={language === 'ar' ? 'ابحث عن أوامر، نماذج، أو إلهام...' : 'Search for prompts, models, or inspiration...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 rtl:pr-12 rtl:pl-4 pr-32 py-6 text-lg rounded-full border-2 border-primary/20 bg-background/80 backdrop-blur-sm focus:border-primary shadow-xl"
                />
                <Button className="absolute right-2 rtl:left-2 rtl:right-auto top-1/2 transform -translate-y-1/2 rounded-full px-6">
                  {language === 'ar' ? 'بحث' : 'Search'}
                </Button>
              </div>
            </div>
            
            {/* Model Type Filter */}
            <div className="flex flex-wrap justify-center gap-3 mb-4 animate-fade-in" style={{ animationDelay: '0.35s' }}>
              <span className="text-sm text-muted-foreground mr-2 flex items-center">
                {language === 'ar' ? 'نوع النموذج:' : 'Model type:'}
              </span>
              {modelTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <Button
                    key={type.id}
                    variant={selectedModelType === type.id ? "default" : "outline"}
                    size="sm"
                    className={`rounded-full gap-2 ${selectedModelType === type.id ? '' : 'border-primary/30 hover:border-primary'}`}
                    onClick={() => setSelectedModelType(type.id)}
                  >
                    <Icon className="h-4 w-4" />
                    {language === 'ar' ? type.name : type.nameEn}
                  </Button>
                );
              })}
            </div>

            {/* AI Tool Tags - Grouped by Category */}
            <div className="flex flex-wrap justify-center gap-2 animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <span className="text-sm text-muted-foreground mr-2 w-full text-center mb-2">
                {language === 'ar' ? 'الأدوات المتوافقة:' : 'Compatible tools:'}
              </span>
              
              {/* Text Tools */}
              <div className="flex flex-wrap justify-center gap-2 w-full mb-2">
                <Badge variant="outline" className="text-xs px-2 py-0.5 border-blue-500/30 text-blue-500">
                  {language === 'ar' ? 'نصوص' : 'Text'}
                </Badge>
                {aiTools.filter(t => t.category === 'text').map((tool) => (
                  <Button
                    key={tool.id}
                    variant={selectedTool === tool.id ? "default" : "secondary"}
                    size="sm"
                    className="rounded-full h-7 text-xs"
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    {tool.name}
                  </Button>
                ))}
              </div>

              {/* Image Tools */}
              <div className="flex flex-wrap justify-center gap-2 w-full mb-2">
                <Badge variant="outline" className="text-xs px-2 py-0.5 border-purple-500/30 text-purple-500">
                  {language === 'ar' ? 'صور' : 'Image'}
                </Badge>
                {aiTools.filter(t => t.category === 'image').map((tool) => (
                  <Button
                    key={tool.id}
                    variant={selectedTool === tool.id ? "default" : "secondary"}
                    size="sm"
                    className="rounded-full h-7 text-xs"
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    {tool.name}
                  </Button>
                ))}
              </div>

              {/* Video Tools */}
              <div className="flex flex-wrap justify-center gap-2 w-full mb-2">
                <Badge variant="outline" className="text-xs px-2 py-0.5 border-red-500/30 text-red-500">
                  {language === 'ar' ? 'فيديو' : 'Video'}
                </Badge>
                {aiTools.filter(t => t.category === 'video').map((tool) => (
                  <Button
                    key={tool.id}
                    variant={selectedTool === tool.id ? "default" : "secondary"}
                    size="sm"
                    className="rounded-full h-7 text-xs"
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    {tool.name}
                  </Button>
                ))}
              </div>

              {/* Music & 3D Tools */}
              <div className="flex flex-wrap justify-center gap-2 w-full">
                <Badge variant="outline" className="text-xs px-2 py-0.5 border-amber-500/30 text-amber-500">
                  {language === 'ar' ? 'موسيقى' : 'Music'}
                </Badge>
                {aiTools.filter(t => t.category === 'music').map((tool) => (
                  <Button
                    key={tool.id}
                    variant={selectedTool === tool.id ? "default" : "secondary"}
                    size="sm"
                    className="rounded-full h-7 text-xs"
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    {tool.name}
                  </Button>
                ))}
                <Badge variant="outline" className="text-xs px-2 py-0.5 border-emerald-500/30 text-emerald-500 ml-4">
                  3D
                </Badge>
                {aiTools.filter(t => t.category === '3d').map((tool) => (
                  <Button
                    key={tool.id}
                    variant={selectedTool === tool.id ? "default" : "secondary"}
                    size="sm"
                    className="rounded-full h-7 text-xs"
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    {tool.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-8 border-b bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = selectedCategory === category.id;
              return (
                <Button
                  key={category.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 rounded-full transition-all ${isActive ? '' : 'hover:bg-muted'}`}
                >
                  <Icon className="h-4 w-4" />
                  {language === 'ar' ? category.name : category.nameEn}
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Prompts Section */}
      {featuredPrompts.length > 0 && searchQuery === '' && selectedCategory === 'all' && (
        <section className="py-12 bg-gradient-to-r from-primary/5 via-purple-500/5 to-pink-500/5">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                <h2 className="text-2xl font-bold">
                  {language === 'ar' ? 'أوامر مميزة' : 'Featured Prompts'}
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredPrompts.map((prompt, index) => (
                <PromptCard 
                  key={prompt.id} 
                  prompt={prompt} 
                  language={language}
                  onCopy={handleCopy}
                  copiedId={copiedId}
                  index={index}
                  featured
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {/* Results Info */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-semibold">
                {language === 'ar' 
                  ? selectedCategory === 'all' ? 'جميع الأوامر' : categories.find(c => c.id === selectedCategory)?.name
                  : selectedCategory === 'all' ? 'All Prompts' : categories.find(c => c.id === selectedCategory)?.nameEn}
              </h2>
              <Badge variant="secondary" className="rounded-full">
                {filteredPrompts.length} {language === 'ar' ? 'أمر' : 'prompts'}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="hidden md:flex">
                <TrendingUp className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'الأكثر شيوعاً' : 'Most Popular'}
              </Button>
            </div>
          </div>

          {/* Prompts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <Sparkles className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {language === 'ar' ? 'جرب كلمات بحث مختلفة أو غيّر التصنيف' : 'Try different search terms or change the category'}
              </p>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedTool('all'); setSelectedModelType('all'); }}>
                {language === 'ar' ? 'إعادة تعيين الفلاتر' : 'Reset Filters'}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {language === 'ar' ? 'هل لديك أمر مميز؟' : 'Have a great prompt?'}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {language === 'ar' 
              ? 'شارك أوامرك الهندسية مع المجتمع وساعد الآخرين على تحقيق نتائج أفضل'
              : 'Share your prompts with the community and help others achieve better results'}
          </p>
          <Link to="/join">
            <Button size="lg" variant="secondary" className="rounded-full px-8">
              {language === 'ar' ? 'انضم إلينا' : 'Join Us'}
              <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

interface PromptCardProps {
  prompt: EngineeringPrompt;
  language: string;
  onCopy: (prompt: EngineeringPrompt) => void;
  copiedId: string | null;
  index: number;
  featured?: boolean;
}

const PromptCard: React.FC<PromptCardProps> = ({ prompt, language, onCopy, copiedId, index, featured }) => {
  const title = language === 'ar' ? prompt.title_ar : prompt.title;
  const purpose = language === 'ar' ? prompt.purpose_ar : prompt.purpose;
  const promptExample = language === 'ar' ? prompt.prompt_example_ar : prompt.prompt_example;
  const structure = language === 'ar' ? prompt.structure_ar : prompt.structure;
  const expectedOutcome = language === 'ar' ? prompt.expected_outcome_ar : prompt.expected_outcome;
  const targetAudience = language === 'ar' ? prompt.target_audience_ar : prompt.target_audience;

  return (
    <Card 
      className={`group hover:shadow-xl transition-all duration-300 animate-fade-in overflow-hidden border-2 hover:border-primary/30 ${featured ? 'ring-2 ring-yellow-500/20' : ''}`}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* Card Header with gradient */}
      <div className={`h-2 ${featured ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-primary to-purple-500'}`} />
      
      <CardContent className="p-5 space-y-4">
        {/* Category & Featured Badge */}
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="text-xs">
            {prompt.category}
          </Badge>
          {featured && (
            <Badge variant="default" className="bg-yellow-500 text-yellow-950 text-xs">
              <Star className="h-3 w-3 mr-1 fill-current" />
              {language === 'ar' ? 'مميز' : 'Featured'}
            </Badge>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
          {title}
        </h3>

        {/* Purpose */}
        {purpose && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {purpose}
          </p>
        )}

        {/* Compatible Tools */}
        <div className="flex flex-wrap gap-1">
          {prompt.compatible_tools?.slice(0, 3).map((tool, i) => (
            <Badge key={i} variant="outline" className="text-xs bg-muted/50">
              <Bot className="h-3 w-3 mr-1" />
              {tool}
            </Badge>
          ))}
          {prompt.compatible_tools && prompt.compatible_tools.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{prompt.compatible_tools.length - 3}
            </Badge>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2 border-t">
          <span className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            {prompt.views || 0}
          </span>
          <span className="flex items-center gap-1">
            <Bookmark className="h-4 w-4" />
            {prompt.bookmarks || 0}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 group/btn"
            onClick={() => onCopy(prompt)}
          >
            {copiedId === prompt.id ? (
              <>
                <Check className="h-4 w-4 mr-2 text-green-500" />
                {language === 'ar' ? 'تم!' : 'Copied!'}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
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
            <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <DialogTitle className="text-xl">{title}</DialogTitle>
                    <Badge variant="secondary" className="mt-1">{prompt.category}</Badge>
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-6 mt-6">
                {purpose && (
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Target className="h-4 w-4 text-primary" />
                      {language === 'ar' ? 'الغرض' : 'Purpose'}
                    </h4>
                    <p className="text-muted-foreground">{purpose}</p>
                  </div>
                )}
                
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Code className="h-4 w-4 text-primary" />
                    {language === 'ar' ? 'الأمر' : 'Prompt'}
                  </h4>
                  <div className="bg-slate-900 text-slate-100 p-6 rounded-xl relative group/prompt">
                    <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">{promptExample}</pre>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="absolute top-3 right-3 opacity-0 group-hover/prompt:opacity-100 transition-opacity"
                      onClick={() => onCopy(prompt)}
                    >
                      {copiedId === prompt.id ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                      <span className="ml-2">{copiedId === prompt.id ? (language === 'ar' ? 'تم!' : 'Copied!') : (language === 'ar' ? 'نسخ' : 'Copy')}</span>
                    </Button>
                  </div>
                </div>

                {structure && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      {language === 'ar' ? 'تركيبة الأمر' : 'Structure'}
                    </h4>
                    <p className="text-muted-foreground whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">{structure}</p>
                  </div>
                )}

                {expectedOutcome && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Zap className="h-4 w-4 text-primary" />
                      {language === 'ar' ? 'النتيجة المتوقعة' : 'Expected Outcome'}
                    </h4>
                    <p className="text-muted-foreground whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">{expectedOutcome}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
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

                  {prompt.compatible_tools && prompt.compatible_tools.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Bot className="h-4 w-4 text-primary" />
                        {language === 'ar' ? 'الأدوات المتوافقة' : 'Compatible Tools'}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {prompt.compatible_tools.map((tool, i) => (
                          <Badge key={i} variant="secondary">{tool}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default EngineeringPrompts;