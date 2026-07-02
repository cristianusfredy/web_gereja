import { getKasSummary, getMonthlyKas } from '@/lib/queries'
import { PageHero } from '@/components/public/page-hero'
import { Reveal } from '@/components/public/reveal'
import { CountUp } from '@/components/public/count-up'
import { KasChart } from '@/components/public/kas-chart'
import { formatRupiah, formatTanggal } from '@/lib/utils'
import { Wallet, TrendingUp, TrendingDown, ShieldCheck, ArrowUpRight, ArrowDownRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function LaporanKasPage() {
  const [kas, monthly] = await Promise.all([getKasSummary(), getMonthlyKas()])

  return (
    <div>
      <PageHero title="Transparansi" highlight="Keuangan" subtitle="Laporan kas yang telah diverifikasi dan disetujui — wujud komitmen kami terhadap keterbukaan dan kepercayaan umat." />

      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-14">
        <div className="grid gap-5 sm:grid-cols-3">
          <Reveal>
            <div className="rounded-lg bg-accent p-6 text-accent-foreground shadow-[var(--shadow-md)]">
              <div className="flex items-center justify-between"><Wallet className="h-6 w-6" /><span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 text-xs font-medium"><ShieldCheck className="h-3 w-3" /> Terverifikasi</span></div>
              <p className="mt-4 text-sm text-accent-foreground/80">Saldo Kas Saat Ini</p>
              <p className="font-mono text-3xl font-bold"><CountUp value={kas.saldo} format="rupiah" /></p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-lg bg-card p-6 shadow-[var(--shadow-sm)]">
              <div className="flex items-center gap-2 text-accent"><TrendingUp className="h-6 w-6" /></div>
              <p className="mt-4 text-sm text-muted-foreground">Total Pemasukan</p>
              <p className="font-mono text-3xl font-bold text-foreground"><CountUp value={kas.pemasukan} format="rupiah" /></p>
            </div>
          </Reveal>
          <Reveal delay={0.16}>
            <div className="rounded-lg bg-card p-6 shadow-[var(--shadow-sm)]">
              <div className="flex items-center gap-2 text-destructive"><TrendingDown className="h-6 w-6" /></div>
              <p className="mt-4 text-sm text-muted-foreground">Total Pengeluaran</p>
              <p className="font-mono text-3xl font-bold text-foreground"><CountUp value={kas.pengeluaran} format="rupiah" /></p>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="mt-8 rounded-lg bg-card p-6 shadow-[var(--shadow-sm)]">
            <h2 className="font-serif-display text-xl font-bold tracking-tight text-foreground">Grafik Pemasukan &amp; Pengeluaran</h2>
            <p className="mt-1 text-sm text-muted-foreground">Ringkasan arus kas bulanan yang telah disetujui.</p>
            <div className="mt-6"><KasChart data={monthly} /></div>
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-8">
            <h2 className="font-serif-display text-xl font-bold tracking-tight text-foreground">Riwayat Transaksi</h2>
            <p className="mt-1 text-sm text-muted-foreground">Daftar transaksi yang telah diverifikasi dan dipublikasikan.</p>
            <div className="mt-5 space-y-3">
              {kas.transactions.length === 0 ? (
                <p className="rounded-lg bg-secondary/50 p-8 text-center text-muted-foreground">Belum ada transaksi.</p>
              ) : kas.transactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-4 rounded-lg bg-card p-4 shadow-[var(--shadow-sm)] transition-all hover:shadow-[var(--shadow-md)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-full shrink-0 ${t.type === 'pemasukan' ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'}`}>
                      {t.type === 'pemasukan' ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{t.description}</p>
                      <p className="text-xs text-muted-foreground">{t.category ?? 'Umum'} • {formatTanggal(t.transactionDate)}</p>
                    </div>
                  </div>
                  <p className={`font-mono text-sm font-semibold shrink-0 ${t.type === 'pemasukan' ? 'text-accent' : 'text-destructive'}`}>
                    {t.type === 'pemasukan' ? '+' : '−'} {formatRupiah(t.amount)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
