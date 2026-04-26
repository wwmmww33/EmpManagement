using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Auth;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Auth;

public class AuthService : BaseService, IAuthService
{
    public async Task<ApiResponse<UserDetailModel>> ValidateCredentialsAsync(LoginRequest request)
    {
        const string sql = """
            SELECT ud.UDId AS UserId, ud.UserName AS FullName, ud.UserName AS FullNameAR,
                   ud.EmailId,
                   ISNULL(ar.RoleId, 0) AS RoleId,
                   ISNULL(r.Role, '') AS RoleName,
                   ud.IsActive, 0 AS EmpId
            FROM MT_UserDetail ud
            LEFT JOIN AssignRole ar ON ar.UserId = ud.UDId AND ar.IsDeleted = 0
            LEFT JOIN MT_Role r     ON r.RoleId  = ar.RoleId AND r.IsDeleted = 0
            WHERE ud.EmailId  = @EmailId
              AND ud.Passwd   = @Password
              AND ud.IsDeleted = 0
            """;

        var table = await ExecuteQueryAsync(sql,
        [
            Param("@EmailId",  request.EmailId),
            Param("@Password", request.Password)
        ]);

        var user = DataConverter.ToSingleObject<UserDetailModel>(table);
        if (user is null)
            return ApiResponse<UserDetailModel>.Fail("Invalid email or password.");

        // load permissions
        const string permSql = """
            SELECT m.ModuleKey,
                   ISNULL(ap.IsView,     0) AS IsView,
                   ISNULL(ap.IsAdd,      0) AS IsAdd,
                   ISNULL(ap.IsEdit,     0) AS IsEdit,
                   ISNULL(ap.IsDelete,   0) AS IsDelete,
                   ISNULL(ap.isApproved, 0) AS IsApprove,
                   ISNULL(ap.IsExport,   0) AS IsExport
            FROM AssignRole ar
            INNER JOIN MT_AssignPermission ap ON ap.RoleId = ar.RoleId AND ap.IsDeleted = 0
            INNER JOIN MT_Module m ON m.ModuleId = ap.ModuleId AND m.IsDeleted = 0 AND m.IsActive = 1
            WHERE ar.UserId = @UserId AND ar.IsDeleted = 0
            """;
        var permTable = await ExecuteQueryAsync(permSql, [Param("@UserId", user.UserId)]);
        user.Permissions = DataConverter.ToList<UserPermissionModel>(permTable);

        return ApiResponse<UserDetailModel>.Ok(user);
    }

    public async Task<ApiResponse> ChangePasswordAsync(ChangePasswordRequest request)
    {
        const string sql = """
            UPDATE MT_UserDetail SET Passwd = @NewPassword, ModifiedDate = GETDATE()
            WHERE UDId = @UserId AND Passwd = @OldPassword AND IsDeleted = 0
            """;

        var rows = await ExecuteNonQueryAsync(sql,
        [
            Param("@UserId",      request.UserId),
            Param("@OldPassword", request.OldPassword),
            Param("@NewPassword", request.NewPassword)
        ]);

        return rows == 0
            ? ApiResponse.Fail("Old password is incorrect.")
            : ApiResponse.Ok("Password changed successfully.");
    }
}
