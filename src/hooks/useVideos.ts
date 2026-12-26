import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ManagedVideo, mergeVideos, VIDEO_REFRESH_MS } from '@/lib/video';

export function useVideos(staff = false) {
  const manual = useQuery({
    queryKey: ['videos', staff ? 'staff' : 'public'],
    queryFn: async () => {
      let query = supabase.from('videos').select('*').order('created_at', { ascending: false });
      if (!staff) query = query.eq('published', true);
      const { data, error } = await query;
      if (error) throw error;
      return data as ManagedVideo[];
    },
    staleTime: 30000, refetchInterval: staff ? false : VIDEO_REFRESH_MS,
  });
  const channel = useQuery({
    queryKey: ['youtube-channel'], enabled: !staff,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('youtube-channel');
      if (error || !Array.isArray(data?.videos)) throw error || new Error('Invalid channel feed');
      return data.videos as ManagedVideo[];
    },
    staleTime: 60000, refetchInterval: VIDEO_REFRESH_MS, retry: 1,
  });
  return {
    videos: staff ? manual.data || [] : mergeVideos(manual.data || [], channel.data || []),
    loading: manual.isPending || (!staff && channel.isPending),
    error: manual.isError || (!staff && channel.isError),
    refetch: () => { void manual.refetch(); if (!staff) void channel.refetch(); },
  };
}