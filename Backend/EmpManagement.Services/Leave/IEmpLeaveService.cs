using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Leave;

public interface IEmpLeaveService
{
    Task<ApiResponse<List<EmpLeaveModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<List<EmpLeaveBalanceModel>>> GetBalanceAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpLeaveRequest request);
    Task<ApiResponse> ApproveRejectAsync(ApproveRejectLeaveRequest request);
    Task<ApiResponse> DeleteAsync(int leaveId, int actionBy);
}
