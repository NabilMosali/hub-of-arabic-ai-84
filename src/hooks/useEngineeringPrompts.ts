import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface EngineeringPrompt {
  id: string;
  title: string;
  title_ar: string;
  purpose: string | null;
  purpose_ar: string | null;
  prompt_example: string;
  prompt_example_ar: string;
  structure: string | null;
  structure_ar: string | null;
  expected_outcome: string | null;
  expected_outcome_ar: string | null;
  category: string;
  target_audience: string[];
  target_audience_ar: string[];
  supported_languages: string[];
  compatible_tools: string[];
  views: number;
  bookmarks: number;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export const useEngineeringPrompts = () => {
  const [prompts, setPrompts] = useState<EngineeringPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrompts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('engineering_prompts')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPrompts((data as EngineeringPrompt[]) || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, []);

  return { prompts, loading, error, refetch: fetchPrompts };
};
