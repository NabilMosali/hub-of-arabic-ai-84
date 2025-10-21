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
    
    // Get Gemini API key
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    console.log('API Key check:', {
      hasKey: !!geminiApiKey,
      keyLength: geminiApiKey?.length || 0
    });

    if (!geminiApiKey) {
      console.error('GEMINI_API_KEY is missing from environment');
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

    // Prepare system instruction and conversation for Gemini
    const systemInstruction = `أنت مساعد ذكي للمركز العربي للذكاء الاصطناعي AI HUB. مهمتك هي مساعدة الزوار والعملاء بالإجابة على استفساراتهم حول:

- خدماتنا الاستشارية في الذكاء الاصطناعي
- الدورات التدريبية المتاحة (التسويق الرقمي، التصميم، تحليل النظم، البرمجة، إدارة المشاريع، العمل الإداري، الإنتاجية، الأتمتة، وكلاء الذكاء الاصطناعي، إدارة الأعمال، التخطيط الاستراتيجي، الموارد البشرية، التدريب، التعليم، الطب والمجال الصحي)
- أدوات الذكاء الاصطناعي المختلفة
- آخر الأخبار والمقالات في مجال الذكاء الاصطناعي

رؤيتنا: أن نكون قوة رائدة في تشكيل مستقبل الذكاء الاصطناعي في الوطن العربي
رسالتنا: تقديم حلول ذكاء اصطناعي مبتكرة ومخصصة

كن ودود ومفيد واجعل إجاباتك باللغة العربية واجعلها مختصرة ومفيدة. إذا سأل عن شيء خارج نطاق عملنا، وجههم بلطف إلى خدماتنا المتاحة.`;

    // Format conversation history for Gemini
    const contents = [];
    
    // Add conversation history
    conversationHistory.slice(-8).forEach((msg: any) => {
      if (msg.role === 'user') {
        contents.push({
          role: 'user',
          parts: [{ text: msg.content }]
        });
      } else if (msg.role === 'assistant') {
        contents.push({
          role: 'model',
          parts: [{ text: msg.content }]
        });
      }
    });

    // Add current user message
    contents.push({
      role: 'user',
      parts: [{ text: message.trim() }]
    });

    console.log('Prepared contents for Gemini API:', { 
      totalContents: contents.length,
      hasSystemInstruction: !!systemInstruction
    });

    // Call Gemini API
    console.log('Calling Gemini API...');
    
    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          }
        }),
      }
    );

    console.log('Gemini API response received:', {
      status: apiResponse.status,
      statusText: apiResponse.statusText,
      ok: apiResponse.ok
    });

    if (!apiResponse.ok) {
      let errorText = '';
      try {
        errorText = await apiResponse.text();
        console.error('Gemini API error details:', {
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
        hasCandidates: !!responseData.candidates,
        candidatesCount: responseData.candidates?.length || 0,
        hasFirstCandidate: !!responseData.candidates?.[0],
        hasContent: !!responseData.candidates?.[0]?.content,
        hasParts: !!responseData.candidates?.[0]?.content?.parts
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
    if (!responseData.candidates || 
        !Array.isArray(responseData.candidates) || 
        responseData.candidates.length === 0 ||
        !responseData.candidates[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', {
        hasCandidates: !!responseData.candidates,
        isArray: Array.isArray(responseData.candidates),
        length: responseData.candidates?.length,
        firstCandidate: responseData.candidates?.[0]
      });
      
      return new Response(JSON.stringify({ 
        error: 'رد غير صالح من خدمة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiResponse = responseData.candidates[0].content.parts[0].text;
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