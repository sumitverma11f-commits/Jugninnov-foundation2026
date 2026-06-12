const nodemailer = require('nodemailer');
const { escapeHtml } = require('./validators');

// Initialize transporter once to reuse across requests for better performance
let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    console.warn('SMTP configuration is incomplete. Email services will be disabled.');
    return null;
  }

  try {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
    return transporter;
  } catch (error) {
    console.error('Failed to create nodemailer transporter:', error.message);
    return null;
  }
}

async function sendEmail({ to, subject, html }) {
  const transport = getTransporter();
  if (!transport) {
    console.warn('Email skipped: SMTP transporter not available.');
    return;
  }

  await transport.sendMail({
    from: `Jugni Innov Foundation <${process.env.SMTP_USER}>`,
    to,
    subject,
    html
  });
}

async function notifyContactSubmission(data) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.error('ADMIN_EMAIL is not configured in .env');
    return;
  }

  const firstName = escapeHtml(data.firstName);
  const lastName  = escapeHtml(data.lastName);
  const email     = escapeHtml(data.email);
  const phone     = escapeHtml(data.phone);
  const role      = escapeHtml(data.role);
  const message   = escapeHtml(data.message);

  try {
    // Email to admin
    await sendEmail({
      to: adminEmail,
      subject: 'New Contact Form Submission - Jugni Innov',
      html: `
        <h2 style="font-family: sans-serif;">New Contact Message</h2>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Name:</strong> ${firstName} ${lastName}</p>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Email:</strong> ${email}</p>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Phone:</strong> ${phone || 'Not provided'}</p>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Role:</strong> ${role}</p>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Message:</strong></p>
        <p style="background:#f5f5f5;padding:12px;border-radius:4px;font-family: monospace;white-space: pre-wrap;">${message}</p>
      `
    });

    // Confirmation email to the user
    await sendEmail({
      to: data.email,
      subject: 'We received your message - Jugni Innov Foundation',
      html: `
        <p style="font-family: sans-serif;">Hi ${firstName},</p>
        <p style="font-family: sans-serif;">Thank you for contacting Jugni Innov Foundation. We have received your message and our team will get back to you soon.</p>
        <p style="font-family: sans-serif;">Regards,<br>Jugni Innov Foundation</p>
      `
    });
  } catch (error) {
    console.error('Detailed error in notifyContactSubmission:', error.message);
    throw error;
  }
}

async function notifyVolunteerSubmission(data) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.error('ADMIN_EMAIL is not configured in .env');
    return;
  }

  const fullName       = escapeHtml(data.fullName);
  const email          = escapeHtml(data.email);
  const areaOfInterest = escapeHtml(data.areaOfInterest);
  const motivation     = escapeHtml(data.motivation);

  try {
    // Email to admin
    await sendEmail({
      to: adminEmail,
      subject: 'New Volunteer Application - Jugni Innov',
      html: `
        <h2 style="font-family: sans-serif;">New Volunteer Application</h2>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Name:</strong> ${fullName}</p>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Email:</strong> ${email}</p>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Area of Interest:</strong> ${areaOfInterest}</p>
        <p style="font-family: sans-serif;"><strong style="font-family: sans-serif;">Motivation:</strong></p>
        <p style="background:#f5f5f5;padding:12px;border-radius:4px;font-family: monospace;white-space: pre-wrap;">${motivation}</p>
      `
    });

    // Confirmation email to the applicant
    await sendEmail({
      to: data.email,
      subject: 'Volunteer application received - Jugni Innov Foundation',
      html: `
        <p style="font-family: sans-serif;">Hi ${fullName},</p>
        <p style="font-family: sans-serif;">Thank you for applying as a volunteer with Jugni Innov Foundation. We have received your application and will review it soon.</p>
        <p style="font-family: sans-serif;">Regards,<br>Jugni Innov Foundation</p>
      `
    });
  } catch (error) {
    console.error('Detailed error in notifyVolunteerSubmission:', error.message);
    throw error;
  }
}

module.exports = { notifyContactSubmission, notifyVolunteerSubmission };
