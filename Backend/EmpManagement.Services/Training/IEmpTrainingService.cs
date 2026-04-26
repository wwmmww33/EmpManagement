using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Training;

public interface IEmpTrainingService
{
    Task<ApiResponse<List<EmpTrainingModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpTrainingRequest request);
    Task<ApiResponse> DeleteAsync(int trainingId, int actionBy);
}
