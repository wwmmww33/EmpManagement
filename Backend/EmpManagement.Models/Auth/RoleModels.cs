namespace EmpManagement.Models.Auth;

public class ModuleModel
{
    public int ModuleId { get; set; }
    public string ModuleKey { get; set; } = "";
    public string ModuleName { get; set; } = "";
    public string? ModuleNameAR { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; }
}

public class RoleModel
{
    public int RoleId { get; set; }
    public string RoleName { get; set; } = "";
    public string? RoleNameAR { get; set; }
    public string? RoleDescription { get; set; }
    public bool IsActive { get; set; }
}

public class RolePermissionModel
{
    public int ModuleId { get; set; }
    public string ModuleKey { get; set; } = "";
    public string ModuleName { get; set; } = "";
    public string? ModuleNameAR { get; set; }
    public bool IsView { get; set; }
    public bool IsAdd { get; set; }
    public bool IsEdit { get; set; }
    public bool IsDelete { get; set; }
    public bool IsApprove { get; set; }
    public bool IsExport { get; set; }
}

public class UserPermissionModel
{
    public string ModuleKey { get; set; } = "";
    public bool IsView { get; set; }
    public bool IsAdd { get; set; }
    public bool IsEdit { get; set; }
    public bool IsDelete { get; set; }
    public bool IsApprove { get; set; }
    public bool IsExport { get; set; }
}

public class AppUserModel
{
    public int UserId { get; set; }
    public string? UserName { get; set; }
    public string? EmailId { get; set; }
    public int? RoleId { get; set; }
    public string? RoleName { get; set; }
    public bool IsActive { get; set; }
}

// ── Save Requests ─────────────────────────────────────────────────────────────

public class SaveModuleRequest
{
    public int ModuleId { get; set; }
    public string ModuleKey { get; set; } = "";
    public string ModuleName { get; set; } = "";
    public string? ModuleNameAR { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public int ActionBy { get; set; }
}

public class SaveRoleRequest
{
    public int RoleId { get; set; }
    public string RoleName { get; set; } = "";
    public string? RoleNameAR { get; set; }
    public string? RoleDescription { get; set; }
    public bool IsActive { get; set; } = true;
    public int ActionBy { get; set; }
}

public class SavePermissionsRequest
{
    public int RoleId { get; set; }
    public List<PermissionItem> Permissions { get; set; } = [];
    public int ActionBy { get; set; }
}

public class PermissionItem
{
    public int ModuleId { get; set; }
    public bool IsView { get; set; }
    public bool IsAdd { get; set; }
    public bool IsEdit { get; set; }
    public bool IsDelete { get; set; }
    public bool IsApprove { get; set; }
    public bool IsExport { get; set; }
}

public class SaveUserRequest
{
    public int UserId { get; set; }
    public string UserName { get; set; } = "";
    public string EmailId { get; set; } = "";
    public string? Password { get; set; }
    public int? RoleId { get; set; }
    public bool IsActive { get; set; } = true;
    public int ActionBy { get; set; }
}
