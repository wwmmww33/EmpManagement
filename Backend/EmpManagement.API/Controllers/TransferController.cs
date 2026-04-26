using EmpManagement.Models.Employee;
using EmpManagement.Services.Transfer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransferController : ControllerBase
{
    private readonly IEmpTransferService _service;
    public TransferController(IEmpTransferService service) => _service = service;

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetByEmpId(int empId)
        => Ok(await _service.GetByEmpIdAsync(empId));

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpTransferRequest request)
    {
        var result = await _service.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{transferId:int}")]
    public async Task<IActionResult> Delete(int transferId, [FromQuery] int actionBy)
        => Ok(await _service.DeleteAsync(transferId, actionBy));
}
