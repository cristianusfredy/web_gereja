import { prisma } from '@/lib/db'
import { PageHero } from '@/components/public/page-hero'
import { GalleryGrid } from '@/components/public/gallery-grid'
import { getFileUrl } from '@/lib/s3'

export const dynamic = 'force-dynamic'

function isExternal(p: string) { return /^https?:\/\//.test(p) }

export default async function GaleriPage() {
  const raw = await prisma.galleryItem.findMany({ orderBy: { createdAt: 'desc' } })
  const items = await Promise.all(
    raw.map(async (g) => ({
      id: g.id,
      title: g.title,
      description: g.description,
      category: g.category,
      url: isExternal(g.cloudStoragePath) ? g.cloudStoragePath : await getFileUrl(g.cloudStoragePath, 'image/jpeg', g.isPublic),
    }))
  )

  return (
    <div>
      <PageHero title="Galeri" highlight="Kegiatan" subtitle="Momen kebersamaan umat dalam berbagai kegiatan liturgi, sosial, dan komunitas gereja." />
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12">
        <GalleryGrid items={items} />
      </section>
    </div>
  )
}
