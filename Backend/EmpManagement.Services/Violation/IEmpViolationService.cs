using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Violation;

public interface IEmpViolationService
{
    Task<ApiResponse<List<EmpViolationModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpViolationRequest request);
    Task<ApiResponse> DeleteAsync(int violationId, int actionBy);
}
