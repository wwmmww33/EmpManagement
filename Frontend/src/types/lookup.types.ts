export interface LookupModel {
  id: number
  name: string | null
  nameAR: string | null
  code: string | null
  isActive: boolean
}

export interface DepartmentModel {
  departmentId: number
  departmentName: string | null
  departmentNameAR: string | null
  parentDepartmentId: number | null
  parentDepartmentName: string | null
  locationId: number | null
  notes: string | null
  isActive: boolean
}

export interface JobTitleModel {
  jobTitleId: number
  jobTitleName: string | null
  jobTitleNameAR: string | null
  unitId: number | null
  gradeId: number | null
  locationId: number | null
  phone: string | null
  notes: string | null
  isActive: boolean
}

export interface GradeModel {
  gradeId: number
  gradeName: string | null
  gradeNameAR: string | null
  minSalary: number | null
  maxSalary: number | null
  isActive: boolean
}

export interface LocationModel {
  locationId: number
  locationName: string | null
  locationNameAR: string | null
  isActive: boolean
}

export interface NotificationModel {
  notifId: number
  empId: number | null
  userId: number | null
  title: string | null
  titleAR: string | null
  body: string | null
  bodyAR: string | null
  notifType: string | null
  isRead: boolean
  createdDate: string | null
  readDate: string | null
}

// ── Admin save requests ───────────────────────────────────────────────────────

export interface SaveDepartmentRequest {
  departmentId: number
  departmentName: string
  departmentNameAR: string | null
  parentDepartmentId: number | null
  locationId: number | null
  notes: string | null
  isActive: boolean
  actionBy: number
}

export interface SaveJobTitleRequest {
  jobTitleId: number
  jobTitleName: string
  jobTitleNameAR: string | null
  unitId: number | null
  locationId: number | null
  phone: string | null
  notes: string | null
  isActive: boolean
  actionBy: number
}

export interface SaveGradeRequest {
  gradeId: number
  gradeName: string
  gradeNameAR: string | null
  actionBy: number
}

export interface SaveLocationRequest {
  locationId: number
  locationName: string
  locationNameAR: string | null
  actionBy: number
}

export interface SaveLookupRequest {
  id: number
  name: string
  nameAR: string | null
  actionBy: number
}
