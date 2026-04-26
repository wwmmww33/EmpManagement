using EmpManagement.Models.Employee;
using EmpManagement.Services.Committee;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CommitteeController : ControllerBase
{
    private readonly IEmpCommitteeService _service;
    public CommitteeController(IEmpCommitteeService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpCommitteeRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{ecId:int}")]
    public async Task<IActionResult> Delete(int ecId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(ecId, actionBy));
}
