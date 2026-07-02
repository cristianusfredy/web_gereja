import Link from 'next/link'
import { Church, MapPin, Clock, Mail } from 'lucide-react'

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-accent text-accent-foreground">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Church className="h-5 w-5" />
              </span>
              <span className="font-serif-display text-lg font-bold">St. Fransiskus Xaverius</span>
            </div>
            <p className="mt-4 text-sm text-accent-foreground/80 leading-relaxed">
              Pusat informasi umat, wadah komunitas OMK, dan transparansi keuangan gereja — dirancang dengan kasih dan kehati-hatian.
            </p>
          </div>
          <div>
            <h4 className="font-serif-display text-base font-semibold mb-4">Jelajahi</h4>
            <ul className="space-y-2.5 text-sm text-accent-foreground/80">
              <li><Link href="/jadwal" className="hover:text-accent-foreground transition-colors">Jadwal Misa</Link></li>
              <li><Link href="/berita" className="hover:text-accent-foreground transition-colors">Berita &amp; Renungan</Link></li>
              <li><Link href="/laporan-kas" className="hover:text-accent-foreground transition-colors">Laporan Kas</Link></li>
              <li><Link href="/galeri" className="hover:text-accent-foreground transition-colors">Galeri Kegiatan</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif-display text-base font-semibold mb-4">Informasi</h4>
            <ul className="space-y-3 text-sm text-accent-foreground/80">
              <li className="flex items-start gap-2.5"><MapPin className="h-4 w-4 mt-0.5 shrink-0" /> Negeri Mertani, Kec. Pubian - Lampung Tengah</li>
              <li className="flex items-start gap-2.5"><Clock className="h-4 w-4 mt-0.5 shrink-0" /> Misa Minggu: 07.00 &amp; 09.00 WIB</li>
              <li className="flex items-start gap-2.5"><Mail className="h-4 w-4 mt-0.5 shrink-0" /> Hubungi kami melalui halaman Kontak</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-accent-foreground/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-accent-foreground/70">
          <p>&copy; {new Date().getUTCFullYear()} Gereja St. Fransiskus Xaverius Negeri Mertani.</p>
          <Link href="/kontak" className="hover:text-accent-foreground transition-colors">Kontak &amp; Permohonan Doa</Link>
        </div>
      </div>
    </footer>
  )
}
