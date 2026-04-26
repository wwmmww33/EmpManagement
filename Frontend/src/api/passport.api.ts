import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpPassportModel, SaveEmpPassportRequest } from '../types/employee.types'

export const getPassports = (empId: number) =>
  api.get<ApiResponse<EmpPassportModel[]>>(`/passport/${empId}`).then((r) => r.data)

export const savePassport = (data: SaveEmpPassportRequest) =>
  api.post<ApiResponse<{ passportId: number }>>('/passport', data).then((r) => r.data)

export const deletePassport = (passportId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/passport/${passportId}`, { params: { actionBy } }).then((r) => r.data)
