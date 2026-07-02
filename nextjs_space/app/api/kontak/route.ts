import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { sendAdminNotification } from '@/lib/notify'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const name = (body?.name ?? '').toString().trim()
    const email = (body?.email ?? '').toString().trim()
    const subject = (body?.subject ?? '').toString().trim()
    const message = (body?.message ?? '').toString().trim()
    if (!name || !email || !message) {
      return NextResponse.json({ success: false, message: 'Nama, email, dan pesan wajib diisi.' }, { status: 400 })
    }
    await prisma.contactMessage.create({ data: { name, email, subject: subject || null, message } })

    await sendAdminNotification({
      notificationId: process.env.NOTIF_ID_PESAN_KONTAK_BARU,
      subject: `Pesan Kontak Baru dari ${name}`,
      replyTo: email,
      htmlBody: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto"><h2 style="color:#B07A2E;border-bottom:2px solid #B07A2E;padding-bottom:10px">Pesan Kontak Baru</h2><div style="background:#faf6ef;padding:20px;border-radius:8px"><p><strong>Nama:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Subjek:</strong> ${subject || '-'}</p><p><strong>Pesan:</strong></p><div style="background:#fff;padding:15px;border-radius:4px;border-left:4px solid #B07A2E">${message.replace(/\n/g, '<br>')}</div></div></div>`,
    })

    return NextResponse.json({ success: true, message: 'Pesan berhasil dikirim.' })
  } catch (e) {
    console.error('Kontak error:', e)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan.' }, { status: 500 })
  }
}
