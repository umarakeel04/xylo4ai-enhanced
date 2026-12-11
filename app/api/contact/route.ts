import {
  CONTACT_EMAIL,
  CONTACT_SUBJECT,
  formatContactMessage,
  parseContactMessage,
  type ContactDelivery,
} from '../../contact';

const BODY_LIMIT = 16_384;
const REQUEST_ID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

function deliveryConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  return apiKey && from ? { apiKey, from } : null;
}

export function GET() {
  const delivery: ContactDelivery = deliveryConfig() ? 'direct' : 'draft';
  return Response.json({ delivery }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return Response.json({ error: 'Expected a JSON message.' }, { status: 415 });
  }
  if (Number(request.headers.get('content-length')) > BODY_LIMIT) {
    return Response.json({ error: 'The message is too long.' }, { status: 413 });
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > BODY_LIMIT) {
      return Response.json({ error: 'The message is too long.' }, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: 'Could not read the message.' }, { status: 400 });
  }

  const details = parseContactMessage(body);
  const requestId = request.headers.get('Idempotency-Key');
  if (!details || !requestId || !REQUEST_ID.test(requestId)) {
    return Response.json({ error: 'Check your name, email address, and message.' }, { status: 400 });
  }

  const config = deliveryConfig();
  if (!config) {
    return Response.json({ error: 'Online delivery is unavailable.' }, { status: 503 });
  }

  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': requestId,
      },
      body: JSON.stringify({
        from: config.from,
        to: [CONTACT_EMAIL],
        reply_to: details.email,
        subject: CONTACT_SUBJECT,
        text: formatContactMessage(details),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (result.ok) return Response.json({ sent: true });
  } catch {
    // The form preserves the message so the visitor can retry with the same request ID.
  }

  return Response.json({ error: 'We couldn’t confirm delivery. Please try again.' }, { status: 502 });
}
