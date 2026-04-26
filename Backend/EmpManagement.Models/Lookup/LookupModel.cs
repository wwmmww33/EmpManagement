namespace EmpManagement.Models.Lookup;

public class LookupModel
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public string? NameAR { get; set; }
    public string? Code { get; set; }
    public bool IsActive { get; set; } = true;
}

public class DepartmentModel
{
    public int DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public string? DepartmentNameAR { get; set; }
    public int? ParentDepartmentId { get; set; }
    public string? ParentDepartmentName { get; set; }
    public int? LocationId { get; set; }
    public string? Notes { get; set; }
    public bool IsActive { get; set; }
}

public class JobTitleModel
{
    public int JobTitleId { get; set; }
    public string? JobTitleName { get; set; }
    public string? JobTitleNameAR { get; set; }
    public int? UnitId { get; set; }
    public int? GradeId { get; set; }
    public int? LocationId { get; set; }
    public string? Phone { get; set; }
    public string? Notes { get; set; }
    public bool IsActive { get; set; }
}

public class GradeModel
{
    public int GradeId { get; set; }
    public string? GradeName { get; set; }
    public string? GradeNameAR { get; set; }
    public decimal? MinSalary { get; set; }
    public decimal? MaxSalary { get; set; }
    public bool IsActive { get; set; }
}

public class LocationModel
{
    public int LocationId { get; set; }
    public string? LocationName { get; set; }
    public string? LocationNameAR { get; set; }
    public bool IsActive { get; set; }
}

// ── Save Requests ─────────────────────────────────────────────────────────────

public class SaveDepartmentRequest
{
    public int DepartmentId { get; set; }
    public string DepartmentName { get; set; } = "";
    public string? DepartmentNameAR { get; set; }
    public int? ParentDepartmentId { get; set; }
    public int? LocationId { get; set; }
    public string? Notes { get; set; }
    public bool IsActive { get; set; } = true;
    public int ActionBy { get; set; }
}

public class SaveJobTitleRequest
{
    public int JobTitleId { get; set; }
    public string JobTitleName { get; set; } = "";
    public string? JobTitleNameAR { get; set; }
    public int? UnitId { get; set; }
    public int? LocationId { get; set; }
    public string? Phone { get; set; }
    public string? Notes { get; set; }
    public bool IsActive { get; set; } = true;
    public int ActionBy { get; set; }
}

public class SaveGradeRequest
{
    public int GradeId { get; set; }
    public string GradeName { get; set; } = "";
    public string? GradeNameAR { get; set; }
    public int ActionBy { get; set; }
}

public class SaveLocationRequest
{
    public int LocationId { get; set; }
    public string LocationName { get; set; } = "";
    public string? LocationNameAR { get; set; }
    public int ActionBy { get; set; }
}

public class SaveLookupRequest
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string? NameAR { get; set; }
    public int ActionBy { get; set; }
}
