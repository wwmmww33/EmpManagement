namespace EmpManagement.Models.Auth;

public class LoginRequest
{
    public string EmailId { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public UserDetailModel User { get; set; } = new();
    public DateTime ExpiresAt { get; set; }
}

public class UserDetailModel
{
    public int UserId { get; set; }
    public string? FullName { get; set; }
    public string? FullNameAR { get; set; }
    public string? EmailId { get; set; }
    public int EmpId { get; set; }
    public int RoleId { get; set; }
    public string? RoleName { get; set; }
    public bool IsActive { get; set; }
    public List<UserPermissionModel> Permissions { get; set; } = [];
}

public class ChangePasswordRequest
{
    public int UserId { get; set; }
    public string OldPassword { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;
}
