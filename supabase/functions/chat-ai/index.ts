import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('=== Chat AI function called ===');
    
    // Get DeepSeek API key
    const deepseekApiKey = Deno.env.get('DEEPSEEK_API_KEY');
    console.log('API Key check:', {
      hasKey: !!deepseekApiKey,
      keyLength: deepseekApiKey?.length || 0
    });

    if (!deepseekApiKey) {
      console.error('DEEPSEEK_API_KEY is missing from environment');
      return new Response(JSON.stringify({ 
        error: 'مفتاح API غير متوفر. يرجى التحقق من الإعدادات.' 
      }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
      console.log('Request parsed successfully:', { 
        hasMessage: !!requestBody.message,
        messageLength: requestBody.message?.length || 0,
        hasHistory: !!requestBody.conversationHistory,
        historyLength: requestBody.conversationHistory?.length || 0
      });
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError.message);
      return new Response(JSON.stringify({ 
        error: 'بيانات الطلب غير صالحة' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    const { message, conversationHistory = [] } = requestBody;

    // Validate message
    if (!message || typeof message !== 'string' || message.trim() === '') {
      console.error('Invalid message provided:', { message, type: typeof message });
      return new Response(JSON.stringify({ 
        error: 'الرسالة مطلوبة ويجب أن تكون نص صالح' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Prepare messages for API
    const messages = [
      {
        role: 'system',
        content: `أنت مساعد ذكي للمركز العربي للذكاء الاصطناعي AI HUB. مهمتك هي مساعدة الزوار والعملاء بالإجابة على استفساراتهم حول:

- خدماتنا الاستشارية في الذكاء الاصطناعي
- الدورات التدريبية المتاحة (التسويق الرقمي، التصميم، تحليل النظم، البرمجة، إدارة المشاريع، العمل الإداري، الإنتاجية، الأتمتة، وكلاء الذكاء الاصطناعي، إدارة الأعمال، التخطيط الاستراتيجي، الموارد البشرية، التدريب، التعليم، الطب والمجال الصحي)
- أدوات الذكاء الاصطناعي المختلفة
- آخر الأخبار والمقالات في مجال الذكاء الاصطناعي

رؤيتنا: أن نكون قوة رائدة في تشكيل مستقبل الذكاء الاصطناعي في الوطن العربي
رسالتنا: تقديم حلول ذكاء اصطناعي مبتكرة ومخصصة

كن ودود ومفيد واجعل إجاباتك باللغة العربية واجعلها مختصرة ومفيدة. إذا سأل عن شيء خارج نطاق عملنا، وجههم بلطف إلى خدماتنا المتاحة.`
      },
      ...conversationHistory.slice(-8), // Keep last 8 messages to avoid token limits
      { role: 'user', content: message.trim() }
    ];

    console.log('Prepared messages for API:', { 
      totalMessages: messages.length,
      systemMessage: !!messages[0]?.content,
      userMessage: !!messages[messages.length - 1]?.content
    });

    // Call DeepSeek API
    console.log('Calling DeepSeek API...');
    
    const apiResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${deepseekApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        max_tokens: 500,
        temperature: 0.7,
        stream: false,
      }),
    });

    console.log('DeepSeek API response received:', {
      status: apiResponse.status,
      statusText: apiResponse.statusText,
      ok: apiResponse.ok
    });

    if (!apiResponse.ok) {
      let errorText = '';
      try {
        errorText = await apiResponse.text();
        console.error('DeepSeek API error details:', {
          status: apiResponse.status,
          statusText: apiResponse.statusText,
          errorText: errorText.substring(0, 300)
        });
      } catch (e) {
        console.error('Could not read error response:', e.message);
      }
      
      return new Response(JSON.stringify({ 
        error: 'خطأ في الاتصال بخدمة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse response
    let responseData;
    try {
      responseData = await apiResponse.json();
      console.log('Response parsed successfully:', {
        hasChoices: !!responseData.choices,
        choicesCount: responseData.choices?.length || 0,
        hasFirstChoice: !!responseData.choices?.[0],
        hasMessage: !!responseData.choices?.[0]?.message,
        hasContent: !!responseData.choices?.[0]?.message?.content
      });
    } catch (jsonError) {
      console.error('Failed to parse API response as JSON:', jsonError.message);
      return new Response(JSON.stringify({ 
        error: 'خطأ في معالجة رد الخدمة. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate response structure
    if (!responseData.choices || 
        !Array.isArray(responseData.choices) || 
        responseData.choices.length === 0 ||
        !responseData.choices[0]?.message?.content) {
      console.error('Invalid API response structure:', {
        hasChoices: !!responseData.choices,
        isArray: Array.isArray(responseData.choices),
        length: responseData.choices?.length,
        firstChoice: responseData.choices?.[0]
      });
      
      return new Response(JSON.stringify({ 
        error: 'رد غير صالح من خدمة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiResponse = responseData.choices[0].message.content;
    console.log('AI response extracted successfully:', {
      contentLength: aiResponse?.length || 0,
      hasContent: !!aiResponse
    });

    // Prepare final response
    const finalResponse = {
      response: aiResponse,
      conversationHistory: [
        ...conversationHistory,
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse }
      ]
    };

    console.log('=== Function completed successfully ===');
    
    return new Response(JSON.stringify(finalResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('=== Unexpected error in chat-ai function ===');
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack?.substring(0, 1000)
    });
    
    return new Response(JSON.stringify({ 
      error: 'حدث خطأ غير متوقع في النظام. يرجى المحاولة مرة أخرى أو الاتصال بالدعم الفني.' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});