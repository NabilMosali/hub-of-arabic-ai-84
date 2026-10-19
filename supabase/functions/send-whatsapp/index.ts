// Edge function: receives the in-site contact form and delivers the message
// directly to the AI HUB owner's WhatsApp (Business API) — no new tab needed.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/whatsapp';
const OWNER_NUMBER = '967770336665';
const TEMPLATE_NAME = 'contact_inquiry';
const TEMPLATE_LANG = 'ar';

const TOPIC_AR: Record<string, string> = {
  general: 'استفسار عام',
  training: 'دورة تدريبية',
  consulting: 'استشارة',
  automation: 'أتمتة ووكلاء ذكاء اصطناعي',
  services: 'خدمة من خدمات المركز',
  partnership: 'شراكة أو تعاون',
};

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const sanitize = (value: unknown, max: number): string =>
  typeof value === 'string'
    ? value.replace(CONTROL_CHARS, '').replace(/\r\n?/g, '\n').trim().slice(0, max)
    : '';

interface Payload {
  fullName: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
  pageUrl: string;
  pageTitle: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let raw: Record<string, unknown>;
  try {
    raw = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const payload: Payload = {
    fullName: sanitize(raw.fullName, 100),
    phone: sanitize(raw.phone, 20),
    email: sanitize(raw.email, 255),
    topic: sanitize(raw.topic, 40),
    message: sanitize(raw.message, 800),
    pageUrl: sanitize(raw.pageUrl, 500),
    pageTitle: sanitize(raw.pageTitle, 200),
  };

  const errors: string[] = [];
  if (payload.fullName.length < 2) errors.push('fullName');
  if (payload.message.length < 5) errors.push('message');
  if (!TOPIC_AR[payload.topic]) errors.push('topic');
  if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) errors.push('email');
  if (payload.phone && !/^[+0-9\s-]+$/.test(payload.phone)) errors.push('phone');
  if (errors.length > 0) {
    return new Response(JSON.stringify({ error: 'Validation failed', fields: errors }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const topicAr = TOPIC_AR[payload.topic];
  const parameters = [
    { type: 'text', text: payload.fullName },
    { type: 'text', text: payload.phone || payload.email || 'لم يذكر رقم تواصل' },
    { type: 'text', text: topicAr },
    { type: 'text', text: payload.message },
    { type: 'text', text: payload.pageUrl || 'https://hub-of-arabic-ai-84.lovable.app' },
  ];

  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  const WHATSAPP_API_KEY = Deno.env.get('WHATSAPP_API_KEY');
  if (!LOVABLE_API_KEY || !WHATSAPP_API_KEY) {
    console.error('send-whatsapp: missing gateway credentials');
    return new Response(JSON.stringify({ error: 'WhatsApp is not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const response = await fetch(`${GATEWAY_URL}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'X-Connection-Api-Key': WHATSAPP_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: OWNER_NUMBER,
        type: 'template',
        template: {
          name: TEMPLATE_NAME,
          language: { code: TEMPLATE_LANG },
          components: [{ type: 'body', parameters }],
        },
      }),
    });

    const bodyText = await response.text();
    if (!response.ok) {
      console.error(`WhatsApp send failed [${response.status}]: ${bodyText}`);
      return new Response(
        JSON.stringify({ error: 'WhatsApp send failed', status: response.status, details: bodyText }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    let body: { messages?: { id: string }[]; error?: unknown } = {};
    try {
      body = JSON.parse(bodyText);
    } catch {
      // keep empty body object
    }
    if (body.error) {
      console.error(`WhatsApp reported an error: ${bodyText}`);
      return new Response(
        JSON.stringify({ error: 'WhatsApp send failed', details: bodyText }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    return new Response(
      JSON.stringify({ success: true, whatsapp_message_id: body.messages?.[0]?.id ?? null }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('send-whatsapp unexpected failure:', err);
    return new Response(JSON.stringify({ error: 'Unexpected failure sending to WhatsApp' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
