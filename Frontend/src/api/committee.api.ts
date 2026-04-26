import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpCommitteeModel, SaveEmpCommitteeRequest } from '../types/employee.types'

export const getCommittees = (empId: number) =>
  api.get<ApiResponse<EmpCommitteeModel[]>>(`/committee/${empId}`).then((r) => r.data)

export const saveCommittee = (data: SaveEmpCommitteeRequest) =>
  api.post<ApiResponse<{ ecId: number }>>('/committee', data).then((r) => r.data)

export const deleteCommittee = (ecId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/committee/${ecId}`, { params: { actionBy } }).then((r) => r.data)
