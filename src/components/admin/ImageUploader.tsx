import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { Upload, X, Image, Loader2, Link } from 'lucide-react';
import { toast } from 'sonner';

interface ImageUploaderProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  label = 'الصورة',
  value,
  onChange,
  folder = 'general',
}) => {
  const [uploading, setUploading] = useState(false);
  const [mode, setMode] = useState<'url' | 'upload'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('يرجى اختيار ملف صورة فقط');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('حجم الصورة يجب أن يكون أقل من 10 ميجابايت');
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

      const { data, error } = await supabase.storage
        .from('admin-uploads')
        .upload(fileName, file, { cacheControl: '3600', upsert: false });

      if (error) throw error;

      const { data: publicData } = supabase.storage
        .from('admin-uploads')
        .getPublicUrl(data.path);

      onChange(publicData.publicUrl);
      toast.success('تم رفع الصورة بنجاح');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('حدث خطأ أثناء رفع الصورة');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    onChange('');
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>

      {/* Mode toggle */}
      <div className="flex gap-2 mb-2">
        <Button
          type="button"
          size="sm"
          variant={mode === 'upload' ? 'default' : 'outline'}
          onClick={() => setMode('upload')}
          className="gap-1 text-xs"
        >
          <Upload className="h-3 w-3" />
          رفع من الجهاز
        </Button>
        <Button
          type="button"
          size="sm"
          variant={mode === 'url' ? 'default' : 'outline'}
          onClick={() => setMode('url')}
          className="gap-1 text-xs"
        >
          <Link className="h-3 w-3" />
          رابط URL
        </Button>
      </div>

      {mode === 'upload' ? (
        <div className="space-y-2">
          {/* Upload area */}
          <div
            className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/20 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">جاري الرفع...</p>
              </div>
            ) : value ? (
              <div className="flex flex-col items-center gap-2">
                <img
                  src={value}
                  alt="preview"
                  className="max-h-32 max-w-full object-contain rounded"
                />
                <p className="text-xs text-muted-foreground">انقر لتغيير الصورة</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-4">
                <Image className="h-10 w-10 text-muted-foreground/50" />
                <p className="text-sm font-medium">انقر لاختيار صورة</p>
                <p className="text-xs text-muted-foreground">PNG, JPG, WEBP حتى 10MB</p>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </div>
      ) : (
        <Input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          dir="ltr"
        />
      )}

      {/* Preview + remove for URL mode */}
      {mode === 'url' && value && (
        <div className="relative inline-block mt-1">
          <img
            src={value}
            alt="preview"
            className="h-20 w-20 object-cover rounded border"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 hover:bg-destructive/80"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Remove button for upload mode */}
      {mode === 'upload' && value && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleRemove}
          className="text-destructive hover:text-destructive gap-1 text-xs"
        >
          <X className="h-3 w-3" />
          إزالة الصورة
        </Button>
      )}
    </div>
  );
};

export default ImageUploader;
