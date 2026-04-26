using EmpManagement.Models.Employee;
using EmpManagement.Services.Document;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DocumentController : ControllerBase
{
    private readonly IEmpDocumentService _service;
    public DocumentController(IEmpDocumentService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpGet("expiring")]
    public async Task<IActionResult> GetExpiring([FromQuery] int daysThreshold = 30)
        => Ok(await _service.GetExpiringAsync(daysThreshold));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpDocumentRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{docId:int}")]
    public async Task<IActionResult> Delete(int docId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(docId, actionBy));
}
