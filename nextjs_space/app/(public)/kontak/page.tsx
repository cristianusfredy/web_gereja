import { PageHero } from '@/components/public/page-hero'
import { KontakForms } from '@/components/public/kontak-forms'
import { MapPin, Clock, Church } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function KontakPage() {
  return (
    <div>
      <PageHero title="Kontak &amp;" highlight="Permohonan Doa" subtitle="Sampaikan pesan, pertanyaan, atau intensi doa Anda. Kami siap mendengarkan dan mendoakan." />
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-14">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2"><KontakForms /></div>
          <div className="space-y-4">
            <div className="rounded-lg bg-card p-6 shadow-[var(--shadow-sm)]">
              <h3 className="font-serif-display text-lg font-semibold text-foreground">Informasi Gereja</h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2.5"><Church className="h-4 w-4 mt-0.5 text-primary shrink-0" /> Gereja St. Fransiskus Xaverius Negeri Mertani</li>
                <li className="flex items-start gap-2.5"><MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" /> Negeri Mertani, Kec.Pubian - Lampung Tengah</li>
                <li className="flex items-start gap-2.5"><Clock className="h-4 w-4 mt-0.5 text-primary shrink-0" /> Sekretariat: Senin–Jumat, 08.00–15.00 WIB</li>
              </ul>
            </div>
            <div className="rounded-lg bg-accent p-6 text-accent-foreground shadow-[var(--shadow-sm)]">
              <h3 className="font-serif-display text-lg font-semibold">Jam Pelayanan Misa</h3>
              <ul className="mt-4 space-y-2 text-sm text-accent-foreground/85">
                <li className="flex justify-between"><span>Misa Harian</span><span className="font-mono">06.00</span></li>
                <li className="flex justify-between"><span>Misa Sabtu Sore</span><span className="font-mono">17.00</span></li>
                <li className="flex justify-between"><span>Misa Minggu I</span><span className="font-mono">07.00</span></li>
                <li className="flex justify-between"><span>Misa Minggu II</span><span className="font-mono">09.00</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
