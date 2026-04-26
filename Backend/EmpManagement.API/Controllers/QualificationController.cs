using EmpManagement.Models.Employee;
using EmpManagement.Services.Qualification;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class QualificationController : ControllerBase
{
    private readonly IEmpQualificationService _service;
    public QualificationController(IEmpQualificationService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpQualificationRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{qualId:int}")]
    public async Task<IActionResult> Delete(int qualId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(qualId, actionBy));
}
