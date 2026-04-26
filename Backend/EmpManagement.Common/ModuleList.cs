namespace EmpManagement.Common;

public static class ModuleList
{
    // ─── Authentication ───────────────────────────────────────────────────────
    public const string SP_Login                        = "SP_Login";
    public const string SP_ChangePassword               = "SP_ChangePassword";
    public const string SP_GetUserPermissions           = "SP_GetUserPermissions";

    // ─── Employee Personal Detail ─────────────────────────────────────────────
    public const string SP_GetEmpPersonalDetail         = "SP_GetEmpPersonalDetail";
    public const string SP_GetAllEmployees              = "SP_GetAllEmployees";
    public const string SP_SaveEmpPersonalDetail        = "SP_SaveEmpPersonalDetail";
    public const string SP_DeleteEmployee               = "SP_DeleteEmployee";
    public const string SP_GetEmpDropdownList           = "SP_GetEmpDropdownList";

    // ─── Employee Career ──────────────────────────────────────────────────────
    public const string SP_GetEmpCareerHistory          = "SP_GetEmpCareerHistory";
    public const string SP_SaveEmpCareerHistory         = "SP_SaveEmpCareerHistory";
    public const string SP_GetEmpCurrentPosition        = "SP_GetEmpCurrentPosition";

    // ─── Employee Qualification ───────────────────────────────────────────────
    public const string SP_GetEmpQualification          = "SP_GetEmpQualification";
    public const string SP_SaveEmpQualification         = "SP_SaveEmpQualification";
    public const string SP_DeleteEmpQualification       = "SP_DeleteEmpQualification";

    // ─── Employee Training ────────────────────────────────────────────────────
    public const string SP_GetEmpTraining               = "SP_GetEmpTraining";
    public const string SP_SaveEmpTraining              = "SP_SaveEmpTraining";
    public const string SP_DeleteEmpTraining            = "SP_DeleteEmpTraining";

    // ─── Employee Leave ───────────────────────────────────────────────────────
    public const string SP_GetEmpLeave                  = "SP_GetEmpLeave";
    public const string SP_SaveEmpLeave                 = "SP_SaveEmpLeave";
    public const string SP_ApproveRejectLeave           = "SP_ApproveRejectLeave";
    public const string SP_GetLeaveBalance              = "SP_GetLeaveBalance";

    // ─── Employee Absence ─────────────────────────────────────────────────────
    public const string SP_GetEmpAbsence                = "SP_GetEmpAbsence";
    public const string SP_SaveEmpAbsence               = "SP_SaveEmpAbsence";

    // ─── Employee Violation ───────────────────────────────────────────────────
    public const string SP_GetEmpViolation              = "SP_GetEmpViolation";
    public const string SP_SaveEmpViolation             = "SP_SaveEmpViolation";

    // ─── Employee Documents ───────────────────────────────────────────────────
    public const string SP_GetEmpDocuments              = "SP_GetEmpDocuments";
    public const string SP_SaveEmpDocument              = "SP_SaveEmpDocument";
    public const string SP_DeleteEmpDocument            = "SP_DeleteEmpDocument";
    public const string SP_GetExpiringDocuments         = "SP_GetExpiringDocuments";

    // ─── Employee Salary ──────────────────────────────────────────────────────
    public const string SP_GetEmpSalary                 = "SP_GetEmpSalary";
    public const string SP_SaveEmpSalary                = "SP_SaveEmpSalary";
    public const string SP_GetSalaryReport              = "SP_GetSalaryReport";

    // ─── Employee Performance ─────────────────────────────────────────────────
    public const string SP_GetEmpPerformance            = "SP_GetEmpPerformance";
    public const string SP_SaveEmpPerformance           = "SP_SaveEmpPerformance";

    // ─── Employee Passport ────────────────────────────────────────────────────
    public const string SP_GetEmpPassport               = "SP_GetEmpPassport";
    public const string SP_SaveEmpPassport              = "SP_SaveEmpPassport";

    // ─── Employee Medical ─────────────────────────────────────────────────────
    public const string SP_GetEmpMedical                = "SP_GetEmpMedical";
    public const string SP_SaveEmpMedical               = "SP_SaveEmpMedical";

    // ─── Employee Transfer ────────────────────────────────────────────────────
    public const string SP_GetEmpTransfer               = "SP_GetEmpTransfer";
    public const string SP_SaveEmpTransfer              = "SP_SaveEmpTransfer";

    // ─── Employee Promotion ───────────────────────────────────────────────────
    public const string SP_GetEmpPromotion              = "SP_GetEmpPromotion";
    public const string SP_SaveEmpPromotion             = "SP_SaveEmpPromotion";

    // ─── Employee Committee ───────────────────────────────────────────────────
    public const string SP_GetEmpCommittee              = "SP_GetEmpCommittee";
    public const string SP_SaveEmpCommittee             = "SP_SaveEmpCommittee";

    // ─── Notifications ────────────────────────────────────────────────────────
    public const string SP_GetNotifications             = "SP_GetNotifications";
    public const string SP_MarkNotificationRead         = "SP_MarkNotificationRead";
    public const string SP_GetUnreadNotificationCount   = "SP_GetUnreadNotificationCount";

    // ─── Lookups ──────────────────────────────────────────────────────────────
    public const string SP_GetLookup                    = "SP_GetLookup";
    public const string SP_GetNationalities             = "SP_GetNationalities";
    public const string SP_GetDepartments               = "SP_GetDepartments";
    public const string SP_GetJobTitles                 = "SP_GetJobTitles";
    public const string SP_GetLocations                 = "SP_GetLocations";
    public const string SP_GetGrades                    = "SP_GetGrades";
    public const string SP_GetLeaveTypes                = "SP_GetLeaveTypes";
    public const string SP_GetDocumentTypes             = "SP_GetDocumentTypes";
    public const string SP_GetQualificationTypes        = "SP_GetQualificationTypes";
    public const string SP_GetTrainingTypes             = "SP_GetTrainingTypes";
    public const string SP_GetCommitteeTypes            = "SP_GetCommitteeTypes";
}
