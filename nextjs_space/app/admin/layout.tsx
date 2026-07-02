import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isAdminRole } from '@/lib/rbac'
import { AdminSidebar } from '@/components/admin/sidebar'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role as string | undefined

  if (!session?.user) {
    redirect('/login?callbackUrl=/admin')
  }
  if (!isAdminRole(role)) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar role={role ?? ''} name={session?.user?.name ?? ''} email={session?.user?.email ?? ''} />
      <main className="flex-1 lg:ml-64 min-w-0">
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1200px] mx-auto">{children}</div>
      </main>
    </div>
  )
}
