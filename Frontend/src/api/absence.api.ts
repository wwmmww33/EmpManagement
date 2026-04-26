import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpAbsenceModel, SaveEmpAbsenceRequest } from '../types/employee.types'

export const getAbsences = (empId: number) =>
  api.get<ApiResponse<EmpAbsenceModel[]>>(`/absence/${empId}`).then((r) => r.data)

export const saveAbsence = (data: SaveEmpAbsenceRequest) =>
  api.post<ApiResponse<{ absenceId: number }>>('/absence', data).then((r) => r.data)

export const deleteAbsence = (absenceId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/absence/${absenceId}`, { params: { actionBy } }).then((r) => r.data)
