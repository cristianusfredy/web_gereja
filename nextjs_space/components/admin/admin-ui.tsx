'use client'

import { ReactNode } from 'react'

export function AdminHeader({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="font-serif-display text-2xl sm:text-3xl font-bold">{title}</h1>
        {desc ? <p className="text-muted-foreground mt-1 text-sm">{desc}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: 'bg-emerald-100 text-emerald-700', draft: 'bg-gray-100 text-gray-600',
    archived: 'bg-gray-100 text-gray-500', cancelled: 'bg-rose-100 text-rose-700',
    pending_review: 'bg-amber-100 text-amber-700', rejected: 'bg-rose-100 text-rose-700',
    baru: 'bg-blue-100 text-blue-700', dibaca: 'bg-amber-100 text-amber-700', selesai: 'bg-emerald-100 text-emerald-700',
  }
  const label: Record<string, string> = {
    published: 'Terbit', draft: 'Draf', archived: 'Arsip', cancelled: 'Dibatalkan',
    pending_review: 'Menunggu Review', rejected: 'Ditolak', baru: 'Baru', dibaca: 'Dibaca', selesai: 'Selesai',
  }
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>{label[status] ?? status}</span>
}

export function EmptyState({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground text-sm">{text}</div>
}
