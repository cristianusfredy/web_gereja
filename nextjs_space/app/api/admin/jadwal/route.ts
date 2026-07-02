import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireContent } from '@/lib/api-auth'
import { writeAudit } from '@/lib/audit'

export const dynamic = 'force-dynamic'

function parseDate(v: any): Date | null {
  if (!v) return null
  const d = new Date(String(v))
  return isNaN(d.getTime()) ? null : d
}

export async function POST(req: NextRequest) {
  const g = await requireContent()
  if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const dt = parseDate(b?.scheduleDatetime)
    if (!String(b?.title ?? '').trim() || !dt || !String(b?.location ?? '').trim())
      return NextResponse.json({ error: 'Judul, tanggal, dan lokasi wajib diisi' }, { status: 400 })
    const row = await prisma.massSchedule.create({
      data: {
        title: String(b.title), scheduleDatetime: dt, location: String(b.location),
        presider: b?.presider ? String(b.presider) : null,
        notes: b?.notes ? String(b.notes) : null,
        isRecurring: !!b?.isRecurring, recurringDay: b?.recurringDay ? String(b.recurringDay) : null,
        createdById: g.userId,
      },
    })
    await writeAudit({ entityType: 'MassSchedule', entityId: row.id, action: 'create', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menyimpan' }, { status: 500 }) }
}

export async function PUT(req: NextRequest) {
  const g = await requireContent()
  if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const id = String(b?.id ?? '')
    const dt = parseDate(b?.scheduleDatetime)
    if (!id || !dt) return NextResponse.json({ error: 'Data tidak valid' }, { status: 400 })
    await prisma.massSchedule.update({
      where: { id },
      data: {
        title: String(b?.title ?? ''), scheduleDatetime: dt, location: String(b?.location ?? ''),
        presider: b?.presider ? String(b.presider) : null, notes: b?.notes ? String(b.notes) : null,
        isRecurring: !!b?.isRecurring, recurringDay: b?.recurringDay ? String(b.recurringDay) : null,
      },
    })
    await writeAudit({ entityType: 'MassSchedule', entityId: id, action: 'update', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal memperbarui' }, { status: 500 }) }
}

export async function DELETE(req: NextRequest) {
  const g = await requireContent()
  if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    await prisma.massSchedule.delete({ where: { id } })
    await writeAudit({ entityType: 'MassSchedule', entityId: id, action: 'delete', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menghapus' }, { status: 500 }) }
}
