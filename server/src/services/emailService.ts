import nodemailer from 'nodemailer';
import { env } from '../env';
import { prisma } from '../prisma';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

async function send(
  to: string,
  subject: string,
  html: string,
  text: string,
  userId: string,
  type: string,
  eventId?: string,
): Promise<void> {
  try {
    await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, html, text });
    await prisma.emailLog.create({ data: { userId, eventId, type, status: 'sent' } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    await prisma.emailLog.create({ data: { userId, eventId, type, status: 'failed', errorMsg: msg } });
    throw err;
  }
}

export async function sendVerificationEmail(
  to: string,
  name: string,
  token: string,
  userId: string,
): Promise<void> {
  const url = `${env.CLIENT_URL}/auth/verify-email?token=${token}`;
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#1d4ed8">Welcome to Sports Management, ${name}!</h2>
      <p>Click the button below to verify your email address. Link expires in 24 hours.</p>
      <a href="${url}" style="display:inline-block;background:#1d4ed8;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600">Verify Email</a>
      <p style="color:#6b7280;margin-top:16px">Or copy this link: ${url}</p>
    </div>`;
  const text = `Verify your email: ${url}`;
  await send(to, 'Verify your email — Sports Management', html, text, userId, 'email_verify');
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  token: string,
  userId: string,
): Promise<void> {
  const url = `${env.CLIENT_URL}/auth/reset-password?token=${token}`;
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#1d4ed8">Password Reset Request</h2>
      <p>Hi ${name}, click below to reset your password. Link expires in 1 hour.</p>
      <a href="${url}" style="display:inline-block;background:#1d4ed8;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600">Reset Password</a>
      <p style="color:#6b7280;margin-top:16px">If you didn't request this, ignore this email.</p>
    </div>`;
  const text = `Reset your password: ${url}`;
  await send(to, 'Password Reset — Sports Management', html, text, userId, 'password_reset');
}

export async function sendRegistrationConfirmEmail(
  to: string,
  name: string,
  userId: string,
  eventId: string,
  eventTitle: string,
  sportName: string,
  venue: string,
  startDate: Date,
  registrationId: string,
  sportSlug: string,
): Promise<void> {
  const eventUrl = `${env.CLIENT_URL}/events`;
  const rulesUrl = `${env.CLIENT_URL}/rules#${sportSlug}`;
  const dateStr = startDate.toLocaleDateString('en-IN', { dateStyle: 'full' });
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#1d4ed8">Registration Confirmed!</h2>
      <p>Hi ${name}, you're registered for <strong>${eventTitle}</strong>.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <tr><td style="padding:8px;color:#6b7280;border-bottom:1px solid #e5e7eb">Sport</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${sportName}</td></tr>
        <tr><td style="padding:8px;color:#6b7280;border-bottom:1px solid #e5e7eb">Date</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${dateStr}</td></tr>
        <tr><td style="padding:8px;color:#6b7280;border-bottom:1px solid #e5e7eb">Venue</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${venue}</td></tr>
        <tr><td style="padding:8px;color:#6b7280">Registration ID</td><td style="padding:8px;font-family:monospace">${registrationId}</td></tr>
      </table>
      <a href="${rulesUrl}" style="display:inline-block;background:#059669;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;margin-right:8px">View Rules</a>
      <a href="${eventUrl}" style="display:inline-block;background:#1d4ed8;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none">All Events</a>
    </div>`;
  const text = `Registered for ${eventTitle} on ${dateStr} at ${venue}. Registration ID: ${registrationId}`;
  await send(to, `Registration Confirmed: ${eventTitle}`, html, text, userId, 'registration_confirm', eventId);
}

export async function sendEventUpdateEmail(
  to: string,
  name: string,
  userId: string,
  eventId: string,
  eventTitle: string,
  message: string,
): Promise<void> {
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#d97706">Event Update: ${eventTitle}</h2>
      <p>Hi ${name},</p>
      <p>${message}</p>
    </div>`;
  await send(to, `Update: ${eventTitle}`, html, message, userId, 'event_update', eventId);
}
