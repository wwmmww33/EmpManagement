namespace EmpManagement.Models.Employee;

public class EmpPassportModel
{
    public int PassportId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public string? PassportNo { get; set; }
    public DateTime? IssueDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public string? IssuedBy { get; set; }
    public string? IssuedCountry { get; set; }
    public bool IsWithEmployee { get; set; }
    public string? Notes { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpPassportRequest
{
    public int PassportId { get; set; }
    public int EmpId { get; set; }
    public string? PassportNo { get; set; }
    public DateTime? IssueDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public string? IssuedBy { get; set; }
    public string? IssuedCountry { get; set; }
    public bool IsWithEmployee { get; set; }
    public string? Notes { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
