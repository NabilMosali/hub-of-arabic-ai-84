import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageUrl, detailLevel = "detailed" } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!imageUrl) {
      throw new Error("Image URL is required");
    }

    console.log("Analyzing image for prompt generation, detail level:", detailLevel);

    const systemPrompt = detailLevel === "simple" 
      ? `You are an expert at analyzing images and creating concise prompts.
Look at the image and describe it in a brief, focused prompt (max 50 words).
Focus on: main subject, style, and key visual elements.
Output ONLY the prompt, no explanations.`
      : `You are an expert AI image prompt engineer.
Analyze the image and create a detailed, professional prompt that could recreate this image.

Include in your analysis:
- Main subject and composition
- Art style and technique (photorealistic, illustration, 3D, etc.)
- Lighting conditions and atmosphere
- Color palette and mood
- Camera angle/perspective
- Background and environment
- Textures and materials
- Any text or logos visible
- Quality indicators (8k, highly detailed, etc.)

Output a comprehensive prompt (100-200 words) that captures all visual elements.
Format: One cohesive paragraph, no bullet points or labels.
Output ONLY the prompt, no explanations or prefixes.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this image and generate a prompt that could recreate it:"
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl
                }
              }
            ]
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI analysis failed:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later.", code: "RATE_LIMIT" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI analysis failed: ${errorText}`);
    }

    const data = await response.json();
    const generatedPrompt = data.choices?.[0]?.message?.content;

    if (!generatedPrompt) {
      throw new Error("Failed to generate prompt from image");
    }

    console.log("Successfully generated prompt from image");

    return new Response(
      JSON.stringify({ prompt: generatedPrompt }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in image-to-prompt function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
