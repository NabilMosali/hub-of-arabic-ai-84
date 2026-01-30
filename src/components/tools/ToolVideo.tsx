import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PlayCircle, Video } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';

interface ToolVideoProps {
  videoUrl: string;
  toolName: string;
}

export const ToolVideo: React.FC<ToolVideoProps> = ({ videoUrl, toolName }) => {
  const { isRTL } = useLanguage();

  // Extract YouTube video ID
  const getYouTubeId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const videoId = getYouTubeId(videoUrl);

  if (!videoId) {
    return null;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
    >
      <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
        <div className="bg-gradient-to-r from-red-500/10 to-pink-500/10 px-6 py-4 border-b border-border/50">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
              <PlayCircle className="h-5 w-5 text-red-500" />
            </div>
            {isRTL ? 'فيديو تعريفي' : 'Introduction Video'}
          </h2>
        </div>
        <CardContent className="p-0">
          <div className="relative aspect-video">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
              title={`${toolName} - ${isRTL ? 'فيديو تعريفي' : 'Introduction Video'}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
};
