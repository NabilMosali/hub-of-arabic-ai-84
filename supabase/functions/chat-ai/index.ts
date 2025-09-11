import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const deepseekApiKey = Deno.env.get('DEEPSEEK_API_KEY');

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
    console.log('Chat AI function called');
    console.log('DeepSeek API Key present:', !!deepseekApiKey);
    console.log('DeepSeek API Key length:', deepseekApiKey?.length || 0);

    // Check if DeepSeek API key is available
    if (!deepseekApiKey) {
      console.error('DEEPSEEK_API_KEY is missing');
      return new Response(JSON.stringify({ 
        error: 'تعذر الاتصال بالخدمة. يرجى المحاولة لاحقاً.' 
      }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const requestBody = await req.json();
    console.log('Request received:', { hasMessage: !!requestBody.message });
    
    const { message, conversationHistory = [] } = requestBody;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      console.error('Invalid message:', message);
      return new Response(JSON.stringify({ 
        error: 'الرسالة مطلوبة' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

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
      ...conversationHistory.slice(-10), // Keep only last 10 messages to avoid token limits
      { role: 'user', content: message.trim() }
    ];

    console.log('Sending request to DeepSeek API...');

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${deepseekApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        max_tokens: 800,
        temperature: 0.7,
        stream: false,
      }),
    });

    console.log('DeepSeek API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DeepSeek API error:', {
        status: response.status,
        statusText: response.statusText,
        errorText: errorText.substring(0, 500)
      });
      
      return new Response(JSON.stringify({ 
        error: 'حدث خطأ في الخدمة. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    console.log('DeepSeek response structure:', {
      hasChoices: !!data.choices,
      choicesLength: data.choices?.length,
      hasMessage: !!(data.choices?.[0]?.message),
      hasContent: !!(data.choices?.[0]?.message?.content)
    });

    if (!data.choices || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content) {
      console.error('Invalid DeepSeek response structure');
      return new Response(JSON.stringify({ 
        error: 'حدث خطأ في معالجة الرد. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiResponse = data.choices[0].message.content;
    console.log('AI response generated successfully');

    return new Response(JSON.stringify({ 
      response: aiResponse,
      conversationHistory: [...conversationHistory, 
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse }
      ]
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Unexpected error in chat-ai function:', {
      name: error.name,
      message: error.message,
      stack: error.stack?.substring(0, 500)
    });
    
    return new Response(JSON.stringify({ 
      error: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});