import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpPerformanceModel, SaveEmpPerformanceRequest } from '../types/employee.types'

export const getPerformances = (empId: number) =>
  api.get<ApiResponse<EmpPerformanceModel[]>>(`/performance/${empId}`).then((r) => r.data)

export const savePerformance = (data: SaveEmpPerformanceRequest) =>
  api.post<ApiResponse<{ performanceId: number }>>('/performance', data).then((r) => r.data)

export const deletePerformance = (performanceId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/performance/${performanceId}`, { params: { actionBy } }).then((r) => r.data)
