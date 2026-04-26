using EmpManagement.Common;
using EmpManagement.Models.Lookup;

namespace EmpManagement.Services.Lookup;

public interface ILookupService
{
    // ── Dropdown reads ────────────────────────────────────────────────────────
    Task<ApiResponse<List<LookupModel>>> GetNationalitiesAsync();
    Task<ApiResponse<List<DepartmentModel>>> GetDepartmentsAsync();
    Task<ApiResponse<List<JobTitleModel>>> GetJobTitlesAsync();
    Task<ApiResponse<List<LookupModel>>> GetLocationsAsync();
    Task<ApiResponse<List<GradeModel>>> GetGradesAsync();
    Task<ApiResponse<List<LookupModel>>> GetLeaveTypesAsync();
    Task<ApiResponse<List<LookupModel>>> GetDocumentTypesAsync();
    Task<ApiResponse<List<LookupModel>>> GetQualificationTypesAsync();
    Task<ApiResponse<List<LookupModel>>> GetTrainingTypesAsync();
    Task<ApiResponse<List<LookupModel>>> GetCommitteeTypesAsync();

    // ── Admin CRUD: Departments ───────────────────────────────────────────────
    Task<ApiResponse<int>> SaveDepartmentAsync(SaveDepartmentRequest request);
    Task<ApiResponse> DeleteDepartmentAsync(int id, int actionBy);
    Task<ApiResponse> MoveDepartmentAsync(int id, int? newParentId, int actionBy);

    // ── Admin CRUD: Job Titles ────────────────────────────────────────────────
    Task<ApiResponse<int>> SaveJobTitleAsync(SaveJobTitleRequest request);
    Task<ApiResponse> DeleteJobTitleAsync(int id, int actionBy);

    // ── Admin CRUD: Grades ────────────────────────────────────────────────────
    Task<ApiResponse<List<GradeModel>>> GetGradesAdminAsync();
    Task<ApiResponse<int>> SaveGradeAsync(SaveGradeRequest request);
    Task<ApiResponse> DeleteGradeAsync(int id, int actionBy);

    // ── Admin CRUD: Locations ─────────────────────────────────────────────────
    Task<ApiResponse<List<LocationModel>>> GetLocationsAdminAsync();
    Task<ApiResponse<int>> SaveLocationAsync(SaveLocationRequest request);
    Task<ApiResponse> DeleteLocationAsync(int id, int actionBy);

    // ── Admin CRUD: Types (leave / qualification / training) ──────────────────
    Task<ApiResponse<int>> SaveTypeAsync(SaveLookupRequest request);
    Task<ApiResponse> DeleteTypeAsync(int id, int actionBy);

    // ── Admin CRUD: Document Types ────────────────────────────────────────────
    Task<ApiResponse<List<LookupModel>>> GetDocumentTypesAdminAsync();
    Task<ApiResponse<int>> SaveDocumentTypeAsync(SaveLookupRequest request);
    Task<ApiResponse> DeleteDocumentTypeAsync(int id, int actionBy);

    // ── Admin CRUD: Committee Types ───────────────────────────────────────────
    Task<ApiResponse<List<LookupModel>>> GetCommitteeTypesAdminAsync();
    Task<ApiResponse<int>> SaveCommitteeTypeAsync(SaveLookupRequest request);
    Task<ApiResponse> DeleteCommitteeTypeAsync(int id, int actionBy);
}
