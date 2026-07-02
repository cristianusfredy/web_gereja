import { prisma } from '@/lib/db'
import { PageHero } from '@/components/public/page-hero'
import { Reveal } from '@/components/public/reveal'
import { formatTanggal, formatJam } from '@/lib/utils'
import { CalendarDays, MapPin, UserRound, Clock, Repeat } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function JadwalPage() {
  const now = new Date()
  const [mendatang, rutin] = await Promise.all([
    prisma.massSchedule.findMany({ where: { scheduleDatetime: { gte: now } }, orderBy: { scheduleDatetime: 'asc' } }),
    prisma.massSchedule.findMany({ where: { isRecurring: true }, orderBy: { scheduleDatetime: 'asc' } }),
  ])

  return (
    <div>
      <PageHero title="Jadwal" highlight="Misa" subtitle="Informasi jadwal Perayaan Ekaristi dan ibadat di Gereja St. Fransiskus Xaverius Negeri Mertani." />

      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16">
        <h2 className="font-serif-display text-2xl font-bold tracking-tight text-foreground">Jadwal Mendatang</h2>
        <p className="mt-2 text-muted-foreground">Perayaan Ekaristi dan ibadat yang akan datang.</p>

        {mendatang.length === 0 ? (
          <p className="mt-8 rounded-lg bg-secondary/50 p-8 text-center text-muted-foreground">Belum ada jadwal mendatang.</p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {mendatang.map((j, i) => (
              <Reveal key={j.id} delay={i * 0.06}>
                <div className="flex h-full gap-4 rounded-lg bg-card p-5 shadow-[var(--shadow-sm)] transition-all duration-normal hover:-translate-y-1 hover:shadow-[var(--shadow-md)]">
                  <div className="flex flex-col items-center justify-center rounded-md bg-primary/10 px-4 py-3 text-center shrink-0">
                    <span className="font-mono text-2xl font-bold text-primary">{formatJam(j.scheduleDatetime)}</span>
                    <span className="text-xs text-muted-foreground">WIB</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif-display text-lg font-semibold text-foreground">{j.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" />{formatTanggal(j.scheduleDatetime, true)}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{j.location}</p>
                    {j.presider && <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><UserRound className="h-3.5 w-3.5" />{j.presider}</p>}
                    {j.notes && <p className="mt-2 text-sm text-foreground/80">{j.notes}</p>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {rutin.length > 0 && (
        <section className="bg-secondary/40">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16">
            <h2 className="font-serif-display text-2xl font-bold tracking-tight text-foreground">Jadwal Rutin Mingguan</h2>
            <p className="mt-2 text-muted-foreground">Jadwal misa yang berulang setiap minggu.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rutin.map((j, i) => (
                <Reveal key={j.id} delay={i * 0.05}>
                  <div className="rounded-lg bg-card p-5 shadow-[var(--shadow-sm)]">
                    <div className="flex items-center gap-2 text-accent"><Repeat className="h-4 w-4" /><span className="text-sm font-semibold">{j.recurringDay ?? 'Mingguan'}</span></div>
                    <h3 className="mt-2 font-serif-display text-lg font-semibold text-foreground">{j.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="h-3.5 w-3.5" />{formatJam(j.scheduleDatetime)} WIB</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{j.location}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
