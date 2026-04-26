import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpSalaryModel, SaveEmpSalaryRequest } from '../types/employee.types'

export const getSalaries = (empId: number) =>
  api.get<ApiResponse<EmpSalaryModel[]>>(`/salary/${empId}`).then((r) => r.data)

export const saveSalary = (data: SaveEmpSalaryRequest) =>
  api.post<ApiResponse<{ salaryId: number }>>('/salary', data).then((r) => r.data)

export const deleteSalary = (salaryId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/salary/${salaryId}`, { params: { actionBy } }).then((r) => r.data)
