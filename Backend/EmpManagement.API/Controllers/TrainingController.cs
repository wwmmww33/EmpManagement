using EmpManagement.Models.Employee;
using EmpManagement.Services.Training;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TrainingController : ControllerBase
{
    private readonly IEmpTrainingService _service;
    public TrainingController(IEmpTrainingService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpTrainingRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{trainingId:int}")]
    public async Task<IActionResult> Delete(int trainingId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(trainingId, actionBy));
}
