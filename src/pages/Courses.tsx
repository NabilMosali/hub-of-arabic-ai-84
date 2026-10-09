import React, { useState } from 'react';
import PageHero from '@/components/common/PageHero';
import heroCourses from '@/assets/hero-courses.jpg';
import { useLanguage } from '@/contexts/LanguageContext';
import CourseCard from '@/components/common/CourseCard';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, BookOpen, Briefcase, Code, Palette, BarChart3, Users, Zap, Settings, TrendingUp, Brain, GraduationCap, Stethoscope, Loader2 } from 'lucide-react';
import { useCourses } from '@/hooks/useCourses';

const Courses = () => {
  const { isRTL, t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const courseTypes = [
    { id: 'all', ar: 'كل الأنواع', en: 'All types' },
    { id: 'online', ar: 'أونلاين', en: 'Online' },
    { id: 'in_person', ar: 'حضوري', en: 'In-person' },
    { id: 'workshop', ar: 'ورشة عمل', en: 'Workshop' },
    { id: 'corporate', ar: 'تدريب مؤسسي', en: 'Corporate' },
  ];
  const { courses, loading, error } = useCourses();

  const categories = [
    { id: 'all', name: 'جميع الدورات', nameEn: 'All Courses', icon: BookOpen },
    { id: 'تسويق', name: 'التسويق', nameEn: 'Marketing', icon: TrendingUp },
    { id: 'تصميم', name: 'التصميم', nameEn: 'Design', icon: Palette },
    { id: 'تطوير', name: 'التطوير', nameEn: 'Development', icon: Code },
    { id: 'برمجة', name: 'البرمجة', nameEn: 'Programming', icon: Code },
    { id: 'إدارة', name: 'الإدارة', nameEn: 'Management', icon: Briefcase },
    { id: 'إدارة أعمال', name: 'إدارة الأعمال', nameEn: 'Business', icon: BarChart3 },
    { id: 'إنتاجية', name: 'الإنتاجية', nameEn: 'Productivity', icon: Zap },
    { id: 'أتمتة', name: 'الأتمتة', nameEn: 'Automation', icon: Settings },
    { id: 'وكلاء AI', name: 'وكلاء الذكاء الاصطناعي', nameEn: 'AI Agents', icon: Brain },
    { id: 'استراتيجية', name: 'الاستراتيجية', nameEn: 'Strategy', icon: TrendingUp },
    { id: 'موارد بشرية', name: 'الموارد البشرية', nameEn: 'HR', icon: Users },
    { id: 'تدريب', name: 'التدريب', nameEn: 'Training', icon: GraduationCap },
    { id: 'تعليم', name: 'التعليم', nameEn: 'Education', icon: BookOpen },
    { id: 'طب', name: 'الطب والصحة', nameEn: 'Healthcare', icon: Stethoscope },
    { id: 'AI Fundamentals', name: 'أساسيات الذكاء الاصطناعي', nameEn: 'AI Fundamentals', icon: Brain },
    { id: 'AI Tools', name: 'أدوات الذكاء الاصطناعي', nameEn: 'AI Tools', icon: Settings },
    { id: 'Chatbots', name: 'الشات بوت', nameEn: 'Chatbots', icon: Brain },
    { id: 'Business', name: 'الأعمال', nameEn: 'Business', icon: Briefcase },
    { id: 'Images', name: 'الصور', nameEn: 'Images', icon: Palette },
    { id: 'Video', name: 'الفيديو', nameEn: 'Video', icon: Zap }
  ];

  // Get unique categories from database courses
  const uniqueCategories = [...new Set(courses.map(c => c.category))];
  const displayCategories = [
    ...categories.filter(cat => cat.id === 'all' || uniqueCategories.includes(cat.id)),
    ...uniqueCategories.filter(c => c && !categories.some(cat => cat.id === c)).map(c => ({ id: c, name: c, nameEn: c, icon: BookOpen })),
  ];

  // Transform courses for CourseCard component
  const transformedCourses = courses.map(course => ({
    id: course.id,
    title: language === 'ar' ? course.title_ar : course.title,
    description: language === 'ar' ? course.description_ar : course.description,
    duration: course.duration,
    level: course.level,
    students: course.max_students,
    rating: 4.8,
    category: course.category,
    instructor: course.instructor,
    image: course.image || 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
    skills: [],
    price: language === 'ar' ? (course.price_ar || course.price) : (course.price || course.price_ar),
    courseType: course.course_type || 'online',
    typeLabel: (() => { const ct = courseTypes.find(x => x.id === (course.course_type || 'online')); return ct ? (language === 'ar' ? ct.ar : ct.en) : undefined; })(),
  }));

  const filteredCourses = transformedCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    const matchesType = selectedType === 'all' || course.courseType === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || courses.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <GraduationCap className="h-14 w-14 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-3">{language === 'ar' ? 'الدورات القادمة قيد الإعداد' : 'Upcoming courses are being prepared'}</h1>
          <p className="text-muted-foreground mb-6">{language === 'ar' ? 'تواصل معنا لمعرفة مواعيد الدورات القادمة أو لطلب تدريب مخصص لفريقك.' : 'Contact us for upcoming course dates or a custom training for your team.'}</p>
          <Button asChild><a href="/contact">{language === 'ar' ? 'استفسر عن الدورات' : 'Ask about courses'}</a></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      <PageHero
        image={heroCourses}
        badge={{ ar: 'تدريب عملي معتمد', en: 'Hands-on training' }}
        title={{ ar: 'طوّر مهاراتك في', en: 'Build your skills in' }}
        highlight={{ ar: 'الذكاء الاصطناعي', en: 'AI' }}
        description={{ ar: 'دورات وورش أونلاين وحضورية وتدريب مؤسسي، بمحتوى عربي وتطبيقات حقيقية على أدوات الذكاء الاصطناعي والأتمتة والوكلاء.', en: 'Online, in-person and corporate courses and workshops with real hands-on practice in AI tools, automation and agents.' }}
        primary={{ ar: 'احجز استشارة تدريبية', en: 'Book a training consultation', href: '/contact' }}
        secondary={{ ar: 'تصفّح الخدمات', en: 'Explore services', href: '/services' }}
        stats={[{ value: `${courses.length}`, ar: 'دورة متاحة', en: 'Courses' }, { value: '4', ar: 'أنواع تدريب', en: 'Formats' }, { value: '1000+', ar: 'متدرب', en: 'Trainees' }, { value: 'AR/EN', ar: 'لغتان', en: 'Two languages' }]}
      />
      <div className="container mx-auto px-4 pt-10">
        
        {/* Search and Filter Section */}
        <div className="mb-8 space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={t('courses.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rtl:pr-10 rtl:pl-3"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              {courseTypes.map((ct) => (
                <Button key={ct.id} size="sm" variant={selectedType === ct.id ? 'default' : 'outline'} onClick={() => setSelectedType(ct.id)}>
                  {language === 'ar' ? ct.ar : ct.en}
                </Button>
              ))}
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {displayCategories.map((category) => {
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
            {t('courses.showingResults')} {filteredCourses.length} {t('courses.of')} {transformedCourses.length} {t('courses.courses')}
          </p>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course, index) => (
            <div 
              key={course.id} 
              className="animate-fade-in" 
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CourseCard course={course} />
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">{t('courses.noResults')}</h3>
            <p className="text-muted-foreground">{t('courses.tryDifferent')}</p>
          </div>
        )}
      </div>
      <TestimonialsSection />
    </div>
  );
};

export default Courses;
