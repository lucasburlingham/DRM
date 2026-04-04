import twilio from 'twilio';

export async function sendMagicLinkSms(to: string, link: string): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !from) {
    throw new Error('Twilio credentials not configured');
  }

  const client = twilio(accountSid, authToken);
  await client.messages.create({
    body: `Your DRM login link (expires in 15 min): ${link}`,
    from,
    to,
  });
}

export async function sendInviteSms(to: string, link: string, role: string): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !from) {
    throw new Error('Twilio credentials not configured');
  }

  const client = twilio(accountSid, authToken);
  await client.messages.create({
    body: `You have been invited to DRM as ${role}. Accept here: ${link}`,
    from,
    to,
  });
}
