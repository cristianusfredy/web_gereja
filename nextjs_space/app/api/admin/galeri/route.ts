import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireContent } from '@/lib/api-auth'
import { writeAudit } from '@/lib/audit'
import { deleteFile } from '@/lib/s3'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const path = String(b?.cloudStoragePath ?? '').trim()
    if (!String(b?.title ?? '').trim() || !path) return NextResponse.json({ error: 'Judul dan gambar wajib diisi' }, { status: 400 })
    const row = await prisma.galleryItem.create({ data: {
      title: String(b.title), description: b?.description ? String(b.description) : null,
      cloudStoragePath: path, isPublic: b?.isPublic !== false, category: b?.category ? String(b.category) : null,
      uploadedById: g.userId,
    } })
    await writeAudit({ entityType: 'GalleryItem', entityId: row.id, action: 'create', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menyimpan' }, { status: 500 }) }
}

export async function DELETE(req: NextRequest) {
  const g = await requireContent(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const id = req.nextUrl.searchParams.get('id'); if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    const item = await prisma.galleryItem.findUnique({ where: { id } })
    if (item && !/^https?:\/\//i.test(item.cloudStoragePath)) { try { await deleteFile(item.cloudStoragePath) } catch {} }
    await prisma.galleryItem.delete({ where: { id } })
    await writeAudit({ entityType: 'GalleryItem', entityId: id, action: 'delete', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menghapus' }, { status: 500 }) }
}
