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
    <section className="py-10 bg-muted/30">
      <div className="container mx-auto px-4">
        <h2 className="heading-lg mb-6 text-center">أدوات الأتمتة ووكلاء الذكاء الاصطناعي</h2>
        <div
          onMouseEnter={() => (pausedRef.current = true)}
          onMouseLeave={() => (pausedRef.current = false)}
          className="ai-card p-4"
        >
          <Carousel opts={{ loop: true, align: 'start' }} setApi={setApi}>
            <CarouselContent>
              {duplicated.map((tool, idx) => (
                <CarouselItem key={`${tool.name}-${idx}`} className="basis-1/3 md:basis-1/6">
                  <a href={tool.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity">
                    <img
                      src={tool.logo}
                      alt={`${tool.name} logo`}
                      className="h-12 w-auto grayscale hover:grayscale-0 transition-all"
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </a>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default ToolsMarquee;
