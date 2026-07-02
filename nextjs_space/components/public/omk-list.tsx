'use client'

import Image from 'next/image'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { CalendarDays, MapPin, Users, X, Loader2, ArrowRight } from 'lucide-react'

type Event = {
  id: string; title: string; description: string; eventDate: string; location: string | null;
  registrationDeadline: string | null; capacity: number | null; imageUrl: string | null; rsvpCount: number
}

function fmtTanggal(s: string) {
  const d = new Date(s)
  const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
  const DAYS = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export function OmkList({ events }: { events: Event[] }) {
  const [selected, setSelected] = useState<Event | null>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' })
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) return
    if (!form.name.trim() || !form.email.trim()) { toast.error('Nama dan email wajib diisi.'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: selected.id, ...form }),
      })
      const data = await res.json()
      if (data?.success) {
        toast.success('Pendaftaran berhasil! Sampai jumpa di kegiatan.')
        setSelected(null); setForm({ name: '', email: '', phone: '', notes: '' })
      } else {
        toast.error(data?.message ?? 'Gagal mendaftar.')
      }
    } catch { toast.error('Terjadi kesalahan. Coba lagi.') } finally { setLoading(false) }
  }

  if (!events?.length) return <p className="mt-8 rounded-lg bg-secondary/50 p-8 text-center text-muted-foreground">Belum ada kegiatan OMK mendatang.</p>

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((e, i) => (
          <motion.div
            key={e.id}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
            className="flex flex-col overflow-hidden rounded-lg bg-card shadow-[var(--shadow-sm)] transition-all duration-normal hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]"
          >
            <div className="relative aspect-video bg-muted overflow-hidden">
              {e.imageUrl && <Image src={e.imageUrl} alt={e.title} fill className="object-cover" />}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-accent"><CalendarDays className="h-3.5 w-3.5" />{fmtTanggal(e.eventDate)}</p>
              <h3 className="mt-2 font-serif-display text-lg font-semibold leading-snug text-foreground">{e.title}</h3>
              {e.location && <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{e.location}</p>}
              <p className="mt-2 flex-1 text-sm text-muted-foreground line-clamp-3">{e.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="h-3.5 w-3.5" />{e.rsvpCount}{e.capacity ? ` / ${e.capacity}` : ''} pendaftar</span>
              </div>
              <button onClick={() => setSelected(e)} className="mt-4 inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90">Daftar Ikut <ArrowRight className="h-4 w-4" /></button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onClick={() => setSelected(null)}>
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="w-full max-w-md rounded-lg bg-card p-6 shadow-[var(--shadow-lg)]" onClick={(ev) => ev.stopPropagation()}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif-display text-xl font-bold text-foreground">Daftar Kegiatan</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.title}</p>
                </div>
                <button onClick={() => setSelected(null)} className="rounded-md p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={submit} className="mt-5 space-y-3">
                <div>
                  <label className="text-sm font-medium text-foreground">Nama Lengkap *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Nama Anda" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Email *</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="email@contoh.com" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">No. HP (opsional)</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="08xx" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Catatan (opsional)</label>
                  <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 disabled:opacity-60">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</> : 'Kirim Pendaftaran'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
