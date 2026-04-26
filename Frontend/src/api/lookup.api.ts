import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { LookupModel, DepartmentModel, JobTitleModel, GradeModel } from '../types/lookup.types'

export const getNationalities = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/nationalities').then((r) => r.data)

export const getDepartments = () =>
  api.get<ApiResponse<DepartmentModel[]>>('/lookup/departments').then((r) => r.data)

export const getJobTitles = () =>
  api.get<ApiResponse<JobTitleModel[]>>('/lookup/job-titles').then((r) => r.data)

export const getLocations = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/locations').then((r) => r.data)

export const getGrades = () =>
  api.get<ApiResponse<GradeModel[]>>('/lookup/grades').then((r) => r.data)

export const getLeaveTypes = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/leave-types').then((r) => r.data)

export const getDocumentTypes = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/document-types').then((r) => r.data)

export const getQualificationTypes = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/qualification-types').then((r) => r.data)

export const getTrainingTypes = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/training-types').then((r) => r.data)

export const getCommitteeTypes = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/committee-types').then((r) => r.data)
