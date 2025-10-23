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
  subject_ar: string;
  content_ar: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // التحقق من المصادقة
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Unauthorized");
    }

    const { subject, content, subject_ar, content_ar }: NewsletterRequest = await req.json();

    // جلب جميع المشتركين النشطين
    const { data: subscribers, error: fetchError } = await supabase
      .from("newsletter_subscriptions")
      .select("email, name")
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
    const emailPromises = subscribers.map((subscriber) => {
      const isArabic = subscriber.name?.match(/[\u0600-\u06FF]/);
      const emailSubject = isArabic ? subject_ar : subject;
      const emailContent = isArabic ? content_ar : content;

      return resend.emails.send({
        from: "AI HUB <onboarding@resend.dev>",
        to: [subscriber.email],
        subject: emailSubject,
        html: `
          <!DOCTYPE html>
          <html dir="${isArabic ? 'rtl' : 'ltr'}" lang="${isArabic ? 'ar' : 'en'}">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body {
                font-family: ${isArabic ? "'Arial', 'Tahoma', sans-serif" : "'Segoe UI', 'Arial', sans-serif"};
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                direction: ${isArabic ? 'rtl' : 'ltr'};
              }
              .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px 10px 0 0;
              }
              .content {
                background: #f9fafb;
                padding: 30px;
                border-radius: 0 0 10px 10px;
              }
              .footer {
                text-align: center;
                margin-top: 20px;
                padding: 20px;
                color: #6b7280;
                font-size: 14px;
              }
              .button {
                display: inline-block;
                padding: 12px 24px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-decoration: none;
                border-radius: 6px;
                margin: 20px 0;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${emailSubject}</h1>
            </div>
            <div class="content">
              ${emailContent}
              <div style="text-align: center;">
                <a href="https://aihubnm.com" class="button">
                  ${isArabic ? 'زيارة الموقع' : 'Visit Website'}
                </a>
              </div>
            </div>
            <div class="footer">
              <p>
                ${isArabic 
                  ? `أنت تتلقى هذا البريد لأنك مشترك في النشرة البريدية لـ AI HUB`
                  : `You're receiving this email because you subscribed to AI HUB newsletter`
                }
              </p>
              <p>
                <a href="https://aihubnm.com" style="color: #667eea;">AI HUB</a> | 
                ${isArabic ? 'مركز الذكاء الاصطناعي' : 'AI Hub Center'}
              </p>
            </div>
          </body>
          </html>
        `,
      });
    });

    const results = await Promise.allSettled(emailPromises);
    const successCount = results.filter((r) => r.status === "fulfilled").length;
    const failureCount = results.filter((r) => r.status === "rejected").length;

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
