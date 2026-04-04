import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { decryptDek, decryptField, encryptField } from '@/lib/crypto';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const congregant = await db.congregant.findUnique({ where: { id } });
  if (!congregant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const dek = decryptDek(congregant.encryptedDek);

  const result = {
    id: congregant.id,
    createdAt: congregant.createdAt,
    updatedAt: congregant.updatedAt,
    firstName: congregant.firstName,
    lastName: congregant.lastName,
    preferredName: congregant.preferredName,
    dateOfBirth: congregant.dateOfBirth,
    address: congregant.address,
    phone: congregant.phone,
    altPhone: congregant.altPhone,
    email: congregant.email,
    preferredContact: congregant.preferredContact,
    memberStatus: congregant.memberStatus,
    nextOfKin: congregant.nextOfKinEncrypted ? decryptField(congregant.nextOfKinEncrypted, dek) : null,
    willLegal: congregant.willLegalEncrypted ? decryptField(congregant.willLegalEncrypted, dek) : null,
    technology: congregant.technologyEncrypted ? decryptField(congregant.technologyEncrypted, dek) : null,
    homeSafety: congregant.homeSafetyEncrypted ? decryptField(congregant.homeSafetyEncrypted, dek) : null,
    churchCare: congregant.churchCareEncrypted ? decryptField(congregant.churchCareEncrypted, dek) : null,
    notes: congregant.notesEncrypted ? decryptField(congregant.notesEncrypted, dek) : null,
  };

  await logAudit(session.userId, 'CONGREGANT_VIEWED', congregant.id);

  return NextResponse.json(result);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.role === 'VIEW_ONLY') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await params;
  const congregant = await db.congregant.findUnique({ where: { id } });
  if (!congregant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const dek = decryptDek(congregant.encryptedDek);

  await db.congregant.update({
    where: { id },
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
      nextOfKinEncrypted: body.nextOfKin ? encryptField(body.nextOfKin, dek) : null,
      willLegalEncrypted: body.willLegal ? encryptField(body.willLegal, dek) : null,
      technologyEncrypted: body.technology ? encryptField(body.technology, dek) : null,
      homeSafetyEncrypted: body.homeSafety ? encryptField(body.homeSafety, dek) : null,
      churchCareEncrypted: body.churchCare ? encryptField(body.churchCare, dek) : null,
      notesEncrypted: body.notes ? encryptField(body.notes, dek) : null,
    },
  });

  await logAudit(session.userId, 'CONGREGANT_UPDATED', id);

  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await params;
  const congregant = await db.congregant.findUnique({ where: { id } });
  if (!congregant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await logAudit(session.userId, 'CONGREGANT_DELETED', id, `Deleted: ${congregant.firstName} ${congregant.lastName}`);
  await db.congregant.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
