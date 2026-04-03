import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { db } from '@/lib/db';
import { hashToken } from '@/lib/crypto';
import { sendMagicLinkEmail } from '@/lib/email';
import { sendMagicLinkSms } from '@/lib/twilio';
import { checkRateLimit } from '@/lib/rate-limit';

const LINK_TTL_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown';

  const ipLimit = checkRateLimit(`ip:${ip}`, 5, LINK_TTL_MS);
  if (!ipLimit.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const { email, phone } = body as { email?: string; phone?: string };

  if (!email && !phone) {
    return NextResponse.json({ error: 'Email or phone required' }, { status: 400 });
  }

  const identifier = email || phone!;

  const identityLimit = checkRateLimit(`identity:${identifier}`, 3, LINK_TTL_MS);
  if (!identityLimit.allowed) {
    return NextResponse.json({ error: 'Too many requests for this identity' }, { status: 429 });
  }

  const user = await db.user.findFirst({
    where: {
      active: true,
      ...(email ? { email } : { phone }),
    },
  });

  if (!user) {
    return NextResponse.json({ message: 'If your account exists, a login link has been sent.' });
  }

  const token = randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);

  await db.magicLink.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt: new Date(Date.now() + LINK_TTL_MS),
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const link = `${baseUrl}/auth/verify?token=${token}`;

  try {
    if (email) {
      await sendMagicLinkEmail(email, link);
    }
    if (phone) {
      await sendMagicLinkSms(phone, link);
    }
  } catch (err) {
    console.error('Failed to send magic link:', err);
  }

  return NextResponse.json({ message: 'If your account exists, a login link has been sent.' });
}
