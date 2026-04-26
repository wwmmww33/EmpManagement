using EmpManagement.Models.Employee;
using EmpManagement.Services.Performance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PerformanceController : ControllerBase
{
    private readonly IEmpPerformanceService _service;
    public PerformanceController(IEmpPerformanceService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpPerformanceRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{performanceId:int}")]
    public async Task<IActionResult> Delete(int performanceId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(performanceId, actionBy));
}
