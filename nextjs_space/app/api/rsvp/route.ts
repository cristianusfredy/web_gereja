import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const eventId = (body?.eventId ?? '').toString()
    const name = (body?.name ?? '').toString().trim()
    const email = (body?.email ?? '').toString().trim().toLowerCase()
    if (!eventId || !name || !email) {
      return NextResponse.json({ success: false, message: 'Nama dan email wajib diisi.' }, { status: 400 })
    }
    const event = await prisma.omkEvent.findUnique({ where: { id: eventId }, include: { _count: { select: { rsvps: true } } } })
    if (!event || event.status !== 'published') {
      return NextResponse.json({ success: false, message: 'Kegiatan tidak ditemukan.' }, { status: 404 })
    }
    if (event.capacity && event._count.rsvps >= event.capacity) {
      return NextResponse.json({ success: false, message: 'Kuota kegiatan sudah penuh.' }, { status: 409 })
    }
    await prisma.omkRsvp.create({
      data: { eventId, name, email, phone: (body?.phone ?? '').toString() || null, notes: (body?.notes ?? '').toString() || null },
    })
    return NextResponse.json({ success: true, message: 'Pendaftaran berhasil.' })
  } catch (e) {
    console.error('RSVP error:', e)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan.' }, { status: 500 })
  }
}
