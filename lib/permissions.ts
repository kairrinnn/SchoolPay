import { Role } from '@prisma/client'

export type Permission =
  | 'students:read' | 'students:write' | 'students:delete'
  | 'classes:read' | 'classes:write' | 'classes:delete'
  | 'payments:read' | 'payments:write'
  | 'reminders:read' | 'reminders:write'
  | 'settings:read' | 'settings:write'
  | 'users:read' | 'users:write' | 'users:delete'

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  DIRECTOR: [
    'students:read', 'students:write', 'students:delete',
    'classes:read', 'classes:write', 'classes:delete',
    'payments:read', 'payments:write',
    'reminders:read', 'reminders:write',
    'settings:read', 'settings:write',
    'users:read', 'users:write', 'users:delete',
  ],
  ADMIN: [
    'students:read', 'students:write', 'students:delete',
    'classes:read', 'classes:write',
    'payments:read', 'payments:write',
    'reminders:read', 'reminders:write',
  ],
  ACCOUNTANT: [
    'students:read',
    'classes:read',
    'payments:read', 'payments:write',
    'reminders:read',
  ],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false
}
