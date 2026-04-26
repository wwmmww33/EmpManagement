import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { LoginRequest, LoginResponse, ChangePasswordRequest } from '../types/auth.types'

export const login = (data: LoginRequest) =>
  api.post<ApiResponse<LoginResponse>>('/auth/login', data).then((r) => r.data)

export const changePassword = (data: ChangePasswordRequest) =>
  api.post<ApiResponse<null>>('/auth/change-password', data).then((r) => r.data)
