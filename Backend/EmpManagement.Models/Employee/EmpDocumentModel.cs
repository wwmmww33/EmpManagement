namespace EmpManagement.Models.Employee;

public class EmpDocumentModel
{
    public int DocId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public int DocumentTypeId { get; set; }
    public string? DocumentTypeName { get; set; }
    public string? DocumentNo { get; set; }
    public DateTime? IssueDate { get; set; }
    public DateTime? ExpirationDate { get; set; }
    public string? IssuedBy { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsExpired { get; set; }
    public int? DaysToExpiry { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public string? CreatedBy { get; set; }
}

public class SaveEmpDocumentRequest
{
    public int DocId { get; set; }
    public int EmpId { get; set; }
    public int DocumentTypeId { get; set; }
    public string? DocumentNo { get; set; }
    public DateTime? IssueDate { get; set; }
    public DateTime? ExpirationDate { get; set; }
    public string? IssuedBy { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
