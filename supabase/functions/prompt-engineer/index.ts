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
    
    // Replace placeholders for generator
    if (service === 'generator' && options) {
      userPrompt = userPrompt
        .replace('{useCase}', options.useCase || 'General')
        .replace('{targetModel}', options.targetModel || 'ChatGPT')
        .replace('{userRole}', options.userRole || 'User')
        .replace('{taskGoal}', options.taskGoal || '')
        .replace('{outputFormat}', options.outputFormat || 'Text')
        .replace('{tone}', options.tone || 'Professional');
    } else if (prompt) {
      userPrompt = `${userPrompt}\n\nPROMPT TO ANALYZE:\n${prompt}`;
    }

    // Add language instruction
    const languageInstruction = language === 'ar' 
      ? '\n\nIMPORTANT: Respond in Arabic language.'
      : '\n\nIMPORTANT: Respond in English language.';

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: MASTER_SYSTEM_PROMPT + languageInstruction },
          { role: "user", content: userPrompt }
        ],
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
