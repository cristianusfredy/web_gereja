import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getKasSummary } from '@/lib/queries'
import { formatRupiah, formatTanggalJam } from '@/lib/utils'
import { ROLE_LABEL } from '@/lib/rbac'
import Link from 'next/link'
import { Newspaper, CalendarDays, Wallet, Clock, MessageSquare, HeartHandshake, Users2, ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role as string | undefined

  const [beritaCount, jadwalCount, pendingTx, pesanBaru, doaBaru, nextJadwal, kas] = await Promise.all([
    prisma.news.count().catch(() => 0),
    prisma.massSchedule.count().catch(() => 0),
    prisma.financialTransaction.count({ where: { status: 'pending_review' } }).catch(() => 0),
    prisma.contactMessage.count({ where: { status: 'baru' } }).catch(() => 0),
    prisma.prayerRequest.count({ where: { status: 'baru' } }).catch(() => 0),
    prisma.massSchedule.findFirst({ where: { scheduleDatetime: { gte: new Date() } }, orderBy: { scheduleDatetime: 'asc' } }).catch(() => null),
    getKasSummary().catch(() => ({ saldo: 0, pemasukan: 0, pengeluaran: 0 })),
  ])

  const cards = [
    { label: 'Total Berita', value: String(beritaCount), icon: Newspaper, href: '/admin/berita', color: 'text-primary bg-primary/10' },
    { label: 'Jadwal Misa', value: String(jadwalCount), icon: CalendarDays, href: '/admin/jadwal', color: 'text-accent bg-accent/10' },
    { label: 'Saldo Kas', value: formatRupiah((kas as any)?.saldo ?? 0), icon: Wallet, href: '/admin/keuangan', color: 'text-emerald-700 bg-emerald-100' },
    { label: 'Menunggu Review', value: String(pendingTx), icon: Clock, href: '/admin/keuangan', color: 'text-amber-700 bg-amber-100' },
    { label: 'Pesan Baru', value: String(pesanBaru), icon: MessageSquare, href: '/admin/pesan', color: 'text-blue-700 bg-blue-100' },
    { label: 'Doa Baru', value: String(doaBaru), icon: HeartHandshake, href: '/admin/doa', color: 'text-rose-700 bg-rose-100' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-3xl font-bold">Selamat Datang, {session?.user?.name ?? 'Admin'}</h1>
        <p className="text-muted-foreground mt-1">
          Anda masuk sebagai <span className="font-medium text-foreground">{ROLE_LABEL[role ?? ''] ?? role}</span>. Kelola konten dan kegiatan paroki dari sini.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <Link key={c.label} href={c.href} className="group rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${c.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="mt-4 text-2xl font-bold">{c.value}</p>
              <p className="text-sm text-muted-foreground">{c.label}</p>
            </Link>
          )
        })}
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h2 className="font-serif-display text-lg font-bold">Misa Terdekat</h2>
        </div>
        {nextJadwal ? (
          <div>
            <p className="font-semibold">{nextJadwal?.title}</p>
            <p className="text-sm text-muted-foreground">{formatTanggalJam(nextJadwal?.scheduleDatetime)} — {nextJadwal?.location}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Belum ada jadwal misa mendatang.</p>
        )}
      </div>
    </div>
  )
}
