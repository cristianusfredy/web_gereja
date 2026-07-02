'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, StatusBadge, EmptyState } from './admin-ui'
import { formatTanggalJam } from '@/lib/utils'
import { Plus, Pencil, Trash2, X, Users } from 'lucide-react'

type Row = { id: string; title: string; description: string; eventDate: string; location: string | null; imageUrl: string | null; capacity: number | null; status: string; rsvpCount: number }

function toLocalInput(iso: string): string { if (!iso) return ''; const d = new Date(iso); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}T${p(d.getUTCHours())}:${p(d.getUTCMinutes())}` }
function fromLocalInput(v: string): string { return v ? new Date(v + ':00Z').toISOString() : '' }

export function OmkManager({ items }: { items: Row[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [edit, setEdit] = useState<Row | null>(null)
  const [form, setForm] = useState({ title: '', description: '', eventDate: '', location: '', imageUrl: '', capacity: '', status: 'draft' })

  function openNew() { setEdit(null); setForm({ title: '', description: '', eventDate: '', location: '', imageUrl: '', capacity: '', status: 'draft' }); setOpen(true) }
  function openEdit(r: Row) { setEdit(r); setForm({ title: r?.title ?? '', description: r?.description ?? '', eventDate: toLocalInput(r?.eventDate), location: r?.location ?? '', imageUrl: r?.imageUrl ?? '', capacity: r?.capacity ? String(r.capacity) : '', status: r?.status ?? 'draft' }); setOpen(true) }

  async function save() {
    if (!form.title.trim() || !form.description.trim() || !form.eventDate) { toast.error('Judul, deskripsi, dan tanggal wajib diisi'); return }
    setSaving(true)
    try {
      const payload = { ...form, eventDate: fromLocalInput(form.eventDate), ...(edit ? { id: edit.id } : {}) }
      const res = await fetch('/api/admin/omk', { method: edit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d?.error ?? 'Gagal')
      toast.success(edit ? 'Kegiatan diperbarui' : 'Kegiatan ditambahkan'); setOpen(false); router.refresh()
    } catch (e: any) { toast.error(e?.message ?? 'Gagal') } finally { setSaving(false) }
  }
  async function del(id: string) {
    if (!confirm('Hapus kegiatan ini?')) return
    try { const res = await fetch(`/api/admin/omk?id=${id}`, { method: 'DELETE' }); if (!res.ok) throw new Error(); toast.success('Kegiatan dihapus'); router.refresh() } catch { toast.error('Gagal menghapus') }
  }

  return (
    <div>
      <AdminHeader title="Kegiatan OMK" desc="Kelola kegiatan Orang Muda Katolik dan pantau pendaftaran."
        action={<button onClick={openNew} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90"><Plus className="h-4 w-4" /> Tambah</button>} />
      {(!items || items.length === 0) ? <EmptyState text="Belum ada kegiatan OMK." /> : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2"><StatusBadge status={r?.status ?? 'draft'} /><span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3 w-3" />{r?.rsvpCount ?? 0} pendaftar</span></div>
                <p className="font-semibold mt-1 truncate">{r?.title}</p>
                <p className="text-sm text-primary">{formatTanggalJam(r?.eventDate)}</p>
              </div>
              <button onClick={() => openEdit(r)} className="rounded-lg p-2 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => del(r.id)} className="rounded-lg p-2 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h2 className="font-serif-display text-xl font-bold">{edit ? 'Edit Kegiatan' : 'Tambah Kegiatan'}</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
            <div className="space-y-3">
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Judul kegiatan" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <label className="block text-xs font-medium text-muted-foreground">Tanggal & Waktu (WIB)</label>
              <input type="datetime-local" className="w-full rounded-lg border px-3 py-2 text-sm bg-background" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Lokasi" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                <input type="number" className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Kuota" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
              </div>
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="URL Gambar (opsional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              <select className="w-full rounded-lg border px-3 py-2 text-sm bg-background" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="draft">Draf</option><option value="published">Terbit</option><option value="cancelled">Dibatalkan</option>
              </select>
              <textarea className="w-full rounded-lg border px-3 py-2 text-sm bg-background" rows={5} placeholder="Deskripsi kegiatan" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted">Batal</button>
              <button onClick={save} disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
