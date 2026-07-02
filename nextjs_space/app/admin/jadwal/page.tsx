import { prisma } from '@/lib/db'
import { JadwalManager } from '@/components/admin/jadwal-manager'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const rows = await prisma.massSchedule.findMany({ orderBy: { scheduleDatetime: 'desc' } }).catch(() => [])
  const items = (rows ?? []).map((r) => ({ id: r.id, title: r.title, scheduleDatetime: r.scheduleDatetime.toISOString(), location: r.location, presider: r.presider, notes: r.notes, isRecurring: r.isRecurring, recurringDay: r.recurringDay }))
  return <JadwalManager items={items} />
}
