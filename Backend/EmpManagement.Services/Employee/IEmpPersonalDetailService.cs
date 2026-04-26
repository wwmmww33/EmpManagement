using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Employee;

public interface IEmpPersonalDetailService
{
    Task<ApiResponse<EmpPersonalDetailModel>> GetByIdAsync(int empId);
    Task<ApiResponse<List<EmpListItemModel>>> GetAllAsync(string? searchText, bool? isActive, int pageNumber, int pageSize);
    Task<ApiResponse<EmpStatsModel>> GetStatsAsync();
    Task<ApiResponse<List<EmpDropdownModel>>> GetDropdownListAsync();
    Task<ApiResponse<int>> SaveAsync(SaveEmpPersonalDetailRequest request);
    Task<ApiResponse> DeleteAsync(int empId, int actionBy);
}
