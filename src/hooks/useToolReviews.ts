import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface ToolReview {
  id: string;
  tool_id: string;
  user_id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  updated_at: string;
  user_name?: string;
  user_avatar?: string;
}

export const useToolReviews = (toolId: string | undefined) => {
  const [reviews, setReviews] = useState<ToolReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [userReview, setUserReview] = useState<ToolReview | null>(null);
  const { user } = useAuth();

  const fetchReviews = async () => {
    if (!toolId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tool_reviews')
        .select(`
          *,
          profiles:user_id (
            full_name,
            avatar_url
          )
        `)
        .eq('tool_id', toolId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedReviews = (data || []).map((review: any) => ({
        ...review,
        user_name: review.profiles?.full_name || 'مستخدم',
        user_avatar: review.profiles?.avatar_url
      }));

      setReviews(formattedReviews);

      // Calculate average rating
      if (formattedReviews.length > 0) {
        const avg = formattedReviews.reduce((sum: number, r: ToolReview) => sum + r.rating, 0) / formattedReviews.length;
        setAverageRating(Math.round(avg * 10) / 10);
      }

      // Find user's review
      if (user) {
        const myReview = formattedReviews.find((r: ToolReview) => r.user_id === user.id);
        setUserReview(myReview || null);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [toolId, user]);

  const submitReview = async (rating: number, reviewText: string) => {
    if (!user || !toolId) {
      toast.error('يجب تسجيل الدخول لإضافة مراجعة');
      return false;
    }

    try {
      if (userReview) {
        // Update existing review
        const { error } = await supabase
          .from('tool_reviews')
          .update({ rating, review_text: reviewText })
          .eq('id', userReview.id);

        if (error) throw error;
        toast.success('تم تحديث مراجعتك بنجاح');
      } else {
        // Create new review
        const { error } = await supabase
          .from('tool_reviews')
          .insert({
            tool_id: toolId,
            user_id: user.id,
            rating,
            review_text: reviewText
          });

        if (error) throw error;
        toast.success('تم إضافة مراجعتك بنجاح');
      }

      await fetchReviews();
      return true;
    } catch (error: any) {
      console.error('Error submitting review:', error);
      toast.error('حدث خطأ أثناء حفظ المراجعة');
      return false;
    }
  };

  const deleteReview = async () => {
    if (!userReview) return false;

    try {
      const { error } = await supabase
        .from('tool_reviews')
        .delete()
        .eq('id', userReview.id);

      if (error) throw error;
      
      toast.success('تم حذف مراجعتك');
      await fetchReviews();
      return true;
    } catch (error) {
      console.error('Error deleting review:', error);
      toast.error('حدث خطأ أثناء حذف المراجعة');
      return false;
    }
  };

  return {
    reviews,
    loading,
    averageRating,
    userReview,
    submitReview,
    deleteReview,
    refetch: fetchReviews
  };
};
