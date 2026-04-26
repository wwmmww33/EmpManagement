using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Performance;

public interface IEmpPerformanceService
{
    Task<ApiResponse<List<EmpPerformanceModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpPerformanceRequest request);
    Task<ApiResponse> DeleteAsync(int performanceId, int actionBy);
}
