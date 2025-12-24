import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Video, Wand2, Copy, Check, Loader2, ArrowRight, 
  Sparkles, Clapperboard, Film, Camera
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

interface ServiceResult {
  output: string;
}

const VideoTools = () => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  
  const [videoDescription, setVideoDescription] = useState('');
  const [videoStyle, setVideoStyle] = useState('cinematic');
  const [videoDuration, setVideoDuration] = useState('5-10');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [result, setResult] = useState<ServiceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const videoStyles = [
    { id: 'cinematic', label: isRTL ? 'سينمائي' : 'Cinematic' },
    { id: 'documentary', label: isRTL ? 'وثائقي' : 'Documentary' },
    { id: 'animation', label: isRTL ? 'رسوم متحركة' : 'Animation' },
    { id: 'commercial', label: isRTL ? 'إعلاني' : 'Commercial' },
    { id: 'music-video', label: isRTL ? 'فيديو موسيقي' : 'Music Video' },
    { id: 'vlog', label: isRTL ? 'فلوج' : 'Vlog Style' },
    { id: 'slow-motion', label: isRTL ? 'حركة بطيئة' : 'Slow Motion' },
    { id: 'timelapse', label: isRTL ? 'تايم لابس' : 'Timelapse' },
  ];

  const durations = [
    { id: '3-5', label: isRTL ? '3-5 ثواني' : '3-5 seconds' },
    { id: '5-10', label: isRTL ? '5-10 ثواني' : '5-10 seconds' },
    { id: '10-15', label: isRTL ? '10-15 ثانية' : '10-15 seconds' },
    { id: '15-30', label: isRTL ? '15-30 ثانية' : '15-30 seconds' },
    { id: '30-60', label: isRTL ? '30-60 ثانية' : '30-60 seconds' },
  ];

  const aspectRatios = [
    { id: '16:9', label: '16:9 (Landscape)' },
    { id: '9:16', label: '9:16 (Portrait/TikTok)' },
    { id: '1:1', label: '1:1 (Square)' },
    { id: '4:3', label: '4:3 (Classic)' },
    { id: '21:9', label: '21:9 (Cinematic)' },
  ];

  const handleProcess = async () => {
    if (!videoDescription.trim()) {
      toast.error(isRTL ? 'يرجى وصف الفيديو المطلوب' : 'Please describe the video you want');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await supabase.functions.invoke('prompt-engineer', {
        body: {
          service: 'video-prompt-generator',
          options: {
            description: videoDescription,
            style: videoStyle,
            duration: durations.find(d => d.id === videoDuration)?.label || videoDuration,
            aspectRatio: aspectRatio,
          },
          language: language,
        },
      });

      if (response.error) throw response.error;

      setResult(response.data);
      toast.success(isRTL ? 'تم بنجاح!' : 'Success!');
    } catch (error) {
      console.error('Error:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء المعالجة' : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result?.output) {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      toast.success(isRTL ? 'تم النسخ!' : 'Copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-orange-500/10 to-yellow-500/20" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-6 py-2 rounded-full mb-6">
              <Video className="h-5 w-5" />
              <span className="font-medium">
                {isRTL ? 'أدوات الفيديو الذكية' : 'Smart Video Tools'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">
                {isRTL ? 'أدوات الفيديو' : 'Video Tools'}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {isRTL 
                ? 'توليد أوامر فيديو احترافية لـ Sora, VEO3, Runway وغيرها'
                : 'Generate professional video prompts for Sora, VEO3, Runway and more'}
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <Card className="text-center p-4">
              <Clapperboard className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <h3 className="font-semibold text-sm">{isRTL ? 'Sora' : 'Sora'}</h3>
            </Card>
            <Card className="text-center p-4">
              <Film className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <h3 className="font-semibold text-sm">{isRTL ? 'VEO3' : 'VEO3'}</h3>
            </Card>
            <Card className="text-center p-4">
              <Video className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
              <h3 className="font-semibold text-sm">{isRTL ? 'Runway' : 'Runway'}</h3>
            </Card>
            <Card className="text-center p-4">
              <Camera className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <h3 className="font-semibold text-sm">{isRTL ? 'Pika' : 'Pika'}</h3>
            </Card>
          </div>
        </div>
      </section>

      {/* Main Tool Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="shadow-xl border-2">
              <CardHeader className="bg-gradient-to-r from-red-500 to-orange-600 text-white rounded-t-lg">
                <div className="flex items-center gap-3">
                  <Video className="h-8 w-8" />
                  <div>
                    <CardTitle className="text-xl">
                      {isRTL ? 'مولّد أوامر الفيديو' : 'Video Prompt Generator'}
                    </CardTitle>
                    <CardDescription className="text-white/80">
                      {isRTL 
                        ? 'أنشئ أوامر فيديو سينمائية احترافية'
                        : 'Create professional cinematic video prompts'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label>{isRTL ? 'وصف الفيديو المطلوب *' : 'Describe Your Video *'}</Label>
                    <Textarea
                      placeholder={isRTL 
                        ? 'مثال: طائر يحلق فوق جبال مغطاة بالثلج عند الغروب، مع موسيقى هادئة...'
                        : 'Example: A bird flying over snow-covered mountains at sunset, with calm music...'}
                      value={videoDescription}
                      onChange={(e) => setVideoDescription(e.target.value)}
                      rows={5}
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>{isRTL ? 'نمط الفيديو' : 'Video Style'}</Label>
                      <Select value={videoStyle} onValueChange={setVideoStyle}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {videoStyles.map((style) => (
                            <SelectItem key={style.id} value={style.id}>{style.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>{isRTL ? 'المدة' : 'Duration'}</Label>
                      <Select value={videoDuration} onValueChange={setVideoDuration}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {durations.map((d) => (
                            <SelectItem key={d.id} value={d.id}>{d.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>{isRTL ? 'نسبة الأبعاد' : 'Aspect Ratio'}</Label>
                      <Select value={aspectRatio} onValueChange={setAspectRatio}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {aspectRatios.map((ratio) => (
                            <SelectItem key={ratio.id} value={ratio.id}>{ratio.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleProcess} 
                  disabled={loading}
                  className="w-full mt-6"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      {isRTL ? 'جاري التوليد...' : 'Generating...'}
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-5 w-5 mr-2" />
                      {isRTL ? 'توليد أمر الفيديو' : 'Generate Video Prompt'}
                    </>
                  )}
                </Button>

                {result && (
                  <div className="space-y-4 mt-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        {isRTL ? 'النتيجة' : 'Result'}
                      </h3>
                      <Button variant="outline" size="sm" onClick={handleCopy}>
                        {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                        {copied ? (isRTL ? 'تم!' : 'Copied!') : (isRTL ? 'نسخ' : 'Copy')}
                      </Button>
                    </div>

                    <Card className="bg-muted/50">
                      <CardContent className="p-4">
                        <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                          {result.output}
                        </pre>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-red-600 to-orange-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isRTL ? 'اكتشف المزيد من الأدوات' : 'Discover More Tools'}
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/image-tools">
              <Button size="lg" variant="secondary" className="rounded-full px-8">
                {isRTL ? 'أدوات الصور' : 'Image Tools'}
              </Button>
            </Link>
            <Link to="/product-tools">
              <Button size="lg" variant="secondary" className="rounded-full px-8">
                {isRTL ? 'أدوات المنتجات' : 'Product Tools'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VideoTools;
