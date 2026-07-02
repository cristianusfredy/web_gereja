'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, StatusBadge, EmptyState } from './admin-ui'
import { formatTanggal } from '@/lib/utils'
import { Trash2, ChevronDown, HeartHandshake } from 'lucide-react'

type Row = { id: string; name: string; email: string | null; category: string | null; request: string; isAnonymous: boolean; status: string; createdAt: string }

export function DoaManager({ items }: { items: Row[] }) {
  const router = useRouter()
  const [openId, setOpenId] = useState<string | null>(null)

  async function setStatus(id: string, status: string) {
    try { const res = await fetch('/api/admin/doa', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) }); if (!res.ok) throw new Error(); toast.success('Status diperbarui'); router.refresh() } catch { toast.error('Gagal') }
  }
  async function del(id: string) {
    if (!confirm('Hapus permohonan doa ini?')) return
    try { const res = await fetch(`/api/admin/doa?id=${id}`, { method: 'DELETE' }); if (!res.ok) throw new Error(); toast.success('Dihapus'); router.refresh() } catch { toast.error('Gagal') }
  }

  return (
    <div>
      <AdminHeader title="Permohonan Doa" desc="Intensi dan permohonan doa dari jemaat." />
      {(!items || items.length === 0) ? <EmptyState text="Belum ada permohonan doa." /> : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-100 text-rose-600 shrink-0"><HeartHandshake className="h-4 w-4" /></span>
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setOpenId(openId === r.id ? null : r.id)}>
                  <div className="flex items-center gap-2 flex-wrap"><StatusBadge status={r?.status ?? 'baru'} />{r?.category ? <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] text-accent">{r.category}</span> : null}<span className="text-xs text-muted-foreground">{formatTanggal(r?.createdAt)}</span></div>
                  <p className="font-semibold mt-1">{r?.isAnonymous ? 'Anonim' : (r?.name || 'Anonim')}</p>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${openId === r.id ? 'rotate-180' : ''}`} onClick={() => setOpenId(openId === r.id ? null : r.id)} />
              </div>
              {openId === r.id && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-sm whitespace-pre-wrap italic">“{r?.request}”</p>
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <select className="rounded-lg border px-3 py-1.5 text-sm bg-background" value={r?.status} onChange={(e) => setStatus(r.id, e.target.value)}>
                      <option value="baru">Baru</option><option value="dibaca">Didoakan</option><option value="selesai">Selesai</option>
                    </select>
                    <button onClick={() => del(r.id)} className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10 ml-auto"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
