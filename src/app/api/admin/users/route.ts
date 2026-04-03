import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const users = await db.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, email: true, phone: true, role: true, active: true, createdAt: true },
  });

  return NextResponse.json(users);
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const { userId, role, active } = body as { userId: string; role?: string; active?: boolean };

  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

  const updateData: Record<string, unknown> = {};
  if (role !== undefined) updateData.role = role;
  if (active !== undefined) updateData.active = active;

  await db.user.update({ where: { id: userId }, data: updateData });

  if (active === false) {
    await logAudit(session.userId, 'USER_DEACTIVATED', undefined, `User ${userId}`);
  }
  if (role !== undefined) {
    await logAudit(session.userId, 'USER_ROLE_CHANGED', undefined, `User ${userId} -> ${role}`);
  }

  return NextResponse.json({ success: true });
}
