import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { name, company, email, message } = await request.json();

    // Validierung
    if (!name || !company || !email || !message) {
      return Response.json(
        { error: 'Alle Felder sind erforderlich' },
        { status: 400 }
      );
    }

    // Credentials aus Umgebungsvariablen laden
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpUser || !smtpPass) {
      console.error('SMTP_USER oder SMTP_PASS nicht gesetzt');
      return Response.json(
        { error: 'Serverkonfiguration fehlerhaft' },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.ionos.com',
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Empfänger aus ENV
    const recipients = [
      process.env.RECIPIENT_EMAIL_1,
      process.env.RECIPIENT_EMAIL_2,
    ].filter(Boolean);

    if (recipients.length === 0) {
      console.error('Keine Empfänger konfiguriert');
      return Response.json(
        { error: 'Keine Empfänger konfiguriert' },
        { status: 500 }
      );
    }

    // Email versenden
    await transporter.sendMail({
      from: smtpUser,                        // ✅ jetzt ein String
      to: recipients.join(', '),
      subject: `Neue Anfrage von ${name} - ${company}`,
      html: `
        <h2>Neue Kontaktanfrage</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Unternehmen:</strong> ${company}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Nachricht:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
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
