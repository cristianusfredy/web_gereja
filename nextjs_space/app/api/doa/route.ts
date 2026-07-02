import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { sendAdminNotification } from '@/lib/notify'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const name = (body?.name ?? '').toString().trim()
    const email = (body?.email ?? '').toString().trim()
    const category = (body?.category ?? '').toString().trim()
    const requestText = (body?.request ?? '').toString().trim()
    const isAnonymous = Boolean(body?.isAnonymous)
    if (!name || !requestText) {
      return NextResponse.json({ success: false, message: 'Nama dan isi permohonan doa wajib diisi.' }, { status: 400 })
    }
    await prisma.prayerRequest.create({
      data: { name, email: email || null, category: category || null, request: requestText, isAnonymous },
    })

    await sendAdminNotification({
      notificationId: process.env.NOTIF_ID_PERMOHONAN_DOA_BARU,
      subject: `Permohonan Doa Baru${isAnonymous ? ' (Anonim)' : ` dari ${name}`}`,
      replyTo: email || undefined,
      htmlBody: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto"><h2 style="color:#B07A2E;border-bottom:2px solid #B07A2E;padding-bottom:10px">Permohonan Doa Baru</h2><div style="background:#faf6ef;padding:20px;border-radius:8px"><p><strong>Dari:</strong> ${isAnonymous ? 'Anonim' : name}</p><p><strong>Kategori:</strong> ${category || '-'}</p><p><strong>Intensi Doa:</strong></p><div style="background:#fff;padding:15px;border-radius:4px;border-left:4px solid #2E6B4E">${requestText.replace(/\n/g, '<br>')}</div></div></div>`,
    })

    return NextResponse.json({ success: true, message: 'Permohonan doa berhasil dikirim.' })
  } catch (e) {
    console.error('Doa error:', e)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan.' }, { status: 500 })
  }
}
