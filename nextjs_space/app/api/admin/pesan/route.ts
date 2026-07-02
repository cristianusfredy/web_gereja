import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireContent } from '@/lib/api-auth'
import { writeAudit } from '@/lib/audit'

export const dynamic = 'force-dynamic'
const STATUSES = ['baru', 'dibaca', 'selesai']

export async function PUT(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json(); const id = String(b?.id ?? ''); const status = String(b?.status ?? '')
    if (!id || !STATUSES.includes(status)) return NextResponse.json({ error: 'Data tidak valid' }, { status: 400 })
    await prisma.contactMessage.update({ where: { id }, data: { status: status as any } })
    await writeAudit({ entityType: 'ContactMessage', entityId: id, action: 'update', performedById: g.userId, details: { status } })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal memperbarui' }, { status: 500 }) }
}

export async function DELETE(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const id = req.nextUrl.searchParams.get('id'); if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    await prisma.contactMessage.delete({ where: { id } })
    await writeAudit({ entityType: 'ContactMessage', entityId: id, action: 'delete', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menghapus' }, { status: 500 }) }
}
