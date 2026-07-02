import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireContent } from '@/lib/api-auth'
import { writeAudit } from '@/lib/audit'

export const dynamic = 'force-dynamic'
function pd(v: any): Date | null { if (!v) return null; const d = new Date(String(v)); return isNaN(d.getTime()) ? null : d }

export async function POST(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json(); const dt = pd(b?.eventDate)
    if (!String(b?.title ?? '').trim() || !dt || !String(b?.description ?? '').trim()) return NextResponse.json({ error: 'Judul, deskripsi, dan tanggal wajib diisi' }, { status: 400 })
    const row = await prisma.omkEvent.create({ data: {
      title: String(b.title), description: String(b.description), eventDate: dt,
      location: b?.location ? String(b.location) : null, imageUrl: b?.imageUrl ? String(b.imageUrl) : null,
      registrationDeadline: pd(b?.registrationDeadline), capacity: b?.capacity ? parseInt(String(b.capacity)) || null : null,
      status: ['draft','published','cancelled'].includes(b?.status) ? b.status : 'draft', organizerId: g.userId,
    } })
    await writeAudit({ entityType: 'OmkEvent', entityId: row.id, action: 'create', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menyimpan' }, { status: 500 }) }
}

export async function PUT(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json(); const id = String(b?.id ?? ''); const dt = pd(b?.eventDate)
    if (!id || !dt) return NextResponse.json({ error: 'Data tidak valid' }, { status: 400 })
    await prisma.omkEvent.update({ where: { id }, data: {
      title: String(b?.title ?? ''), description: String(b?.description ?? ''), eventDate: dt,
      location: b?.location ? String(b.location) : null, imageUrl: b?.imageUrl ? String(b.imageUrl) : null,
      registrationDeadline: pd(b?.registrationDeadline), capacity: b?.capacity ? parseInt(String(b.capacity)) || null : null,
      status: ['draft','published','cancelled'].includes(b?.status) ? b.status : 'draft',
    } })
    await writeAudit({ entityType: 'OmkEvent', entityId: id, action: 'update', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal memperbarui' }, { status: 500 }) }
}

export async function DELETE(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const id = req.nextUrl.searchParams.get('id'); if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    await prisma.omkEvent.delete({ where: { id } })
    await writeAudit({ entityType: 'OmkEvent', entityId: id, action: 'delete', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menghapus' }, { status: 500 }) }
}
