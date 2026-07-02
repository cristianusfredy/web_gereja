'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, StatusBadge, EmptyState } from './admin-ui'
import { formatRupiah, formatTanggal } from '@/lib/utils'
import { Plus, Trash2, X, TrendingUp, TrendingDown, Wallet, Check, Ban, Send } from 'lucide-react'

type Tx = { id: string; type: string; amount: number; description: string; category: string | null; transactionDate: string; status: string; reviewNote: string | null; submittedBy: string | null }
type Summary = { pemasukan: number; pengeluaran: number; saldo: number }

export function KeuanganManager({ items, summary, role }: { items: Tx[]; summary: Summary; role: string }) {
  const router = useRouter()
  const isSuper = role === 'super_admin'
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ type: 'pemasukan', amount: '', description: '', category: '', transactionDate: new Date().toISOString().slice(0, 10) })

  function openNew() { setForm({ type: 'pemasukan', amount: '', description: '', category: '', transactionDate: new Date().toISOString().slice(0, 10) }); setOpen(true) }

  async function save(publish: boolean) {
    const amount = Number(form.amount)
    if (!form.description.trim() || !amount || amount <= 0) { toast.error('Deskripsi dan jumlah wajib diisi'); return }
    setSaving(true)
    try {
      const body: any = { ...form, amount, transactionDate: new Date(form.transactionDate + 'T00:00:00Z').toISOString() }
      if (isSuper && publish) body.publish = true
      else body.submit = true
      const res = await fetch('/api/admin/keuangan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d?.error ?? 'Gagal')
      toast.success(isSuper && publish ? 'Transaksi dipublikasikan' : 'Transaksi diajukan untuk review'); setOpen(false); router.refresh()
    } catch (e: any) { toast.error(e?.message ?? 'Gagal') } finally { setSaving(false) }
  }
  async function review(id: string, decision: 'approve' | 'reject') {
    const note = decision === 'reject' ? (prompt('Alasan penolakan (opsional):') ?? '') : ''
    try { const res = await fetch('/api/admin/keuangan', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'review', decision, reviewNote: note }) }); const d = await res.json().catch(() => ({})); if (!res.ok) throw new Error(d?.error ?? 'Gagal'); toast.success(decision === 'approve' ? 'Disetujui & dipublikasikan' : 'Ditolak'); router.refresh() } catch (e: any) { toast.error(e?.message ?? 'Gagal') }
  }
  async function del(id: string) {
    if (!confirm('Hapus transaksi ini?')) return
    try { const res = await fetch(`/api/admin/keuangan?id=${id}`, { method: 'DELETE' }); const d = await res.json().catch(() => ({})); if (!res.ok) throw new Error(d?.error ?? 'Gagal'); toast.success('Dihapus'); router.refresh() } catch (e: any) { toast.error(e?.message ?? 'Gagal') }
  }

  const cards = [
    { label: 'Total Pemasukan', value: summary?.pemasukan ?? 0, icon: TrendingUp, color: 'text-emerald-700 bg-emerald-100' },
    { label: 'Total Pengeluaran', value: summary?.pengeluaran ?? 0, icon: TrendingDown, color: 'text-rose-700 bg-rose-100' },
    { label: 'Saldo Kas', value: summary?.saldo ?? 0, icon: Wallet, color: 'text-primary bg-primary/10' },
  ]

  return (
    <div>
      <AdminHeader title="Keuangan Paroki" desc={isSuper ? 'Kelola & tinjau transaksi kas. Anda dapat mempublikasikan langsung.' : 'Catat transaksi kas. Transaksi akan ditinjau Super Admin sebelum dipublikasikan.'}
        action={<button onClick={openNew} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90"><Plus className="h-4 w-4" /> Catat Transaksi</button>} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {cards.map((c) => { const Icon = c.icon; return (
          <div key={c.label} className="rounded-xl border bg-card p-5 shadow-sm">
            <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${c.color}`}><Icon className="h-5 w-5" /></span>
            <p className="mt-3 text-xl font-bold">{formatRupiah(c.value)}</p>
            <p className="text-sm text-muted-foreground">{c.label}</p>
          </div>
        )})}
      </div>

      {(!items || items.length === 0) ? <EmptyState text="Belum ada transaksi." /> : (
        <div className="space-y-3">
          {items.map((t) => (
            <div key={t.id} className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${t?.type === 'pemasukan' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{t?.type === 'pemasukan' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap"><StatusBadge status={t?.status ?? 'draft'} />{t?.category ? <span className="text-xs text-muted-foreground">{t.category}</span> : null}</div>
                <p className="font-medium mt-0.5 truncate">{t?.description}</p>
                <p className="text-xs text-muted-foreground">{formatTanggal(t?.transactionDate)}{t?.submittedBy ? ` • oleh ${t.submittedBy}` : ''}</p>
                {t?.reviewNote ? <p className="text-xs text-rose-600 mt-0.5">Catatan: {t.reviewNote}</p> : null}
              </div>
              <div className="text-right shrink-0">
                <p className={`font-bold ${t?.type === 'pemasukan' ? 'text-emerald-700' : 'text-rose-700'}`}>{t?.type === 'pemasukan' ? '+' : '-'}{formatRupiah(t?.amount)}</p>
                <div className="flex items-center gap-1 justify-end mt-1">
                  {isSuper && t?.status === 'pending_review' && (
                    <>
                      <button onClick={() => review(t.id, 'approve')} className="rounded-lg p-1.5 text-emerald-700 hover:bg-emerald-100" title="Setujui"><Check className="h-4 w-4" /></button>
                      <button onClick={() => review(t.id, 'reject')} className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-100" title="Tolak"><Ban className="h-4 w-4" /></button>
                    </>
                  )}
                  <button onClick={() => del(t.id)} className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h2 className="font-serif-display text-xl font-bold">Catat Transaksi</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setForm({ ...form, type: 'pemasukan' })} className={`rounded-lg border px-3 py-2 text-sm font-medium ${form.type === 'pemasukan' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-background'}`}>Pemasukan</button>
                <button onClick={() => setForm({ ...form, type: 'pengeluaran' })} className={`rounded-lg border px-3 py-2 text-sm font-medium ${form.type === 'pengeluaran' ? 'bg-rose-600 text-white border-rose-600' : 'bg-background'}`}>Pengeluaran</button>
              </div>
              <input type="number" className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Jumlah (Rp)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Deskripsi" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <input className="w-full rounded-lg border px-3 py-2 text-sm bg-background" placeholder="Kategori (mis. Kolekte, Operasional)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              <input type="date" className="w-full rounded-lg border px-3 py-2 text-sm bg-background" value={form.transactionDate} onChange={(e) => setForm({ ...form, transactionDate: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted">Batal</button>
              {isSuper ? (
                <>
                  <button onClick={() => save(false)} disabled={saving} className="inline-flex items-center gap-1 rounded-lg bg-muted px-4 py-2 text-sm font-medium hover:bg-muted/70 disabled:opacity-50"><Send className="h-4 w-4" /> Ajukan</button>
                  <button onClick={() => save(true)} disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{saving ? '...' : 'Publikasikan'}</button>
                </>
              ) : (
                <button onClick={() => save(false)} disabled={saving} className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"><Send className="h-4 w-4" /> {saving ? 'Mengajukan...' : 'Ajukan untuk Review'}</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
