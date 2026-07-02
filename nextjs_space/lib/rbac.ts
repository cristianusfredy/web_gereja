export type AppRole = 'super_admin' | 'admin_konten' | 'bendahara' | 'jemaat'

export const ROLE_LABEL: Record<string, string> = {
  super_admin: 'Super Admin',
  admin_konten: 'Admin Konten',
  bendahara: 'Bendahara',
  jemaat: 'Jemaat',
}

export function canManageContent(role?: string | null): boolean {
  return role === 'super_admin' || role === 'admin_konten'
}

export function canManageFinance(role?: string | null): boolean {
  return role === 'super_admin' || role === 'bendahara'
}

export function isSuperAdmin(role?: string | null): boolean {
  return role === 'super_admin'
}

export function isAdminRole(role?: string | null): boolean {
  return role === 'super_admin' || role === 'admin_konten' || role === 'bendahara'
}
