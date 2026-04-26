import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type {
  DepartmentModel,
  JobTitleModel,
  GradeModel,
  LocationModel,
  LookupModel,
  SaveDepartmentRequest,
  SaveJobTitleRequest,
  SaveGradeRequest,
  SaveLocationRequest,
  SaveLookupRequest,
} from '../types/lookup.types'

// ── Departments ───────────────────────────────────────────────────────────────
export const saveDepartment = (req: SaveDepartmentRequest) =>
  api.post<ApiResponse<number>>('/lookup/departments', req).then((r) => r.data)

export const deleteDepartment = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/lookup/departments/${id}`, { params: { actionBy } }).then((r) => r.data)

export const moveDepartment = (id: number, newParentId: number | null, actionBy: number) =>
  api.patch<ApiResponse>(`/lookup/departments/${id}/parent`, null, { params: { newParentId, actionBy } }).then((r) => r.data)

// ── Job Titles ────────────────────────────────────────────────────────────────
export const saveJobTitle = (req: SaveJobTitleRequest) =>
  api.post<ApiResponse<number>>('/lookup/job-titles', req).then((r) => r.data)

export const deleteJobTitle = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/lookup/job-titles/${id}`, { params: { actionBy } }).then((r) => r.data)

// ── Grades ────────────────────────────────────────────────────────────────────
export const getGradesAdmin = () =>
  api.get<ApiResponse<GradeModel[]>>('/lookup/grades-admin').then((r) => r.data)

export const saveGrade = (req: SaveGradeRequest) =>
  api.post<ApiResponse<number>>('/lookup/grades', req).then((r) => r.data)

export const deleteGrade = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/lookup/grades/${id}`, { params: { actionBy } }).then((r) => r.data)

// ── Locations ─────────────────────────────────────────────────────────────────
export const getLocationsAdmin = () =>
  api.get<ApiResponse<LocationModel[]>>('/lookup/locations-admin').then((r) => r.data)

export const saveLocation = (req: SaveLocationRequest) =>
  api.post<ApiResponse<number>>('/lookup/locations', req).then((r) => r.data)

export const deleteLocation = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/lookup/locations/${id}`, { params: { actionBy } }).then((r) => r.data)

// ── Types (leave / qualification / training) ──────────────────────────────────
export const saveType = (req: SaveLookupRequest) =>
  api.post<ApiResponse<number>>('/lookup/types', req).then((r) => r.data)

export const deleteType = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/lookup/types/${id}`, { params: { actionBy } }).then((r) => r.data)

// ── Document Types ────────────────────────────────────────────────────────────
export const getDocumentTypesAdmin = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/document-types-admin').then((r) => r.data)

export const saveDocumentType = (req: SaveLookupRequest) =>
  api.post<ApiResponse<number>>('/lookup/document-types', req).then((r) => r.data)

export const deleteDocumentType = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/lookup/document-types/${id}`, { params: { actionBy } }).then((r) => r.data)

// ── Committee Types ───────────────────────────────────────────────────────────
export const getCommitteeTypesAdmin = () =>
  api.get<ApiResponse<LookupModel[]>>('/lookup/committee-types-admin').then((r) => r.data)

export const saveCommitteeType = (req: SaveLookupRequest) =>
  api.post<ApiResponse<number>>('/lookup/committee-types', req).then((r) => r.data)

export const deleteCommitteeType = (id: number, actionBy: number) =>
  api.delete<ApiResponse>(`/lookup/committee-types/${id}`, { params: { actionBy } }).then((r) => r.data)

// Re-export read endpoints used for admin lists
export { getDepartments, getJobTitles, getLeaveTypes } from './lookup.api'
export type { DepartmentModel, JobTitleModel, GradeModel, LocationModel, LookupModel }
