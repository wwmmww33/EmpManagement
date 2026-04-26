import api from './axios'
import type { ApiResponse } from '../types/common.types'

export interface ModuleModel {
  moduleId: number
  moduleKey: string
  moduleName: string
  moduleNameAR: string | null
  sortOrder: number
  isActive: boolean
}

export interface RoleModel {
  roleId: number
  roleName: string
  roleNameAR: string | null
  roleDescription: string | null
  isActive: boolean
}

export interface RolePermission {
  moduleId: number
  moduleKey: string
  moduleName: string
  moduleNameAR: string | null
  isView: boolean
  isAdd: boolean
  isEdit: boolean
  isDelete: boolean
  isApprove: boolean
  isExport: boolean
}

export interface AppUserModel {
  userId: number
  userName: string | null
  emailId: string | null
  roleId: number | null
  roleName: string | null
  isActive: boolean
}

export interface SaveModuleRequest {
  moduleId: number
  moduleKey: string
  moduleName: string
  moduleNameAR: string | null
  sortOrder: number
  isActive: boolean
  actionBy: number
}

export interface SaveRoleRequest {
  roleId: number
  roleName: string
  roleNameAR: string | null
  roleDescription: string | null
  isActive: boolean
  actionBy: number
}

export interface SavePermissionsRequest {
  roleId: number
  permissions: {
    moduleId: number
    isView: boolean; isAdd: boolean; isEdit: boolean
    isDelete: boolean; isApprove: boolean; isExport: boolean
  }[]
  actionBy: number
}

export interface SaveUserRequest {
  userId: number
  userName: string
  emailId: string
  password?: string
  roleId: number | null
  isActive: boolean
  actionBy: number
}

// ── Modules ───────────────────────────────────────────────────────────────────
export const getModules = () =>
  api.get<ApiResponse<ModuleModel[]>>('/roles/modules').then((r) => r.data)

export const saveModule = (req: SaveModuleRequest) =>
  api.post<ApiResponse<number>>('/roles/modules', req).then((r) => r.data)

export const deleteModule = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/roles/modules/${id}`, { params: { actionBy } }).then((r) => r.data)

// ── Roles ─────────────────────────────────────────────────────────────────────
export const getRoles = () =>
  api.get<ApiResponse<RoleModel[]>>('/roles').then((r) => r.data)

export const saveRole = (req: SaveRoleRequest) =>
  api.post<ApiResponse<number>>('/roles', req).then((r) => r.data)

export const deleteRole = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/roles/${id}`, { params: { actionBy } }).then((r) => r.data)

// ── Permissions ───────────────────────────────────────────────────────────────
export const getRolePermissions = (roleId: number) =>
  api.get<ApiResponse<RolePermission[]>>(`/roles/${roleId}/permissions`).then((r) => r.data)

export const saveRolePermissions = (req: SavePermissionsRequest) =>
  api.post<ApiResponse>('/roles/permissions', req).then((r) => r.data)

// ── Users ─────────────────────────────────────────────────────────────────────
export const getUsers = () =>
  api.get<ApiResponse<AppUserModel[]>>('/roles/users').then((r) => r.data)

export const saveUser = (req: SaveUserRequest) =>
  api.post<ApiResponse<number>>('/roles/users', req).then((r) => r.data)

export const deleteUser = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/roles/users/${id}`, { params: { actionBy } }).then((r) => r.data)
