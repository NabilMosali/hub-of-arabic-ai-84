import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, Video, ArrowRight } from 'lucide-react';

const Services = () => {
  const services = [
    {
      title: 'معرض الصور',
      description: 'استكشف مجموعة متنوعة من الصور المولدة بالذكاء الاصطناعي وتقنيات التصوير الحديثة',
      icon: Camera,
      href: '/gallery',
      color: 'bg-blue-500'
    },
    {
      title: 'مركز الفيديو',
      description: 'شاهد فيديوهات تعليمية ومحتوى تقني متخصص في مجال الذكاء الاصطناعي',
      icon: Video,
      href: '/videos',
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold gradient-text mb-4">
            خدماتنا
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            نقدم مجموعة متنوعة من الخدمات في مجال الذكاء الاصطناعي والتقنيات الحديثة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {services.map((service, index) => (
            <Card key={service.href} className="ai-card hover:scale-105 transition-all duration-300">
              <CardHeader>
                <div className={`w-16 h-16 rounded-xl ${service.color} flex items-center justify-center mb-4`}>
                  <service.icon className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">{service.title}</CardTitle>
                <CardDescription className="text-base">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link to={service.href}>
                  <Button className="ai-button-primary w-full group">
                    تصفح الخدمة
                    <ArrowRight className="h-4 w-4 mr-2 group-hover:translate-x-1 transition-transform duration-200" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Services;