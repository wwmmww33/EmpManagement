using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Auth;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Auth;

public class RoleService : BaseService, IRoleService
{
    // ── Modules ───────────────────────────────────────────────────────────────

    public async Task<ApiResponse<List<ModuleModel>>> GetModulesAsync()
    {
        const string sql = """
            SELECT ModuleId, ModuleKey, ModuleName, ModuleNameAR, SortOrder, IsActive
            FROM MT_Module
            WHERE IsDeleted = 0
            ORDER BY SortOrder, ModuleName
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<ModuleModel>>.Ok(DataConverter.ToList<ModuleModel>(table));
    }

    public async Task<ApiResponse<int>> SaveModuleAsync(SaveModuleRequest r)
    {
        if (r.ModuleId == 0)
        {
            const string sql = """
                INSERT INTO MT_Module (ModuleKey, ModuleName, ModuleNameAR, SortOrder, IsActive, IsDeleted)
                OUTPUT INSERTED.ModuleId
                VALUES (@Key, @Name, @NameAR, @Sort, @IsActive, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Key",      r.ModuleKey),
                Param("@Name",     r.ModuleName),
                Param("@NameAR",   r.ModuleNameAR),
                Param("@Sort",     r.SortOrder),
                Param("@IsActive", r.IsActive),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = """
                UPDATE MT_Module
                SET ModuleKey=@Key, ModuleName=@Name, ModuleNameAR=@NameAR,
                    SortOrder=@Sort, IsActive=@IsActive
                WHERE ModuleId=@Id AND IsDeleted=0
                """;
            await ExecuteNonQueryAsync(sql, [
                Param("@Key",      r.ModuleKey),
                Param("@Name",     r.ModuleName),
                Param("@NameAR",   r.ModuleNameAR),
                Param("@Sort",     r.SortOrder),
                Param("@IsActive", r.IsActive),
                Param("@Id",       r.ModuleId),
            ]);
            return ApiResponse<int>.Ok(r.ModuleId, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteModuleAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_Module SET IsDeleted=1, IsActive=0 WHERE ModuleId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    // ── Roles ─────────────────────────────────────────────────────────────────

    public async Task<ApiResponse<List<RoleModel>>> GetRolesAsync()
    {
        const string sql = """
            SELECT RoleId, Role AS RoleName, NULL AS RoleNameAR,
                   RoleDescription, IsActive
            FROM MT_Role
            WHERE IsDeleted = 0
            ORDER BY Role
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<RoleModel>>.Ok(DataConverter.ToList<RoleModel>(table));
    }

    public async Task<ApiResponse<int>> SaveRoleAsync(SaveRoleRequest r)
    {
        if (r.RoleId == 0)
        {
            const string sql = """
                INSERT INTO MT_Role (Role, RoleDescription, IsActive, IsDeleted, CreatedDate)
                OUTPUT INSERTED.RoleId
                VALUES (@Name, @Desc, @IsActive, 0, GETDATE())
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",     r.RoleName),
                Param("@Desc",     r.RoleDescription),
                Param("@IsActive", r.IsActive),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = """
                UPDATE MT_Role
                SET Role=@Name, RoleDescription=@Desc, IsActive=@IsActive, ModifiedDate=GETDATE()
                WHERE RoleId=@Id AND IsDeleted=0
                """;
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",     r.RoleName),
                Param("@Desc",     r.RoleDescription),
                Param("@IsActive", r.IsActive),
                Param("@Id",       r.RoleId),
            ]);
            return ApiResponse<int>.Ok(r.RoleId, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteRoleAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_Role SET IsDeleted=1, IsActive=0 WHERE RoleId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    // ── Permissions ───────────────────────────────────────────────────────────

    public async Task<ApiResponse<List<RolePermissionModel>>> GetRolePermissionsAsync(int roleId)
    {
        const string sql = """
            SELECT m.ModuleId, m.ModuleKey, m.ModuleName, m.ModuleNameAR,
                   ISNULL(ap.IsView,     0) AS IsView,
                   ISNULL(ap.IsAdd,      0) AS IsAdd,
                   ISNULL(ap.IsEdit,     0) AS IsEdit,
                   ISNULL(ap.IsDelete,   0) AS IsDelete,
                   ISNULL(ap.isApproved, 0) AS IsApprove,
                   ISNULL(ap.IsExport,   0) AS IsExport
            FROM MT_Module m
            LEFT JOIN MT_AssignPermission ap
                ON ap.ModuleId = m.ModuleId
               AND ap.RoleId   = @RoleId
               AND ap.IsDeleted = 0
            WHERE m.IsDeleted = 0 AND m.IsActive = 1
            ORDER BY m.SortOrder
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@RoleId", roleId)]);
        return ApiResponse<List<RolePermissionModel>>.Ok(DataConverter.ToList<RolePermissionModel>(table));
    }

    public async Task<ApiResponse> SaveRolePermissionsAsync(SavePermissionsRequest r)
    {
        // soft-delete existing, then re-insert
        const string deleteSql = "UPDATE MT_AssignPermission SET IsDeleted=1 WHERE RoleId=@RoleId";
        await ExecuteNonQueryAsync(deleteSql, [Param("@RoleId", r.RoleId)]);

        const string insertSql = """
            INSERT INTO MT_AssignPermission
                (RoleId, ModuleId, IsView, IsAdd, IsEdit, IsDelete, isApproved, IsExport, IsDeleted, CreatedDate)
            VALUES
                (@RoleId, @ModuleId, @IsView, @IsAdd, @IsEdit, @IsDelete, @IsApprove, @IsExport, 0, GETDATE())
            """;

        foreach (var p in r.Permissions)
        {
            await ExecuteNonQueryAsync(insertSql, [
                Param("@RoleId",    r.RoleId),
                Param("@ModuleId",  p.ModuleId),
                Param("@IsView",    p.IsView),
                Param("@IsAdd",     p.IsAdd),
                Param("@IsEdit",    p.IsEdit),
                Param("@IsDelete",  p.IsDelete),
                Param("@IsApprove", p.IsApprove),
                Param("@IsExport",  p.IsExport),
            ]);
        }

        return ApiResponse.Ok("Saved.");
    }

    // ── Users ─────────────────────────────────────────────────────────────────

    public async Task<ApiResponse<List<AppUserModel>>> GetUsersAsync()
    {
        const string sql = """
            SELECT ud.UDId AS UserId, ud.UserName, ud.EmailId,
                   ar.RoleId, r.Role AS RoleName,
                   ud.IsActive
            FROM MT_UserDetail ud
            LEFT JOIN AssignRole ar ON ar.UserId = ud.UDId AND ar.IsDeleted = 0
            LEFT JOIN MT_Role r     ON r.RoleId  = ar.RoleId AND r.IsDeleted = 0
            WHERE ud.IsDeleted = 0
            ORDER BY ud.UserName
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<AppUserModel>>.Ok(DataConverter.ToList<AppUserModel>(table));
    }

    public async Task<ApiResponse<int>> SaveUserAsync(SaveUserRequest r)
    {
        if (r.UserId == 0)
        {
            const string insertSql = """
                INSERT INTO MT_UserDetail (UserName, EmailId, Passwd, IsActive, IsDeleted, RegistrationDate, CreatedDate)
                OUTPUT INSERTED.UDId
                VALUES (@Name, @Email, @Pass, @IsActive, 0, GETDATE(), GETDATE())
                """;
            var id = await ExecuteScalarAsync(insertSql, [
                Param("@Name",     r.UserName),
                Param("@Email",    r.EmailId),
                Param("@Pass",     r.Password ?? ""),
                Param("@IsActive", r.IsActive),
            ]);
            int userId = Convert.ToInt32(id);
            await SetUserRoleAsync(userId, r.RoleId);
            return ApiResponse<int>.Ok(userId, "Saved.");
        }
        else
        {
            var sql = r.Password is { Length: > 0 }
                ? "UPDATE MT_UserDetail SET UserName=@Name, EmailId=@Email, Passwd=@Pass, IsActive=@IsActive, ModifiedDate=GETDATE() WHERE UDId=@Id AND IsDeleted=0"
                : "UPDATE MT_UserDetail SET UserName=@Name, EmailId=@Email, IsActive=@IsActive, ModifiedDate=GETDATE() WHERE UDId=@Id AND IsDeleted=0";

            var parms = r.Password is { Length: > 0 }
                ? new[] { Param("@Name", r.UserName), Param("@Email", r.EmailId), Param("@Pass", r.Password), Param("@IsActive", r.IsActive), Param("@Id", r.UserId) }
                : new[] { Param("@Name", r.UserName), Param("@Email", r.EmailId), Param("@IsActive", r.IsActive), Param("@Id", r.UserId) };

            await ExecuteNonQueryAsync(sql, parms);
            await SetUserRoleAsync(r.UserId, r.RoleId);
            return ApiResponse<int>.Ok(r.UserId, "Saved.");
        }
    }

    private async Task SetUserRoleAsync(int userId, int? roleId)
    {
        const string deleteSql = "UPDATE AssignRole SET IsDeleted=1 WHERE UserId=@UserId";
        await ExecuteNonQueryAsync(deleteSql, [Param("@UserId", userId)]);

        if (roleId.HasValue)
        {
            const string insertSql = """
                INSERT INTO AssignRole (RoleId, UserId, IsDeleted, CreatedDate)
                VALUES (@RoleId, @UserId, 0, GETDATE())
                """;
            await ExecuteNonQueryAsync(insertSql, [Param("@RoleId", roleId.Value), Param("@UserId", userId)]);
        }
    }

    public async Task<ApiResponse> DeleteUserAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_UserDetail SET IsDeleted=1, IsActive=0 WHERE UDId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    public async Task<ApiResponse<List<UserPermissionModel>>> GetUserPermissionsAsync(int userId)
    {
        const string sql = """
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
        var table = await ExecuteQueryAsync(sql, [Param("@UserId", userId)]);
        return ApiResponse<List<UserPermissionModel>>.Ok(DataConverter.ToList<UserPermissionModel>(table));
    }
}
