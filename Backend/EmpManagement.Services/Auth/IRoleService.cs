using EmpManagement.Common;
using EmpManagement.Models.Auth;

namespace EmpManagement.Services.Auth;

public interface IRoleService
{
    // Modules
    Task<ApiResponse<List<ModuleModel>>> GetModulesAsync();
    Task<ApiResponse<int>> SaveModuleAsync(SaveModuleRequest r);
    Task<ApiResponse> DeleteModuleAsync(int id, int actionBy);

    // Roles
    Task<ApiResponse<List<RoleModel>>> GetRolesAsync();
    Task<ApiResponse<int>> SaveRoleAsync(SaveRoleRequest r);
    Task<ApiResponse> DeleteRoleAsync(int id, int actionBy);

    // Permissions
    Task<ApiResponse<List<RolePermissionModel>>> GetRolePermissionsAsync(int roleId);
    Task<ApiResponse> SaveRolePermissionsAsync(SavePermissionsRequest r);

    // Users
    Task<ApiResponse<List<AppUserModel>>> GetUsersAsync();
    Task<ApiResponse<int>> SaveUserAsync(SaveUserRequest r);
    Task<ApiResponse> DeleteUserAsync(int id, int actionBy);
    Task<ApiResponse<List<UserPermissionModel>>> GetUserPermissionsAsync(int userId);
}
