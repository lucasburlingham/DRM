import nodemailer from 'nodemailer';

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendMagicLinkEmail(to: string, link: string): Promise<void> {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'DRM App <noreply@example.com>',
    to,
    subject: 'Your DRM login link',
    text: `Click this link to log in (expires in 15 minutes):\n\n${link}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <h2>DRM Login</h2>
      <p>Click the button below to log in. This link expires in 15 minutes.</p>
      <a href="${link}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;border-radius:6px;text-decoration:none;font-weight:bold;">Log In</a>
      <p style="color:#666;font-size:12px;">If you did not request this, you can safely ignore this email.</p>
    `,
  });
}

export async function sendInviteEmail(to: string, link: string, role: string): Promise<void> {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'DRM App <noreply@example.com>',
    to,
    subject: 'You have been invited to DRM',
    text: `You have been invited to access DRM as ${role}.\n\nClick this link to create your account (expires in 24 hours):\n\n${link}`,
    html: `
      <h2>You're Invited to DRM</h2>
      <p>You have been invited to access the Deacon Records Manager as <strong>${role}</strong>.</p>
      <a href="${link}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;border-radius:6px;text-decoration:none;font-weight:bold;">Accept Invitation</a>
      <p style="color:#666;font-size:12px;">This link expires in 24 hours.</p>
    `,
  });
}
