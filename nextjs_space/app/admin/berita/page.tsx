import { prisma } from '@/lib/db'
import { BeritaManager } from '@/components/admin/berita-manager'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const rows = await prisma.news.findMany({ orderBy: { createdAt: 'desc' } }).catch(() => [])
  const items = (rows ?? []).map((n) => ({ id: n.id, title: n.title, excerpt: n.excerpt, content: n.content, imageUrl: n.imageUrl, category: n.category, status: n.status, createdAt: n.createdAt.toISOString() }))
  return <BeritaManager items={items} />
}
