using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Committee;

public interface IEmpCommitteeService
{
    Task<ApiResponse<List<EmpCommitteeModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpCommitteeRequest request);
    Task<ApiResponse> DeleteAsync(int ecId, int actionBy);
}
