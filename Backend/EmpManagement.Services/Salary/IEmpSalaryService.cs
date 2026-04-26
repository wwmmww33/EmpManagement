using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Salary;

public interface IEmpSalaryService
{
    Task<ApiResponse<List<EmpSalaryModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpSalaryRequest request);
}
