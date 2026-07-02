'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { ROLE_LABEL, canManageContent, canManageFinance, isSuperAdmin } from '@/lib/rbac'
import {
  LayoutDashboard, Newspaper, CalendarDays, Users2, Image as ImageIcon,
  Wallet, MessageSquare, HeartHandshake, UserCog, ScrollText, LogOut, Menu, X, Church,
} from 'lucide-react'

type Item = { href: string; label: string; icon: any; show: boolean }

export function AdminSidebar({ role, name, email }: { role: string; name: string; email: string }) {
  const pathname = usePathname() || ''
  const [open, setOpen] = useState(false)

  const content = canManageContent(role)
  const finance = canManageFinance(role)
  const superA = isSuperAdmin(role)

  const items: Item[] = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { href: '/admin/berita', label: 'Berita & Renungan', icon: Newspaper, show: content },
    { href: '/admin/jadwal', label: 'Jadwal Misa', icon: CalendarDays, show: content },
    { href: '/admin/omk', label: 'Kegiatan OMK', icon: Users2, show: content },
    { href: '/admin/galeri', label: 'Galeri', icon: ImageIcon, show: content },
    { href: '/admin/keuangan', label: 'Keuangan', icon: Wallet, show: finance },
    { href: '/admin/pesan', label: 'Pesan Kontak', icon: MessageSquare, show: content },
    { href: '/admin/doa', label: 'Permohonan Doa', icon: HeartHandshake, show: content },
    { href: '/admin/pengguna', label: 'Pengguna', icon: UserCog, show: superA },
    { href: '/admin/log', label: 'Log Aktivitas', icon: ScrollText, show: superA },
  ]

  const nav = (
    <nav className="flex flex-col gap-1 px-3">
      {items.filter((i) => i.show).map((i) => {
        const active = i.href === '/admin' ? pathname === '/admin' : pathname.startsWith(i.href)
        const Icon = i.icon
        return (
          <Link
            key={i.href}
            href={i.href}
            onClick={() => setOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{i.label}</span>
          </Link>
        )
      })}
    </nav>
  )

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 rounded-lg bg-primary text-primary-foreground p-2 shadow-md"
        aria-label="Buka menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && <div className="lg:hidden fixed inset-0 bg-black/40 z-40" onClick={() => setOpen(false)} />}

      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-card border-r flex flex-col transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Church className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="font-serif-display text-sm font-bold">Panel Admin</p>
              <p className="text-[11px] text-muted-foreground">SFX Negeri Mertani</p>
            </div>
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">{nav}</div>

        <div className="border-t p-4">
          <div className="mb-3 px-1">
            <p className="text-sm font-semibold truncate">{name || 'Pengguna'}</p>
            <p className="text-xs text-muted-foreground truncate">{email}</p>
            <span className="mt-1 inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent">
              {ROLE_LABEL[role] ?? role}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground px-1">← Lihat Situs</Link>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center justify-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm font-medium hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <LogOut className="h-4 w-4" /> Keluar
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
