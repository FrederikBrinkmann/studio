import { consumeContactRateLimit } from '@/lib/contact-rate-limit';
import {
  ContactRelayConfigurationError,
  isContactRelayReady,
  sendContactToRelay,
} from '@/lib/contact-relay';

const MAX_BODY_BYTES = 16 * 1024;
const MAX_NAME_LENGTH = 120;
const MAX_COMPANY_LENGTH = 160;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

type ContactInput = {
  name: string;
  company: string;
  email: string;
  message: string;
  introCall?: boolean;
};

async function readJson(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    throw new RangeError();
  }

  if (!request.body) throw new SyntaxError();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new RangeError();
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

function isContactInput(value: unknown): value is ContactInput & { website?: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const input = value as Record<string, unknown>;
  return (
    typeof input.name === 'string' &&
    input.name.trim().length >= 2 &&
    input.name.length <= MAX_NAME_LENGTH &&
    typeof input.company === 'string' &&
    input.company.trim().length >= 2 &&
    input.company.length <= MAX_COMPANY_LENGTH &&
    typeof input.email === 'string' &&
    input.email.length <= MAX_EMAIL_LENGTH &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) &&
    typeof input.message === 'string' &&
    input.message.trim().length >= 10 &&
    input.message.length <= MAX_MESSAGE_LENGTH &&
    (input.introCall === undefined || typeof input.introCall === 'boolean') &&
    (input.website === undefined || typeof input.website === 'string')
  );
}

export async function GET() {
  const available = await isContactRelayReady();
  return Response.json(
    { available },
    {
      status: available ? 200 : 503,
      headers: { 'Cache-Control': 'no-store' },
    },
  );
}

export async function POST(request: Request) {
  const rateLimit = consumeContactRateLimit(request);
  if (!rateLimit.allowed) {
    return Response.json(
      { error: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await readJson(request);
  } catch (error) {
    const tooLarge = error instanceof RangeError;
    return Response.json(
      { error: tooLarge ? 'Die Anfrage ist zu groß.' : 'Ungültige Anfrage.' },
      { status: tooLarge ? 413 : 400 },
    );
  }

  if (!isContactInput(body)) {
    return Response.json({ error: 'Bitte prüfen Sie Ihre Angaben.' }, { status: 400 });
  }
  if (body.website?.trim()) {
    return Response.json({ error: 'Bitte prüfen Sie Ihre Angaben.' }, { status: 400 });
  }

  try {
    await sendContactToRelay({
      name: body.name,
      company: body.company,
      email: body.email,
      message: body.message,
      introCall: body.introCall ?? false,
    });
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof ContactRelayConfigurationError) {
      console.error('Contact relay is not configured.');
      return Response.json(
        { error: 'Das Kontaktformular ist vorübergehend nicht verfügbar.' },
        { status: 503 },
      );
    }
    console.error('Contact relay delivery failed.');
    return Response.json(
      { error: 'Die Nachricht konnte nicht übermittelt werden. Bitte versuchen Sie es später erneut.' },
      { status: 502 },
    );
  }
}
