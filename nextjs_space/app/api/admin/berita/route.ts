import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireContent } from '@/lib/api-auth'
import { writeAudit } from '@/lib/audit'
import { slugify } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const g = await requireContent()
  if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const title = String(b?.title ?? '').trim()
    if (!title || !String(b?.content ?? '').trim()) return NextResponse.json({ error: 'Judul dan isi wajib diisi' }, { status: 400 })
    let slug = slugify(title)
    const exists = await prisma.news.findUnique({ where: { slug } })
    if (exists) slug = `${slug}-${Date.now().toString().slice(-5)}`
    const status = b?.status === 'published' ? 'published' : 'draft'
    const news = await prisma.news.create({
      data: {
        title, slug,
        excerpt: b?.excerpt ? String(b.excerpt) : null,
        content: String(b?.content),
        imageUrl: b?.imageUrl ? String(b.imageUrl) : null,
        category: ['berita', 'renungan', 'pengumuman'].includes(b?.category) ? b.category : 'berita',
        status,
        authorId: g.userId,
        publishedAt: status === 'published' ? new Date() : null,
      },
    })
    await writeAudit({ entityType: 'News', entityId: news.id, action: 'create', performedById: g.userId, details: { title } })
    return NextResponse.json({ ok: true, id: news.id })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Gagal menyimpan' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const g = await requireContent()
  if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const id = String(b?.id ?? '')
    if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    const status = b?.status === 'published' ? 'published' : b?.status === 'archived' ? 'archived' : 'draft'
    const existing = await prisma.news.findUnique({ where: { id } })
    await prisma.news.update({
      where: { id },
      data: {
        title: String(b?.title ?? ''),
        excerpt: b?.excerpt ? String(b.excerpt) : null,
        content: String(b?.content ?? ''),
        imageUrl: b?.imageUrl ? String(b.imageUrl) : null,
        category: ['berita', 'renungan', 'pengumuman'].includes(b?.category) ? b.category : 'berita',
        status,
        publishedAt: status === 'published' ? (existing?.publishedAt ?? new Date()) : existing?.publishedAt ?? null,
      },
    })
    await writeAudit({ entityType: 'News', entityId: id, action: 'update', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Gagal memperbarui' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const g = await requireContent()
  if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    await prisma.news.delete({ where: { id } })
    await writeAudit({ entityType: 'News', entityId: id, action: 'delete', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Gagal menghapus' }, { status: 500 })
  }
}
