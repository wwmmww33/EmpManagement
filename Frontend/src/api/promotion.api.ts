import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpPromotionModel, SaveEmpPromotionRequest } from '../types/employee.types'

export const getPromotions = (empId: number) =>
  api.get<ApiResponse<EmpPromotionModel[]>>(`/promotion/${empId}`).then((r) => r.data)

export const savePromotion = (data: SaveEmpPromotionRequest) =>
  api.post<ApiResponse<{ promotionId: number }>>('/promotion', data).then((r) => r.data)

export const deletePromotion = (promotionId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/promotion/${promotionId}`, { params: { actionBy } }).then((r) => r.data)
