namespace EmpManagement.Models.Employee;

public class EmpViolationModel
{
    public int ViolationId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public int ViolationTypeId { get; set; }
    public string? ViolationTypeName { get; set; }
    public DateTime ViolationDate { get; set; }
    public string? Description { get; set; }
    public string? Penalty { get; set; }
    public int StatusId { get; set; }
    public string? StatusName { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpViolationRequest
{
    public int ViolationId { get; set; }
    public int EmpId { get; set; }
    public int ViolationTypeId { get; set; }
    public DateTime ViolationDate { get; set; }
    public string? Description { get; set; }
    public string? Penalty { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
