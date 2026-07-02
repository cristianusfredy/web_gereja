import { prisma } from '@/lib/db'
import { PageHero } from '@/components/public/page-hero'
import { OmkList } from '@/components/public/omk-list'

export const dynamic = 'force-dynamic'

export default async function OmkPage() {
  const now = new Date()
  const raw = await prisma.omkEvent.findMany({
    where: { status: 'published' },
    orderBy: { eventDate: 'asc' },
    include: { _count: { select: { rsvps: true } } },
  })
  const events = raw.map((e) => ({
    id: e.id, title: e.title, description: e.description,
    eventDate: e.eventDate.toISOString(), location: e.location,
    registrationDeadline: e.registrationDeadline?.toISOString() ?? null,
    capacity: e.capacity, imageUrl: e.imageUrl, rsvpCount: e._count.rsvps,
  }))

  return (
    <div>
      <PageHero title="Orang Muda" highlight="Katolik" subtitle="Wadah komunitas kaum muda untuk bertumbuh dalam iman, persaudaraan, dan pelayanan. Mari bergabung!" />
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12">
        <OmkList events={events} />
      </section>
    </div>
  )
}
