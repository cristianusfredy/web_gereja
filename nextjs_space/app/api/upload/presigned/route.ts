import { NextRequest, NextResponse } from 'next/server'
import { requireContent } from '@/lib/api-auth'
import { generatePresignedUploadUrl } from '@/lib/s3'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const fileName = String(b?.fileName ?? '').trim()
    const contentType = String(b?.contentType ?? 'application/octet-stream')
    if (!fileName) return NextResponse.json({ error: 'Nama file wajib diisi' }, { status: 400 })
    const isPublic = b?.isPublic !== false
    const { uploadUrl, cloud_storage_path } = await generatePresignedUploadUrl(fileName, contentType, isPublic)
    return NextResponse.json({ uploadUrl, cloudStoragePath: cloud_storage_path })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal membuat URL unggah' }, { status: 500 }) }
}
