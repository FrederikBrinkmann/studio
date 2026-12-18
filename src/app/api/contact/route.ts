import nodemailer from 'nodemailer';
import { z } from 'zod';

const address = z.string().email();

function smtpConfiguration() {
  const host = process.env.SMTP_HOST?.trim();
  const portValue = process.env.SMTP_PORT?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const recipient1 = process.env.RECIPIENT_EMAIL_1?.trim();
  const recipient2 = process.env.RECIPIENT_EMAIL_2?.trim();
  const port = Number(portValue);

  if (!host || !portValue || !/^\d+$/.test(portValue) ||
      !Number.isInteger(port) || port < 1 || port > 65535 ||
      !user || !address.safeParse(user).success || !pass?.trim() ||
      !recipient1 || !address.safeParse(recipient1).success ||
      (recipient2 && !address.safeParse(recipient2).success)) {
    throw new Error('Ungültige SMTP-Konfiguration');
  }

  return { host, port, user, pass, recipients: [recipient1, recipient2].filter((value): value is string => Boolean(value)) };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return character;
    }
  });
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Ungültige Anfrage' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Ungültige Anfrage' }, { status: 400 });
  }
  const { name, company, email, message, introCall } = body as Record<string, unknown>;

  if (!nonEmptyString(name) || !nonEmptyString(company) ||
      !nonEmptyString(email) || !nonEmptyString(message) ||
      (introCall !== undefined && typeof introCall !== 'boolean')) {
    return Response.json(
      { error: 'Alle Felder sind erforderlich' },
      { status: 400 }
    );
  }

  try {
    const { host, port, user, pass, recipients } = smtpConfiguration();
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: true,
      tls: { rejectUnauthorized: true },
      auth: {
        user,
        pass,
      },
    });

    const result = await transporter.sendMail({
      from: user,
      to: recipients.join(', '),
      subject: `Neue Anfrage von ${name} - ${company}`,
      html: `
        <h2>Neue Kontaktanfrage</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Unternehmen:</strong> ${escapeHtml(company)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Intro-Call gewünscht:</strong> ${introCall ? 'Ja' : 'Nein'}</p>
        <p><strong>Nachricht:</strong></p>
        <p>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>
      `,
    });

    if (result.rejected.length > 0) {
      console.error('Mail-Fehler: Mindestens ein Empfänger wurde abgelehnt');
      return Response.json({ error: 'Fehler beim Versenden der Email' }, { status: 500 });
    }

    return Response.json({
      success: true,
      message: 'Email erfolgreich versendet',
    });
  } catch (error) {
    const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
    const knownCodes = ['EAUTH', 'ESOCKET', 'ETLS', 'ECONNECTION', 'ETIMEDOUT', 'EENVELOPE'];
    console.error('Mail-Fehler:', error instanceof Error && error.message === 'Ungültige SMTP-Konfiguration'
      ? 'Ungültige SMTP-Konfiguration'
      : typeof code === 'string' && knownCodes.includes(code) ? code : 'SMTP-Versand fehlgeschlagen');
    return Response.json(
      { error: 'Fehler beim Versenden der Email' },
      { status: 500 }
    );
  }
}
