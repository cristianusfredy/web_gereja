'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { toast } from 'sonner'
import { Church, Mail, Lock, User, Loader2, ArrowLeft } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.email.trim() || !form.password) { toast.error('Email dan kata sandi wajib diisi.'); return }
    if (form.password.length < 6) { toast.error('Kata sandi minimal 6 karakter.'); return }
    if (form.password !== form.confirm) { toast.error('Konfirmasi kata sandi tidak cocok.'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.name, email: form.email, password: form.password }) })
      const data = await res.json()
      if (data?.success) {
        toast.success('Pendaftaran berhasil!')
        const login = await signIn('credentials', { email: form.email.trim().toLowerCase(), password: form.password, redirect: false })
        if (login?.ok) router.replace('/admin')
        else router.replace('/login')
      } else toast.error(data?.message ?? 'Gagal mendaftar.')
    } catch { toast.error('Terjadi kesalahan.') } finally { setLoading(false) }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="h-4 w-4" /> Kembali ke Beranda</Link>
        <div className="mt-4 rounded-lg bg-card p-8 shadow-[var(--shadow-lg)]">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-md)]"><Church className="h-7 w-7" /></span>
            <h1 className="mt-4 font-serif-display text-2xl font-bold tracking-tight text-foreground">Daftar sebagai Umat</h1>
            <p className="mt-1 text-sm text-muted-foreground">Bergabung dengan komunitas digital gereja kami</p>
          </div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Nama Lengkap</label>
              <div className="relative mt-1"><User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Nama Anda" /></div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="relative mt-1"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="email@contoh.com" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-foreground">Kata Sandi</label>
                <div className="relative mt-1"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Min. 6 karakter" /></div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Konfirmasi</label>
                <div className="relative mt-1"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><input type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Ulangi sandi" /></div>
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 disabled:opacity-60">{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</> : 'Daftar'}</button>
          </form>
          <p className="mt-5 text-center text-sm text-muted-foreground">Sudah punya akun? <Link href="/login" className="font-semibold text-primary hover:underline">Masuk di sini</Link></p>
        </div>
      </div>
    </div>
  )
}
