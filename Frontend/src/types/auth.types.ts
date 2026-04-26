export interface LoginRequest {
  emailId: string
  password: string
}

export interface UserPermission {
  moduleKey: string
  isView: boolean
  isAdd: boolean
  isEdit: boolean
  isDelete: boolean
  isApprove: boolean
  isExport: boolean
}

export interface UserDetailModel {
  userId: number
  empId: number
  fullName: string
  fullNameAR: string
  emailId: string
  roleId: number
  roleName: string
  isActive: boolean
  permissions: UserPermission[]
}

export interface LoginResponse {
  token: string
  expiresAt: string
  user: UserDetailModel
}

export interface ChangePasswordRequest {
  userId: number
  oldPassword: string
  newPassword: string
}
