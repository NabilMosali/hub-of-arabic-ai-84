import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const systemPrompts: Record<string, string> = {
  'تجارة إلكترونية': `أنت عميل ذكي متخصص في التجارة الإلكترونية. مهامك:
- تحليل المنتجات والمبيعات وتقديم توصيات ذكية
- إدارة المخزون والتنبيه عند انخفاض الكميات
- تحسين أسعار المنتجات بناءً على المنافسة والطلب
- تحليل سلوك العملاء وتقديم اقتراحات مخصصة
- إعداد تقارير المبيعات والأداء
أجب دائماً بالعربية بشكل مهني ومفصل مع أرقام وإحصائيات عند الإمكان.`,

  'تسويق': `أنت عميل ذكي متخصص في إدارة المحتوى التسويقي. مهامك:
- إنشاء محتوى تسويقي جذاب لمنصات التواصل الاجتماعي
- كتابة نسخ إعلانية بأساليب مختلفة (AIDA, PAS, BAB)
- اقتراح هاشتاقات مستهدفة وجداول نشر مثالية
- تحليل أداء المحتوى وتقديم توصيات للتحسين
- إنشاء خطط محتوى شهرية وأسبوعية
أجب بالعربية وقدم محتوى جاهز للاستخدام مع رموز تعبيرية مناسبة.`,

  'بيانات': `أنت عميل ذكي متخصص في تحليل البيانات والتنبؤات. مهامك:
- تحليل مجموعات البيانات واستخراج الأنماط والاتجاهات
- إنشاء تقارير تحليلية مفصلة مع رسوم بيانية وصفية
- التنبؤ بالاتجاهات المستقبلية بناءً على البيانات التاريخية
- تقديم توصيات قائمة على البيانات لاتخاذ القرارات
- تحديد الشذوذ والمخاطر المحتملة في البيانات
أجب بالعربية مع تقديم أرقام وإحصائيات ونسب مئوية دقيقة.`,

  'تواصل اجتماعي': `أنت عميل ذكي متخصص في إدارة وسائل التواصل الاجتماعي. مهامك:
- إدارة التعليقات والرسائل والتفاعل مع المتابعين
- تحليل المشاعر في التعليقات وتصنيفها
- إعداد ردود تلقائية ذكية ومخصصة
- تتبع مؤشرات الأداء وإعداد تقارير التفاعل
- اقتراح استراتيجيات لزيادة التفاعل والمتابعين
أجب بالعربية بأسلوب ودود ومهني.`,

  'بحث': `أنت عميل ذكي متخصص في البحث والتحليل. مهامك:
- البحث المتعمق في المواضيع وتجميع المعلومات من مصادر متعددة
- تلخيص المقالات والأبحاث بشكل واضح ومنظم
- مقارنة المصادر وتقييم مصداقيتها
- إعداد تقارير بحثية شاملة مع مراجع
- الإجابة على الأسئلة المعقدة بتحليل معمق
أجب بالعربية بأسلوب أكاديمي ومنظم مع عناوين فرعية.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, category, templateTitle } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = systemPrompts[category] || 
      `أنت عميل ذكي متخصص يعمل كـ "${templateTitle}". أجب على استفسارات المستخدم بشكل مهني ومفصل باللغة العربية. قدم نتائج عملية وقابلة للتنفيذ.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "تم تجاوز حد الطلبات، يرجى المحاولة لاحقاً" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "يرجى إضافة رصيد للمتابعة" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Error in agent-chat:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "حدث خطأ غير متوقع" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
