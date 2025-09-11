import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ContactMessage {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export const useContactMessages = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitContactMessage = async (messageData: ContactMessage): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      
      const { error: submitError } = await supabase
        .from('contact_messages')
        .insert([messageData]);

      if (submitError) {
        throw submitError;
      }

      return true;
    } catch (err) {
      console.error('Error submitting contact message:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء إرسال الرسالة');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    submitContactMessage,
    loading,
    error
  };
};