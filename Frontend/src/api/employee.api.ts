import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type {
  EmpPersonalDetailModel,
  EmpListItemModel,
  EmpDropdownModel,
  SaveEmpPersonalDetailRequest,
} from '../types/employee.types'

export const getEmployeeStats = () =>
  api.get<ApiResponse<{ total: number; active: number; inactive: number; newThisMonth: number }>>('/employee/stats').then((r) => r.data)

export const getEmployee = (empId: number) =>
  api.get<ApiResponse<EmpPersonalDetailModel>>(`/employee/${empId}`).then((r) => r.data)

export const getEmployeeList = (params: {
  searchText?: string
  isActive?: boolean
  pageNumber?: number
  pageSize?: number
}) =>
  api.get<ApiResponse<EmpListItemModel[]>>('/employee', { params }).then((r) => r.data)

export const getEmployeeDropdown = () =>
  api.get<ApiResponse<EmpDropdownModel[]>>('/employee/dropdown').then((r) => r.data)

export const saveEmployee = (data: SaveEmpPersonalDetailRequest) =>
  api.post<ApiResponse<{ empId: number }>>('/employee', data).then((r) => r.data)

export const deleteEmployee = (empId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/employee/${empId}`, { params: { actionBy } }).then((r) => r.data)
