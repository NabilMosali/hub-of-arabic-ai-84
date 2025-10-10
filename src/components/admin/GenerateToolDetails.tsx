import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const GenerateToolDetails: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const { toast } = useToast();

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      setResults([]);

      // تجربه رفع تحديث
      toast({
        title: "جاري إنشاء المعلومات التفصيلية",
        description: "هذه العملية قد تستغرق عدة دقائق...",
      });

      const { data, error } = await supabase.functions.invoke('generate-tool-details');

      if (error) throw error;

      setResults(data.results || []);

      const successCount = data.results?.filter((r: any) => r.status === 'success').length || 0;
      const errorCount = data.results?.filter((r: any) => r.status === 'error').length || 0;

      toast({
        title: "اكتمل إنشاء المعلومات التفصيلية",
        description: `نجح: ${successCount} | فشل: ${errorCount}`,
      });

    } catch (error: any) {
      console.error('Error generating tool details:', error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في إنشاء المعلومات التفصيلية",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          إنشاء معلومات تفصيلية للأدوات
        </CardTitle>
        <CardDescription>
          استخدم الذكاء الاصطناعي لإنشاء أوصاف تفصيلية وحالات استخدام ومميزات لكل أداة
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                جاري الإنشاء...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                إنشاء معلومات تفصيلية لجميع الأدوات
              </>
            )}
          </Button>

          {results.length > 0 && (
            <div className="mt-6 space-y-2">
              <h4 className="font-semibold">النتائج:</h4>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      result.status === 'success'
                        ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                        : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{result.tool}</span>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          result.status === 'success'
                            ? 'bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-100'
                            : 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-100'
                        }`}
                      >
                        {result.status === 'success' ? 'نجح' : 'فشل'}
                      </span>
                    </div>
                    {result.error && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">{result.error}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default GenerateToolDetails;
