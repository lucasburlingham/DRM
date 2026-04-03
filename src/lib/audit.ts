import { db } from './db';

export type AuditAction =
  | 'USER_LOGIN'
  | 'USER_INVITED'
  | 'USER_DEACTIVATED'
  | 'USER_ROLE_CHANGED'
  | 'CONGREGANT_VIEWED'
  | 'CONGREGANT_CREATED'
  | 'CONGREGANT_UPDATED'
  | 'CONGREGANT_DELETED';

export async function logAudit(
  actorId: string,
  action: AuditAction,
  congregantId?: string,
  details?: string
): Promise<void> {
  await db.auditLog.create({
    data: {
      actorId,
      action,
      congregantId: congregantId ?? null,
      details: details ?? null,
    },
  });
}
