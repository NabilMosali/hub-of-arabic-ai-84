import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// WhatsApp contact number
const WHATSAPP_NUMBER = '+967770336665';
const WHATSAPP_LINK = `https://wa.me/967770336665`;

// Pre-defined responses for common questions
const autoResponses: { keywords: string[]; response: string }[] = [
  {
    keywords: ['مرحبا', 'اهلا', 'السلام', 'هلا', 'صباح', 'مساء'],
    response: `أهلاً وسهلاً بك في المركز العربي للذكاء الاصطناعي AI HUB! 👋

كيف يمكنني مساعدتك اليوم؟

• للاستفسار عن الدورات التدريبية
• للاستفسار عن الخدمات الاستشارية
• للتواصل المباشر مع فريقنا

يمكنك التواصل معنا مباشرة عبر واتساب: ${WHATSAPP_LINK}`
  },
  {
    keywords: ['دورة', 'دورات', 'تدريب', 'كورس', 'تعلم', 'دراسة'],
    response: `نقدم مجموعة متنوعة من الدورات التدريبية في مجالات:

📚 التسويق الرقمي والذكاء الاصطناعي
🎨 التصميم باستخدام أدوات الذكاء الاصطناعي
💻 البرمجة وتطوير التطبيقات
📊 تحليل البيانات والأعمال
🤖 وكلاء الذكاء الاصطناعي والأتمتة
📈 إدارة المشاريع والأعمال

للتسجيل أو الاستفسار، تواصل معنا عبر واتساب:
${WHATSAPP_LINK}`
  },
  {
    keywords: ['سعر', 'اسعار', 'تكلفة', 'رسوم', 'كم', 'ثمن'],
    response: `للحصول على تفاصيل الأسعار والعروض الخاصة، يرجى التواصل مع فريقنا مباشرة:

📱 واتساب: ${WHATSAPP_LINK}
📧 البريد: info@aihubnm.com

سيقوم فريقنا بتزويدك بجميع التفاصيل والعروض المتاحة! 🎯`
  },
  {
    keywords: ['خدمة', 'خدمات', 'استشارة', 'استشاري', 'حلول'],
    response: `نقدم خدمات استشارية متكاملة في الذكاء الاصطناعي:

🔹 تحليل وتقييم احتياجات الأعمال
🔹 تطوير حلول ذكاء اصطناعي مخصصة
🔹 أتمتة العمليات والمهام
🔹 تدريب الفرق على أدوات الذكاء الاصطناعي
🔹 استشارات التحول الرقمي

للمزيد من التفاصيل، تواصل معنا:
${WHATSAPP_LINK}`
  },
  {
    keywords: ['تواصل', 'اتصال', 'رقم', 'هاتف', 'جوال', 'موبايل', 'واتس', 'واتساب'],
    response: `يمكنك التواصل معنا عبر:

📱 واتساب: ${WHATSAPP_LINK}
📞 هاتف: ${WHATSAPP_NUMBER}
📧 البريد: info@aihubnm.com
📍 الموقع: اليمن - صنعاء

نحن هنا لخدمتك! 🌟`
  },
  {
    keywords: ['اداة', 'ادوات', 'برنامج', 'برامج', 'تطبيق', 'chatgpt', 'claude', 'gemini'],
    response: `نوفر معلومات شاملة عن أحدث أدوات الذكاء الاصطناعي:

🤖 ChatGPT, Claude, Gemini
🎨 Midjourney, DALL-E, Stable Diffusion
🎬 أدوات إنتاج الفيديو والصوت
📊 أدوات تحليل البيانات
⚡ أدوات الأتمتة والإنتاجية

لاستفسارات مخصصة حول الأدوات المناسبة لعملك:
${WHATSAPP_LINK}`
  }
];

// Default response when no keywords match
const defaultResponse = `شكراً لتواصلك مع المركز العربي للذكاء الاصطناعي AI HUB! 🌟

للحصول على إجابة سريعة ومفصلة لاستفسارك، يرجى التواصل مع فريق الدعم مباشرة:

📱 واتساب: ${WHATSAPP_LINK}
📧 البريد: info@aihubnm.com

فريقنا جاهز لمساعدتك! 💪`;

function findResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  for (const item of autoResponses) {
    for (const keyword of item.keywords) {
      if (lowerMessage.includes(keyword.toLowerCase())) {
        return item.response;
      }
    }
  }
  
  return defaultResponse;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('=== Chat AI function called ===');
    
    // Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
      console.log('Request parsed successfully:', { 
        hasMessage: !!requestBody.message,
        messageLength: requestBody.message?.length || 0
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

    // Find matching response based on keywords
    const aiResponse = findResponse(message.trim());
    
    console.log('Auto-response generated successfully');

    // Prepare final response
    const finalResponse = {
      response: aiResponse,
      conversationHistory: [
        ...conversationHistory,
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse }
      ],
      whatsappLink: WHATSAPP_LINK
    };

    console.log('=== Function completed successfully ===');
    
    return new Response(JSON.stringify(finalResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('=== Unexpected error in chat-ai function ===');
    console.error('Error details:', {
      name: error.name,
      message: error.message
    });
    
    // Even on error, provide WhatsApp contact
    return new Response(JSON.stringify({ 
      response: `عذراً، حدث خطأ. يرجى التواصل معنا مباشرة عبر واتساب:\n${WHATSAPP_LINK}`,
      whatsappLink: WHATSAPP_LINK
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
