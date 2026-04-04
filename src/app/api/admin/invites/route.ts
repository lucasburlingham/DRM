import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { hashToken } from '@/lib/crypto';
import { sendInviteEmail } from '@/lib/email';
import { sendInviteSms } from '@/lib/twilio';
import { logAudit } from '@/lib/audit';

const INVITE_TTL_MS = 24 * 60 * 60 * 1000;

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const { email, phone, role } = body as { email?: string; phone?: string; role?: string };

  if (!email && !phone) return NextResponse.json({ error: 'Email or phone required' }, { status: 400 });
  if (!role || !['ADMIN', 'DEACON', 'VIEW_ONLY'].includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  const token = randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);

  await db.invite.create({
    data: {
      email: email ?? null,
      phone: phone ?? null,
      role: role as 'ADMIN' | 'DEACON' | 'VIEW_ONLY',
      tokenHash,
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
      invitedById: session.userId,
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const link = `${baseUrl}/auth/verify?invite=${token}`;

  try {
    if (email) await sendInviteEmail(email, link, role);
    if (phone) await sendInviteSms(phone, link, role);
  } catch (err) {
    console.error('Failed to send invite:', err);
  }

  await logAudit(session.userId, 'USER_INVITED', undefined, `Invited ${email || phone} as ${role}`);

  return NextResponse.json({ success: true });
}

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const invites = await db.invite.findMany({
    orderBy: { createdAt: 'desc' },
    include: { invitedBy: { select: { email: true, phone: true } } },
  });

  return NextResponse.json(invites);
}
