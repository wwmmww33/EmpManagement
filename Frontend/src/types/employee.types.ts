// ─── Personal Detail ─────────────────────────────────────────────────────────
export interface EmpPersonalDetailModel {
  empId: number
  firstName: string | null
  firstNameAR: string | null
  middleName: string | null
  middleNameAR: string | null
  lastName: string | null
  lastNameAR: string | null
  fourthName: string | null
  fourthNameAR: string | null
  civilNo: string | null
  fileNo: string | null
  emailId: string
  mobileNo: string | null
  phoneNo: string | null
  gender: string | null
  dateOfBirth: string | null
  hireDate: string | null
  placeOfBirth: string | null
  nationalityId: number | null
  nationalityName: string | null
  maritalStatusId: number | null
  maritalStatusName: string | null
  religionId: number | null
  religionName: string | null
  bloodGroup: string | null
  address: string | null
  currentAddress: string | null
  profileImage: string | null
  isActive: boolean
  expiryDateCivilNo: string | null
  passportNo: string | null
  expiryDatePassportNo: string | null
  closestRelativeName: string | null
  closestRelativeNameAR: string | null
  relationWithRelative: string | null
  relativeMobileNo: string | null
  departmentId: number | null
  departmentName: string | null
  jobTitleId: number | null
  jobTitleName: string | null
  gradeId: number | null
  gradeName: string | null
  locationId: number | null
  locationName: string | null
  createdDate: string | null
}

export interface EmpListItemModel {
  empId: number
  fullName: string | null
  fullNameAR: string | null
  civilNo: string | null
  fileNo: string | null
  emailId: string | null
  departmentName: string | null
  jobTitleName: string | null
  gradeName: string | null
  isActive: boolean
  hireDate: string | null
}

export interface EmpDropdownModel {
  empId: number
  fullName: string | null
  fullNameAR: string | null
  fileNo: string | null
}

export interface SaveEmpPersonalDetailRequest {
  empId: number
  firstName: string | null
  firstNameAR: string | null
  middleName: string | null
  middleNameAR: string | null
  lastName: string | null
  lastNameAR: string | null
  fourthName: string | null
  fourthNameAR: string | null
  civilNo: string | null
  fileNo: string | null
  emailId: string
  mobileNo: string | null
  phoneNo: string | null
  gender: string | null
  dateOfBirth: string | null
  hireDate: string | null
  placeOfBirth: string | null
  nationalityId: number | null
  maritalStatusId: number | null
  religionId: number | null
  bloodGroup: string | null
  address: string | null
  currentAddress: string | null
  profileImage: string | null
  isActive: boolean
  expiryDateCivilNo: string | null
  passportNo: string | null
  expiryDatePassportNo: string | null
  closestRelativeName: string | null
  closestRelativeNameAR: string | null
  relationWithRelative: string | null
  relativeMobileNo: string | null
  departmentId: number | null
  jobTitleId: number | null
  gradeId: number | null
  locationId: number | null
  actionBy: number
}

// ─── Leave ───────────────────────────────────────────────────────────────────
export interface EmpLeaveModel {
  leaveId: number
  empId: number
  empFullName: string | null
  leaveTypeId: number
  leaveTypeName: string | null
  fromDate: string
  toDate: string
  totalDays: number
  reason: string | null
  statusId: number
  statusName: string | null
  approvedBy: number | null
  approvedByName: string | null
  approvedDate: string | null
  rejectReason: string | null
  createdDate: string | null
}

export interface EmpLeaveBalanceModel {
  empId: number
  leaveTypeId: number
  leaveTypeName: string | null
  totalEntitled: number
  totalUsed: number
  balance: number
}

export interface SaveEmpLeaveRequest {
  leaveId: number
  empId: number
  leaveTypeId: number
  fromDate: string
  toDate: string
  reason: string | null
  actionBy: number
}

// ─── Qualification ────────────────────────────────────────────────────────────
export interface EmpQualificationModel {
  qualId: number
  empId: number
  qualificationTypeId: number
  qualificationTypeName: string | null
  degreeName: string | null
  university: string | null
  country: string | null
  graduationYear: number | null
  specialization: string | null
  certificateEquivalency: string | null
  attachmentPath: string | null
  createdDate: string | null
}

export interface SaveEmpQualificationRequest {
  qualId: number
  empId: number
  qualificationTypeId: number
  degreeName: string | null
  university: string | null
  country: string | null
  graduationYear: number | null
  specialization: string | null
  certificateEquivalency: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Training ────────────────────────────────────────────────────────────────
export interface EmpTrainingModel {
  trainingId: number
  empId: number
  trainingTypeId: number
  trainingTypeName: string | null
  trainingName: string | null
  institution: string | null
  country: string | null
  startDate: string | null
  endDate: string | null
  durationDays: number | null
  certificateNo: string | null
  attachmentPath: string | null
  createdDate: string | null
}

export interface SaveEmpTrainingRequest {
  trainingId: number
  empId: number
  trainingTypeId: number
  trainingName: string | null
  institution: string | null
  country: string | null
  startDate: string | null
  endDate: string | null
  certificateNo: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Salary ──────────────────────────────────────────────────────────────────
export interface EmpSalaryModel {
  salaryId: number
  empId: number
  empFullName: string | null
  basicSalary: number
  housingAllowance: number
  transportAllowance: number
  otherAllowances: number
  totalSalary: number
  effectiveDate: string
  endDate: string | null
  isActive: boolean
  notes: string | null
  createdDate: string | null
}

export interface SaveEmpSalaryRequest {
  salaryId: number
  empId: number
  basicSalary: number
  housingAllowance: number
  transportAllowance: number
  otherAllowances: number
  effectiveDate: string
  notes: string | null
  actionBy: number
}

// ─── Document ────────────────────────────────────────────────────────────────
export interface EmpDocumentModel {
  docId: number
  empId: number
  documentTypeId: number
  documentTypeName: string | null
  documentNo: string | null
  issueDate: string | null
  expirationDate: string | null
  issuedBy: string | null
  attachmentPath: string | null
  isExpired: boolean
  daysToExpiry: number | null
  createdDate: string | null
}

export interface SaveEmpDocumentRequest {
  docId: number
  empId: number
  documentTypeId: number
  documentNo: string | null
  issueDate: string | null
  expirationDate: string | null
  issuedBy: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Violation ───────────────────────────────────────────────────────────────
export interface EmpViolationModel {
  violationId: number
  empId: number
  violationTypeId: number
  violationTypeName: string | null
  violationDate: string
  description: string | null
  penalty: string | null
  statusId: number
  statusName: string | null
  attachmentPath: string | null
  createdDate: string | null
}

export interface SaveEmpViolationRequest {
  violationId: number
  empId: number
  violationTypeId: number
  violationDate: string
  description: string | null
  penalty: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Absence ─────────────────────────────────────────────────────────────────
export interface EmpAbsenceModel {
  absenceId: number
  empId: number
  absenceDate: string
  locationId: number | null
  locationName: string | null
  reason: string | null
  isExcused: boolean
  createdDate: string | null
}

export interface SaveEmpAbsenceRequest {
  absenceId: number
  empId: number
  absenceDate: string
  locationId: number | null
  reason: string | null
  isExcused: boolean
  actionBy: number
}

// ─── Transfer ────────────────────────────────────────────────────────────────
export interface EmpTransferModel {
  transferId: number
  empId: number
  fromDepartmentId: number
  fromDepartmentName: string | null
  toDepartmentId: number
  toDepartmentName: string | null
  fromLocationId: number | null
  fromLocationName: string | null
  toLocationId: number | null
  toLocationName: string | null
  effectiveDate: string
  reason: string | null
  statusId: number
  statusName: string | null
  attachmentPath: string | null
  createdDate: string | null
}

export interface SaveEmpTransferRequest {
  transferId: number
  empId: number
  fromDepartmentId: number
  toDepartmentId: number
  fromLocationId: number | null
  toLocationId: number | null
  effectiveDate: string
  reason: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Promotion ───────────────────────────────────────────────────────────────
export interface EmpPromotionModel {
  promotionId: number
  empId: number
  fromGradeId: number
  fromGradeName: string | null
  toGradeId: number
  toGradeName: string | null
  fromJobTitleId: number | null
  fromJobTitleName: string | null
  toJobTitleId: number | null
  toJobTitleName: string | null
  effectiveDate: string
  decisionNo: string | null
  reason: string | null
  attachmentPath: string | null
  createdDate: string | null
}

export interface SaveEmpPromotionRequest {
  promotionId: number
  empId: number
  fromGradeId: number
  toGradeId: number
  fromJobTitleId: number | null
  toJobTitleId: number | null
  effectiveDate: string
  decisionNo: string | null
  reason: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Committee ───────────────────────────────────────────────────────────────
export interface EmpCommitteeModel {
  ecId: number
  empId: number
  ctId: number
  committeeTypeName: string | null
  committeeName: string | null
  committeeNameAR: string | null
  role: string | null
  startDate: string | null
  endDate: string | null
  decisionNo: string | null
  createdDate: string | null
}

export interface SaveEmpCommitteeRequest {
  ecId: number
  empId: number
  ctId: number
  committeeName: string | null
  committeeNameAR: string | null
  role: string | null
  startDate: string | null
  endDate: string | null
  decisionNo: string | null
  actionBy: number
}

// ─── Passport ────────────────────────────────────────────────────────────────
export interface EmpPassportModel {
  passportId: number
  empId: number
  passportNo: string | null
  issueDate: string | null
  expiryDate: string | null
  issuedBy: string | null
  issuedCountry: string | null
  isWithEmployee: boolean
  notes: string | null
  attachmentPath: string | null
  createdDate: string | null
}

export interface SaveEmpPassportRequest {
  passportId: number
  empId: number
  passportNo: string | null
  issueDate: string | null
  expiryDate: string | null
  issuedBy: string | null
  issuedCountry: string | null
  isWithEmployee: boolean
  notes: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Medical ─────────────────────────────────────────────────────────────────
export interface EmpMedicalModel {
  medicalId: number
  empId: number
  medicalTypeId: number
  medicalTypeName: string | null
  checkDate: string | null
  expiryDate: string | null
  result: string | null
  notes: string | null
  attachmentPath: string | null
  createdDate: string | null
}

export interface SaveEmpMedicalRequest {
  medicalId: number
  empId: number
  medicalTypeId: number
  checkDate: string | null
  expiryDate: string | null
  result: string | null
  notes: string | null
  attachmentPath: string | null
  actionBy: number
}

// ─── Performance ─────────────────────────────────────────────────────────────
export interface EmpPerformanceModel {
  performanceId: number
  empId: number
  year: number
  quarterId: number | null
  quarterName: string | null
  score: number
  grade: string | null
  notes: string | null
  evaluatedBy: number | null
  evaluatedByName: string | null
  evaluationDate: string | null
  createdDate: string | null
}

export interface SaveEmpPerformanceRequest {
  performanceId: number
  empId: number
  year: number
  quarterId: number | null
  score: number
  notes: string | null
  actionBy: number
}
