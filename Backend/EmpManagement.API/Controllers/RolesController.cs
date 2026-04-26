using EmpManagement.Models.Auth;
using EmpManagement.Services.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RolesController : ControllerBase
{
    private readonly IRoleService _svc;
    public RolesController(IRoleService svc) => _svc = svc;

    // ── Modules ───────────────────────────────────────────────────────────────

    [HttpGet("modules")]
    public async Task<IActionResult> GetModules() => Ok(await _svc.GetModulesAsync());

    [HttpPost("modules")]
    public async Task<IActionResult> SaveModule([FromBody] SaveModuleRequest req)
        => Ok(await _svc.SaveModuleAsync(req));

    [HttpDelete("modules/{id}")]
    public async Task<IActionResult> DeleteModule(int id, [FromQuery] int actionBy)
        => Ok(await _svc.DeleteModuleAsync(id, actionBy));

    // ── Roles ─────────────────────────────────────────────────────────────────

    [HttpGet]
    public async Task<IActionResult> GetRoles() => Ok(await _svc.GetRolesAsync());

    [HttpPost]
    public async Task<IActionResult> SaveRole([FromBody] SaveRoleRequest req)
        => Ok(await _svc.SaveRoleAsync(req));

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteRole(int id, [FromQuery] int actionBy)
        => Ok(await _svc.DeleteRoleAsync(id, actionBy));

    // ── Permissions ───────────────────────────────────────────────────────────

    [HttpGet("{roleId}/permissions")]
    public async Task<IActionResult> GetRolePermissions(int roleId)
        => Ok(await _svc.GetRolePermissionsAsync(roleId));

    [HttpPost("permissions")]
    public async Task<IActionResult> SaveRolePermissions([FromBody] SavePermissionsRequest req)
        => Ok(await _svc.SaveRolePermissionsAsync(req));

    // ── Users ─────────────────────────────────────────────────────────────────

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers() => Ok(await _svc.GetUsersAsync());

    [HttpPost("users")]
    public async Task<IActionResult> SaveUser([FromBody] SaveUserRequest req)
        => Ok(await _svc.SaveUserAsync(req));

    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(int id, [FromQuery] int actionBy)
        => Ok(await _svc.DeleteUserAsync(id, actionBy));
}
