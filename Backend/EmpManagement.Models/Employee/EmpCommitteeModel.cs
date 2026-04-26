namespace EmpManagement.Models.Employee;

public class EmpCommitteeModel
{
    public int ECId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public short CTId { get; set; }
    public string? CommitteeTypeName { get; set; }
    public string? CommitteeName { get; set; }
    public string? CommitteeNameAR { get; set; }
    public string? Role { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? DecisionNo { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpCommitteeRequest
{
    public int ECId { get; set; }
    public int EmpId { get; set; }
    public short CTId { get; set; }
    public string? CommitteeName { get; set; }
    public string? CommitteeNameAR { get; set; }
    public string? Role { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? DecisionNo { get; set; }
    public int ActionBy { get; set; }
}
