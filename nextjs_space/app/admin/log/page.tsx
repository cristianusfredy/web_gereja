import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isSuperAdmin } from '@/lib/rbac'
import { AdminHeader, EmptyState } from '@/components/admin/admin-ui'
import { formatTanggalJam } from '@/lib/utils'
import { ScrollText } from 'lucide-react'

export const dynamic = 'force-dynamic'

const ACTION_LABEL: Record<string, string> = { create: 'Membuat', update: 'Memperbarui', delete: 'Menghapus', review: 'Meninjau' }

export default async function Page() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role as string ?? ''
  if (!isSuperAdmin(role)) redirect('/admin')
  const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100, include: { performedBy: { select: { name: true, email: true } } } }).catch(() => [])
  return (
    <div>
      <AdminHeader title="Log Aktivitas" desc="Riwayat 100 aktivitas terakhir para pengurus." />
      {(!rows || rows.length === 0) ? <EmptyState text="Belum ada aktivitas tercatat." /> : (
        <div className="space-y-2">
          {rows.map((l: any) => (
            <div key={l.id} className="flex items-center gap-3 rounded-lg border bg-card p-3 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground shrink-0"><ScrollText className="h-4 w-4" /></span>
              <div className="flex-1 min-w-0">
                <p className="text-sm"><span className="font-medium">{l?.performedBy?.name ?? l?.performedBy?.email ?? 'Sistem'}</span> {ACTION_LABEL[l?.action] ?? l?.action} <span className="text-muted-foreground">{l?.entityType}</span></p>
                <p className="text-xs text-muted-foreground">{formatTanggalJam(l?.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
