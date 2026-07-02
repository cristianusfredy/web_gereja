import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/api-auth'
import { getFileUrl } from '@/lib/s3'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const g = await requireAdmin(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const path = req.nextUrl.searchParams.get('path')
    const ct = req.nextUrl.searchParams.get('contentType') ?? 'application/octet-stream'
    if (!path) return NextResponse.json({ error: 'Path tidak valid' }, { status: 400 })
    if (/^https?:\/\//i.test(path)) return NextResponse.json({ url: path })
    const url = await getFileUrl(path, ct, false)
    return NextResponse.json({ url })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal' }, { status: 500 }) }
}
