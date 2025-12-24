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
    const { prompt, style, imageType, aspectRatio, detailLevel, improvePrompt } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Received request:", { prompt, style, imageType, aspectRatio, detailLevel, improvePrompt });

    let finalPrompt = prompt;

    // If improvePrompt is true, first enhance the prompt using the text model
    if (improvePrompt) {
      console.log("Improving prompt...");
      const improveResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
              content: `You are a Professional Image Prompt Maker.
Convert the user's idea into a detailed, optimized image generation prompt.

Include:
- Subject description with specific details
- Style and artistic direction: ${style || 'cinematic'}
- Lighting and colors
- Camera angle or perspective
- Image quality level: ${detailLevel || 'high'}
- Background and environment
- Image type: ${imageType || 'realistic'}

Output ONLY the final enhanced prompt, no explanations or formatting.
The prompt should be in English for best results.
Make it detailed but concise (max 200 words).`
            },
            {
              role: "user",
              content: prompt
            }
          ],
        }),
      });

      if (!improveResponse.ok) {
        console.error("Failed to improve prompt:", await improveResponse.text());
      } else {
        const improveData = await improveResponse.json();
        finalPrompt = improveData.choices?.[0]?.message?.content || prompt;
        console.log("Improved prompt:", finalPrompt);
      }
    }

    // Add style and quality modifiers to the prompt
    const styleModifiers = {
      cinematic: "cinematic lighting, movie quality, dramatic composition",
      "3d": "3D rendered, volumetric lighting, octane render, unreal engine",
      minimal: "minimalist design, clean composition, simple background",
      "ultra-realistic": "ultra realistic, photorealistic, 8k resolution, highly detailed",
      artistic: "artistic style, painterly, creative composition",
      anime: "anime style, vibrant colors, manga aesthetic",
    };

    const aspectRatioText = {
      "1:1": "square format",
      "16:9": "widescreen landscape format",
      "9:16": "vertical portrait format",
      "4:3": "classic 4:3 format",
      "3:2": "standard photo format",
    };

    // Build the final prompt with modifiers
    const styleText = styleModifiers[style as keyof typeof styleModifiers] || styleModifiers.cinematic;
    const aspectText = aspectRatioText[aspectRatio as keyof typeof aspectRatioText] || "";
    
    const enhancedPrompt = `${finalPrompt}. ${styleText}. ${aspectText}. Ultra high resolution.`;
    
    console.log("Final enhanced prompt for image generation:", enhancedPrompt);

    // Generate image using Lovable AI's image model
    const imageResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
            content: enhancedPrompt
          }
        ],
        modalities: ["image", "text"]
      }),
    });

    if (!imageResponse.ok) {
      const errorText = await imageResponse.text();
      console.error("Image generation failed:", imageResponse.status, errorText);
      
      if (imageResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later.", code: "RATE_LIMIT" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (imageResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "Credits depleted. Please add more credits.", code: "PAYMENT_REQUIRED" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`Image generation failed: ${errorText}`);
    }

    const imageData = await imageResponse.json();
    console.log("Image generation response received");

    const imageUrl = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const textResponse = imageData.choices?.[0]?.message?.content;

    if (!imageUrl) {
      throw new Error("No image was generated");
    }

    return new Response(
      JSON.stringify({ 
        imageUrl, 
        enhancedPrompt: finalPrompt,
        textResponse 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in generate-image function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
