import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Database, Loader2, CheckCircle } from 'lucide-react';

const PopulateDatabase = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();

  const populateDatabase = async () => {
    setLoading(true);
    setSuccess(false);
    
    try {
      console.log('Starting database population...');
      
      const response = await fetch('https://ytipvfrlsmazamdyfidk.supabase.co/functions/v1/populate-database', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('Population result:', result);
      
      if (result.success) {
        toast({
          title: "✅ نجح تحديث قاعدة البيانات!",
          description: `تم إدخال ${result.inserted.tools} أداة، ${result.inserted.news} خبر، ${result.inserted.articles} مقال، و ${result.inserted.videos} فيديو من بيانات sijil.ai.`,
          duration: 5000,
        });
        setSuccess(true);
      } else {
        throw new Error(result.error || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error populating database:', error);
      toast({
        title: "❌ خطأ في تحديث قاعدة البيانات",
        description: `حدث خطأ: ${error.message}. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.`,
        variant: "destructive",
        duration: 8000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          تحديث قاعدة البيانات
        </CardTitle>
        <CardDescription>
          قم بملء قاعدة البيانات بالمحتوى المجمع من المواقع المختلفة
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          onClick={populateDatabase} 
          disabled={loading || success}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              جاري التحديث...
            </>
          ) : success ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              تم التحديث بنجاح
            </>
          ) : (
            'تحديث قاعدة البيانات'
          )}
        </Button>
        
        {success && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800">
              تم تحديث قاعدة البيانات بنجاح! يمكنك الآن تصفح المحتوى الجديد في جميع الصفحات.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PopulateDatabase;