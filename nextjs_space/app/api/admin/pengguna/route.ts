import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireSuper } from '@/lib/api-auth'
import { writeAudit } from '@/lib/audit'
import bcrypt from 'bcryptjs'

export const dynamic = 'force-dynamic'
const ROLES = ['super_admin', 'admin_konten', 'bendahara', 'jemaat']

export async function POST(req: NextRequest) {
  const g = await requireSuper(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const email = String(b?.email ?? '').trim().toLowerCase()
    const password = String(b?.password ?? '')
    if (!email || password.length < 6) return NextResponse.json({ error: 'Email dan kata sandi (min 6 karakter) wajib diisi' }, { status: 400 })
    const exists = await prisma.user.findUnique({ where: { email } })
    if (exists) return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 })
    const row = await prisma.user.create({ data: {
      email, name: b?.name ? String(b.name) : null, password: await bcrypt.hash(password, 10),
      role: ROLES.includes(b?.role) ? b.role : 'jemaat',
    } })
    await writeAudit({ entityType: 'User', entityId: row.id, action: 'create', performedById: g.userId, details: { email, role: row.role } })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menyimpan' }, { status: 500 }) }
}

export async function PUT(req: NextRequest) {
  const g = await requireSuper(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json(); const id = String(b?.id ?? ''); if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    const data: any = {}
    if (b?.name !== undefined) data.name = b?.name ? String(b.name) : null
    if (ROLES.includes(b?.role)) data.role = b.role
    if (b?.password && String(b.password).length >= 6) data.password = await bcrypt.hash(String(b.password), 10)
    await prisma.user.update({ where: { id }, data })
    await writeAudit({ entityType: 'User', entityId: id, action: 'update', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal memperbarui' }, { status: 500 }) }
}

export async function DELETE(req: NextRequest) {
  const g = await requireSuper(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const id = req.nextUrl.searchParams.get('id'); if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    if (id === g.userId) return NextResponse.json({ error: 'Tidak dapat menghapus akun sendiri' }, { status: 400 })
    await prisma.user.delete({ where: { id } })
    await writeAudit({ entityType: 'User', entityId: id, action: 'delete', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menghapus' }, { status: 500 }) }
}
