import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { generateDek, encryptDek, encryptField } from '@/lib/crypto';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') ?? '';

  const congregants = await db.congregant.findMany({
    where: q
      ? {
          OR: [
            { firstName: { contains: q, mode: 'insensitive' } },
            { lastName: { contains: q, mode: 'insensitive' } },
            { preferredName: { contains: q, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      preferredName: true,
      phone: true,
      email: true,
      memberStatus: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(congregants);
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.role === 'VIEW_ONLY') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => ({}));

  const dek = generateDek();
  const encryptedDek = encryptDek(dek);

  const congregant = await db.congregant.create({
    data: {
      firstName: body.firstName,
      lastName: body.lastName,
      preferredName: body.preferredName || null,
      dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
      address: body.address || null,
      phone: body.phone || null,
      altPhone: body.altPhone || null,
      email: body.email || null,
      preferredContact: body.preferredContact || null,
      memberStatus: body.memberStatus || null,
      encryptedDek,
      nextOfKinEncrypted: body.nextOfKin ? encryptField(body.nextOfKin, dek) : null,
      willLegalEncrypted: body.willLegal ? encryptField(body.willLegal, dek) : null,
      technologyEncrypted: body.technology ? encryptField(body.technology, dek) : null,
      homeSafetyEncrypted: body.homeSafety ? encryptField(body.homeSafety, dek) : null,
      churchCareEncrypted: body.churchCare ? encryptField(body.churchCare, dek) : null,
      notesEncrypted: body.notes ? encryptField(body.notes, dek) : null,
    },
  });

  await logAudit(session.userId, 'CONGREGANT_CREATED', congregant.id);

  return NextResponse.json({ id: congregant.id }, { status: 201 });
}
