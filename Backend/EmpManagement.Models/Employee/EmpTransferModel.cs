namespace EmpManagement.Models.Employee;

public class EmpTransferModel
{
    public int TransferId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public int FromDepartmentId { get; set; }
    public string? FromDepartmentName { get; set; }
    public int ToDepartmentId { get; set; }
    public string? ToDepartmentName { get; set; }
    public int? FromLocationId { get; set; }
    public string? FromLocationName { get; set; }
    public int? ToLocationId { get; set; }
    public string? ToLocationName { get; set; }
    public DateTime EffectiveDate { get; set; }
    public string? Reason { get; set; }
    public int StatusId { get; set; }
    public string? StatusName { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpTransferRequest
{
    public int TransferId { get; set; }
    public int EmpId { get; set; }
    public int FromDepartmentId { get; set; }
    public int ToDepartmentId { get; set; }
    public int? FromLocationId { get; set; }
    public int? ToLocationId { get; set; }
    public DateTime EffectiveDate { get; set; }
    public string? Reason { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
