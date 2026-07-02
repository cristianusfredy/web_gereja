'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, EmptyState } from './admin-ui'
import { Plus, Trash2, X, Upload } from 'lucide-react'

type Row = { id: string; title: string; description: string | null; cloudStoragePath: string; category: string | null; url: string }

export function GaleriManager({ items }: { items: Row[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', category: 'Kegiatan', cloudStoragePath: '', previewUrl: '' })

  function openNew() { setForm({ title: '', description: '', category: 'Kegiatan', cloudStoragePath: '', previewUrl: '' }); setOpen(true) }

  async function handleFile(file: File) {
    if (!file) return
    if (file.size > 100 * 1024 * 1024) { toast.error('Ukuran file maksimal 100MB'); return }
    setUploading(true)
    try {
      const res = await fetch('/api/upload/presigned', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: file.name, contentType: file.type, isPublic: true }) })
      const d = await res.json()
      if (!res.ok) throw new Error(d?.error ?? 'Gagal')
      const headers: Record<string, string> = { 'Content-Type': file.type }
      if (String(d.uploadUrl).includes('content-disposition')) headers['Content-Disposition'] = 'attachment'
      const up = await fetch(d.uploadUrl, { method: 'PUT', headers, body: file })
      if (!up.ok) throw new Error('Gagal mengunggah ke penyimpanan')
      setForm((f) => ({ ...f, cloudStoragePath: d.cloudStoragePath, previewUrl: URL.createObjectURL(file), title: f.title || file.name.replace(/\.[^.]+$/, '') }))
      toast.success('Gambar terunggah')
    } catch (e: any) { toast.error(e?.message ?? 'Gagal mengunggah') } finally { setUploading(false) }
  }

  async function save() {
    if (!form.title.trim() || !form.cloudStoragePath) { toast.error('Judul dan gambar wajib diisi'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/galeri', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: form.title, description: form.description, category: form.category, cloudStoragePath: form.cloudStoragePath, isPublic: true }) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d?.error ?? 'Gagal')
      toast.success('Foto ditambahkan'); setOpen(false); router.refresh()
    } catch (e: any) { toast.error(e?.message ?? 'Gagal') } finally { setSaving(false) }
  }
  async function del(id: string) {
    if (!confirm('Hapus foto ini?')) return
    try { const res = await fetch(`/api/admin/galeri?id=${id}`, { method: 'DELETE' }); if (!res.ok) throw new Error(); toast.success('Foto dihapus'); router.refresh() } catch { toast.error('Gagal menghapus') }
  }

  return (
    <div>
      <AdminHeader title="Galeri" desc="Kelola dokumentasi foto kegiatan paroki."
        action={<button onClick={openNew} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90"><Plus className="h-4 w-4" /> Tambah Foto</button>} />
      {(!items || items.length === 0) ? <EmptyState text="Belum ada foto di galeri." /> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((r) => (
            <div key={r.id} className="group relative rounded-xl overflow-hidden border bg-card shadow-sm">
              <div className="relative aspect-square bg-muted">
                <Image src={r?.url} alt={r?.title ?? 'Foto'} fill className="object-cover" sizes="200px" />
              </div>
              <div className="p-2"><p className="text-xs font-medium truncate">{r?.title}</p></div>
              <button onClick={() => del(r.id)} className="absolute top-2 right-2 rounded-lg bg-black/60 p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h2 className="font-serif-display text-xl font-bold">Tambah Foto</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 cursor-pointer hover:bg-muted/50">
                {form.previewUrl ? (
                  <img src={form.previewUrl} alt="pratinjau" className="h-32 rounded object-contain" />
                ) : (
                  <><Upload className="h-6 w-6 text-muted-foreground" /><span className="text-sm text-muted-foreground">{uploading ? 'Mengunggah...' : 'Pilih gambar (maks 100MB)'}</span></>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
              </label>
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Judul foto" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Kategori" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              <textarea className="w-full rounded-lg border px-3 py-2 text-sm bg-background" rows={2} placeholder="Deskripsi (opsional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted">Batal</button>
              <button onClick={save} disabled={saving || uploading || !form.cloudStoragePath} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
