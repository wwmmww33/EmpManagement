using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Absence;

public interface IEmpAbsenceService
{
    Task<ApiResponse<List<EmpAbsenceModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpAbsenceRequest request);
    Task<ApiResponse> DeleteAsync(int absenceId, int actionBy);
}
