using EmpManagement.Models.Employee;
using EmpManagement.Services.Promotion;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PromotionController : ControllerBase
{
    private readonly IEmpPromotionService _service;
    public PromotionController(IEmpPromotionService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpPromotionRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{promotionId:int}")]
    public async Task<IActionResult> Delete(int promotionId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(promotionId, actionBy));
}
