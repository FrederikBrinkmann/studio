import nodemailer from 'nodemailer';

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

export async function POST(request: Request) {
  try {
    const { name, company, email, message, introCall } = await request.json();

    // Validierung
    if (![name, company, email, message].every(
      (value) => typeof value === 'string' && value.trim()
    ) || (introCall !== undefined && typeof introCall !== 'boolean')) {
      return Response.json(
        { error: 'Alle Felder sind erforderlich' },
        { status: 400 }
      );
    }

    const port = parseInt(process.env.SMTP_PORT || '25', 10);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Empfänger aus ENV
    const recipients = [
      process.env.RECIPIENT_EMAIL_1,
      process.env.RECIPIENT_EMAIL_2,
    ].filter(Boolean);

    // Email versendet
    await transporter.sendMail({
      from: process.env.SMTP_USER,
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

    return Response.json({
      success: true,
      message: 'Email erfolgreich versendet',
    });
  } catch (error) {
    console.error('Mail-Fehler:', error);
    return Response.json(
      { error: 'Fehler beim Versenden der Email' },
      { status: 500 }
    );
  }
}
