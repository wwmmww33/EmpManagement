import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpLeaveModel, EmpLeaveBalanceModel, SaveEmpLeaveRequest } from '../types/employee.types'

export const getLeaves = (empId: number) =>
  api.get<ApiResponse<EmpLeaveModel[]>>(`/leave/${empId}`).then((r) => r.data)

export const getLeaveBalance = (empId: number) =>
  api.get<ApiResponse<EmpLeaveBalanceModel[]>>(`/leave/${empId}/balance`).then((r) => r.data)

export const saveLeave = (data: SaveEmpLeaveRequest) =>
  api.post<ApiResponse<{ leaveId: number }>>('/leave', data).then((r) => r.data)

export const deleteLeave = (leaveId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/leave/${leaveId}`, { params: { actionBy } }).then((r) => r.data)
