import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Image, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Result {
  tool: string;
  status: 'success' | 'error';
  error?: string;
}

const UpdateToolImages = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const { toast } = useToast();

  const handleGenerateImages = async () => {
    setLoading(true);
    setResults([]);

    try {
      const { data, error } = await supabase.functions.invoke('generate-tool-images');

      if (error) throw error;

      setResults(data.results || []);
      
      toast({
        title: 'تم بنجاح',
        description: `تم تحديث صور ${data.results?.filter((r: Result) => r.status === 'success').length} أداة`,
      });
    } catch (error: any) {
      console.error('Error generating images:', error);
      toast({
        title: 'خطأ',
        description: error.message || 'حدث خطأ أثناء توليد الصور',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Image className="h-5 w-5" />
          تحديث صور الأدوات
        </CardTitle>
        <CardDescription>
          توليد وتحديث صور توضيحية لجميع أدوات الذكاء الاصطناعي باستخدام AI
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertDescription>
            سيتم توليد صور احترافية مخصصة لكل أداة باستخدام الذكاء الاصطناعي. 
            العملية قد تستغرق عدة دقائق حسب عدد الأدوات.
          </AlertDescription>
        </Alert>

        <Button 
          onClick={handleGenerateImages}
          disabled={loading}
          className="w-full"
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              جاري توليد الصور...
            </>
          ) : (
            <>
              <Image className="mr-2 h-4 w-4" />
              توليد وتحديث جميع الصور
            </>
          )}
        </Button>

        {results.length > 0 && (
          <div className="space-y-2 mt-6">
            <h3 className="font-semibold text-sm">النتائج:</h3>
            <div className="max-h-64 overflow-y-auto space-y-1 border rounded-lg p-3">
              {results.map((result, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-2 text-sm"
                >
                  {result.status === 'success' ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span className="flex-1">{result.tool}</span>
                  {result.error && (
                    <span className="text-xs text-muted-foreground">
                      {result.error}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm text-muted-foreground pt-2">
              <span>
                ✓ نجح: {results.filter(r => r.status === 'success').length}
              </span>
              <span>
                ✗ فشل: {results.filter(r => r.status === 'error').length}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UpdateToolImages;