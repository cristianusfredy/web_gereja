'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Church, Menu, X, LayoutDashboard, LogIn } from 'lucide-react'
import { cn } from '@/lib/utils'
import { isAdminRole } from '@/lib/rbac'

const LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/jadwal', label: 'Jadwal Misa' },
  { href: '/berita', label: 'Berita' },
  { href: '/omk', label: 'OMK' },
  { href: '/laporan-kas', label: 'Laporan Kas' },
  { href: '/galeri', label: 'Galeri' },
  { href: '/kontak', label: 'Kontak' },
]

export function SiteNavbar() {
  const pathname = usePathname()
  const { data: session } = useSession() || {}
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  const role = (session?.user as any)?.role
  const isAdmin = isAdminRole(role)

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-normal',
        scrolled
          ? 'bg-background/90 backdrop-blur-md shadow-[var(--shadow-sm)]'
          : 'bg-background/70 backdrop-blur-sm'
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-sm)]">
            <Church className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-serif-display text-base font-bold tracking-tight text-foreground">St. Fransiskus Xaverius</span>
            <span className="block text-xs text-muted-foreground">Negeri Mertani</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {LINKS.map((l) => {
            const active = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors duration-fast',
                  active
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
                )}
              >
                {l.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Link
            href={isAdmin ? '/admin' : '/login'}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-[var(--shadow-sm)] transition-all duration-fast hover:opacity-90 hover:shadow-[var(--shadow-md)]"
          >
            {isAdmin ? <><LayoutDashboard className="h-4 w-4" /> Dashboard</> : <><LogIn className="h-4 w-4" /> Masuk Admin</>}
          </Link>
        </div>

        <button
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-secondary"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-md">
          <nav className="mx-auto max-w-[1200px] px-4 py-3 flex flex-col gap-1">
            {LINKS.map((l) => {
              const active = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href)
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    'rounded-md px-3 py-2.5 text-sm font-medium',
                    active ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/60'
                  )}
                >
                  {l.label}
                </Link>
              )
            })}
            <Link
              href={isAdmin ? '/admin' : '/login'}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground"
            >
              {isAdmin ? 'Dashboard' : 'Masuk Admin'}
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
