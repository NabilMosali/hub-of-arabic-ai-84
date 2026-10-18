import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export const WHATSAPP_NUMBER = '967770336665';

export const whatsappLink = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

/** Site-wide floating WhatsApp button; message names the page/service the visitor is on. */
const WhatsAppButton = () => {
  const { pathname } = useLocation();
  const { isRTL } = useLanguage();
  if (pathname.startsWith('/control-hub-2024')) return null;

  const pageTitle = typeof document !== 'undefined' ? document.title : '';
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const text = isRTL
    ? `مرحبًا AI HUB، أريد الاستفسار عن خدمة: ${pageTitle}\n${url}`
    : `Hello AI HUB, I'd like to ask about: ${pageTitle}\n${url}`;

  return (
    <button
      type="button"
      onClick={() => window.open(whatsappLink(text), '_blank', 'noopener,noreferrer')}
      aria-label={isRTL ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
      title={isRTL ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
      className="fixed bottom-24 start-6 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-primary-foreground shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline text-sm font-medium">
        {isRTL ? 'واتساب' : 'WhatsApp'}
      </span>
    </button>
  );
};

export default WhatsAppButton;
