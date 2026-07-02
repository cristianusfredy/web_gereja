import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/db'
import { PageHero } from '@/components/public/page-hero'
import { Reveal } from '@/components/public/reveal'
import { formatTanggal } from '@/lib/utils'
import { ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

const CAT_LABEL: Record<string, string> = { berita: 'Berita', renungan: 'Renungan', pengumuman: 'Pengumuman' }

export default async function BeritaPage({ searchParams }: { searchParams?: { kategori?: string } }) {
  const kategori = searchParams?.kategori
  const validCats = ['berita', 'renungan', 'pengumuman']
  const where: any = { status: 'published' }
  if (kategori && validCats.includes(kategori)) where.category = kategori

  const items = await prisma.news.findMany({ where, orderBy: { publishedAt: 'desc' } })

  const filters = [{ key: '', label: 'Semua' }, { key: 'berita', label: 'Berita' }, { key: 'renungan', label: 'Renungan' }, { key: 'pengumuman', label: 'Pengumuman' }]

  return (
    <div>
      <PageHero title="Berita &amp;" highlight="Renungan" subtitle="Kabar terkini, pengumuman, dan refleksi rohani dari komunitas Gereja St. Fransiskus Xaverius." />

      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = (kategori ?? '') === f.key
            return (
              <Link
                key={f.key}
                href={f.key ? `/berita?kategori=${f.key}` : '/berita'}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${active ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]' : 'bg-secondary text-secondary-foreground hover:bg-secondary/70'}`}
              >
                {f.label}
              </Link>
            )
          })}
        </div>

        {items.length === 0 ? (
          <p className="mt-10 rounded-lg bg-secondary/50 p-8 text-center text-muted-foreground">Belum ada konten pada kategori ini.</p>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((b, i) => (
              <Reveal key={b.id} delay={(i % 3) * 0.08}>
                <Link href={`/berita/${b.slug}`} className="group block h-full overflow-hidden rounded-lg bg-card shadow-[var(--shadow-sm)] transition-all duration-normal hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
                  <div className="relative aspect-video bg-muted overflow-hidden">
                    {b.imageUrl && <Image src={b.imageUrl} alt={b.title} fill className="object-cover transition-transform duration-slow group-hover:scale-105" />}
                    <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">{CAT_LABEL[b.category] ?? b.category}</span>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-muted-foreground">{formatTanggal(b.publishedAt)}</p>
                    <h3 className="mt-2 font-serif-display text-lg font-semibold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">{b.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{b.excerpt}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">Baca <ArrowRight className="h-4 w-4" /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
