using EmpManagement.Common;
using EmpManagement.Models.Auth;

namespace EmpManagement.Services.Auth;

public interface IAuthService
{
    Task<ApiResponse<UserDetailModel>> ValidateCredentialsAsync(LoginRequest request);
    Task<ApiResponse> ChangePasswordAsync(ChangePasswordRequest request);
}
