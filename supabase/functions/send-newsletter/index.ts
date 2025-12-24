import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NewsletterRequest {
  subject: string;
  content: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { subject, content }: NewsletterRequest = await req.json();
    
    if (!subject || !content) {
      return new Response(
        JSON.stringify({ error: "Subject and content are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // جلب المشتركين المؤكدين والنشطين فقط
    const { data: subscribers, error: fetchError } = await supabase
      .from("newsletter_subscriptions")
      .select("email, name")
      .eq("confirmed", true)
      .eq("is_active", true);

    if (fetchError) throw fetchError;

    if (!subscribers || subscribers.length === 0) {
      return new Response(
        JSON.stringify({ message: "No active subscribers found", sent: 0 }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // إرسال البريد لكل مشترك
    let successCount = 0;
    let failureCount = 0;
    
    for (const subscriber of subscribers) {
      try {
        const personalizedContent = content.replace(
          /\{\{name\}\}/g, 
          subscriber.name || "عزيزي المشترك"
        );

        await resend.emails.send({
          from: "AI HUB <newsletter@aihubnm.com>",
          to: [subscriber.email],
          subject: subject,
          html: `
            <!DOCTYPE html>
            <html dir="rtl" lang="ar">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                body {
                  font-family: 'Cairo', 'Arial', sans-serif;
                  line-height: 1.8;
                  color: #1a1a2e;
                  background-color: #f8f9fa;
                  margin: 0;
                  padding: 0;
                }
                .container {
                  max-width: 600px;
                  margin: 0 auto;
                  background: white;
                  border-radius: 16px;
                  overflow: hidden;
                  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                }
                .header {
                  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
                  padding: 32px;
                  text-align: center;
                }
                .header h1 {
                  color: white;
                  margin: 0;
                  font-size: 24px;
                }
                .content {
                  padding: 32px;
                }
                .footer {
                  background: #f1f5f9;
                  padding: 24px;
                  text-align: center;
                  font-size: 12px;
                  color: #64748b;
                }
                .footer a {
                  color: #3b82f6;
                  text-decoration: none;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>AI HUB - مركز الذكاء الاصطناعي</h1>
                </div>
                <div class="content">
                  ${personalizedContent}
                </div>
                <div class="footer">
                  <p>تصلك هذه الرسالة لأنك مشترك في نشرة AI HUB</p>
                  <p><a href="https://aihubnm.com">زيارة الموقع</a></p>
                  <p><a href="https://aihubnm.com/unsubscribe?email=${encodeURIComponent(subscriber.email)}">إلغاء الاشتراك</a></p>
                </div>
              </div>
            </body>
            </html>
          `,
        });
        
        successCount++;
        console.log(`Sent to: ${subscriber.email}`);
      } catch (emailError) {
        console.error(`Failed to send to ${subscriber.email}:`, emailError);
        failureCount++;
      }
    }

    console.log(`Newsletter sent: ${successCount} succeeded, ${failureCount} failed`);

    return new Response(
      JSON.stringify({
        message: "Newsletter sent successfully",
        sent: successCount,
        failed: failureCount,
        total: subscribers.length,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-newsletter function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
