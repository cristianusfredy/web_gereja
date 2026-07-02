import { prisma } from '@/lib/db'
import { OmkManager } from '@/components/admin/omk-manager'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const rows = await prisma.omkEvent.findMany({ orderBy: { eventDate: 'desc' }, include: { _count: { select: { rsvps: true } } } }).catch(() => [])
  const items = (rows ?? []).map((r: any) => ({ id: r.id, title: r.title, description: r.description, eventDate: r.eventDate.toISOString(), location: r.location, imageUrl: r.imageUrl, capacity: r.capacity, status: r.status, rsvpCount: r?._count?.rsvps ?? 0 }))
  return <OmkManager items={items} />
}
