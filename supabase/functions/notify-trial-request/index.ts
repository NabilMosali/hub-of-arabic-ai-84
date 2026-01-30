import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TrialRequestNotification {
  businessName: string;
  businessType: string;
  email: string;
  phone: string;
  description?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { businessName, businessType, email, phone, description }: TrialRequestNotification = await req.json();

    // Send notification to admin
    const adminEmailResponse = await resend.emails.send({
      from: "AI HUB <notifications@aihubnm.com>",
      to: ["admin@aihubnm.com"], // Admin email
      subject: `🆕 طلب تجربة مجانية جديد من ${businessName}`,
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
              background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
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
            .info-row {
              display: flex;
              padding: 12px 0;
              border-bottom: 1px solid #e2e8f0;
            }
            .info-label {
              font-weight: bold;
              color: #64748b;
              min-width: 120px;
            }
            .info-value {
              color: #1a1a2e;
            }
            .cta-button {
              display: inline-block;
              background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
              color: white;
              padding: 14px 28px;
              border-radius: 8px;
              text-decoration: none;
              font-weight: bold;
              margin-top: 20px;
            }
            .footer {
              background: #f1f5f9;
              padding: 24px;
              text-align: center;
              font-size: 12px;
              color: #64748b;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 طلب تجربة مجانية جديد!</h1>
            </div>
            <div class="content">
              <p>وصل طلب جديد للتجربة المجانية. إليك التفاصيل:</p>
              
              <div class="info-row">
                <span class="info-label">اسم المؤسسة:</span>
                <span class="info-value">${businessName}</span>
              </div>
              
              <div class="info-row">
                <span class="info-label">نوع النشاط:</span>
                <span class="info-value">${businessType || 'غير محدد'}</span>
              </div>
              
              <div class="info-row">
                <span class="info-label">البريد الإلكتروني:</span>
                <span class="info-value"><a href="mailto:${email}">${email}</a></span>
              </div>
              
              <div class="info-row">
                <span class="info-label">رقم الهاتف:</span>
                <span class="info-value"><a href="tel:${phone}">${phone}</a></span>
              </div>
              
              ${description ? `
              <div class="info-row">
                <span class="info-label">الوصف:</span>
                <span class="info-value">${description}</span>
              </div>
              ` : ''}
              
              <div style="text-align: center;">
                <a href="https://aihubnm.com/admin" class="cta-button">
                  فتح لوحة التحكم
                </a>
              </div>
              
              <p style="margin-top: 24px; color: #64748b;">
                <strong>روابط سريعة:</strong><br>
                <a href="https://wa.me/${phone?.replace(/[^0-9]/g, '')}">💬 تواصل عبر واتساب</a> | 
                <a href="mailto:${email}">📧 إرسال بريد</a>
              </p>
            </div>
            <div class="footer">
              <p>هذا إشعار آلي من نظام AI HUB</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    // Send confirmation to the customer
    const customerEmailResponse = await resend.emails.send({
      from: "AI HUB <noreply@aihubnm.com>",
      to: [email],
      subject: "🎉 تم استلام طلب التجربة المجانية - AI HUB",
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
            .highlight {
              background: #f0f9ff;
              border-right: 4px solid #3b82f6;
              padding: 16px;
              border-radius: 8px;
              margin: 16px 0;
            }
            .steps {
              margin: 24px 0;
            }
            .step {
              display: flex;
              align-items: flex-start;
              margin-bottom: 16px;
            }
            .step-number {
              background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
              color: white;
              width: 32px;
              height: 32px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-left: 12px;
              font-weight: bold;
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
              <h1>مرحباً ${businessName}! 🎉</h1>
            </div>
            <div class="content">
              <p>شكراً لاهتمامك بخدمات AI HUB للأعمال!</p>
              
              <div class="highlight">
                <strong>تم استلام طلبك بنجاح ✅</strong><br>
                سيتواصل معك فريقنا خلال 24 ساعة لتفعيل تجربتك المجانية.
              </div>
              
              <h3>ماذا يحدث بعد ذلك؟</h3>
              <div class="steps">
                <div class="step">
                  <div class="step-number">1</div>
                  <div>سيتواصل معك أحد متخصصينا لفهم احتياجاتك</div>
                </div>
                <div class="step">
                  <div class="step-number">2</div>
                  <div>سنقوم بإعداد حسابك وربط صفحاتك الاجتماعية</div>
                </div>
                <div class="step">
                  <div class="step-number">3</div>
                  <div>ستحصل على تدريب مجاني على استخدام المنصة</div>
                </div>
              </div>
              
              <p>
                <strong>ما ستحصل عليه في التجربة المجانية:</strong>
              </p>
              <ul>
                <li>صفحة فيسبوك واحدة + حساب انستغرام</li>
                <li>50 تعليق تلقائي شهرياً</li>
                <li>20 رد خاص</li>
                <li>5 منشورات مجدولة</li>
                <li>دعم فني كامل</li>
              </ul>
              
              <p style="color: #64748b;">
                إذا كان لديك أي استفسار، لا تتردد في التواصل معنا عبر 
                <a href="mailto:support@aihubnm.com">support@aihubnm.com</a>
              </p>
            </div>
            <div class="footer">
              <p>AI HUB - مركز الذكاء الاصطناعي</p>
              <p><a href="https://aihubnm.com">زيارة الموقع</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Admin notification sent:", adminEmailResponse);
    console.log("Customer confirmation sent:", customerEmailResponse);

    return new Response(
      JSON.stringify({
        success: true,
        adminEmail: adminEmailResponse,
        customerEmail: customerEmailResponse,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in notify-trial-request function:", error);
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
