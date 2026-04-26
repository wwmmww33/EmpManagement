using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Transfer;

public interface IEmpTransferService
{
    Task<ApiResponse<List<EmpTransferModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpTransferRequest request);
    Task<ApiResponse> DeleteAsync(int transferId, int actionBy);
}
