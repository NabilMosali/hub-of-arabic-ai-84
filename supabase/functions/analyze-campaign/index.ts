const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      businessName, industry, targetCountry, targetAudience, ageGroup,
      gender, interests, objective, platform, dailyBudget, monthlyBudget,
      duration, adFormat, landingPage
    } = await req.json();

    if (!businessName || !platform || !objective) {
      return new Response(JSON.stringify({ success: false, error: 'Missing required fields' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY not configured');

    const prompt = `أنت خبير Media Buying واستراتيجي تسويق رقمي عالمي المستوى. حلل البيانات التالية وأنشئ خطة حملة إعلانية احترافية ومفصلة.

بيانات الحملة:
- النشاط التجاري: ${businessName}
- المجال: ${industry || 'غير محدد'}
- الدولة المستهدفة: ${targetCountry || 'غير محدد'}
- الجمهور المستهدف: ${targetAudience || 'غير محدد'}
- الفئة العمرية: ${ageGroup || 'غير محدد'}
- الجنس: ${gender || 'الكل'}
- الاهتمامات: ${interests || 'غير محدد'}
- هدف الحملة: ${objective}
- المنصة: ${platform}
- الميزانية اليومية: ${dailyBudget || 'غير محدد'} USD
- الميزانية الشهرية: ${monthlyBudget || 'غير محدد'} USD
- مدة الحملة: ${duration || '30'} يوم
- صيغة الإعلان: ${adFormat || 'غير محدد'}
- صفحة الهبوط: ${landingPage || 'غير محدد'}

أرجع النتيجة بصيغة JSON فقط بالهيكل التالي (باللغة العربية):
{
  "overallScore": رقم من 0-100 يمثل جودة خطة الحملة,
  "audienceScore": رقم من 0-100 يمثل مدى ملاءمة الجمهور,
  "budgetScore": رقم من 0-100 يمثل كفاءة الميزانية,
  "strategyScore": رقم من 0-100 يمثل قوة الاستراتيجية,
  "performanceMetrics": [
    {"label": "الوصول المتوقع", "value": "قيمة تقديرية"},
    {"label": "مرات الظهور", "value": "قيمة تقديرية"},
    {"label": "النقرات المتوقعة", "value": "قيمة تقديرية"},
    {"label": "CTR المتوقع", "value": "نسبة مئوية"},
    {"label": "CPC المتوقع", "value": "قيمة بالدولار"},
    {"label": "التحويلات المتوقعة", "value": "عدد تقديري"},
    {"label": "CPA المتوقع", "value": "قيمة بالدولار"},
    {"label": "ROAS المتوقع", "value": "نسبة"}
  ],
  "performanceNotes": "ملاحظات إضافية حول الأداء المتوقع",
  "budgetAllocation": [
    {"channel": "اسم القناة أو المنصة", "percentage": رقم, "reason": "سبب التوزيع"}
  ],
  "budgetNotes": "ملاحظات حول توزيع الميزانية",
  "strategy": {
    "campaignStructure": "وصف مفصل لهيكل الحملة (Campaign > Ad Sets > Ads)",
    "testingPlan": "خطة A/B Testing مفصلة",
    "targetingStrategy": "استراتيجية الاستهداف التفصيلية"
  },
  "creative": {
    "adCopyIdeas": ["3-5 أفكار لنص إعلاني مقنع"],
    "headlines": ["5-8 عناوين إعلانية مقترحة"],
    "ctaRecommendations": ["3-5 أزرار CTA مقترحة"],
    "visualConcepts": "وصف للمفاهيم البصرية المقترحة"
  },
  "optimizationTips": [
    {"title": "عنوان التوصية", "description": "شرح مفصل", "priority": "high|medium|low"}
  ]
}

مهم جداً: أرجع JSON صالح فقط بدون أي نص إضافي أو markdown.`;

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 8192,
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error('AI Gateway error:', aiResponse.status, errText);
      const errMsg = aiResponse.status === 429 ? 'Rate limit exceeded, try again later' :
                     aiResponse.status === 402 ? 'AI credits exhausted' : 'AI analysis failed';
      return new Response(JSON.stringify({ success: false, error: errMsg }), {
        status: aiResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const aiData = await aiResponse.json();
    const responseText = aiData.choices?.[0]?.message?.content;
    
    if (!responseText) throw new Error('Empty AI response');

    let analysis;
    try {
      let content = responseText.trim();
      content = content.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
      analysis = JSON.parse(content);
    } catch {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    }

    return new Response(JSON.stringify({ success: true, analysis }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
