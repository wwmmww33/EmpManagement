using EmpManagement.Models.Employee;
using EmpManagement.Services.Leave;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LeaveController : ControllerBase
{
    private readonly IEmpLeaveService _leaveService;
    public LeaveController(IEmpLeaveService leaveService) => _leaveService = leaveService;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _leaveService.GetByEmpIdAsync(empId));

    [HttpGet("{empId:int}/balance")]
    public async Task<IActionResult> GetBalance(int empId)
        => Ok(await _leaveService.GetBalanceAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpLeaveRequest request)
    {
        var result = await _leaveService.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("approve-reject")]
    public async Task<IActionResult> ApproveReject([FromBody] ApproveRejectLeaveRequest request)
    {
        var result = await _leaveService.ApproveRejectAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{leaveId:int}")]
    public async Task<IActionResult> Delete(int leaveId, [FromQuery] int actionBy)
        => Ok(await _leaveService.DeleteAsync(leaveId, actionBy));
}
