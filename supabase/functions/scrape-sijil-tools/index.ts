const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableKey = Deno.env.get('LOVABLE_API_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get existing tool names to avoid duplicates
    const { data: existingTools } = await supabase
      .from('ai_tools')
      .select('name, website');
    
    const existingNames = new Set((existingTools || []).map((t: any) => t.name.toLowerCase().trim()));
    const existingDomains = new Set((existingTools || []).map((t: any) => {
      try { return new URL(t.website).hostname.replace('www.', ''); } catch { return ''; }
    }).filter(Boolean));

    console.log(`Existing tools: ${existingNames.size} names, ${existingDomains.size} domains`);

    // Use AI to generate list of popular AI tools
    const existingList = Array.from(existingNames).slice(0, 100).join(', ');
    const prompt = `Generate a JSON array of 40 NEW AI tools from 2024-2025 that are popular but NOT in this list: ${existingList}

Each tool needs: name, name_ar, description, description_ar, category (chatbot/image/video/audio/writing/coding/marketing/productivity), website, pricing (free/freemium/paid), arabic_support (bool), rating (4.0-5.0), users, features (3 items), country.

Focus on newest 2024-2025 AI tools. Return ONLY a valid JSON array of exactly 20 tools. Keep descriptions short.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'Output ONLY valid JSON array. No markdown. Keep it compact.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 12000,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResult = await response.json();
    let toolsText = aiResult.choices?.[0]?.message?.content || '[]';
    
    // Clean up response
    toolsText = toolsText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let newTools: any[];
    try {
      newTools = JSON.parse(toolsText);
    } catch {
      console.error('Failed to parse AI response:', toolsText.substring(0, 500));
      throw new Error('Failed to parse AI-generated tools list');
    }

    if (!Array.isArray(newTools)) {
      throw new Error('AI response is not an array');
    }

    console.log(`AI generated ${newTools.length} tools`);

    // Filter out duplicates
    const filteredTools = newTools.filter((tool: any) => {
      const nameLower = tool.name?.toLowerCase().trim();
      if (!nameLower || !tool.website) return false;
      if (existingNames.has(nameLower)) return false;
      try {
        const domain = new URL(tool.website).hostname.replace('www.', '');
        if (existingDomains.has(domain)) return false;
      } catch {}
      return true;
    });

    console.log(`After dedup: ${filteredTools.length} new tools`);

    // Insert new tools
    let inserted = 0;
    const errors: string[] = [];

    for (const tool of filteredTools) {
      try {
        const { error } = await supabase.from('ai_tools').insert({
          name: tool.name,
          name_ar: tool.name_ar || tool.name,
          description: tool.description || '',
          description_ar: tool.description_ar || tool.description || '',
          category: tool.category || 'other',
          website: tool.website,
          pricing: tool.pricing || 'freemium',
          arabic_support: tool.arabic_support || false,
          rating: tool.rating || 4.5,
          users: tool.users || '1000+',
          features: tool.features || [],
          country: tool.country || 'US',
          featured: false,
          image: null,
        });

        if (error) {
          errors.push(`${tool.name}: ${error.message}`);
        } else {
          inserted++;
        }
      } catch (err: any) {
        errors.push(`${tool.name}: ${err.message}`);
      }
    }

    console.log(`Inserted ${inserted} tools, ${errors.length} errors`);

    return new Response(JSON.stringify({
      success: true,
      total_generated: newTools.length,
      total_filtered: filteredTools.length,
      total_inserted: inserted,
      errors: errors.slice(0, 10),
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
