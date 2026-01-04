import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Trash2, Edit2, Send } from 'lucide-react';
import { useToolReviews, ToolReview } from '@/hooks/useToolReviews';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';

interface ReviewSectionProps {
  toolId: string;
}

const StarRating = ({ 
  rating, 
  onRate, 
  interactive = false,
  size = 'md'
}: { 
  rating: number; 
  onRate?: (rating: number) => void; 
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) => {
  const [hovered, setHovered] = useState(0);
  const sizeClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onRate?.(star)}
          onMouseEnter={() => interactive && setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
        >
          <Star
            className={`${sizeClass} ${
              star <= (hovered || rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-muted-foreground/30'
            } transition-colors`}
          />
        </button>
      ))}
    </div>
  );
};

const ReviewCard = ({ 
  review, 
  isOwn, 
  onEdit, 
  onDelete,
  isRTL
}: { 
  review: ToolReview; 
  isOwn: boolean;
  onEdit: () => void;
  onDelete: () => void;
  isRTL: boolean;
}) => {
  return (
    <div className="border border-border rounded-xl p-4 bg-card hover:bg-muted/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={review.user_avatar} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {review.user_name?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-foreground">{review.user_name}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(review.created_at).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StarRating rating={review.rating} size="sm" />
          {isOwn && (
            <div className="flex gap-1 mr-2">
              <Button variant="ghost" size="icon" onClick={onEdit} className="h-8 w-8">
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onDelete} className="h-8 w-8 text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
      {review.review_text && (
        <p className="mt-3 text-muted-foreground leading-relaxed">{review.review_text}</p>
      )}
    </div>
  );
};

export const ReviewSection: React.FC<ReviewSectionProps> = ({ toolId }) => {
  const { isRTL } = useLanguage();
  const { user } = useAuth();
  const { reviews, loading, averageRating, userReview, submitReview, deleteReview } = useToolReviews(toolId);
  
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(userReview?.rating || 0);
  const [reviewText, setReviewText] = useState(userReview?.review_text || '');
  const [submitting, setSubmitting] = useState(false);

  const handleEdit = () => {
    if (userReview) {
      setRating(userReview.rating);
      setReviewText(userReview.review_text || '');
    }
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (rating === 0) return;
    
    setSubmitting(true);
    const success = await submitReview(rating, reviewText);
    if (success) {
      setShowForm(false);
      setRating(0);
      setReviewText('');
    }
    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (confirm(isRTL ? 'هل أنت متأكد من حذف مراجعتك؟' : 'Are you sure you want to delete your review?')) {
      await deleteReview();
    }
  };

  return (
    <Card className="border-2">
      <CardHeader className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
              <Star className="h-5 w-5 text-yellow-500" />
            </div>
            <span>{isRTL ? 'التقييمات والمراجعات' : 'Ratings & Reviews'}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground">{averageRating || '-'}</div>
              <div className="text-xs text-muted-foreground">
                {reviews.length} {isRTL ? 'مراجعة' : 'reviews'}
              </div>
            </div>
            <StarRating rating={Math.round(averageRating)} size="md" />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        {/* Add Review Form */}
        {user ? (
          !userReview || showForm ? (
            <div className="bg-muted/30 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">
                  {isRTL ? 'أضف تقييمك' : 'Add your rating'}
                </span>
                <StarRating rating={rating} onRate={setRating} interactive size="lg" />
              </div>
              <Textarea
                placeholder={isRTL ? 'اكتب مراجعتك هنا... (اختياري)' : 'Write your review here... (optional)'}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={3}
              />
              <div className="flex gap-2 justify-end">
                {showForm && userReview && (
                  <Button variant="ghost" onClick={() => setShowForm(false)}>
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </Button>
                )}
                <Button 
                  onClick={handleSubmit} 
                  disabled={rating === 0 || submitting}
                  className="ai-button-primary"
                >
                  <Send className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                  {submitting 
                    ? (isRTL ? 'جارٍ الإرسال...' : 'Submitting...') 
                    : (isRTL ? 'إرسال المراجعة' : 'Submit Review')
                  }
                </Button>
              </div>
            </div>
          ) : null
        ) : (
          <div className="bg-muted/30 rounded-xl p-6 text-center">
            <p className="text-muted-foreground mb-3">
              {isRTL ? 'سجل دخولك لإضافة مراجعة' : 'Sign in to add a review'}
            </p>
            <Button asChild>
              <Link to="/auth">{isRTL ? 'تسجيل الدخول' : 'Sign In'}</Link>
            </Button>
          </div>
        )}

        {/* Reviews List */}
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">
            {isRTL ? 'جارٍ تحميل المراجعات...' : 'Loading reviews...'}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {isRTL ? 'لا توجد مراجعات بعد. كن أول من يقيّم!' : 'No reviews yet. Be the first to review!'}
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                isOwn={user?.id === review.user_id}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isRTL={isRTL}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
