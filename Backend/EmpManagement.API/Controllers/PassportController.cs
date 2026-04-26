using EmpManagement.Models.Employee;
using EmpManagement.Services.Passport;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PassportController : ControllerBase
{
    private readonly IEmpPassportService _service;
    public PassportController(IEmpPassportService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpPassportRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{passportId:int}")]
    public async Task<IActionResult> Delete(int passportId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(passportId, actionBy));
}
