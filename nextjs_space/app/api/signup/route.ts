import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const email = (body?.email ?? '').toString().toLowerCase().trim()
    const password = (body?.password ?? '').toString()
    const name = (body?.name ?? '').toString().trim()

    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Email dan kata sandi (min. 6 karakter) wajib diisi.' },
        { status: 400 }
      )
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Email sudah terdaftar. Silakan masuk.' },
        { status: 409 }
      )
    }

    const hashed = await bcrypt.hash(password, 10)
    await prisma.user.create({
      data: { email, password: hashed, name: name || null, role: 'jemaat' },
    })

    return NextResponse.json({ success: true, message: 'Pendaftaran berhasil.' })
  } catch (e) {
    console.error('Signup error:', e)
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan. Silakan coba lagi.' },
      { status: 500 }
    )
  }
}
