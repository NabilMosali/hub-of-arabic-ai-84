import React, { useEffect, useRef, useState } from 'react';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';

const tools = [
  { name: 'n8n', logo: 'https://vectorlogo.zone/logos/n8n/n8n-icon.svg', href: 'https://n8n.io' },
  { name: 'Make', logo: 'https://vectorlogo.zone/logos/integromat/integromat-icon.svg', href: 'https://www.make.com' },
  { name: 'Zapier', logo: 'https://vectorlogo.zone/logos/zapier/zapier-icon.svg', href: 'https://zapier.com' },
  { name: 'OpenAI', logo: 'https://vectorlogo.zone/logos/openai/openai-icon.svg', href: 'https://openai.com' },
  { name: 'Hugging Face', logo: 'https://vectorlogo.zone/logos/huggingface/huggingface-icon.svg', href: 'https://huggingface.co' },
  { name: 'Airtable', logo: 'https://vectorlogo.zone/logos/airtable/airtable-icon.svg', href: 'https://airtable.com' },
];

const duplicated = [...tools, ...tools, ...tools];

const ToolsMarquee: React.FC = () => {
  const [api, setApi] = useState<any>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    if (!api) return;
    const tick = () => {
      if (!pausedRef.current) api.scrollNext();
    };
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, [api]);

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="heading-lg mb-4">شركاء النجاح في الأتمتة ووكلاء الذكاء الاصطناعي</h2>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            نتعامل مع أفضل أدوات الأتمتة ووكلاء الذكاء الاصطناعي لنوفر لك حلولاً متكاملة تسهل عليك إدارة أعمالك وتزيد من إنتاجيتك
          </p>
        </div>
        <div
          onMouseEnter={() => (pausedRef.current = true)}
          onMouseLeave={() => (pausedRef.current = false)}
          className="ai-card p-8 bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/10"
        >
          <Carousel opts={{ loop: true, align: 'start' }} setApi={setApi}>
            <CarouselContent className="-ml-2 md:-ml-4">
              {duplicated.map((tool, idx) => (
                <CarouselItem key={`${tool.name}-${idx}`} className="pl-2 md:pl-4 basis-1/2 md:basis-1/4 lg:basis-1/6">
                  <a 
                    href={tool.href} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex flex-col items-center justify-center p-4 group hover:scale-105 transition-all duration-300"
                  >
                    <div className="w-16 h-16 flex items-center justify-center rounded-lg bg-background shadow-sm group-hover:shadow-md transition-all duration-300">
                      <img
                        src={tool.logo}
                        alt={`${tool.name} logo`}
                        className="h-10 w-10 object-contain opacity-70 group-hover:opacity-100 grayscale group-hover:grayscale-0 transition-all duration-300"
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground mt-2 transition-colors duration-300">
                      {tool.name}
                    </span>
                  </a>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            وأكثر من 50+ أداة أخرى متاحة في مكتبتنا الشاملة
          </p>
        </div>
      </div>
    </section>
  );
};

export default ToolsMarquee;
