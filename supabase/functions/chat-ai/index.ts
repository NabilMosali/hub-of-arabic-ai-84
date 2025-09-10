import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const deepseekApiKey = Deno.env.get('DEEPSEEK_API_KEY');

if (!deepseekApiKey) {
  console.error('DEEPSEEK_API_KEY is not set');
}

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

    const { message, conversationHistory = [] } = await req.json();

    if (!message) {
      return new Response(JSON.stringify({ error: 'الرسالة مطلوبة' }), {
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

كن ودود ومفيد واجعل إجاباتك باللغة العربية. إذا سأل عن شيء خارج نطاق عملنا، وجههم بلطف إلى خدماتنا المتاحة.`
      },
      ...conversationHistory,
      { role: 'user', content: message }
    ];

    console.log('Sending request to DeepSeek...');

    const response = await fetch('https://api.deepseek.com/chat/completions', {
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

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DeepSeek API error:', response.status, response.statusText, errorText);
      
      // Handle specific error cases
      if (response.status === 429) {
        return new Response(JSON.stringify({ 
          error: 'الخدمة مزدحمة حالياً. يرجى المحاولة مرة أخرى خلال دقيقة.' 
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      if (response.status === 401) {
        return new Response(JSON.stringify({ 
          error: 'خطأ في التوثيق. يرجى المحاولة لاحقاً.' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      return new Response(JSON.stringify({ 
        error: 'حدث خطأ في الخدمة. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    console.log('DeepSeek response received successfully');

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('Invalid DeepSeek response structure:', data);
      return new Response(JSON.stringify({ 
        error: 'حدث خطأ في معالجة الرد. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiResponse = data.choices[0].message.content;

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
    console.error('Error in chat-ai function:', error);
    return new Response(JSON.stringify({ 
      error: 'حدث خطأ أثناء معالجة طلبك. يرجى المحاولة مرة أخرى.' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});