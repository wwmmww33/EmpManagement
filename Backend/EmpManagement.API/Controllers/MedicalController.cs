using EmpManagement.Models.Employee;
using EmpManagement.Services.Medical;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MedicalController : ControllerBase
{
    private readonly IEmpMedicalService _service;
    public MedicalController(IEmpMedicalService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpMedicalRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{medicalId:int}")]
    public async Task<IActionResult> Delete(int medicalId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(medicalId, actionBy));
}
