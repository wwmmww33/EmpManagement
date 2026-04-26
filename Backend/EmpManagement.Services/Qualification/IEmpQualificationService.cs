using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Qualification;

public interface IEmpQualificationService
{
    Task<ApiResponse<List<EmpQualificationModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpQualificationRequest request);
    Task<ApiResponse> DeleteAsync(int qualId, int actionBy);
}
