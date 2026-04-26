using EmpManagement.Models.Lookup;
using EmpManagement.Services.Lookup;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LookupController : ControllerBase
{
    private readonly ILookupService _service;
    public LookupController(ILookupService service) => _service = service;

    // ── Dropdown reads ─────────────────────────────────────────────────────────

    [HttpGet("nationalities")]
    public async Task<IActionResult> GetNationalities() => Ok(await _service.GetNationalitiesAsync());

    [HttpGet("departments")]
    public async Task<IActionResult> GetDepartments() => Ok(await _service.GetDepartmentsAsync());

    [HttpGet("job-titles")]
    public async Task<IActionResult> GetJobTitles() => Ok(await _service.GetJobTitlesAsync());

    [HttpGet("locations")]
    public async Task<IActionResult> GetLocations() => Ok(await _service.GetLocationsAsync());

    [HttpGet("grades")]
    public async Task<IActionResult> GetGrades() => Ok(await _service.GetGradesAsync());

    [HttpGet("leave-types")]
    public async Task<IActionResult> GetLeaveTypes() => Ok(await _service.GetLeaveTypesAsync());

    [HttpGet("document-types")]
    public async Task<IActionResult> GetDocumentTypes() => Ok(await _service.GetDocumentTypesAsync());

    [HttpGet("qualification-types")]
    public async Task<IActionResult> GetQualificationTypes() => Ok(await _service.GetQualificationTypesAsync());

    [HttpGet("training-types")]
    public async Task<IActionResult> GetTrainingTypes() => Ok(await _service.GetTrainingTypesAsync());

    [HttpGet("committee-types")]
    public async Task<IActionResult> GetCommitteeTypes() => Ok(await _service.GetCommitteeTypesAsync());

    // ── Admin CRUD: Departments ────────────────────────────────────────────────

    [HttpPost("departments")]
    public async Task<IActionResult> SaveDepartment([FromBody] SaveDepartmentRequest req)
        => Ok(await _service.SaveDepartmentAsync(req));

    [HttpDelete("departments/{id}")]
    public async Task<IActionResult> DeleteDepartment(int id, [FromQuery] int actionBy)
        => Ok(await _service.DeleteDepartmentAsync(id, actionBy));

    [HttpPatch("departments/{id}/parent")]
    public async Task<IActionResult> MoveDepartment(int id, [FromQuery] int? newParentId, [FromQuery] int actionBy)
        => Ok(await _service.MoveDepartmentAsync(id, newParentId, actionBy));

    // ── Admin CRUD: Job Titles ─────────────────────────────────────────────────

    [HttpPost("job-titles")]
    public async Task<IActionResult> SaveJobTitle([FromBody] SaveJobTitleRequest req)
        => Ok(await _service.SaveJobTitleAsync(req));

    [HttpDelete("job-titles/{id}")]
    public async Task<IActionResult> DeleteJobTitle(int id, [FromQuery] int actionBy)
        => Ok(await _service.DeleteJobTitleAsync(id, actionBy));

    // ── Admin CRUD: Grades ─────────────────────────────────────────────────────

    [HttpGet("grades-admin")]
    public async Task<IActionResult> GetGradesAdmin() => Ok(await _service.GetGradesAdminAsync());

    [HttpPost("grades")]
    public async Task<IActionResult> SaveGrade([FromBody] SaveGradeRequest req)
        => Ok(await _service.SaveGradeAsync(req));

    [HttpDelete("grades/{id}")]
    public async Task<IActionResult> DeleteGrade(int id, [FromQuery] int actionBy)
        => Ok(await _service.DeleteGradeAsync(id, actionBy));

    // ── Admin CRUD: Locations ──────────────────────────────────────────────────

    [HttpGet("locations-admin")]
    public async Task<IActionResult> GetLocationsAdmin() => Ok(await _service.GetLocationsAdminAsync());

    [HttpPost("locations")]
    public async Task<IActionResult> SaveLocation([FromBody] SaveLocationRequest req)
        => Ok(await _service.SaveLocationAsync(req));

    [HttpDelete("locations/{id}")]
    public async Task<IActionResult> DeleteLocation(int id, [FromQuery] int actionBy)
        => Ok(await _service.DeleteLocationAsync(id, actionBy));

    // ── Admin CRUD: Types (leave / qualification / training) ───────────────────

    [HttpPost("types")]
    public async Task<IActionResult> SaveType([FromBody] SaveLookupRequest req)
        => Ok(await _service.SaveTypeAsync(req));

    [HttpDelete("types/{id}")]
    public async Task<IActionResult> DeleteType(int id, [FromQuery] int actionBy)
        => Ok(await _service.DeleteTypeAsync(id, actionBy));

    // ── Admin CRUD: Document Types ─────────────────────────────────────────────

    [HttpGet("document-types-admin")]
    public async Task<IActionResult> GetDocumentTypesAdmin() => Ok(await _service.GetDocumentTypesAdminAsync());

    [HttpPost("document-types")]
    public async Task<IActionResult> SaveDocumentType([FromBody] SaveLookupRequest req)
        => Ok(await _service.SaveDocumentTypeAsync(req));

    [HttpDelete("document-types/{id}")]
    public async Task<IActionResult> DeleteDocumentType(int id, [FromQuery] int actionBy)
        => Ok(await _service.DeleteDocumentTypeAsync(id, actionBy));

    // ── Admin CRUD: Committee Types ────────────────────────────────────────────

    [HttpGet("committee-types-admin")]
    public async Task<IActionResult> GetCommitteeTypesAdmin() => Ok(await _service.GetCommitteeTypesAdminAsync());

    [HttpPost("committee-types")]
    public async Task<IActionResult> SaveCommitteeType([FromBody] SaveLookupRequest req)
        => Ok(await _service.SaveCommitteeTypeAsync(req));

    [HttpDelete("committee-types/{id}")]
    public async Task<IActionResult> DeleteCommitteeType(int id, [FromQuery] int actionBy)
        => Ok(await _service.DeleteCommitteeTypeAsync(id, actionBy));
}
