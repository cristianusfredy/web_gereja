import { prisma } from '@/lib/db'
import { PesanManager } from '@/components/admin/pesan-manager'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }).catch(() => [])
  const items = (rows ?? []).map((r) => ({ id: r.id, name: r.name, email: r.email, subject: r.subject, message: r.message, status: r.status, createdAt: r.createdAt.toISOString() }))
  return <PesanManager items={items} />
}
