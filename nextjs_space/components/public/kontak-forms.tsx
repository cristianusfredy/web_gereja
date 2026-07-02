'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Mail, User, MessageSquare, Loader2, HeartHandshake, Send, Info } from 'lucide-react'

export function KontakForms() {
  const [tab, setTab] = useState<'kontak' | 'doa'>('kontak')

  return (
    <div>
      <div className="inline-flex rounded-lg bg-secondary p-1">
        <button onClick={() => setTab('kontak')} className={`inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold transition-all ${tab === 'kontak' ? 'bg-card text-foreground shadow-[var(--shadow-sm)]' : 'text-muted-foreground'}`}><Mail className="h-4 w-4" /> Pesan Kontak</button>
        <button onClick={() => setTab('doa')} className={`inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold transition-all ${tab === 'doa' ? 'bg-card text-foreground shadow-[var(--shadow-sm)]' : 'text-muted-foreground'}`}><HeartHandshake className="h-4 w-4" /> Permohonan Doa</button>
      </div>
      <div className="mt-6">{tab === 'kontak' ? <ContactForm /> : <PrayerForm />}</div>
    </div>
  )
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) { toast.error('Nama, email, dan pesan wajib diisi.'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/kontak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await res.json()
      if (data?.success) { toast.success('Pesan berhasil dikirim. Terima kasih!'); setForm({ name: '', email: '', subject: '', message: '' }) }
      else toast.error(data?.message ?? 'Gagal mengirim.')
    } catch { toast.error('Terjadi kesalahan.') } finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit} className="rounded-lg bg-card p-6 shadow-[var(--shadow-sm)] space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-foreground">Nama Lengkap *</label>
          <div className="relative mt-1"><User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Nama Anda" /></div>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Email *</label>
          <div className="relative mt-1"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="email@contoh.com" /></div>
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-foreground">Subjek</label>
        <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Perihal pesan" />
      </div>
      <div>
        <label className="text-sm font-medium text-foreground">Pesan *</label>
        <div className="relative mt-1"><MessageSquare className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5} className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Tuliskan pesan Anda..." /></div>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Info className="h-3.5 w-3.5" /> Data Anda disimpan dengan aman dan hanya digunakan untuk keperluan komunikasi.</p>
      <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 disabled:opacity-60">{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim...</> : <><Send className="h-4 w-4" /> Kirim Pesan</>}</button>
    </form>
  )
}

function PrayerForm() {
  const [form, setForm] = useState({ name: '', email: '', category: '', request: '', isAnonymous: false })
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.request.trim()) { toast.error('Nama dan isi permohonan doa wajib diisi.'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/doa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await res.json()
      if (data?.success) { toast.success('Permohonan doa Anda telah kami terima. Tuhan memberkati.'); setForm({ name: '', email: '', category: '', request: '', isAnonymous: false }) }
      else toast.error(data?.message ?? 'Gagal mengirim.')
    } catch { toast.error('Terjadi kesalahan.') } finally { setLoading(false) }
  }

  return (
    <form onSubmit={submit} className="rounded-lg bg-card p-6 shadow-[var(--shadow-sm)] space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-foreground">Nama *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Nama Anda" />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Email (opsional)</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="email@contoh.com" />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-foreground">Kategori Doa</label>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Pilih kategori</option>
          <option value="Kesehatan">Kesehatan</option>
          <option value="Keluarga">Keluarga</option>
          <option value="Pekerjaan">Pekerjaan</option>
          <option value="Syukur">Ucapan Syukur</option>
          <option value="Arwah">Doa Arwah</option>
          <option value="Lainnya">Lainnya</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-medium text-foreground">Isi Permohonan Doa *</label>
        <textarea value={form.request} onChange={(e) => setForm({ ...form, request: e.target.value })} rows={5} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Sampaikan intensi doa Anda..." />
      </div>
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input type="checkbox" checked={form.isAnonymous} onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })} className="h-4 w-4 rounded border-input accent-primary" />
        Sampaikan sebagai anonim
      </label>
      <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 disabled:opacity-60">{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim...</> : <><HeartHandshake className="h-4 w-4" /> Kirim Permohonan Doa</>}</button>
    </form>
  )
}
