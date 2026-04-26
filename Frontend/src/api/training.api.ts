import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { EmpTrainingModel, SaveEmpTrainingRequest } from '../types/employee.types'

export const getTrainings = (empId: number) =>
  api.get<ApiResponse<EmpTrainingModel[]>>(`/training/${empId}`).then((r) => r.data)

export const saveTraining = (data: SaveEmpTrainingRequest) =>
  api.post<ApiResponse<{ trainingId: number }>>('/training', data).then((r) => r.data)

export const deleteTraining = (trainingId: number, actionBy: number) =>
  api.delete<ApiResponse<null>>(`/training/${trainingId}`, { params: { actionBy } }).then((r) => r.data)
