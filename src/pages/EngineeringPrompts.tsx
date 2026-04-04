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
    { id: 'تصميم', name: 'التصميم', nameEn: 'Design', icon: PenTool, color: 'bg-rose-500' },
    { id: 'ترجمة', name: 'الترجمة', nameEn: 'Translation', icon: MessageSquare, color: 'bg-teal-500' },
    { id: 'بيانات', name: 'تحليل البيانات', nameEn: 'Data Analysis', icon: BarChart3, color: 'bg-emerald-500' },
    { id: 'SEO', name: 'تحسين SEO', nameEn: 'SEO', icon: TrendingUp, color: 'bg-lime-500' },
    { id: 'سوشيال', name: 'السوشيال ميديا', nameEn: 'Social Media', icon: MessageSquare, color: 'bg-sky-500' },
  ];

  const modelTypes = [
    { id: 'all', name: 'جميع الأنواع', nameEn: 'All Types', icon: Bot },
    { id: 'text', name: 'نماذج النصوص', nameEn: 'Text Models', icon: FileText, tools: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4', 'Llama'] },
    { id: 'image', name: 'نماذج الصور', nameEn: 'Image Models', icon: Image, tools: ['Midjourney', 'DALL-E', 'Stable Diffusion', 'FLUX', 'Leonardo AI'] },
    { id: 'video', name: 'نماذج الفيديو', nameEn: 'Video Models', icon: Video, tools: ['Runway', 'Pika', 'Sora', 'Kling', 'Luma'] },
    { id: 'music', name: 'نماذج الموسيقى', nameEn: 'Music Models', icon: FileText, tools: ['Suno', 'Udio'] },
    { id: '3d', name: 'نماذج 3D', nameEn: '3D Models', icon: Bot, tools: ['Meshy', 'Tripo', 'Rodin'] },
  ];

  // Tool icons as inline SVG components
  const ToolIcon = ({ toolId, className = "h-4 w-4" }: { toolId: string; className?: string }) => {
    const icons: Record<string, React.ReactNode> = {
      ChatGPT: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.0993 3.8558L12.6 8.3829l2.02-1.1638a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.1408 1.6465 4.4708 4.4708 0 0 1 .5765 3.0028zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997z"/>
        </svg>
      ),
      Claude: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-6h2v6zm4 0h-2V7h2v10z"/>
        </svg>
      ),
      Gemini: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.5L19 8l-7 3.5L5 8l7-3.5zM4 9.5l7 3.5v7L4 16.5v-7zm16 0v7L13 20v-7l7-3.5z"/>
        </svg>
      ),
      Midjourney: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 3a3 3 0 1 1-3 3 3 3 0 0 1 3-3zm5 11.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V16a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3z"/>
        </svg>
      ),
      'DALL-E': (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
        </svg>
      ),
      'Stable Diffusion': (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3L1 9l11 6 9-4.91V17h2V9M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/>
        </svg>
      ),
      FLUX: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M14.5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-5-14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10.5 4.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM4 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm15.5 5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>
        </svg>
      ),
      'Leonardo AI': (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      ),
      Runway: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z"/>
        </svg>
      ),
      Pika: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 13l-4-4 1.41-1.41L10 12.17l6.59-6.59L18 7l-8 8z"/>
        </svg>
      ),
      Sora: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5-9h10v2H7z"/>
        </svg>
      ),
      Kling: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
        </svg>
      ),
      Luma: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
        </svg>
      ),
      Suno: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
        </svg>
      ),
      Udio: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
        </svg>
      ),
      Meshy: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
        </svg>
      ),
      Tripo: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ),
      Rodin: (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
        </svg>
      ),
    };
    return icons[toolId] || <Bot className={className} />;
  };

  const aiTools = [
    { id: 'all', name: 'جميع الأدوات', nameEn: 'All Tools', category: 'all' },
    // Text Models
    { id: 'ChatGPT', name: 'ChatGPT', nameEn: 'ChatGPT', category: 'text', color: 'hover:bg-emerald-500/20 hover:border-emerald-500' },
    { id: 'Claude', name: 'Claude', nameEn: 'Claude', category: 'text', color: 'hover:bg-orange-500/20 hover:border-orange-500' },
    { id: 'Gemini', name: 'Gemini', nameEn: 'Gemini', category: 'text', color: 'hover:bg-blue-500/20 hover:border-blue-500' },
    // Image Models
    { id: 'Midjourney', name: 'Midjourney', nameEn: 'Midjourney', category: 'image', color: 'hover:bg-indigo-500/20 hover:border-indigo-500' },
    { id: 'DALL-E', name: 'DALL-E', nameEn: 'DALL-E', category: 'image', color: 'hover:bg-teal-500/20 hover:border-teal-500' },
    { id: 'Stable Diffusion', name: 'Stable Diffusion', nameEn: 'Stable Diffusion', category: 'image', color: 'hover:bg-violet-500/20 hover:border-violet-500' },
    { id: 'FLUX', name: 'FLUX', nameEn: 'FLUX', category: 'image', color: 'hover:bg-fuchsia-500/20 hover:border-fuchsia-500' },
    { id: 'Leonardo AI', name: 'Leonardo AI', nameEn: 'Leonardo AI', category: 'image', color: 'hover:bg-cyan-500/20 hover:border-cyan-500' },
    // Video Models
    { id: 'Runway', name: 'Runway', nameEn: 'Runway', category: 'video', color: 'hover:bg-red-500/20 hover:border-red-500' },
    { id: 'Pika', name: 'Pika', nameEn: 'Pika', category: 'video', color: 'hover:bg-pink-500/20 hover:border-pink-500' },
    { id: 'Sora', name: 'Sora', nameEn: 'Sora', category: 'video', color: 'hover:bg-sky-500/20 hover:border-sky-500' },
    { id: 'Kling', name: 'Kling', nameEn: 'Kling', category: 'video', color: 'hover:bg-rose-500/20 hover:border-rose-500' },
    { id: 'Luma', name: 'Luma', nameEn: 'Luma', category: 'video', color: 'hover:bg-lime-500/20 hover:border-lime-500' },
    // Music Models
    { id: 'Suno', name: 'Suno', nameEn: 'Suno', category: 'music', color: 'hover:bg-amber-500/20 hover:border-amber-500' },
    { id: 'Udio', name: 'Udio', nameEn: 'Udio', category: 'music', color: 'hover:bg-yellow-500/20 hover:border-yellow-500' },
    // 3D Models
    { id: 'Meshy', name: 'Meshy', nameEn: 'Meshy', category: '3d', color: 'hover:bg-emerald-500/20 hover:border-emerald-500' },
    { id: 'Tripo', name: 'Tripo', nameEn: 'Tripo', category: '3d', color: 'hover:bg-green-500/20 hover:border-green-500' },
    { id: 'Rodin', name: 'Rodin', nameEn: 'Rodin', category: '3d', color: 'hover:bg-teal-500/20 hover:border-teal-500' },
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
                    variant={selectedTool === tool.id ? "default" : "outline"}
                    size="sm"
                    className={`rounded-full h-8 text-xs gap-1.5 transition-all ${selectedTool === tool.id ? '' : tool.color}`}
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    <ToolIcon toolId={tool.id} className="h-3.5 w-3.5" />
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
                    variant={selectedTool === tool.id ? "default" : "outline"}
                    size="sm"
                    className={`rounded-full h-8 text-xs gap-1.5 transition-all ${selectedTool === tool.id ? '' : tool.color}`}
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    <ToolIcon toolId={tool.id} className="h-3.5 w-3.5" />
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
                    variant={selectedTool === tool.id ? "default" : "outline"}
                    size="sm"
                    className={`rounded-full h-8 text-xs gap-1.5 transition-all ${selectedTool === tool.id ? '' : tool.color}`}
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    <ToolIcon toolId={tool.id} className="h-3.5 w-3.5" />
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
                    variant={selectedTool === tool.id ? "default" : "outline"}
                    size="sm"
                    className={`rounded-full h-8 text-xs gap-1.5 transition-all ${selectedTool === tool.id ? '' : tool.color}`}
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    <ToolIcon toolId={tool.id} className="h-3.5 w-3.5" />
                    {tool.name}
                  </Button>
                ))}
                <Badge variant="outline" className="text-xs px-2 py-0.5 border-emerald-500/30 text-emerald-500 ml-4">
                  3D
                </Badge>
                {aiTools.filter(t => t.category === '3d').map((tool) => (
                  <Button
                    key={tool.id}
                    variant={selectedTool === tool.id ? "default" : "outline"}
                    size="sm"
                    className={`rounded-full h-8 text-xs gap-1.5 transition-all ${selectedTool === tool.id ? '' : tool.color}`}
                    onClick={() => setSelectedTool(selectedTool === tool.id ? 'all' : tool.id)}
                  >
                    <ToolIcon toolId={tool.id} className="h-3.5 w-3.5" />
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

      {/* Services & Tools Section */}
      <section className="py-16 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {language === 'ar' ? '🛠️ خدمات هندسة الأوامر' : '🛠️ Prompt Engineering Services'}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {language === 'ar' 
                ? 'مجموعة متكاملة من الأدوات الذكية لإنشاء وتحسين وتقييم أوامر الذكاء الاصطناعي'
                : 'A complete suite of smart tools to create, improve, and evaluate AI prompts'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { 
                icon: Wand2, title: language === 'ar' ? 'مولّد الأوامر الذكي' : 'Smart Prompt Maker',
                desc: language === 'ar' ? 'حوّل أفكارك إلى أوامر احترافية خلال ثوانٍ' : 'Transform ideas into professional prompts',
                color: 'from-violet-500 to-purple-600', link: '/prompt-maker'
              },
              {
                icon: Sparkles, title: language === 'ar' ? 'أدوات متقدمة' : 'Advanced Tools',
                desc: language === 'ar' ? 'فحص، تحسين، تقييم، وتكييف الأوامر' : 'Check, improve, score & adapt prompts',
                color: 'from-emerald-500 to-teal-600', link: '/prompt-services'
              },
              {
                icon: FileText, title: language === 'ar' ? 'حزم البرومبتات' : 'Prompt Packs',
                desc: language === 'ar' ? 'مجموعات جاهزة من أوامر احترافية مُصنّفة' : 'Curated professional prompt collections',
                color: 'from-amber-500 to-orange-600', link: '/prompt-packs'
              },
              {
                icon: Image, title: language === 'ar' ? 'استوديو الصور' : 'Image Studio',
                desc: language === 'ar' ? 'إنشاء صور احترافية بالذكاء الاصطناعي' : 'Create professional AI images',
                color: 'from-pink-500 to-rose-600', link: '/image-studio'
              },
            ].map((service, idx) => (
              <Link key={idx} to={service.link}>
                <Card className="h-full group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border-2 hover:border-primary/30 cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <service.icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{service.title}</h3>
                    <p className="text-sm text-muted-foreground">{service.desc}</p>
                    <div className="mt-4 flex items-center justify-center gap-2 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      {language === 'ar' ? 'جرّب الآن' : 'Try Now'}
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Additional Tools Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { icon: FileText, label: language === 'ar' ? 'أدوات النصوص' : 'Text Tools', link: '/text-tools', color: 'text-blue-500' },
              { icon: Image, label: language === 'ar' ? 'أدوات الصور' : 'Image Tools', link: '/image-tools', color: 'text-purple-500' },
              { icon: Video, label: language === 'ar' ? 'أدوات الفيديو' : 'Video Tools', link: '/video-tools', color: 'text-red-500' },
              { icon: Briefcase, label: language === 'ar' ? 'أدوات المنتجات' : 'Product Tools', link: '/product-tools', color: 'text-emerald-500' },
              { icon: BarChart3, label: language === 'ar' ? 'محلل المواقع' : 'Website Analyzer', link: '/website-analyzer', color: 'text-cyan-500' },
              { icon: TrendingUp, label: language === 'ar' ? 'محلل السوشيال' : 'Social Analyzer', link: '/social-media-analyzer', color: 'text-pink-500' },
            ].map((tool, idx) => (
              <Link key={idx} to={tool.link}>
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2 hover:border-primary/50 hover:bg-primary/5">
                  <tool.icon className={`h-5 w-5 ${tool.color}`} />
                  <span className="text-xs font-medium">{tool.label}</span>
                </Button>
              </Link>
            ))}
          </div>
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