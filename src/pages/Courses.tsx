import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import CourseCard from '@/components/common/CourseCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, BookOpen, Briefcase, Code, Palette, BarChart3, Users, Zap, Settings, TrendingUp, Brain, GraduationCap, Stethoscope } from 'lucide-react';

const Courses = () => {
  const { isRTL } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const courses = [
    {
      id: '1',
      title: 'التسويق الرقمي باستخدام الذكاء الاصطناعي',
      description: 'تعلم كيفية استخدام أدوات الذكاء الاصطناعي لتحسين استراتيجيات التسويق الرقمي وزيادة معدل التحويل',
      duration: '8 أسابيع',
      level: 'متوسط',
      students: 1250,
      rating: 4.8,
      price: '2,500 ر.س',
      category: 'تسويق',
      instructor: 'د. أحمد محمد',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop',
      skills: ['ChatGPT', 'Google Ads AI', 'Facebook AI', 'استراتيجيات التسويق']
    },
    {
      id: '2',
      title: 'التصميم باستخدام الذكاء الاصطناعي',
      description: 'اكتشف أدوات التصميم المدعومة بالذكاء الاصطناعي وتعلم إنشاء تصاميم احترافية بسرعة وكفاءة',
      duration: '6 أسابيع',
      level: 'مبتدئ',
      students: 980,
      rating: 4.7,
      price: '1,800 ر.س',
      category: 'تصميم',
      instructor: 'أ. سارة علي',
      image: 'https://images.unsplash.com/photo-1558655146-364adaf1fcc9?w=400&h=250&fit=crop',
      skills: ['Midjourney', 'DALL-E', 'Canva AI', 'Figma AI']
    },
    {
      id: '3',
      title: 'تحليل وتصميم النظم باستخدام الذكاء الاصطناعي',
      description: 'تطوير مهارات تحليل النظم المعقدة وتصميمها باستخدام تقنيات الذكاء الاصطناعي المتقدمة',
      duration: '10 أسابيع',
      level: 'متقدم',
      students: 650,
      rating: 4.9,
      price: '3,200 ر.س',
      category: 'تطوير',
      instructor: 'د. محمد عبدالله',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop',
      skills: ['UML AI', 'System Design', 'Architecture', 'Database Design']
    },
    {
      id: '4',
      title: 'توظيف الذكاء الاصطناعي في البرمجة والتطوير',
      description: 'تعلم كيفية استخدام مساعدات البرمجة الذكية لتسريع عملية التطوير وتحسين جودة الكود',
      duration: '12 أسبوع',
      level: 'متوسط',
      students: 1680,
      rating: 4.8,
      price: '2,800 ر.س',
      category: 'برمجة',
      instructor: 'م. عمر حسن',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=250&fit=crop',
      skills: ['GitHub Copilot', 'ChatGPT للبرمجة', 'Code Review AI', 'Testing AI']
    },
    {
      id: '5',
      title: 'إدارة المشاريع باستخدام الذكاء الاصطناعي',
      description: 'اكتسب مهارات إدارة المشاريع الحديثة باستخدام أدوات الذكاء الاصطناعي لتحسين الكفاءة والإنتاجية',
      duration: '8 أسابيع',
      level: 'متوسط',
      students: 890,
      rating: 4.6,
      price: '2,200 ر.س',
      category: 'إدارة',
      instructor: 'د. فاطمة أحمد',
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=250&fit=crop',
      skills: ['Monday.com AI', 'Asana AI', 'Trello AI', 'Project Analytics']
    },
    {
      id: '6',
      title: 'توظيف الذكاء الاصطناعي في العمل الإداري',
      description: 'تحسين العمليات الإدارية وزيادة الكفاءة باستخدام حلول الذكاء الاصطناعي المتخصصة',
      duration: '6 أسابيع',
      level: 'مبتدئ',
      students: 1120,
      rating: 4.5,
      price: '1,500 ر.س',
      category: 'إدارة',
      instructor: 'أ. خالد محمود',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop',
      skills: ['Office 365 AI', 'Document AI', 'Email AI', 'Calendar AI']
    },
    {
      id: '7',
      title: 'تعزيز الإنتاجية بالذكاء الاصطناعي',
      description: 'تعلم استراتيجيات وأدوات الذكاء الاصطناعي لتحسين الإنتاجية الشخصية والمهنية',
      duration: '4 أسابيع',
      level: 'مبتدئ',
      students: 2100,
      rating: 4.7,
      price: '1,200 ر.س',
      category: 'إنتاجية',
      instructor: 'أ. نور عبدالرحمن',
      image: 'https://images.unsplash.com/photo-1486312338219-ce68e2c6b696?w=400&h=250&fit=crop',
      skills: ['Notion AI', 'Obsidian AI', 'Time Management', 'Task Automation']
    },
    {
      id: '8',
      title: 'الأتمتة الذكية',
      description: 'فهم أساسيات الأتمتة وتطبيقها في مختلف المجالات باستخدام تقنيات الذكاء الاصطناعي',
      duration: '10 أسابيع',
      level: 'متقدم',
      students: 745,
      rating: 4.9,
      price: '3,500 ر.س',
      category: 'أتمتة',
      instructor: 'د. يوسف الأحمد',
      image: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=400&h=250&fit=crop',
      skills: ['Zapier', 'Power Automate', 'IFTTT', 'Process Mining']
    },
    {
      id: '9',
      title: 'وكلاء الذكاء الاصطناعي',
      description: 'تعلم بناء وتخصيص وكلاء الذكاء الاصطناعي لأتمتة المهام المعقدة وتحسين سير العمل',
      duration: '14 أسبوع',
      level: 'متقدم',
      students: 520,
      rating: 4.8,
      price: '4,000 ر.س',
      category: 'وكلاء AI',
      instructor: 'د. علي السعد',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=250&fit=crop',
      skills: ['LangChain', 'AutoGPT', 'Custom Agents', 'API Integration']
    },
    {
      id: '10',
      title: 'إدارة الأعمال بالذكاء الاصطناعي',
      description: 'استراتيجيات إدارة الأعمال الحديثة المدعومة بالذكاء الاصطناعي لتحقيق النمو والاستدامة',
      duration: '12 أسبوع',
      level: 'متقدم',
      students: 680,
      rating: 4.6,
      price: '3,800 ر.س',
      category: 'إدارة أعمال',
      instructor: 'د. مريم الزهراني',
      image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&h=250&fit=crop',
      skills: ['Business Intelligence', 'Predictive Analytics', 'Decision Making', 'Strategy']
    },
    {
      id: '11',
      title: 'التخطيط الاستراتيجي بالذكاء الاصطناعي',
      description: 'تطوير مهارات التخطيط الاستراتيجي باستخدام أدوات التحليل والتنبؤ المدعومة بالذكاء الاصطناعي',
      duration: '8 أسابيع',
      level: 'متقدم',
      students: 450,
      rating: 4.7,
      price: '3,000 ر.س',
      category: 'استراتيجية',
      instructor: 'د. حسام الدين',
      image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=400&h=250&fit=crop',
      skills: ['Strategic Planning', 'Market Analysis', 'SWOT AI', 'Forecasting']
    },
    {
      id: '12',
      title: 'توظيف الذكاء الاصطناعي في الموارد البشرية',
      description: 'تحديث ممارسات الموارد البشرية باستخدام حلول الذكاء الاصطناعي للتوظيف والتطوير والأداء',
      duration: '9 أسابيع',
      level: 'متوسط',
      students: 780,
      rating: 4.5,
      price: '2,400 ر.س',
      category: 'موارد بشرية',
      instructor: 'أ. هدى العتيبي',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=250&fit=crop',
      skills: ['HR Analytics', 'Recruitment AI', 'Performance AI', 'Employee Experience']
    },
    {
      id: '13',
      title: 'التدريب في عصر الذكاء الاصطناعي',
      description: 'تصميم وتنفيذ برامج تدريبية فعالة باستخدام تقنيات الذكاء الاصطناعي والتعلم الشخصي',
      duration: '7 أسابيع',
      level: 'متوسط',
      students: 920,
      rating: 4.6,
      price: '2,100 ر.س',
      category: 'تدريب',
      instructor: 'د. ريم الغامدي',
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=250&fit=crop',
      skills: ['Learning Design', 'Adaptive Learning', 'Assessment AI', 'Content Creation']
    },
    {
      id: '14',
      title: 'توظيف الذكاء الاصطناعي في التعليم',
      description: 'تحسين جودة التعليم وتخصيص التجربة التعليمية باستخدام تقنيات الذكاء الاصطناعي المتقدمة',
      duration: '11 أسبوع',
      level: 'متوسط',
      students: 1350,
      rating: 4.8,
      price: '2,600 ر.س',
      category: 'تعليم',
      instructor: 'د. عبدالعزيز الحربي',
      image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=250&fit=crop',
      skills: ['Educational AI', 'Personalized Learning', 'Student Analytics', 'Curriculum AI']
    },
    {
      id: '15',
      title: 'توظيف الذكاء الاصطناعي في الطب والمجال الصحي',
      description: 'تطبيقات الذكاء الاصطناعي في التشخيص الطبي وإدارة الرعاية الصحية وتحسين نتائج المرضى',
      duration: '16 أسبوع',
      level: 'متقدم',
      students: 380,
      rating: 4.9,
      price: '5,500 ر.س',
      category: 'طب',
      instructor: 'د. عائشة المطيري',
      image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=250&fit=crop',
      skills: ['Medical AI', 'Diagnostic AI', 'Healthcare Analytics', 'Patient Care AI']
    }
  ];

  const categories = [
    { id: 'all', name: 'جميع الدورات', icon: BookOpen },
    { id: 'تسويق', name: 'التسويق', icon: TrendingUp },
    { id: 'تصميم', name: 'التصميم', icon: Palette },
    { id: 'تطوير', name: 'التطوير', icon: Code },
    { id: 'برمجة', name: 'البرمجة', icon: Code },
    { id: 'إدارة', name: 'الإدارة', icon: Briefcase },
    { id: 'إدارة أعمال', name: 'إدارة الأعمال', icon: BarChart3 },
    { id: 'إنتاجية', name: 'الإنتاجية', icon: Zap },
    { id: 'أتمتة', name: 'الأتمتة', icon: Settings },
    { id: 'وكلاء AI', name: 'وكلاء الذكاء الاصطناعي', icon: Brain },
    { id: 'استراتيجية', name: 'الاستراتيجية', icon: TrendingUp },
    { id: 'موارد بشرية', name: 'الموارد البشرية', icon: Users },
    { id: 'تدريب', name: 'التدريب', icon: GraduationCap },
    { id: 'تعليم', name: 'التعليم', icon: BookOpen },
    { id: 'طب', name: 'الطب والصحة', icon: Stethoscope }
  ];

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="heading-xl mb-4">
            {isRTL ? 'الدورات التدريبية' : 'Training Courses'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            {isRTL 
              ? 'طور مهاراتك في الذكاء الاصطناعي مع دوراتنا التدريبية المتخصصة التي يقدمها خبراء في المجال'
              : 'Develop your AI skills with our specialized training courses delivered by field experts'
            }
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-8 space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={isRTL ? 'ابحث عن دورة...' : 'Search for courses...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rtl:pr-10 rtl:pl-3"
              />
            </div>
            <Button variant="outline" className="md:w-auto">
              <Filter className="h-4 w-4 mr-2" />
              {isRTL ? 'فلترة' : 'Filter'}
            </Button>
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
                  {category.name}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            عرض {filteredCourses.length} من أصل {courses.length} دورة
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
            <h3 className="text-lg font-medium mb-2">لا توجد دورات مطابقة</h3>
            <p className="text-muted-foreground">جرب تغيير كلمات البحث أو الفلتر</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;