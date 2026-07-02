import { prisma } from './db'

export async function writeAudit(params: {
  entityType: string
  entityId?: string | null
  action: 'create' | 'update' | 'delete' | 'review'
  performedById?: string | null
  details?: any
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        action: params.action,
        performedById: params.performedById ?? null,
        details: params.details ? JSON.stringify(params.details) : null,
      },
    })
  } catch (e) {
    console.error('Gagal menulis audit log:', e)
  }
}
