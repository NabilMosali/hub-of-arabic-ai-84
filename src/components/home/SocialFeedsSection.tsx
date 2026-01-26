import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Facebook, Twitter } from 'lucide-react';

const SocialFeedsSection: React.FC = () => {
  const { isRTL } = useLanguage();

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="heading-lg mb-4">
            {isRTL ? 'تابعنا على وسائل التواصل' : 'Follow Us on Social Media'}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {isRTL 
              ? 'ابقَ على اطلاع بآخر أخبارنا ومنشوراتنا على فيسبوك وتويتر'
              : 'Stay updated with our latest news and posts on Facebook and Twitter'
            }
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Facebook Feed */}
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 p-4 border-b bg-gradient-to-r from-blue-600/10 to-blue-500/5">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                <Facebook className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  {isRTL ? 'مركز الذكاء الاصطناعي' : 'AI Hub'}
                </h3>
                <p className="text-xs text-muted-foreground">@aihubnm</p>
              </div>
              <a 
                href="https://www.facebook.com/aihubnm" 
                target="_blank" 
                rel="noopener noreferrer"
                className="ml-auto rtl:mr-auto rtl:ml-0 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition-colors"
              >
                {isRTL ? 'متابعة' : 'Follow'}
              </a>
            </div>
            <div className="aspect-[4/5] max-h-[500px]">
              <iframe
                src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Faihubnm&tabs=timeline&width=500&height=500&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true&appId"
                width="100%"
                height="100%"
                style={{ border: 'none', overflow: 'hidden' }}
                scrolling="no"
                frameBorder="0"
                allowFullScreen={true}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                title="Facebook Page Feed"
              />
            </div>
          </div>

          {/* Twitter/X Feed */}
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 p-4 border-b bg-gradient-to-r from-slate-800/10 to-slate-700/5">
              <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center">
                <Twitter className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  {isRTL ? 'مركز الذكاء الاصطناعي' : 'AI Hub'}
                </h3>
                <p className="text-xs text-muted-foreground">@aihubnm</p>
              </div>
              <a 
                href="https://twitter.com/aihubnm" 
                target="_blank" 
                rel="noopener noreferrer"
                className="ml-auto rtl:mr-auto rtl:ml-0 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-full hover:bg-slate-800 transition-colors"
              >
                {isRTL ? 'متابعة' : 'Follow'}
              </a>
            </div>
            <div className="aspect-[4/5] max-h-[500px] p-4">
              <a 
                className="twitter-timeline" 
                data-height="480"
                data-theme="light"
                data-chrome="noheader nofooter noborders transparent"
                href="https://twitter.com/aihubnm?ref_src=twsrc%5Etfw"
              >
                {isRTL ? 'تغريدات من @aihubnm' : 'Tweets by aihubnm'}
              </a>
              <script async src="https://platform.twitter.com/widgets.js" charSet="utf-8"></script>
              
              {/* Fallback content */}
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Twitter className="w-16 h-16 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground mb-4">
                  {isRTL 
                    ? 'تابعنا على تويتر لآخر الأخبار والتحديثات'
                    : 'Follow us on Twitter for the latest news and updates'
                  }
                </p>
                <a 
                  href="https://twitter.com/aihubnm" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-6 py-2 bg-slate-900 text-white rounded-full hover:bg-slate-800 transition-colors"
                >
                  {isRTL ? 'زيارة صفحتنا' : 'Visit our page'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialFeedsSection;
