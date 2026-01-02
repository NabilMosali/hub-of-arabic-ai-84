import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  messages: Message[];
  context?: string;
  autoReplies?: Array<{
    keywords: string[];
    response: string;
    matchType: string;
  }>;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, context, autoReplies } = await req.json() as ChatRequest;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Check for keyword matches first
    const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || '';
    
    if (autoReplies && autoReplies.length > 0) {
      for (const reply of autoReplies) {
        const matched = reply.keywords.some(keyword => {
          const lowerMessage = lastUserMessage.toLowerCase();
          const lowerKeyword = keyword.toLowerCase();
          
          switch (reply.matchType) {
            case 'exact':
              return lowerMessage === lowerKeyword;
            case 'starts_with':
              return lowerMessage.startsWith(lowerKeyword);
            case 'contains':
            default:
              return lowerMessage.includes(lowerKeyword);
          }
        });

        if (matched) {
          console.log(`Keyword match found for: ${reply.keywords.join(', ')}`);
          return new Response(JSON.stringify({ 
            response: reply.response,
            isKeywordMatch: true 
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
    }

    // If no keyword match, use AI
    console.log("No keyword match, using AI for response");
    
    const systemPrompt = `أنت مساعد ذكي للشات بوت. مهمتك هي الرد على استفسارات العملاء بشكل مهذب ومفيد.

${context ? `معلومات إضافية عن العمل:\n${context}` : ''}

إرشادات:
- كن ودودًا ومهنيًا في جميع الردود
- أجب باللغة التي يتحدث بها العميل (عربي أو إنجليزي)
- إذا لم تعرف الإجابة، أخبر العميل أنك ستحوله لممثل بشري
- حافظ على ردود قصيرة ومباشرة
- استخدم الرموز التعبيرية باعتدال`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ 
          error: "تم تجاوز حد الطلبات، يرجى المحاولة لاحقاً",
          errorCode: 'RATE_LIMITED'
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      if (response.status === 402) {
        return new Response(JSON.stringify({ 
          error: "يرجى إضافة رصيد للمتابعة",
          errorCode: 'PAYMENT_REQUIRED'
        }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || "عذراً، لم أتمكن من معالجة طلبك.";

    console.log("AI response generated successfully");

    return new Response(JSON.stringify({ 
      response: aiResponse,
      isKeywordMatch: false,
      isAIGenerated: true
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in chatbot-ai function:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "حدث خطأ غير متوقع",
      errorCode: 'INTERNAL_ERROR'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
