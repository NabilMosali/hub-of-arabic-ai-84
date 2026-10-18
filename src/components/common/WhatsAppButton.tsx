import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, ClipboardList, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import WhatsAppContactForm from '@/components/common/WhatsAppContactForm';

export const WHATSAPP_NUMBER = '967770336665';

export const whatsappLink = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

/** Site-wide floating WhatsApp action: opens the in-site request form that fills the chat. */
const WhatsAppButton = () => {
  const { pathname } = useLocation();
  const { isRTL } = useLanguage();
  const [open, setOpen] = useState(false);
  if (pathname.startsWith('/control-hub-2024')) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={isRTL ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
        title={isRTL ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
        className="fixed bottom-24 start-6 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-primary-foreground shadow-lg transition-transform hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline text-sm font-medium">
          {isRTL ? 'واتساب' : 'WhatsApp'}
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          dir={isRTL ? 'rtl' : 'ltr'}
          className="max-w-md p-0 gap-0 overflow-hidden [&>button]:hidden"
        >
          <div className="flex items-start justify-between gap-3 bg-primary/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary p-2 text-primary-foreground">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base leading-tight">
                  {isRTL ? 'استفسار عبر واتساب' : 'Ask us on WhatsApp'}
                </DialogTitle>
                <DialogDescription className="mt-1 text-xs">
                  {isRTL
                    ? 'املأ البيانات وسنكمل الحديث في واتساب'
                    : 'Fill the details and we continue in WhatsApp'}
                </DialogDescription>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isRTL ? 'إغلاق' : 'Close'}
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            <WhatsAppContactForm variant="compact" onSent={() => setOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WhatsAppButton;
