import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, style, imageType } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Arena mode - generating two variations for:", prompt);

    // Create two different prompt variations
    const variations = [
      `${prompt}. Cinematic lighting, dramatic composition, professional photography, 8k resolution.`,
      `${prompt}. Artistic interpretation, vibrant colors, creative composition, ultra detailed.`
    ];

    // Generate both images in parallel
    const imagePromises = variations.map(async (variationPrompt, index) => {
      console.log(`Generating variation ${index + 1}:`, variationPrompt);
      
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-image-preview",
          messages: [
            {
              role: "user",
              content: variationPrompt
            }
          ],
          modalities: ["image", "text"]
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Variation ${index + 1} failed:`, errorText);
        throw new Error(`Failed to generate variation ${index + 1}`);
      }

      const data = await response.json();
      return {
        imageUrl: data.choices?.[0]?.message?.images?.[0]?.image_url?.url,
        prompt: variationPrompt,
        variation: index + 1
      };
    });

    const results = await Promise.all(imagePromises);
    
    console.log("Arena mode - both images generated successfully");

    return new Response(
      JSON.stringify({ 
        images: results,
        originalPrompt: prompt
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in compare-images function:", error);
    
    if (error instanceof Error && error.message.includes("429")) {
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded. Please try again later.", code: "RATE_LIMIT" }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
