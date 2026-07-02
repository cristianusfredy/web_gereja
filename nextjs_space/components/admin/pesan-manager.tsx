'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { AdminHeader, StatusBadge, EmptyState } from './admin-ui'
import { formatTanggal } from '@/lib/utils'
import { Trash2, Mail, ChevronDown } from 'lucide-react'

type Row = { id: string; name: string; email: string; subject: string | null; message: string; status: string; createdAt: string }

export function PesanManager({ items }: { items: Row[] }) {
  const router = useRouter()
  const [openId, setOpenId] = useState<string | null>(null)

  async function setStatus(id: string, status: string) {
    try { const res = await fetch('/api/admin/pesan', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) }); if (!res.ok) throw new Error(); toast.success('Status diperbarui'); router.refresh() } catch { toast.error('Gagal') }
  }
  async function del(id: string) {
    if (!confirm('Hapus pesan ini?')) return
    try { const res = await fetch(`/api/admin/pesan?id=${id}`, { method: 'DELETE' }); if (!res.ok) throw new Error(); toast.success('Pesan dihapus'); router.refresh() } catch { toast.error('Gagal') }
  }

  return (
    <div>
      <AdminHeader title="Pesan Kontak" desc="Pesan masuk dari halaman kontak jemaat." />
      {(!items || items.length === 0) ? <EmptyState text="Belum ada pesan masuk." /> : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setOpenId(openId === r.id ? null : r.id)}>
                  <div className="flex items-center gap-2 flex-wrap"><StatusBadge status={r?.status ?? 'baru'} /><span className="text-xs text-muted-foreground">{formatTanggal(r?.createdAt)}</span></div>
                  <p className="font-semibold mt-1">{r?.name} <span className="font-normal text-muted-foreground text-sm">— {r?.subject || 'Tanpa subjek'}</span></p>
                  <p className="text-xs text-muted-foreground inline-flex items-center gap-1"><Mail className="h-3 w-3" />{r?.email}</p>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${openId === r.id ? 'rotate-180' : ''}`} onClick={() => setOpenId(openId === r.id ? null : r.id)} />
              </div>
              {openId === r.id && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-sm whitespace-pre-wrap">{r?.message}</p>
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <select className="rounded-lg border px-3 py-1.5 text-sm bg-background" value={r?.status} onChange={(e) => setStatus(r.id, e.target.value)}>
                      <option value="baru">Baru</option><option value="dibaca">Dibaca</option><option value="selesai">Selesai</option>
                    </select>
                    <a href={`mailto:${r?.email}`} className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground hover:opacity-90">Balas Email</a>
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
