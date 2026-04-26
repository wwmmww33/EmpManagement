import { useAuthStore } from '../store/auth.store'

interface PermissionSet {
  canView: boolean
  canAdd: boolean
  canEdit: boolean
  canDelete: boolean
  canApprove: boolean
  canExport: boolean
}

const FULL_ACCESS: PermissionSet = {
  canView: true, canAdd: true, canEdit: true,
  canDelete: true, canApprove: true, canExport: true,
}

const NO_ACCESS: PermissionSet = {
  canView: false, canAdd: false, canEdit: false,
  canDelete: false, canApprove: false, canExport: false,
}

export function usePermission(moduleKey: string): PermissionSet {
  const user = useAuthStore((s) => s.user)

  // no user → no access
  if (!user) return NO_ACCESS

  // admin role (roleId 0 means no assigned role via AssignRole, but UserTypeId=1 was admin)
  // if user has no permissions loaded yet (e.g. legacy admin), grant full access
  if (!user.permissions || user.permissions.length === 0) return FULL_ACCESS

  const perm = user.permissions.find((p) => p.moduleKey === moduleKey)
  if (!perm) return NO_ACCESS

  return {
    canView:    perm.isView,
    canAdd:     perm.isAdd,
    canEdit:    perm.isEdit,
    canDelete:  perm.isDelete,
    canApprove: perm.isApprove,
    canExport:  perm.isExport,
  }
}
