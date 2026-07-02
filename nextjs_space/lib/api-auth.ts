import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { canManageContent, canManageFinance, isSuperAdmin, isAdminRole } from './rbac'

export type Guard = { ok: true; userId: string; role: string; name: string } | { ok: false; status: number }

async function base(): Promise<{ userId: string; role: string; name: string } | null> {
  const session = await getServerSession(authOptions)
  const user = session?.user as any
  if (!user?.id) return null
  return { userId: user.id as string, role: (user.role as string) ?? '', name: (user.name as string) ?? '' }
}

export async function requireContent(): Promise<Guard> {
  const u = await base()
  if (!u) return { ok: false, status: 401 }
  if (!canManageContent(u.role)) return { ok: false, status: 403 }
  return { ok: true, ...u }
}

export async function requireFinance(): Promise<Guard> {
  const u = await base()
  if (!u) return { ok: false, status: 401 }
  if (!canManageFinance(u.role)) return { ok: false, status: 403 }
  return { ok: true, ...u }
}

export async function requireSuper(): Promise<Guard> {
  const u = await base()
  if (!u) return { ok: false, status: 401 }
  if (!isSuperAdmin(u.role)) return { ok: false, status: 403 }
  return { ok: true, ...u }
}

export async function requireAdmin(): Promise<Guard> {
  const u = await base()
  if (!u) return { ok: false, status: 401 }
  if (!isAdminRole(u.role)) return { ok: false, status: 403 }
  return { ok: true, ...u }
}
