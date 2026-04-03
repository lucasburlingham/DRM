import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashToken } from '@/lib/crypto';
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { token, invite } = body as { token?: string; invite?: string };

  if (invite) {
    const tokenHash = hashToken(invite);
    const inviteRecord = await db.invite.findUnique({ where: { tokenHash } });

    if (!inviteRecord || inviteRecord.used || inviteRecord.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Invalid or expired invite' }, { status: 401 });
    }

    const whereClause = [];
    if (inviteRecord.email) whereClause.push({ email: inviteRecord.email });
    if (inviteRecord.phone) whereClause.push({ phone: inviteRecord.phone });

    let user = whereClause.length > 0
      ? await db.user.findFirst({ where: { OR: whereClause } })
      : null;

    if (!user) {
      user = await db.user.create({
        data: {
          email: inviteRecord.email,
          phone: inviteRecord.phone,
          role: inviteRecord.role,
          active: true,
        },
      });
    }

    await db.invite.update({ where: { id: inviteRecord.id }, data: { used: true } });

    const sessionToken = await createSession({
      userId: user.id,
      role: user.role,
      email: user.email ?? undefined,
      phone: user.phone ?? undefined,
    });

    await logAudit(user.id, 'USER_LOGIN');

    const response = NextResponse.json({ success: true, role: user.role });
    response.cookies.set(SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_MAX_AGE,
      path: '/',
    });
    return response;
  }

  if (!token) {
    return NextResponse.json({ error: 'Token required' }, { status: 400 });
  }

  const tokenHash = hashToken(token);
  const magicLink = await db.magicLink.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!magicLink || magicLink.used || magicLink.expiresAt < new Date()) {
    return NextResponse.json({ error: 'Invalid or expired link' }, { status: 401 });
  }

  if (!magicLink.user.active) {
    return NextResponse.json({ error: 'Account is inactive' }, { status: 401 });
  }

  await db.magicLink.update({ where: { id: magicLink.id }, data: { used: true } });

  const sessionToken = await createSession({
    userId: magicLink.user.id,
    role: magicLink.user.role,
    email: magicLink.user.email ?? undefined,
    phone: magicLink.user.phone ?? undefined,
  });

  await logAudit(magicLink.user.id, 'USER_LOGIN');

  const response = NextResponse.json({ success: true, role: magicLink.user.role });
  response.cookies.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });
  return response;
}
