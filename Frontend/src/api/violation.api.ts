import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpViolationModel, SaveEmpViolationRequest } from '../types/employee.types'

export const getViolations = (empId: number) =>
  api.get<ApiResponse<EmpViolationModel[]>>(`/violation/${empId}`).then((r) => r.data)

export const saveViolation = (data: SaveEmpViolationRequest) =>
  api.post<ApiResponse<{ violationId: number }>>('/violation', data).then((r) => r.data)

export const deleteViolation = (violationId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/violation/${violationId}`, { params: { actionBy } }).then((r) => r.data)
