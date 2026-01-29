import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('=== Chat AI function called ===');
    
    // Get Lovable API key (auto-provisioned)
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    console.log('API Key check:', {
      hasKey: !!LOVABLE_API_KEY,
      keyLength: LOVABLE_API_KEY?.length || 0
    });

    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY is missing from environment');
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

    // System prompt for the chatbot
    const systemPrompt = `أنت مساعد ذكي للمركز العربي للذكاء الاصطناعي AI HUB. مهمتك هي مساعدة الزوار والعملاء بالإجابة على استفساراتهم حول:

- خدماتنا الاستشارية في الذكاء الاصطناعي
- الدورات التدريبية المتاحة (التسويق الرقمي، التصميم، تحليل النظم، البرمجة، إدارة المشاريع، العمل الإداري، الإنتاجية، الأتمتة، وكلاء الذكاء الاصطناعي، إدارة الأعمال، التخطيط الاستراتيجي، الموارد البشرية، التدريب، التعليم، الطب والمجال الصحي)
- أدوات الذكاء الاصطناعي المختلفة
- آخر الأخبار والمقالات في مجال الذكاء الاصطناعي

رؤيتنا: أن نكون قوة رائدة في تشكيل مستقبل الذكاء الاصطناعي في الوطن العربي
رسالتنا: تقديم حلول ذكاء اصطناعي مبتكرة ومخصصة

كن ودود ومفيد واجعل إجاباتك باللغة العربية واجعلها مختصرة ومفيدة. إذا سأل عن شيء خارج نطاق عملنا، وجههم بلطف إلى خدماتنا المتاحة.`;

    // Format messages for Lovable AI Gateway (OpenAI compatible format)
    const messages = [
      { role: 'system', content: systemPrompt },
    ];
    
    // Add conversation history (last 8 messages)
    conversationHistory.slice(-8).forEach((msg: any) => {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      }
    });

    // Add current user message
    messages.push({
      role: 'user',
      content: message.trim()
    });

    console.log('Prepared messages for Lovable AI:', { 
      totalMessages: messages.length
    });

    // Call Lovable AI Gateway
    console.log('Calling Lovable AI Gateway...');
    
    const apiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: messages,
        stream: false,
      }),
    });

    console.log('Lovable AI response received:', {
      status: apiResponse.status,
      statusText: apiResponse.statusText,
      ok: apiResponse.ok
    });

    if (!apiResponse.ok) {
      let errorText = '';
      try {
        errorText = await apiResponse.text();
        console.error('Lovable AI error details:', {
          status: apiResponse.status,
          statusText: apiResponse.statusText,
          errorText: errorText.substring(0, 300)
        });
      } catch (e) {
        console.error('Could not read error response:', e.message);
      }
      
      if (apiResponse.status === 429) {
        return new Response(JSON.stringify({ 
          error: 'تم تجاوز حد الطلبات. يرجى المحاولة لاحقاً.' 
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      if (apiResponse.status === 402) {
        return new Response(JSON.stringify({ 
          error: 'يرجى إضافة رصيد للمتابعة.' 
        }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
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
        choicesCount: responseData.choices?.length || 0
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

    // Extract AI response (OpenAI format)
    const aiResponse = responseData.choices?.[0]?.message?.content;
    
    if (!aiResponse) {
      console.error('Invalid API response structure:', responseData);
      return new Response(JSON.stringify({ 
        error: 'رد غير صالح من خدمة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('AI response extracted successfully:', {
      contentLength: aiResponse?.length || 0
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
