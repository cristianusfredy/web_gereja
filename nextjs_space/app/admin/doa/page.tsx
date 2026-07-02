import { prisma } from '@/lib/db'
import { DoaManager } from '@/components/admin/doa-manager'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const rows = await prisma.prayerRequest.findMany({ orderBy: { createdAt: 'desc' } }).catch(() => [])
  const items = (rows ?? []).map((r) => ({ id: r.id, name: r.name, email: r.email, category: r.category, request: r.request, isAnonymous: r.isAnonymous, status: r.status, createdAt: r.createdAt.toISOString() }))
  return <DoaManager items={items} />
}
