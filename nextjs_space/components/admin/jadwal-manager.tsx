'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, EmptyState } from './admin-ui'
import { formatTanggalJam } from '@/lib/utils'
import { Plus, Pencil, Trash2, X, MapPin, User } from 'lucide-react'

type Row = { id: string; title: string; scheduleDatetime: string; location: string; presider: string | null; notes: string | null; isRecurring: boolean; recurringDay: string | null }

// convert ISO -> value for datetime-local (UTC based to stay consistent)
function toLocalInput(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}T${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`
}
function fromLocalInput(v: string): string { return v ? new Date(v + ':00Z').toISOString() : '' }

export function JadwalManager({ items }: { items: Row[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [edit, setEdit] = useState<Row | null>(null)
  const [form, setForm] = useState({ title: '', scheduleDatetime: '', location: '', presider: '', notes: '', isRecurring: false, recurringDay: '' })

  function openNew() { setEdit(null); setForm({ title: '', scheduleDatetime: '', location: 'Gereja St. Fransiskus Xaverius', presider: '', notes: '', isRecurring: false, recurringDay: '' }); setOpen(true) }
  function openEdit(r: Row) { setEdit(r); setForm({ title: r?.title ?? '', scheduleDatetime: toLocalInput(r?.scheduleDatetime), location: r?.location ?? '', presider: r?.presider ?? '', notes: r?.notes ?? '', isRecurring: !!r?.isRecurring, recurringDay: r?.recurringDay ?? '' }); setOpen(true) }

  async function save() {
    if (!form.title.trim() || !form.scheduleDatetime || !form.location.trim()) { toast.error('Judul, tanggal, dan lokasi wajib diisi'); return }
    setSaving(true)
    try {
      const payload = { ...form, scheduleDatetime: fromLocalInput(form.scheduleDatetime), ...(edit ? { id: edit.id } : {}) }
      const res = await fetch('/api/admin/jadwal', { method: edit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d?.error ?? 'Gagal')
      toast.success(edit ? 'Jadwal diperbarui' : 'Jadwal ditambahkan'); setOpen(false); router.refresh()
    } catch (e: any) { toast.error(e?.message ?? 'Gagal') } finally { setSaving(false) }
  }
  async function del(id: string) {
    if (!confirm('Hapus jadwal ini?')) return
    try { const res = await fetch(`/api/admin/jadwal?id=${id}`, { method: 'DELETE' }); if (!res.ok) throw new Error(); toast.success('Jadwal dihapus'); router.refresh() } catch { toast.error('Gagal menghapus') }
  }

  return (
    <div>
      <AdminHeader title="Jadwal Misa" desc="Kelola jadwal misa dan ibadah paroki."
        action={<button onClick={openNew} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90"><Plus className="h-4 w-4" /> Tambah</button>} />
      {(!items || items.length === 0) ? <EmptyState text="Belum ada jadwal misa." /> : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{r?.title}</p>
                <p className="text-sm text-primary">{formatTanggalJam(r?.scheduleDatetime)}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{r?.location}</span>
                  {r?.presider ? <span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{r.presider}</span> : null}
                </div>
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
            <div className="flex items-center justify-between mb-4"><h2 className="font-serif-display text-xl font-bold">{edit ? 'Edit Jadwal' : 'Tambah Jadwal'}</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
            <div className="space-y-3">
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Judul (mis. Misa Minggu)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <label className="block text-xs font-medium text-muted-foreground">Tanggal & Waktu (WIB)</label>
              <input type="datetime-local" className="w-full rounded-lg border px-3 py-2 text-sm bg-background" value={form.scheduleDatetime} onChange={(e) => setForm({ ...form, scheduleDatetime: e.target.value })} />
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Lokasi" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Pemimpin misa (opsional)" value={form.presider} onChange={(e) => setForm({ ...form, presider: e.target.value })} />
              <textarea className="w-full rounded-lg border px-3 py-2 text-sm bg-background" rows={2} placeholder="Catatan (opsional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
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
