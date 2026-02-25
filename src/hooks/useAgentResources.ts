import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface AgentResource {
  id: string;
  type: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  category: string | null;
  category_ar: string | null;
  level: string | null;
  duration: string | null;
  tools_used: string[];
  features: string[];
  features_ar: string[];
  rating: number | null;
  downloads: string | null;
  language: string | null;
  tool_type: string | null;
  tool_type_ar: string | null;
  url: string | null;
  image: string | null;
  published: boolean;
  featured: boolean;
  display_order: number | null;
  created_at: string;
}

export const useAgentResources = () => {
  const [tutorials, setTutorials] = useState<AgentResource[]>([]);
  const [tools, setTools] = useState<AgentResource[]>([]);
  const [templates, setTemplates] = useState<AgentResource[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('agent_resources')
        .select('*')
        .eq('published', true)
        .order('display_order', { ascending: true });

      if (error) throw error;

      const resources = data || [];
      setTutorials(resources.filter(r => r.type === 'tutorial'));
      setTools(resources.filter(r => r.type === 'tool'));
      setTemplates(resources.filter(r => r.type === 'template'));
    } catch (err) {
      console.error('Error fetching agent resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  return { tutorials, tools, templates, loading, refetch: fetchResources };
};
