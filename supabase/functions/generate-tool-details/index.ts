import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    // Get all tools that need detailed information
    const { data: tools, error: fetchError } = await supabaseClient
      .from('ai_tools')
      .select('id, name, name_ar, category, description, description_ar, features, pricing, website')
      .limit(100);

    if (fetchError) throw fetchError;

    const results = [];

    for (const tool of tools || []) {
      try {
        console.log(`Generating details for: ${tool.name}`);

        // Generate detailed content in English
        const englishPrompt = `You are an expert AI tools analyst. Create comprehensive, professional content about this AI tool:

Tool Name: ${tool.name}
Category: ${tool.category}
Current Description: ${tool.description || ''}
Pricing: ${tool.pricing}
Website: ${tool.website}

Please provide:

1. DETAILED_DESCRIPTION (2-3 paragraphs):
Write a comprehensive, professional description that explains what this tool does, who it's for, and what makes it unique. Be specific and informative.

2. USE_CASES (5-7 specific use cases):
List specific, practical scenarios where this tool excels. Each use case should be clear and actionable.

3. ADVANTAGES (5-7 key advantages):
List the main benefits and strengths of using this tool. Be specific about what makes it valuable.

Format your response EXACTLY as follows (use these exact headers):

DETAILED_DESCRIPTION:
[Your 2-3 paragraph description here]

USE_CASES:
- [Use case 1]
- [Use case 2]
- [Use case 3]
- [Use case 4]
- [Use case 5]

ADVANTAGES:
- [Advantage 1]
- [Advantage 2]
- [Advantage 3]
- [Advantage 4]
- [Advantage 5]`;

        const englishResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [{
              role: 'user',
              content: englishPrompt
            }]
          })
        });

        const englishData = await englishResponse.json();
        const englishContent = englishData.choices?.[0]?.message?.content || '';

        // Parse English content
        const detailedDescription = englishContent.match(/DETAILED_DESCRIPTION:\s*([\s\S]*?)(?=USE_CASES:|$)/)?.[1]?.trim() || '';
        const useCasesMatch = englishContent.match(/USE_CASES:\s*([\s\S]*?)(?=ADVANTAGES:|$)/)?.[1]?.trim() || '';
        const advantagesMatch = englishContent.match(/ADVANTAGES:\s*([\s\S]*?)$/)?.[1]?.trim() || '';

        const useCases = useCasesMatch.split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(line => line.length > 0);

        const advantages = advantagesMatch.split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(line => line.length > 0);

        // Generate Arabic content
        const arabicPrompt = `أنت خبير في تحليل أدوات الذكاء الاصطناعي. قم بإنشاء محتوى شامل واحترافي باللغة العربية عن هذه الأداة:

اسم الأداة: ${tool.name_ar || tool.name}
الفئة: ${tool.category}
الوصف الحالي: ${tool.description_ar || tool.description || ''}
التسعير: ${tool.pricing}

يرجى تقديم:

1. وصف تفصيلي (2-3 فقرات):
اكتب وصفاً شاملاً واحترافياً يشرح ما تقوم به هذه الأداة، ولمن هي موجهة، وما الذي يجعلها فريدة. كن محدداً وغنياً بالمعلومات.

2. حالات الاستخدام (5-7 حالات محددة):
اذكر سيناريوهات عملية محددة تتفوق فيها هذه الأداة. يجب أن تكون كل حالة استخدام واضحة وقابلة للتنفيذ.

3. المميزات (5-7 مميزات رئيسية):
اذكر الفوائد والنقاط القوية الرئيسية لاستخدام هذه الأداة. كن محدداً حول ما يجعلها قيمة.

قم بتنسيق إجابتك بالضبط كما يلي (استخدم هذه العناوين بالضبط):

الوصف_التفصيلي:
[وصفك المكون من 2-3 فقرات هنا]

حالات_الاستخدام:
- [حالة الاستخدام 1]
- [حالة الاستخدام 2]
- [حالة الاستخدام 3]
- [حالة الاستخدام 4]
- [حالة الاستخدام 5]

المميزات:
- [الميزة 1]
- [الميزة 2]
- [الميزة 3]
- [الميزة 4]
- [الميزة 5]`;

        const arabicResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [{
              role: 'user',
              content: arabicPrompt
            }]
          })
        });

        const arabicData = await arabicResponse.json();
        const arabicContent = arabicData.choices?.[0]?.message?.content || '';

        // Parse Arabic content
        const detailedDescriptionAr = arabicContent.match(/الوصف_التفصيلي:\s*([\s\S]*?)(?=حالات_الاستخدام:|$)/)?.[1]?.trim() || '';
        const useCasesArMatch = arabicContent.match(/حالات_الاستخدام:\s*([\s\S]*?)(?=المميزات:|$)/)?.[1]?.trim() || '';
        const advantagesArMatch = arabicContent.match(/المميزات:\s*([\s\S]*?)$/)?.[1]?.trim() || '';

        const useCasesAr = useCasesArMatch.split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(line => line.length > 0);

        const advantagesAr = advantagesArMatch.split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(line => line.length > 0);

        // Update the tool with detailed information
        const { error: updateError } = await supabaseClient
          .from('ai_tools')
          .update({
            detailed_description: detailedDescription,
            detailed_description_ar: detailedDescriptionAr,
            use_cases: useCases,
            use_cases_ar: useCasesAr,
            advantages: advantages,
            advantages_ar: advantagesAr
          })
          .eq('id', tool.id);

        if (updateError) {
          console.error(`Error updating tool ${tool.name}:`, updateError);
          results.push({ tool: tool.name, status: 'error', error: updateError.message });
        } else {
          console.log(`✓ Updated details for: ${tool.name}`);
          results.push({ tool: tool.name, status: 'success' });
        }

        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 3000));

      } catch (error) {
        console.error(`Error processing tool ${tool.name}:`, error);
        results.push({ tool: tool.name, status: 'error', error: error.message });
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Processed ${results.length} tools`,
        results 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});
