import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/db'
import { getKasSummary } from '@/lib/queries'
import { Hero } from '@/components/public/hero'
import { Reveal } from '@/components/public/reveal'
import { CountUp } from '@/components/public/count-up'
import { formatRupiah, formatTanggal, formatJam } from '@/lib/utils'
import {
  CalendarDays, MapPin, UserRound, Megaphone, Wallet, ShieldCheck,
  ArrowRight, Users, Image as ImageIcon, Newspaper, TrendingUp, TrendingDown,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

const CAT_LABEL: Record<string, string> = { berita: 'Berita', renungan: 'Renungan', pengumuman: 'Pengumuman' }

export default async function HomePage() {
  const now = new Date()
  const [jadwalTerdekat, pengumuman, kas, latestBerita, omkEvents, galeri, counts] = await Promise.all([
    prisma.massSchedule.findMany({ where: { scheduleDatetime: { gte: now } }, orderBy: { scheduleDatetime: 'asc' }, take: 1 }),
    prisma.news.findFirst({ where: { status: 'published', category: 'pengumuman' }, orderBy: { publishedAt: 'desc' } }),
    getKasSummary(),
    prisma.news.findMany({ where: { status: 'published' }, orderBy: { publishedAt: 'desc' }, take: 3 }),
    prisma.omkEvent.findMany({ where: { status: 'published', eventDate: { gte: now } }, orderBy: { eventDate: 'asc' }, take: 3 }),
    prisma.galleryItem.findMany({ orderBy: { createdAt: 'desc' }, take: 6 }),
    Promise.all([
      prisma.news.count({ where: { status: 'published' } }),
      prisma.omkEvent.count({ where: { status: 'published' } }),
      prisma.galleryItem.count(),
      prisma.massSchedule.count(),
    ]),
  ])

  const jadwal = jadwalTerdekat?.[0]
  const [countBerita, countOmk, countGaleri, countJadwal] = counts

  return (
    <div>
      <Hero />

      {/* Kartu Informasi Utama */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 -mt-16 relative z-10">
        <div className="grid gap-5 md:grid-cols-3">
          {/* Jadwal */}
          <Reveal delay={0}>
            <div className="h-full rounded-lg bg-card p-6 shadow-[var(--shadow-lg)] transition-all duration-normal hover:-translate-y-1">
              <div className="flex items-center gap-2 text-primary">
                <CalendarDays className="h-5 w-5" />
                <h3 className="font-serif-display text-lg font-semibold text-foreground">Jadwal Misa Terdekat</h3>
              </div>
              {jadwal ? (
                <div className="mt-4 space-y-2">
                  <p className="font-mono text-3xl font-bold text-foreground">{formatJam(jadwal.scheduleDatetime)}</p>
                  <p className="text-sm text-muted-foreground">{formatTanggal(jadwal.scheduleDatetime, true)}</p>
                  <p className="text-sm font-medium text-foreground">{jadwal.title}</p>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{jadwal.location}</p>
                  {jadwal.presider && <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><UserRound className="h-3.5 w-3.5" />{jadwal.presider}</p>}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">Belum ada jadwal terdekat.</p>
              )}
              <Link href="/jadwal" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all">Lihat semua jadwal <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>

          {/* Pengumuman */}
          <Reveal delay={0.1}>
            <div className="h-full rounded-lg bg-primary p-6 text-primary-foreground shadow-[var(--shadow-lg)] transition-all duration-normal hover:-translate-y-1">
              <div className="flex items-center gap-2">
                <Megaphone className="h-5 w-5" />
                <h3 className="font-serif-display text-lg font-semibold">Pengumuman Penting</h3>
              </div>
              {pengumuman ? (
                <div className="mt-4">
                  <p className="font-serif-display text-xl font-bold leading-snug">{pengumuman.title}</p>
                  <p className="mt-2 text-sm text-primary-foreground/85 line-clamp-3">{pengumuman.excerpt ?? pengumuman.content}</p>
                  <Link href={`/berita`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:gap-2.5 transition-all">Baca selengkapnya <ArrowRight className="h-4 w-4" /></Link>
                </div>
              ) : (
                <p className="mt-4 text-sm text-primary-foreground/85">Belum ada pengumuman.</p>
              )}
            </div>
          </Reveal>

          {/* Ringkasan Kas */}
          <Reveal delay={0.2}>
            <div className="h-full rounded-lg bg-card p-6 shadow-[var(--shadow-lg)] transition-all duration-normal hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-accent">
                  <Wallet className="h-5 w-5" />
                  <h3 className="font-serif-display text-lg font-semibold text-foreground">Ringkasan Kas</h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent"><ShieldCheck className="h-3 w-3" /> Terverifikasi</span>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Saldo kas saat ini</p>
              <p className="font-mono text-2xl font-bold text-foreground"><CountUp value={kas.saldo} format="rupiah" /></p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-md bg-secondary/60 p-3">
                  <p className="flex items-center gap-1 text-xs text-muted-foreground"><TrendingUp className="h-3 w-3 text-accent" /> Pemasukan</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-foreground">{formatRupiah(kas.pemasukan)}</p>
                </div>
                <div className="rounded-md bg-secondary/60 p-3">
                  <p className="flex items-center gap-1 text-xs text-muted-foreground"><TrendingDown className="h-3 w-3 text-destructive" /> Pengeluaran</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-foreground">{formatRupiah(kas.pengeluaran)}</p>
                </div>
              </div>
              <Link href="/laporan-kas" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:gap-2.5 transition-all">Lihat laporan lengkap <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Statistik */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {[
            { icon: Newspaper, label: 'Berita & Renungan', value: countBerita },
            { icon: Users, label: 'Kegiatan OMK', value: countOmk },
            { icon: ImageIcon, label: 'Foto Galeri', value: countGaleri },
            { icon: CalendarDays, label: 'Jadwal Misa', value: countJadwal },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="rounded-lg bg-card p-6 text-center shadow-[var(--shadow-sm)] transition-all duration-normal hover:shadow-[var(--shadow-md)]">
                <s.icon className="mx-auto h-7 w-7 text-primary" />
                <p className="mt-3 font-mono text-3xl font-bold text-foreground"><CountUp value={s.value} /></p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Berita Terbaru */}
      <section className="bg-secondary/40">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-serif-display text-3xl font-bold tracking-tight text-foreground">Berita &amp; Renungan</h2>
                <p className="mt-2 text-muted-foreground">Kabar terkini dan refleksi rohani dari komunitas kita.</p>
              </div>
              <Link href="/berita" className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all">Semua <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {latestBerita?.map((b, i) => (
              <Reveal key={b.id} delay={i * 0.1}>
                <Link href={`/berita/${b.slug}`} className="group block h-full overflow-hidden rounded-lg bg-card shadow-[var(--shadow-sm)] transition-all duration-normal hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
                  <div className="relative aspect-video bg-muted overflow-hidden">
                    {b.imageUrl && <Image src={b.imageUrl} alt={b.title} fill className="object-cover transition-transform duration-slow group-hover:scale-105" />}
                    <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">{CAT_LABEL[b.category] ?? b.category}</span>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-muted-foreground">{formatTanggal(b.publishedAt)}</p>
                    <h3 className="mt-2 font-serif-display text-lg font-semibold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">{b.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{b.excerpt}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* OMK */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif-display text-3xl font-bold tracking-tight text-foreground">Agenda OMK</h2>
              <p className="mt-2 text-muted-foreground">Kegiatan Orang Muda Katolik — mari bergabung dan bertumbuh bersama.</p>
            </div>
            <Link href="/omk" className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all">Semua <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {omkEvents?.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.1}>
              <Link href="/omk" className="group block h-full overflow-hidden rounded-lg bg-card shadow-[var(--shadow-sm)] transition-all duration-normal hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
                <div className="relative aspect-video bg-muted overflow-hidden">
                  {e.imageUrl && <Image src={e.imageUrl} alt={e.title} fill className="object-cover transition-transform duration-slow group-hover:scale-105" />}
                </div>
                <div className="p-5">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-accent"><CalendarDays className="h-3.5 w-3.5" />{formatTanggal(e.eventDate, true)}</p>
                  <h3 className="mt-2 font-serif-display text-lg font-semibold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">{e.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{e.description}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Galeri */}
      <section className="bg-secondary/40">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-serif-display text-3xl font-bold tracking-tight text-foreground">Galeri Kegiatan</h2>
                <p className="mt-2 text-muted-foreground">Momen kebersamaan umat dalam berbagai kegiatan gereja.</p>
              </div>
              <Link href="/galeri" className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all">Semua <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
            {galeri?.map((g, i) => (
              <Reveal key={g.id} delay={i * 0.06}>
                <div className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted shadow-[var(--shadow-sm)]">
                  <Image src={g.cloudStoragePath} alt={g.title} fill className="object-cover transition-transform duration-slow group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-normal" />
                  <p className="absolute bottom-3 left-3 right-3 text-sm font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity duration-normal">{g.title}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20">
        <Reveal>
          <div className="rounded-lg bg-accent px-8 py-14 text-center text-accent-foreground shadow-[var(--shadow-lg)]">
            <h2 className="font-serif-display text-3xl font-bold tracking-tight">Ada permohonan doa atau pertanyaan?</h2>
            <p className="mx-auto mt-3 max-w-xl text-accent-foreground/85">Kami siap mendengarkan. Sampaikan pesan, pertanyaan, atau permohonan doa Anda kepada kami.</p>
            <Link href="/kontak" className="mt-7 inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-md)] transition-all hover:opacity-90">Hubungi Kami <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
