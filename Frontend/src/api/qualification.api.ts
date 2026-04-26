import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpQualificationModel, SaveEmpQualificationRequest } from '../types/employee.types'

export const getQualifications = (empId: number) =>
  api.get<ApiResponse<EmpQualificationModel[]>>(`/qualification/${empId}`).then((r) => r.data)

export const saveQualification = (data: SaveEmpQualificationRequest) =>
  api.post<ApiResponse<{ qualId: number }>>('/qualification', data).then((r) => r.data)

export const deleteQualification = (qualId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/qualification/${qualId}`, { params: { actionBy } }).then((r) => r.data)
