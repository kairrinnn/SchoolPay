import { prisma } from '@/lib/db'

interface AuditLogParams {
  schoolId: string
  userId: string
  action: string
  entityId: string
  details?: Record<string, unknown>
}

export async function logAudit({ schoolId, userId, action, entityId, details }: AuditLogParams) {
  try {
    await prisma.auditLog.create({
      data: { schoolId, userId, action, entityId, details: details as any },
    })
  } catch (err) {
    console.error('[audit] Failed to write audit log:', action, entityId, err)
  }
}
