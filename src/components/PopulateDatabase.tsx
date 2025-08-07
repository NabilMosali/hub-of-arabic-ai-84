import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Database, Loader2, CheckCircle, Download } from 'lucide-react';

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
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0aXB2ZnJsc21hemFtZHlmaWRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI2NDYyNjMsImV4cCI6MjA2ODIyMjI2M30.BjElshEQm5Sq41n_-5gdlGZH6Euauwuo6a4quSSMxUQ`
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
          description: `تم إدخال ${result.inserted.tools} أداة، ${result.inserted.news} خبر، ${result.inserted.articles} مقال، و ${result.inserted.videos} فيديو من مصادر متنوعة.`,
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

  const updateFromSijil = async () => {
    setLoading(true);
    setSuccess(false);
    
    try {
      console.log('Starting update from sijil.ai...');
      console.log('Making request to:', 'https://ytipvfrlsmazamdyfidk.supabase.co/functions/v1/update-from-sijil');
      
      const response = await fetch('https://ytipvfrlsmazamdyfidk.supabase.co/functions/v1/update-from-sijil', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0aXB2ZnJsc21hemFtZHlmaWRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI2NDYyNjMsImV4cCI6MjA2ODIyMjI2M30.BjElshEQm5Sq41n_-5gdlGZH6Euauwuo6a4quSSMxUQ'}`
        },
        body: JSON.stringify({ action: 'update_tools' })
      });

      console.log('Response received, status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('Update result:', result);
      
      if (result.success) {
        toast({
          title: "✅ تم تحديث البيانات من sijil.ai!",
          description: `تم تحديث ${result.total_tools} أداة، ${result.total_articles} مقال، و ${result.total_news} خبر بنجاح.`,
          duration: 5000,
        });
        setSuccess(true);
      } else {
        throw new Error(result.error || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error updating from sijil.ai:', error);
      toast({
        title: "❌ خطأ في التحديث من sijil.ai",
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
          قم بملء قاعدة البيانات بالمحتوى المجمع من المواقع المختلفة وسجل sijil.ai
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button 
          onClick={populateDatabase} 
          disabled={loading || success}
          className="w-full"
          variant="outline"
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
            'تحديث عام لقاعدة البيانات'
          )}
        </Button>

        <Button 
          onClick={updateFromSijil} 
          disabled={loading || success}
          className="w-full ai-button-primary"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              جاري التحديث من sijil.ai...
            </>
          ) : success ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              تم التحديث من sijil.ai
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              تحديث من sijil.ai
            </>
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