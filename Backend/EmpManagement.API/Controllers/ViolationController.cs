using EmpManagement.Models.Employee;
using EmpManagement.Services.Violation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ViolationController : ControllerBase
{
    private readonly IEmpViolationService _service;
    public ViolationController(IEmpViolationService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpViolationRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{violationId:int}")]
    public async Task<IActionResult> Delete(int violationId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(violationId, actionBy));
}
