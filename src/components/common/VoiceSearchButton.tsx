import React, { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';

interface VoiceSearchButtonProps {
  onResult: (text: string) => void;
  className?: string;
}

// Extend Window interface for SpeechRecognition
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
  onend: ((this: SpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

const VoiceSearchButton: React.FC<VoiceSearchButtonProps> = ({ onResult, className }) => {
  const { isRTL } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  useEffect(() => {
    // Check if Web Speech API is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = isRTL ? 'ar-SA' : 'en-US';
      
      recognitionInstance.onstart = () => {
        setIsListening(true);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        onResult(transcript);
        toast.success(isRTL ? 'تم التعرف على النص' : 'Voice recognized', {
          description: transcript
        });
      };
      
      recognitionInstance.onerror = (event: SpeechRecognitionErrorEvent) => {
        setIsListening(false);
        console.error('Speech recognition error:', event.error);
        
        let errorMessage = isRTL ? 'حدث خطأ في التعرف على الصوت' : 'Voice recognition error';
        
        if (event.error === 'not-allowed') {
          errorMessage = isRTL ? 'يرجى السماح بالوصول إلى الميكروفون' : 'Please allow microphone access';
        } else if (event.error === 'no-speech') {
          errorMessage = isRTL ? 'لم يتم اكتشاف أي صوت' : 'No speech detected';
        } else if (event.error === 'network') {
          errorMessage = isRTL ? 'خطأ في الشبكة' : 'Network error';
        }
        
        toast.error(errorMessage);
      };
      
      setRecognition(recognitionInstance);
    }
    
    return () => {
      if (recognition) {
        recognition.abort();
      }
    };
  }, [isRTL]);

  // Update language when RTL changes
  useEffect(() => {
    if (recognition) {
      recognition.lang = isRTL ? 'ar-SA' : 'en-US';
    }
  }, [isRTL, recognition]);

  const toggleListening = useCallback(() => {
    if (!recognition) {
      toast.error(isRTL ? 'المتصفح لا يدعم البحث الصوتي' : 'Browser does not support voice search');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
        toast.info(isRTL ? 'تحدث الآن...' : 'Speak now...', {
          duration: 2000
        });
      } catch (error) {
        console.error('Error starting recognition:', error);
        toast.error(isRTL ? 'تعذر بدء التعرف على الصوت' : 'Could not start voice recognition');
      }
    }
  }, [recognition, isListening, isRTL]);

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleListening}
      className={`${className} ${
        isListening 
          ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30 animate-pulse' 
          : 'text-gray-400 hover:text-white hover:bg-gray-700'
      }`}
      title={isRTL ? (isListening ? 'إيقاف الاستماع' : 'البحث بالصوت') : (isListening ? 'Stop listening' : 'Voice search')}
    >
      {isListening ? (
        <MicOff className="h-5 w-5" />
      ) : (
        <Mic className="h-5 w-5" />
      )}
    </Button>
  );
};

export default VoiceSearchButton;
