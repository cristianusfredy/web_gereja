'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, EmptyState } from './admin-ui'
import { ROLE_LABEL } from '@/lib/rbac'
import { formatTanggal } from '@/lib/utils'
import { Plus, Pencil, Trash2, X, UserCircle } from 'lucide-react'

type Row = { id: string; name: string | null; email: string; role: string; createdAt: string }
const ROLES = [{ v: 'super_admin', l: 'Super Admin' }, { v: 'admin_konten', l: 'Admin Konten' }, { v: 'bendahara', l: 'Bendahara' }, { v: 'jemaat', l: 'Jemaat' }]

export function PenggunaManager({ items, meId }: { items: Row[]; meId: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [edit, setEdit] = useState<Row | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'jemaat' })

  function openNew() { setEdit(null); setForm({ name: '', email: '', password: '', role: 'jemaat' }); setOpen(true) }
  function openEdit(r: Row) { setEdit(r); setForm({ name: r?.name ?? '', email: r?.email ?? '', password: '', role: r?.role ?? 'jemaat' }); setOpen(true) }

  async function save() {
    if (!edit && (!form.email.trim() || form.password.length < 6)) { toast.error('Email dan kata sandi (min 6) wajib diisi'); return }
    setSaving(true)
    try {
      const body: any = edit ? { id: edit.id, name: form.name, role: form.role } : { ...form }
      if (edit && form.password) body.password = form.password
      const res = await fetch('/api/admin/pengguna', { method: edit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d?.error ?? 'Gagal')
      toast.success(edit ? 'Pengguna diperbarui' : 'Pengguna ditambahkan'); setOpen(false); router.refresh()
    } catch (e: any) { toast.error(e?.message ?? 'Gagal') } finally { setSaving(false) }
  }
  async function del(id: string) {
    if (!confirm('Hapus pengguna ini?')) return
    try { const res = await fetch(`/api/admin/pengguna?id=${id}`, { method: 'DELETE' }); const d = await res.json().catch(() => ({})); if (!res.ok) throw new Error(d?.error ?? 'Gagal'); toast.success('Dihapus'); router.refresh() } catch (e: any) { toast.error(e?.message ?? 'Gagal') }
  }

  return (
    <div>
      <AdminHeader title="Manajemen Pengguna" desc="Kelola akun pengurus dan atur hak akses (peran)."
        action={<button onClick={openNew} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90"><Plus className="h-4 w-4" /> Tambah Pengguna</button>} />
      {(!items || items.length === 0) ? <EmptyState text="Belum ada pengguna." /> : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0"><UserCircle className="h-5 w-5" /></span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{r?.name || 'Tanpa Nama'} {r.id === meId ? <span className="text-xs text-muted-foreground">(Anda)</span> : null}</p>
                <p className="text-xs text-muted-foreground truncate">{r?.email}</p>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent shrink-0">{ROLE_LABEL[r?.role] ?? r?.role}</span>
              <button onClick={() => openEdit(r)} className="rounded-lg p-2 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
              {r.id !== meId && <button onClick={() => del(r.id)} className="rounded-lg p-2 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>}
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-xl bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h2 className="font-serif-display text-xl font-bold">{edit ? 'Edit Pengguna' : 'Tambah Pengguna'}</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
            <div className="space-y-3">
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background disabled:opacity-60" placeholder="Email" value={form.email} disabled={!!edit} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input type="password" className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder={edit ? 'Kata sandi baru (kosongkan bila tidak diubah)' : 'Kata sandi (min 6 karakter)'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <select className="w-full rounded-lg border px-3 py-2 text-sm bg-background" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map((r) => <option key={r.v} value={r.v}>{r.l}</option>)}
              </select>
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
