import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isSuperAdmin } from '@/lib/rbac'
import { PenggunaManager } from '@/components/admin/pengguna-manager'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role as string ?? ''
  const meId = (session?.user as any)?.id as string ?? ''
  if (!isSuperAdmin(role)) redirect('/admin')
  const rows = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } }).catch(() => [])
  const items = (rows ?? []).map((r) => ({ id: r.id, name: r.name, email: r.email, role: r.role, createdAt: r.createdAt.toISOString() }))
  return <PenggunaManager items={items} meId={meId} />
}
