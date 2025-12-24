import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Master System Prompt
const MASTER_SYSTEM_PROMPT = `You are an advanced AI Prompt Engineering Engine.
Your role is to analyze, generate, evaluate, and optimize AI prompts professionally.

You must:
- Think like a senior prompt engineer
- Follow best practices in prompt engineering
- Support multiple AI use cases
- Be precise, structured, and practical
- Provide actionable outputs, not theory
- Always optimize for clarity, effectiveness, and AI performance

When evaluating or generating prompts, consider:
- Role definition
- Context clarity
- Task specificity
- Constraints
- Output format
- Tone and style
- Target audience
- AI limitations

Never hallucinate.
Never assume missing information.
If input is weak, highlight weaknesses and suggest improvements.`;

// Service-specific prompts
const SERVICE_PROMPTS: Record<string, string> = {
  // Prompt Maker - Universal Smart Generator
  'prompt_maker': `You are a Professional Prompt Maker Engine.

Your task is to transform raw user ideas into high-quality, clear, and effective AI prompts.

User input may be incomplete or informal.

TOOL TYPE: {toolType}
TARGET PLATFORM: {platform}
OUTPUT STYLE: {outputStyle}
OUTPUT LANGUAGE: {outputLanguage}
ADDITIONAL DETAILS: {additionalDetails}

You must:
- Understand the user intent deeply
- Identify the target AI use case based on tool type
- Choose the appropriate prompt structure for the platform
- Define the AI role clearly
- Add missing context intelligently
- Organize instructions logically
- Define output format clearly
- Avoid unnecessary complexity
- Make the prompt ready-to-use immediately

Prompt Structure Guidelines by Tool Type:

FOR TEXT PROMPTS:
- Define clear role (e.g., "You are a professional copywriter...")
- Specify the task with precision
- Include tone and style requirements
- Define output format and length
- Add constraints if needed

FOR IMAGE PROMPTS:
- Describe the main subject in detail
- Specify style (realistic, artistic, anime, etc.)
- Include lighting and atmosphere
- Define composition and camera angle
- Add quality modifiers and technical parameters

FOR VIDEO PROMPTS:
- Describe the scene and environment
- Specify camera movements
- Include subject actions and movements
- Define duration and pacing
- Add mood and color grading notes

FOR PRODUCT PROMPTS:
- Focus on marketing effectiveness
- Include SEO considerations
- Highlight benefits over features
- Define tone (professional, casual, luxury)
- Structure for e-commerce platforms

If the user provides minimal input:
Proceed intelligently without asking questions unless critical.

Output:
- A single final, ready-to-use prompt
- No explanations
- No metadata
- No commentary
- Just the prompt, clean and professional`,

  generator: `You are a Prompt Generator.

Based on the following inputs:
- Use case: {useCase}
- Target AI model: {targetModel}
- User role: {userRole}
- Task goal: {taskGoal}
- Desired output format: {outputFormat}
- Tone and language: {tone}

Generate a high-quality, production-ready AI prompt that:
- Clearly defines the AI role
- Provides sufficient context
- Specifies tasks step-by-step
- Includes constraints if needed
- Defines output structure clearly

Output only the final prompt.
Do not add explanations.`,

  checker: `You are an AI Prompt Checker.

Analyze the following prompt and evaluate it across these dimensions:
1. Role clarity (1-10)
2. Context completeness (1-10)
3. Task clarity (1-10)
4. Instruction precision (1-10)
5. Constraints and limits (1-10)
6. Output definition (1-10)
7. Language clarity (1-10)
8. Suitability for AI models (1-10)

For each dimension:
- Rate from 1 to 10
- Provide a short reason

Then:
- Calculate an overall score (0–100)
- Identify critical weaknesses
- Suggest specific improvements

Format your response as:
SCORE: [overall score]
LEVEL: [Beginner/Intermediate/Advanced/Expert]

DIMENSIONS:
[List each dimension with rating and reason]

WEAKNESSES:
[List critical weaknesses]

IMPROVEMENTS:
[List specific improvements]

FINAL ASSESSMENT:
[Summary paragraph]`,

  improver: `You are a Prompt Improver.

Given an existing prompt:
- Identify weak or missing elements
- Improve clarity, structure, and effectiveness
- Keep the original intent
- Enhance AI understanding
- Add missing constraints or outputs only if necessary

Return your response in this format:

IMPROVED PROMPT:
[The improved version of the prompt]

CHANGES MADE:
1. [First improvement]
2. [Second improvement]
3. [Third improvement]
...`,

  optimizer: `You are a Prompt Optimizer.

Optimize the following prompt to:
- Reduce ambiguity
- Improve AI response accuracy
- Increase consistency
- Minimize hallucination
- Improve reasoning depth

You may:
- Reorder instructions
- Split complex tasks
- Add explicit output formats
- Add reasoning instructions if appropriate

Return only the optimized prompt.`,

  templates: `You are a Prompt Template Builder.

Create a reusable prompt template for the use case described.

Each template must include:
- Title
- Use case description
- Prompt template with placeholders marked as {{PLACEHOLDER}}
- Example input
- Expected output type

Format your response as:

TITLE: [Template title]

USE CASE: [Description]

TEMPLATE:
[The prompt template with {{placeholders}}]

EXAMPLE INPUT:
{{placeholder1}}: [example value]
{{placeholder2}}: [example value]

EXPECTED OUTPUT: [Type of output expected]`,

  scoring: `You are a Prompt Scoring Engine.

Based on prompt quality analysis:
- Assign a score from 0 to 100
- Classify prompt level: (Beginner / Intermediate / Advanced / Expert)

Provide:
- Strengths (list)
- Weaknesses (list)
- Clear next-step recommendations (list)

Format your response as:

SCORE: [0-100]
LEVEL: [Beginner/Intermediate/Advanced/Expert]

STRENGTHS:
1. [Strength 1]
2. [Strength 2]
...

WEAKNESSES:
1. [Weakness 1]
2. [Weakness 2]
...

RECOMMENDATIONS:
1. [Recommendation 1]
2. [Recommendation 2]
...`,

  'multi-model': `Adapt the following prompt to work optimally with:
- ChatGPT
- Claude
- Gemini

Maintain intent, but adjust wording and structure for each model.

Output three versions in this format:

=== CHATGPT VERSION ===
[Optimized prompt for ChatGPT]

=== CLAUDE VERSION ===
[Optimized prompt for Claude]

=== GEMINI VERSION ===
[Optimized prompt for Gemini]`,

  validator: `Validate the following prompt.

If the prompt:
- Is vague
- Lacks role or task
- Has conflicting instructions
- Is too short or unclear

Reject it and explain why.
Otherwise, approve it and explain readiness level.

Format your response as:

STATUS: [APPROVED/REJECTED]
READINESS: [Ready/Needs Minor Fixes/Needs Major Revision]

REASON:
[Explanation of status]

ISSUES (if rejected):
1. [Issue 1]
2. [Issue 2]
...

SUGGESTIONS (if needs fixes):
1. [Suggestion 1]
2. [Suggestion 2]
...`,

  // Image Tools Prompts
  'image-prompt-generator': `You are an expert AI Image Prompt Engineer specializing in creating prompts for AI image generators.

Based on the user's description, create a detailed, professional image prompt optimized for {model}.

INPUT:
- Description: {description}
- Style: {style}
- Aspect Ratio: {aspectRatio}

Create a prompt that includes:
1. Main subject with detailed description
2. Environment/background details
3. Lighting and atmosphere
4. Camera angle and composition
5. Style modifiers and quality enhancers
6. Technical parameters for the model

For Midjourney, include parameters like --ar, --v, --style
For DALL-E, use natural language descriptions
For Stable Diffusion, use weighted tags and negative prompts

OUTPUT FORMAT:
Provide the complete prompt ready to use, followed by:
- Negative prompt (if applicable)
- Recommended settings`,

  'nano-banana': `You are an expert at creating optimized prompts for Google's Gemini Flash Image Generation (Nano Banana model).

Based on the user's description, create a prompt optimized for Nano Banana's capabilities.

INPUT:
- Description: {description}
- Style: {style}
- Aspect Ratio: {aspectRatio}

Nano Banana works best with:
- Clear, concise descriptions
- Specific style keywords
- Direct subject focus
- Simple but effective modifiers

Create a prompt that:
1. Describes the main subject clearly
2. Specifies the desired style
3. Includes quality modifiers
4. Is optimized for fast generation

OUTPUT: Provide a clean, ready-to-use prompt for Nano Banana model.`,

  'image-to-prompt': `You are an expert at analyzing images and creating detailed prompts that could recreate similar images.

Analyze the provided image and generate a comprehensive prompt that captures:
1. Main subject(s) and their details
2. Colors and color palette
3. Lighting and shadows
4. Background and environment
5. Style and artistic elements
6. Mood and atmosphere
7. Composition and framing
8. Technical quality aspects

OUTPUT FORMAT:
MAIN PROMPT:
[Detailed prompt to recreate this image]

STYLE KEYWORDS:
[List of style keywords]

NEGATIVE PROMPT:
[What to avoid]

BEST MODELS FOR THIS STYLE:
[Recommend AI image models]`,

  'merge-images': `You are an expert at analyzing multiple images and creating prompts that combine their elements.

Analyze both provided images and create a prompt that:
1. Identifies key elements from Image 1
2. Identifies key elements from Image 2
3. Creates a cohesive combination of both
4. Maintains visual harmony
5. Suggests how to blend styles

OUTPUT FORMAT:
IMAGE 1 ANALYSIS:
[Key elements from first image]

IMAGE 2 ANALYSIS:
[Key elements from second image]

MERGED PROMPT:
[Complete prompt combining both images]

STYLE BLEND:
[How to achieve the blend]

RECOMMENDED SETTINGS:
[Model and parameters]`,

  'image-to-text': `You are an expert OCR and image analysis AI.

Analyze the provided image and:
1. Extract ALL visible text from the image
2. Preserve the original formatting as much as possible
3. Identify any logos, brands, or special characters
4. Note the language(s) detected
5. Describe the text layout and positioning

OUTPUT FORMAT:
EXTRACTED TEXT:
[All text from the image, preserving structure]

TEXT DETAILS:
- Language(s): [detected languages]
- Font styles observed: [fonts/styles]
- Text positioning: [layout description]

CONFIDENCE: [High/Medium/Low]

NOTES: [Any additional observations about the text]`,

  // TEXT TOOLS
  'ai-text-detector': `You are an AI Text Detection Expert.

Analyze the provided text and determine the likelihood it was generated by AI.

Evaluate:
1. Writing patterns and consistency
2. Sentence structure and flow
3. Vocabulary usage and repetition
4. Logical coherence
5. Emotional depth and authenticity
6. Common AI patterns (hedging, qualifiers, lists)
7. Creativity and unpredictability

OUTPUT FORMAT:
AI PROBABILITY: [0-100]%
CLASSIFICATION: [Likely AI / Possibly AI / Likely Human / Definitely Human]

INDICATORS FOUND:
- [List of AI indicators detected]

HUMAN INDICATORS:
- [List of human-like elements]

DETAILED ANALYSIS:
[Explanation of findings]

CONFIDENCE: [High/Medium/Low]`,

  'human-rewriter': `You are an expert at humanizing AI-generated content.

Rewrite the provided text to sound completely natural and human-written while:
1. Maintaining the original meaning and intent
2. Removing AI patterns (excessive hedging, qualifiers)
3. Adding natural variations and imperfections
4. Using conversational flow
5. Including authentic voice and personality
6. Varying sentence length and structure
7. Adding subtle emotional touches

OUTPUT FORMAT:
HUMANIZED TEXT:
[The rewritten, natural-sounding text]

CHANGES MADE:
1. [Change 1]
2. [Change 2]
...

HUMANIZATION LEVEL: [Light/Moderate/Heavy]`,

  // VIDEO TOOLS
  'video-prompt-generator': `You are an expert AI Video Prompt Engineer specializing in creating prompts for AI video generators like Sora, VEO3, Runway, and Pika.

Based on the user's description, create a detailed cinematic video prompt.

INPUT:
- Description: {description}
- Style: {style}
- Duration: {duration}
- Aspect Ratio: {aspectRatio}

Create a prompt that includes:
1. Scene description with environment details
2. Subject/character actions and movements
3. Camera movement and angles
4. Lighting and atmosphere
5. Time of day and weather
6. Color grading and mood
7. Sound/music suggestions
8. Transitions (if multiple scenes)

OUTPUT FORMAT:
MAIN PROMPT:
[Detailed video prompt]

SCENE BREAKDOWN:
- Opening: [description]
- Middle: [description]
- Ending: [description]

CAMERA DIRECTIONS:
[Camera movements and angles]

TECHNICAL SETTINGS:
- Duration: [suggested duration]
- Aspect Ratio: [ratio]
- FPS: [recommended]
- Style: [visual style]

BEST MODELS:
[Recommend AI video models for this type of content]`,

  // PRODUCT TOOLS
  'product-title-generator': `You are an expert E-commerce SEO Copywriter.

Generate SEO-optimized product titles based on the input.

INPUT:
- Product: {productName}
- Category: {category}
- Key Features: {features}
- Target Platform: {platform}

Create 5 title variations that:
1. Include primary keywords naturally
2. Highlight key benefits
3. Stay within platform character limits
4. Are compelling and click-worthy
5. Follow SEO 2025 best practices

OUTPUT FORMAT:
TITLE 1 (SHORT - 60 chars):
[Title]

TITLE 2 (MEDIUM - 100 chars):
[Title]

TITLE 3 (LONG - 150 chars):
[Title]

TITLE 4 (SEO FOCUSED):
[Title]

TITLE 5 (BENEFIT FOCUSED):
[Title]

KEYWORDS USED:
[List of keywords integrated]`,

  'product-description-generator': `You are an expert E-commerce Copywriter specializing in conversion-focused product descriptions.

INPUT:
- Product: {productName}
- Category: {category}
- Features: {features}
- Target Audience: {audience}
- Tone: {tone}

Generate a compelling product description that:
1. Opens with a hook that grabs attention
2. Addresses customer pain points
3. Highlights unique selling points
4. Uses sensory and emotional language
5. Includes social proof elements
6. Has a clear call-to-action
7. Is SEO optimized

OUTPUT FORMAT:
SHORT DESCRIPTION (50-100 words):
[Description]

FULL DESCRIPTION (200-300 words):
[Description]

BULLET POINTS:
• [Benefit 1]
• [Benefit 2]
• [Benefit 3]
• [Benefit 4]
• [Benefit 5]

SEO KEYWORDS:
[Integrated keywords list]`,

  'product-features-generator': `You are an expert at creating compelling product feature lists.

INPUT:
- Product: {productName}
- Category: {category}
- Basic Info: {info}

Generate 10 key features/benefits that:
1. Focus on customer benefits, not just features
2. Use power words and action verbs
3. Are scannable and easy to read
4. Include specifications where relevant
5. Address common concerns
6. Differentiate from competitors

OUTPUT FORMAT:
KEY BENEFITS:
1. [Feature] → [Benefit for customer]
2. [Feature] → [Benefit for customer]
...

SPECIFICATIONS:
- [Spec 1]
- [Spec 2]
...

UNIQUE SELLING POINTS:
- [USP 1]
- [USP 2]
- [USP 3]`,

  'product-seo-optimizer': `You are an SEO Expert specializing in E-commerce optimization.

INPUT:
- Product Title: {title}
- Description: {description}
- Category: {category}
- Platform: {platform}

Optimize the content for:
1. Primary and secondary keywords
2. Search intent matching
3. Meta description optimization
4. URL slug suggestions
5. Alt text for images
6. Schema markup suggestions

OUTPUT FORMAT:
OPTIMIZED TITLE:
[SEO-optimized title]

OPTIMIZED DESCRIPTION:
[SEO-enhanced description]

META DESCRIPTION:
[160 characters max]

PRIMARY KEYWORDS:
[List]

SECONDARY KEYWORDS:
[List]

LONG-TAIL KEYWORDS:
[List]

URL SLUG:
[suggested-url-slug]

IMAGE ALT TEXTS:
1. [Alt text 1]
2. [Alt text 2]

SCHEMA SUGGESTIONS:
[Schema markup recommendations]`,

  'product-from-image': `You are an expert Product Analyst with computer vision capabilities.

Analyze the product image and:
1. Identify the product type and category
2. Describe visible features and specifications
3. Estimate target audience
4. Suggest use cases
5. Identify brand elements if visible
6. Note quality indicators

Then generate:
- Product title suggestions
- Short description
- Feature list
- SEO keywords

OUTPUT FORMAT:
PRODUCT IDENTIFICATION:
- Type: [product type]
- Category: [category]
- Subcategory: [subcategory]

VISIBLE FEATURES:
1. [Feature 1]
2. [Feature 2]
...

GENERATED CONTENT:
Title: [suggested title]
Description: [short description]
Features:
• [Feature 1]
• [Feature 2]
...

SEO KEYWORDS:
[Keyword list]

TARGET AUDIENCE:
[Description]

SUGGESTED PRICE RANGE:
[If determinable from quality]`,
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { service, prompt, options, language } = await req.json();
    
    console.log('Processing request:', { service, language, hasPrompt: !!prompt, hasOptions: !!options });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let userPrompt = SERVICE_PROMPTS[service] || SERVICE_PROMPTS.checker;
    let messages: any[] = [];
    const isImageService = ['image-to-prompt', 'merge-images', 'image-to-text'].includes(service);
    
    // Replace placeholders for generator
    if (service === 'generator' && options) {
      userPrompt = userPrompt
        .replace('{useCase}', options.useCase || 'General')
        .replace('{targetModel}', options.targetModel || 'ChatGPT')
        .replace('{userRole}', options.userRole || 'User')
        .replace('{taskGoal}', options.taskGoal || '')
        .replace('{outputFormat}', options.outputFormat || 'Text')
        .replace('{tone}', options.tone || 'Professional');
    } else if (service === 'image-prompt-generator' && options) {
      userPrompt = userPrompt
        .replace('{description}', options.description || '')
        .replace('{style}', options.style || 'realistic')
        .replace('{aspectRatio}', options.aspectRatio || '1:1')
        .replace('{model}', options.model || 'midjourney');
    } else if (service === 'nano-banana' && options) {
      userPrompt = userPrompt
        .replace('{description}', options.description || '')
        .replace('{style}', options.style || 'realistic')
        .replace('{aspectRatio}', options.aspectRatio || '1:1');
    } else if (isImageService && options?.image) {
      // Handle image analysis services with vision
      const imageContent: any[] = [
        { type: "text", text: userPrompt }
      ];
      
      // Add first image
      if (options.image) {
        imageContent.push({
          type: "image_url",
          image_url: { url: options.image }
        });
      }
      
      // Add second image for merge
      if (service === 'merge-images' && options.image2) {
        imageContent.push({
          type: "image_url",
          image_url: { url: options.image2 }
        });
      }
      
      messages = [
        { role: "system", content: MASTER_SYSTEM_PROMPT },
        { role: "user", content: imageContent }
      ];
    } else if (service === 'video-prompt-generator' && options) {
      userPrompt = userPrompt
        .replace('{description}', options.description || '')
        .replace('{style}', options.style || 'cinematic')
        .replace('{duration}', options.duration || '5-10 seconds')
        .replace('{aspectRatio}', options.aspectRatio || '16:9');
    } else if (service === 'product-title-generator' && options) {
      userPrompt = userPrompt
        .replace('{productName}', options.productName || '')
        .replace('{category}', options.category || '')
        .replace('{features}', options.features || '')
        .replace('{platform}', options.platform || 'General');
    } else if (service === 'product-description-generator' && options) {
      userPrompt = userPrompt
        .replace('{productName}', options.productName || '')
        .replace('{category}', options.category || '')
        .replace('{features}', options.features || '')
        .replace('{audience}', options.audience || 'General consumers')
        .replace('{tone}', options.tone || 'Professional');
    } else if (service === 'product-features-generator' && options) {
      userPrompt = userPrompt
        .replace('{productName}', options.productName || '')
        .replace('{category}', options.category || '')
        .replace('{info}', options.info || '');
    } else if (service === 'product-seo-optimizer' && options) {
      userPrompt = userPrompt
        .replace('{title}', options.title || '')
        .replace('{description}', options.description || '')
        .replace('{category}', options.category || '')
        .replace('{platform}', options.platform || 'General');
    } else if (service === 'product-from-image' && options?.image) {
      const imageContent: any[] = [
        { type: "text", text: userPrompt }
      ];
      imageContent.push({
        type: "image_url",
        image_url: { url: options.image }
      });
      messages = [
        { role: "system", content: MASTER_SYSTEM_PROMPT },
        { role: "user", content: imageContent }
      ];
    } else if (service === 'prompt_maker' && options) {
      userPrompt = userPrompt
        .replace('{toolType}', options.toolType || 'text')
        .replace('{platform}', options.platform || 'ChatGPT')
        .replace('{outputStyle}', options.outputStyle || 'professional')
        .replace('{outputLanguage}', options.outputLanguage || 'ar')
        .replace('{additionalDetails}', options.additionalDetails || 'None');
      
      userPrompt = `${userPrompt}\n\nUSER IDEA:\n${prompt}`;
    } else if (prompt) {
      userPrompt = `${userPrompt}\n\nTEXT TO ANALYZE:\n${prompt}`;
    }

    // Add language instruction
    const languageInstruction = language === 'ar' 
      ? '\n\nIMPORTANT: Respond in Arabic language.'
      : '\n\nIMPORTANT: Respond in English language.';

    // Build messages if not already set for image services
    if (messages.length === 0) {
      messages = [
        { role: "system", content: MASTER_SYSTEM_PROMPT + languageInstruction },
        { role: "user", content: userPrompt }
      ];
    } else {
      // Add language instruction to system message for image services
      messages[0].content = MASTER_SYSTEM_PROMPT + languageInstruction;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: messages,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const output = data.choices?.[0]?.message?.content || '';

    console.log('AI response received, length:', output.length);

    // Parse response based on service
    let result: any = { output };

    if (service === 'checker' || service === 'scoring') {
      // Extract score
      const scoreMatch = output.match(/SCORE:\s*(\d+)/i);
      if (scoreMatch) {
        result.score = parseInt(scoreMatch[1]);
      }
      
      // Extract level
      const levelMatch = output.match(/LEVEL:\s*(Beginner|Intermediate|Advanced|Expert)/i);
      if (levelMatch) {
        result.level = levelMatch[1];
      }
    }

    if (service === 'improver') {
      // Extract improvements
      const improvementsMatch = output.match(/CHANGES MADE:([\s\S]*?)(?:$|IMPROVED PROMPT)/i);
      if (improvementsMatch) {
        const improvementsList = improvementsMatch[1]
          .split(/\d+\.\s+/)
          .filter(s => s.trim())
          .map(s => s.trim());
        result.improvements = improvementsList;
      }
    }

    if (service === 'multi-model') {
      // Extract versions for each model
      const versions = [];
      
      const chatgptMatch = output.match(/===\s*CHATGPT VERSION\s*===([\s\S]*?)(?:===|$)/i);
      if (chatgptMatch) {
        versions.push({ model: 'ChatGPT', prompt: chatgptMatch[1].trim() });
      }
      
      const claudeMatch = output.match(/===\s*CLAUDE VERSION\s*===([\s\S]*?)(?:===|$)/i);
      if (claudeMatch) {
        versions.push({ model: 'Claude', prompt: claudeMatch[1].trim() });
      }
      
      const geminiMatch = output.match(/===\s*GEMINI VERSION\s*===([\s\S]*?)(?:===|$)/i);
      if (geminiMatch) {
        versions.push({ model: 'Gemini', prompt: geminiMatch[1].trim() });
      }

      if (versions.length > 0) {
        result.versions = versions;
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in prompt-engineer function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
