using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Medical;

public interface IEmpMedicalService
{
    Task<ApiResponse<List<EmpMedicalModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpMedicalRequest request);
    Task<ApiResponse> DeleteAsync(int medicalId, int actionBy);
}
