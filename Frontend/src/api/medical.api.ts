import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpMedicalModel, SaveEmpMedicalRequest } from '../types/employee.types'

export const getMedicals = (empId: number) =>
  api.get<ApiResponse<EmpMedicalModel[]>>(`/medical/${empId}`).then((r) => r.data)

export const saveMedical = (data: SaveEmpMedicalRequest) =>
  api.post<ApiResponse<{ medicalId: number }>>('/medical', data).then((r) => r.data)

export const deleteMedical = (medicalId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/medical/${medicalId}`, { params: { actionBy } }).then((r) => r.data)
