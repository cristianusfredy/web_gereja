import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { Reveal } from '@/components/public/reveal'
import { formatTanggal } from '@/lib/utils'
import { ArrowLeft, CalendarDays } from 'lucide-react'

export const dynamic = 'force-dynamic'

const CAT_LABEL: Record<string, string> = { berita: 'Berita', renungan: 'Renungan', pengumuman: 'Pengumuman' }

export default async function BeritaDetail({ params }: { params: { slug: string } }) {
  const berita = await prisma.news.findUnique({ where: { slug: params?.slug ?? '' }, include: { author: true } })
  if (!berita || berita.status !== 'published') notFound()

  const lainnya = await prisma.news.findMany({
    where: { status: 'published', id: { not: berita.id } },
    orderBy: { publishedAt: 'desc' },
    take: 3,
  })

  return (
    <div>
      <article className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <Link href="/berita" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="h-4 w-4" /> Kembali ke Berita</Link>
        <span className="mt-6 inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">{CAT_LABEL[berita.category] ?? berita.category}</span>
        <h1 className="mt-4 font-serif-display text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-foreground text-balance">{berita.title}</h1>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4" />{formatTanggal(berita.publishedAt, true)}{berita.author?.name && <span>• {berita.author.name}</span>}</p>
        {berita.imageUrl && (
          <div className="relative mt-6 aspect-video overflow-hidden rounded-lg bg-muted shadow-[var(--shadow-md)]">
            <Image src={berita.imageUrl} alt={berita.title} fill className="object-cover" />
          </div>
        )}
        <div className="mt-8 space-y-4 text-lg leading-relaxed text-foreground/90">
          {(berita.content ?? '').split('\n').filter((p) => p.trim()).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>

      {lainnya.length > 0 && (
        <section className="bg-secondary/40">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16">
            <h2 className="font-serif-display text-2xl font-bold tracking-tight text-foreground">Lainnya</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {lainnya.map((b, i) => (
                <Reveal key={b.id} delay={i * 0.08}>
                  <Link href={`/berita/${b.slug}`} className="group block h-full overflow-hidden rounded-lg bg-card shadow-[var(--shadow-sm)] transition-all duration-normal hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
                    <div className="relative aspect-video bg-muted overflow-hidden">
                      {b.imageUrl && <Image src={b.imageUrl} alt={b.title} fill className="object-cover transition-transform duration-slow group-hover:scale-105" />}
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-muted-foreground">{formatTanggal(b.publishedAt)}</p>
                      <h3 className="mt-2 font-serif-display text-lg font-semibold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">{b.title}</h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
