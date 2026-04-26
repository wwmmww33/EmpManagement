namespace EmpManagement.Models.Employee;

public class EmpAbsenceModel
{
    public int AbsenceId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public DateTime AbsenceDate { get; set; }
    public int? LocationId { get; set; }
    public string? LocationName { get; set; }
    public string? Reason { get; set; }
    public bool IsExcused { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpAbsenceRequest
{
    public int AbsenceId { get; set; }
    public int EmpId { get; set; }
    public DateTime AbsenceDate { get; set; }
    public int? LocationId { get; set; }
    public string? Reason { get; set; }
    public bool IsExcused { get; set; }
    public int ActionBy { get; set; }
}
