using EmpManagement.Models.Employee;
using EmpManagement.Services.Absence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AbsenceController : ControllerBase
{
    private readonly IEmpAbsenceService _service;
    public AbsenceController(IEmpAbsenceService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpAbsenceRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{absenceId:int}")]
    public async Task<IActionResult> Delete(int absenceId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(absenceId, actionBy));
}
