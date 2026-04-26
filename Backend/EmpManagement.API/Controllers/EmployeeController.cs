using EmpManagement.Models.Employee;
using EmpManagement.Services.Employee;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeeController : ControllerBase
{
    private readonly IEmpPersonalDetailService _empService;

    public EmployeeController(IEmpPersonalDetailService empService)
    {
        _empService = empService;
    }

    [HttpGet("{empId:int}")]
    public async Task<IActionResult> GetById(int empId)
    {
        var result = await _empService.GetByIdAsync(empId);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? searchText,
        [FromQuery] bool? isActive,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _empService.GetAllAsync(searchText, isActive, pageNumber, pageSize);
        return Ok(result);
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
        => Ok(await _empService.GetStatsAsync());

    [HttpGet("dropdown")]
    public async Task<IActionResult> GetDropdownList()
    {
        var result = await _empService.GetDropdownListAsync();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Save([FromBody] SaveEmpPersonalDetailRequest request)
    {
        var result = await _empService.SaveAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{empId:int}")]
    public async Task<IActionResult> Delete(int empId, [FromQuery] int actionBy)
    {
        var result = await _empService.DeleteAsync(empId, actionBy);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
