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

function generateToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

interface SubscribeRequest {
  email: string;
  name?: string;
  language?: 'ar' | 'en';
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const url = new URL(req.url);
    
    // Handle confirmation (GET request with token)
    if (req.method === "GET" && url.searchParams.has("token")) {
      const token = url.searchParams.get("token");
      
      const { data: subscription, error: findError } = await supabase
        .from("newsletter_subscriptions")
        .select("*")
        .eq("confirmation_token", token)
        .maybeSingle();

      if (findError || !subscription) {
        return new Response(
          `<!DOCTYPE html>
          <html dir="rtl" lang="ar">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>خطأ في التأكيد</title>
            <style>
              body { font-family: 'Segoe UI', Tahoma, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
              .card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); text-align: center; max-width: 400px; }
              h1 { color: #ef4444; margin-bottom: 16px; }
              p { color: #6b7280; margin-bottom: 24px; }
              a { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 8px; }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>❌ رابط غير صالح</h1>
              <p>عذراً، رابط التأكيد غير صالح أو منتهي الصلاحية.</p>
              <a href="https://aihubnm.com">العودة للموقع</a>
            </div>
          </body>
          </html>`,
          { 
            status: 400, 
            headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } 
          }
        );
      }

      if (subscription.confirmed) {
        return new Response(
          `<!DOCTYPE html>
          <html dir="rtl" lang="ar">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>تم التأكيد مسبقاً</title>
            <style>
              body { font-family: 'Segoe UI', Tahoma, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
              .card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); text-align: center; max-width: 400px; }
              h1 { color: #22c55e; margin-bottom: 16px; }
              p { color: #6b7280; margin-bottom: 24px; }
              a { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 8px; }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>✓ أنت مشترك بالفعل!</h1>
              <p>اشتراكك في النشرة البريدية مؤكد مسبقاً.</p>
              <a href="https://aihubnm.com">زيارة الموقع</a>
            </div>
          </body>
          </html>`,
          { 
            status: 200, 
            headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } 
          }
        );
      }

      // Confirm the subscription
      const { error: updateError } = await supabase
        .from("newsletter_subscriptions")
        .update({ 
          confirmed: true, 
          confirmed_at: new Date().toISOString(),
          confirmation_token: null // Clear token after use
        })
        .eq("id", subscription.id);

      if (updateError) throw updateError;

      return new Response(
        `<!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>تم تأكيد الاشتراك</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
            .card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); text-align: center; max-width: 400px; }
            h1 { color: #22c55e; margin-bottom: 16px; }
            p { color: #6b7280; margin-bottom: 24px; }
            a { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 8px; }
            .celebration { font-size: 48px; margin-bottom: 16px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="celebration">🎉</div>
            <h1>تم تأكيد اشتراكك!</h1>
            <p>مرحباً بك في النشرة البريدية لـ AI HUB. ستصلك آخر الأخبار والتحديثات في عالم الذكاء الاصطناعي.</p>
            <a href="https://aihubnm.com">زيارة الموقع</a>
          </div>
        </body>
        </html>`,
        { 
          status: 200, 
          headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } 
        }
      );
    }

    // Handle new subscription (POST request)
    if (req.method === "POST") {
      const { email, name, language = 'ar' }: SubscribeRequest = await req.json();

      if (!email || !email.includes('@')) {
        return new Response(
          JSON.stringify({ error: "Invalid email address" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check if already subscribed
      const { data: existing } = await supabase
        .from("newsletter_subscriptions")
        .select("id, confirmed")
        .eq("email", email)
        .maybeSingle();

      if (existing) {
        if (existing.confirmed) {
          return new Response(
            JSON.stringify({ 
              success: true, 
              message: language === 'ar' ? "أنت مشترك بالفعل!" : "You're already subscribed!",
              alreadySubscribed: true 
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        // Resend confirmation email
      }

      const confirmationToken = generateToken();

      // Insert or update subscription
      if (existing) {
        await supabase
          .from("newsletter_subscriptions")
          .update({ confirmation_token: confirmationToken, name })
          .eq("id", existing.id);
      } else {
        const { error: insertError } = await supabase
          .from("newsletter_subscriptions")
          .insert({
            email,
            name,
            confirmation_token: confirmationToken,
            confirmed: false,
            is_active: true
          });

        if (insertError) throw insertError;
      }

      // Send confirmation email
      const confirmUrl = `${supabaseUrl}/functions/v1/newsletter-subscribe?token=${confirmationToken}`;
      
      const isArabic = language === 'ar';
      const emailResponse = await resend.emails.send({
        from: "AI HUB <onboarding@resend.dev>",
        to: [email],
        subject: isArabic ? "تأكيد اشتراكك في النشرة البريدية - AI HUB" : "Confirm your subscription - AI HUB",
        html: `
          <!DOCTYPE html>
          <html dir="${isArabic ? 'rtl' : 'ltr'}" lang="${isArabic ? 'ar' : 'en'}">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: ${isArabic ? "'Tahoma', 'Arial', sans-serif" : "'Segoe UI', 'Arial', sans-serif"}; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; direction: ${isArabic ? 'rtl' : 'ltr'}; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; padding: 16px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white !important; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
              .footer { text-align: center; margin-top: 20px; padding: 20px; color: #6b7280; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${isArabic ? '🎉 مرحباً بك في AI HUB!' : '🎉 Welcome to AI HUB!'}</h1>
            </div>
            <div class="content">
              <p>${isArabic 
                ? `مرحباً ${name || ''}،<br><br>شكراً لاهتمامك بالانضمام إلى النشرة البريدية لمركز الذكاء الاصطناعي AI HUB.<br><br>لتأكيد اشتراكك، يرجى الضغط على الزر أدناه:`
                : `Hello ${name || ''},<br><br>Thank you for your interest in joining the AI HUB newsletter.<br><br>To confirm your subscription, please click the button below:`
              }</p>
              <div style="text-align: center;">
                <a href="${confirmUrl}" class="button">
                  ${isArabic ? '✓ تأكيد الاشتراك' : '✓ Confirm Subscription'}
                </a>
              </div>
              <p style="color: #6b7280; font-size: 14px;">
                ${isArabic 
                  ? 'إذا لم تطلب هذا الاشتراك، يمكنك تجاهل هذا البريد بأمان.'
                  : "If you didn't request this subscription, you can safely ignore this email."
                }
              </p>
            </div>
            <div class="footer">
              <p>
                <a href="https://aihubnm.com" style="color: #667eea;">AI HUB</a> | 
                ${isArabic ? 'مركز الذكاء الاصطناعي' : 'AI Hub Center'}
              </p>
            </div>
          </body>
          </html>
        `,
      });

      console.log("Confirmation email sent:", emailResponse);

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: isArabic 
            ? "تم إرسال رابط التأكيد إلى بريدك الإلكتروني. يرجى التحقق من صندوق الوارد." 
            : "Confirmation link sent to your email. Please check your inbox.",
          requiresConfirmation: true
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in newsletter-subscribe function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);