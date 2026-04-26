import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpDocumentModel, SaveEmpDocumentRequest } from '../types/employee.types'

export const getDocuments = (empId: number) =>
  api.get<ApiResponse<EmpDocumentModel[]>>(`/document/${empId}`).then((r) => r.data)

export const saveDocument = (data: SaveEmpDocumentRequest) =>
  api.post<ApiResponse<{ docId: number }>>('/document', data).then((r) => r.data)

export const deleteDocument = (docId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/document/${docId}`, { params: { actionBy } }).then((r) => r.data)
