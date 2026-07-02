'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, StatusBadge, EmptyState } from './admin-ui'
import { formatTanggal } from '@/lib/utils'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

type News = { id: string; title: string; excerpt: string | null; content: string; imageUrl: string | null; category: string; status: string; createdAt: string }
const CATS = [{ v: 'berita', l: 'Berita' }, { v: 'renungan', l: 'Renungan' }, { v: 'pengumuman', l: 'Pengumuman' }]

export function BeritaManager({ items }: { items: News[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [edit, setEdit] = useState<News | null>(null)
  const [form, setForm] = useState({ title: '', excerpt: '', content: '', imageUrl: '', category: 'berita', status: 'draft' })

  function openNew() { setEdit(null); setForm({ title: '', excerpt: '', content: '', imageUrl: '', category: 'berita', status: 'draft' }); setOpen(true) }
  function openEdit(n: News) { setEdit(n); setForm({ title: n?.title ?? '', excerpt: n?.excerpt ?? '', content: n?.content ?? '', imageUrl: n?.imageUrl ?? '', category: n?.category ?? 'berita', status: n?.status ?? 'draft' }); setOpen(true) }

  async function save() {
    if (!form.title.trim() || !form.content.trim()) { toast.error('Judul dan isi wajib diisi'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/berita', { method: edit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit ? { ...form, id: edit.id } : form) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d?.error ?? 'Gagal')
      toast.success(edit ? 'Berita diperbarui' : 'Berita ditambahkan'); setOpen(false); router.refresh()
    } catch (e: any) { toast.error(e?.message ?? 'Gagal menyimpan') } finally { setSaving(false) }
  }
  async function del(id: string) {
    if (!confirm('Hapus berita ini?')) return
    try {
      const res = await fetch(`/api/admin/berita?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Berita dihapus'); router.refresh()
    } catch { toast.error('Gagal menghapus') }
  }

  return (
    <div>
      <AdminHeader title="Berita & Renungan" desc="Kelola artikel, renungan, dan pengumuman paroki."
        action={<button onClick={openNew} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90"><Plus className="h-4 w-4" /> Tambah</button>} />
      {(!items || items.length === 0) ? <EmptyState text="Belum ada berita. Klik Tambah untuk membuat yang pertama." /> : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n.id} className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent capitalize">{n?.category}</span>
                  <StatusBadge status={n?.status ?? 'draft'} />
                </div>
                <p className="font-semibold mt-1 truncate">{n?.title}</p>
                <p className="text-xs text-muted-foreground">{formatTanggal(n?.createdAt)}</p>
              </div>
              <button onClick={() => openEdit(n)} className="rounded-lg p-2 hover:bg-muted" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => del(n.id)} className="rounded-lg p-2 text-destructive hover:bg-destructive/10" aria-label="Hapus"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-display text-xl font-bold">{edit ? 'Edit Berita' : 'Tambah Berita'}</h2>
              <button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Judul" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <select className="w-full rounded-lg border px-3 py-2 text-sm bg-background" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATS.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}
                </select>
                <select className="w-full rounded-lg border px-3 py-2 text-sm bg-background" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Arsip</option>
                </select>
              </div>
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="URL Gambar (opsional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              <textarea className="w-full rounded-lg border px-3 py-2 text-sm bg-background" rows={2} placeholder="Ringkasan (opsional)" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
              <textarea className="w-full rounded-lg border px-3 py-2 text-sm bg-background" rows={6} placeholder="Isi lengkap" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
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
