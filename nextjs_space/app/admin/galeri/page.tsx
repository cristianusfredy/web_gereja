import { prisma } from '@/lib/db'
import { getFileUrl } from '@/lib/s3'
import { GaleriManager } from '@/components/admin/galeri-manager'

export const dynamic = 'force-dynamic'

function isExternal(p: string) { return /^https?:\/\//i.test(p) }

export default async function Page() {
  const rows = await prisma.galleryItem.findMany({ orderBy: { createdAt: 'desc' } }).catch(() => [])
  const items = await Promise.all((rows ?? []).map(async (r) => {
    let url = r.cloudStoragePath
    if (!isExternal(url)) { try { url = await getFileUrl(r.cloudStoragePath, 'image/jpeg', r.isPublic) } catch { url = '' } }
    return { id: r.id, title: r.title, description: r.description, cloudStoragePath: r.cloudStoragePath, category: r.category, url }
  }))
  return <GaleriManager items={items} />
}
