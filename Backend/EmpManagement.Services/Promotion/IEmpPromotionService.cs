using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Promotion;

public interface IEmpPromotionService
{
    Task<ApiResponse<List<EmpPromotionModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<int>> SaveAsync(SaveEmpPromotionRequest request);
    Task<ApiResponse> DeleteAsync(int promotionId, int actionBy);
}
