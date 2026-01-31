import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Calendar, Megaphone, Users, Sparkles, GraduationCap } from 'lucide-react';
import CourseRegistrationDialog from '@/components/announcements/CourseRegistrationDialog';

interface Announcement {
  id: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  type: string;
  image: string | null;
  link: string | null;
  button_text: string | null;
  button_text_ar: string | null;
  start_date: string | null;
  end_date: string | null;
  featured: boolean;
  created_at: string;
}

// Default first announcement
const defaultAnnouncement: Announcement = {
  id: 'default-1',
  title: 'Digital Marketing Diploma with AI',
  title_ar: 'دبلوم التسويق الرقمي بالذكاء الاصطناعي',
  description: 'Learn how to use AI in: Content writing, Planning, Idea generation, and Campaign execution. With trainer Nabil Mosali.',
  description_ar: 'اللي يعرف يستخدم الذكاء الاصطناعي… يسبق السوق بخطوات. في هذا الكورس حتتعلم كيف تستخدم AI في: كتابة المحتوى، التخطيط، صناعة الأفكار، وتنفيذ الحملات. مع المدرب نبيل مصلي ضمن دبلوم التسويق الرقمي. مش بس عشان تواكب… عشان تتصدر.',
  type: 'course',
  image: '/announcements/ai-marketing-course.jpg',
  link: null,
  button_text: 'Register Now',
  button_text_ar: 'سجل الآن',
  start_date: null,
  end_date: null,
  featured: true,
  created_at: new Date().toISOString()
};

const Announcements = () => {
  const { isRTL } = useLanguage();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      let query = supabase
        .from('announcements')
        .select('*')
        .eq('published', true)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('type', filter);
      }

      const { data, error } = await query;

      if (!error && data && data.length > 0) {
        setAnnouncements(data);
      } else {
        // Use default announcement if no data
        setAnnouncements([defaultAnnouncement]);
      }
      setLoading(false);
    };

    fetchAnnouncements();
  }, [filter]);

  const handleRegisterClick = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setRegistrationOpen(true);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'course':
        return <GraduationCap className="w-5 h-5" />;
      case 'workshop':
        return <Users className="w-5 h-5" />;
      default:
        return <Megaphone className="w-5 h-5" />;
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'course':
        return 'bg-blue-500 hover:bg-blue-600';
      case 'workshop':
        return 'bg-green-500 hover:bg-green-600';
      case 'event':
        return 'bg-purple-500 hover:bg-purple-600';
      default:
        return 'bg-orange-500 hover:bg-orange-600';
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      course: { ar: 'دورة تدريبية', en: 'Training Course' },
      workshop: { ar: 'ورشة عمل', en: 'Workshop' },
      event: { ar: 'حدث', en: 'Event' },
      news: { ar: 'خبر', en: 'News' }
    };
    return isRTL ? labels[type]?.ar || type : labels[type]?.en || type;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filterOptions = [
    { value: 'all', labelAr: 'الكل', labelEn: 'All' },
    { value: 'course', labelAr: 'الدورات', labelEn: 'Courses' },
    { value: 'workshop', labelAr: 'الورش', labelEn: 'Workshops' },
    { value: 'event', labelAr: 'الأحداث', labelEn: 'Events' },
    { value: 'news', labelAr: 'الأخبار', labelEn: 'News' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 via-secondary/5 to-primary/10">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-4 text-sm px-4 py-2">
              <Megaphone className="w-4 h-4 ml-2" />
              {isRTL ? 'الإعلانات والأحداث' : 'Announcements & Events'}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-6">
              {isRTL ? 'الدورات والورش التدريبية' : 'Courses & Training Workshops'}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {isRTL 
                ? 'اكتشف أحدث الدورات والورش التدريبية في مجال الذكاء الاصطناعي والتسويق الرقمي'
                : 'Discover the latest courses and training workshops in AI and digital marketing'
              }
            </p>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="py-8 border-b">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-2">
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={filter === option.value ? "default" : "outline"}
                onClick={() => setFilter(option.value)}
                className={filter === option.value ? "ai-button-primary" : ""}
              >
                {isRTL ? option.labelAr : option.labelEn}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="ai-card animate-pulse">
                  <div className="h-64 bg-muted"></div>
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-20">
              <Megaphone className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {isRTL ? 'لا توجد إعلانات حالياً' : 'No announcements yet'}
              </h3>
              <p className="text-muted-foreground">
                {isRTL ? 'ترقبوا الإعلانات القادمة' : 'Stay tuned for upcoming announcements'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {announcements.map((announcement) => (
                <Card 
                  key={announcement.id} 
                  className={`ai-card group overflow-hidden hover-lift ${
                    announcement.featured ? 'ring-2 ring-primary/50' : ''
                  }`}
                >
                  {/* Image */}
                  {announcement.image && (
                    <div className="relative h-64 overflow-hidden">
                      <img 
                        src={announcement.image}
                        alt={isRTL ? announcement.title_ar : announcement.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      
                      {/* Type Badge */}
                      <Badge className={`absolute top-4 right-4 ${getTypeBadgeColor(announcement.type)} text-white`}>
                        {getTypeIcon(announcement.type)}
                        <span className="mr-1">{getTypeLabel(announcement.type)}</span>
                      </Badge>
                      
                      {announcement.featured && (
                        <Badge className="absolute top-4 left-4 bg-yellow-500 text-white">
                          <Sparkles className="w-3 h-3 ml-1" />
                          {isRTL ? 'مميز' : 'Featured'}
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <CardContent className="p-6">
                    {/* No image - show badge here */}
                    {!announcement.image && (
                      <div className="flex items-center gap-2 mb-4">
                        <Badge className={`${getTypeBadgeColor(announcement.type)} text-white`}>
                          {getTypeIcon(announcement.type)}
                          <span className="mr-1">{getTypeLabel(announcement.type)}</span>
                        </Badge>
                        {announcement.featured && (
                          <Badge className="bg-yellow-500 text-white">
                            <Sparkles className="w-3 h-3 ml-1" />
                            {isRTL ? 'مميز' : 'Featured'}
                          </Badge>
                        )}
                      </div>
                    )}

                    <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
                      {isRTL ? announcement.title_ar : announcement.title}
                    </h3>
                    
                    {(announcement.description_ar || announcement.description) && (
                      <p className="text-muted-foreground mb-4 line-clamp-3 leading-relaxed">
                        {isRTL ? announcement.description_ar : announcement.description}
                      </p>
                    )}

                    {/* Dates */}
                    {(announcement.start_date || announcement.end_date) && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {announcement.start_date && formatDate(announcement.start_date)}
                          {announcement.start_date && announcement.end_date && ' - '}
                          {announcement.end_date && formatDate(announcement.end_date)}
                        </span>
                      </div>
                    )}

                    {/* CTA Button */}
                    <Button 
                      className="w-full ai-button-primary group/btn"
                      onClick={() => handleRegisterClick(announcement)}
                    >
                      {isRTL ? announcement.button_text_ar || 'سجل الآن' : announcement.button_text || 'Register Now'}
                      <ArrowRight className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Registration Dialog */}
          {selectedAnnouncement && (
            <CourseRegistrationDialog
              open={registrationOpen}
              onOpenChange={setRegistrationOpen}
              courseTitle={selectedAnnouncement.title}
              courseTitleAr={selectedAnnouncement.title_ar}
            />
          )}
        </div>
      </section>
    </div>
  );
};

export default Announcements;
