import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useTeamMembers(staff = false) {
  return useQuery({
    queryKey: ['team-members', staff],
    queryFn: async () => {
      let query = supabase.from('team_members').select('*').order('display_order').order('created_at');
      if (!staff) query = query.eq('published', true);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}