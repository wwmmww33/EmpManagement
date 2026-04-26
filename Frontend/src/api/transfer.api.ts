import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpTransferModel, SaveEmpTransferRequest } from '../types/employee.types'

export const getTransfers = (empId: number) =>
  api.get<ApiResponse<EmpTransferModel[]>>(`/transfer/${empId}`).then((r) => r.data)

export const saveTransfer = (data: SaveEmpTransferRequest) =>
  api.post<ApiResponse<{ transferId: number }>>('/transfer', data).then((r) => r.data)

export const deleteTransfer = (transferId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/transfer/${transferId}`, { params: { actionBy } }).then((r) => r.data)
