import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    // Get all tools that need images
    const { data: tools, error: fetchError } = await supabaseClient
      .from('ai_tools')
      .select('id, name, name_ar, category, description, description_ar')
      .limit(100);

    if (fetchError) throw fetchError;

    const results = [];

    for (const tool of tools || []) {
      try {
        // Generate image prompt based on tool info
        const prompt = `Create a modern, professional icon/illustration for an AI tool.
Tool Name: "${tool.name}"
Category: ${tool.category}
Description: ${tool.description || ''}

Style Requirements:
- Clean, minimalist design
- Modern tech aesthetic with gradient colors (blue, purple, cyan)
- Suitable for a UI card display
- Square aspect ratio, centered
- Professional and attractive
- No text or letters in the image
- Focus on representing the tool's purpose visually

Make it eye-catching and professional for a modern AI tools directory.`;

        console.log(`Generating image for: ${tool.name}`);

        // Call Lovable AI Gateway to generate image
        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash-image-preview',
            messages: [{
              role: 'user',
              content: prompt
            }],
            modalities: ['image', 'text']
          })
        });

        const aiData = await aiResponse.json();
        const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (imageUrl) {
          // Update the tool with the new image
          const { error: updateError } = await supabaseClient
            .from('ai_tools')
            .update({ image: imageUrl })
            .eq('id', tool.id);

          if (updateError) {
            console.error(`Error updating tool ${tool.name}:`, updateError);
            results.push({ tool: tool.name, status: 'error', error: updateError.message });
          } else {
            console.log(`✓ Updated image for: ${tool.name}`);
            results.push({ tool: tool.name, status: 'success' });
          }
        } else {
          results.push({ tool: tool.name, status: 'error', error: 'No image generated' });
        }

        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));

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