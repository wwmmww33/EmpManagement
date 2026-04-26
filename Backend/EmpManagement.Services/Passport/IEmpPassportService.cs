using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Passport;

public interface IEmpPassportService
{
    Task<ApiResponse<List<EmpPassportModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpPassportRequest request);
    Task<ApiResponse> DeleteAsync(int passportId, int actionBy);
}
