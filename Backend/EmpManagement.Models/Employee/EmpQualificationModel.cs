namespace EmpManagement.Models.Employee;

public class EmpQualificationModel
{
    public int QualId { get; set; }
    public int EmpId { get; set; }
    public int QualificationTypeId { get; set; }
    public string? QualificationTypeName { get; set; }
    public string? DegreeName { get; set; }
    public string? University { get; set; }
    public string? Country { get; set; }
    public int? GraduationYear { get; set; }
    public string? Specialization { get; set; }
    public string? CertificateEquivalency { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpQualificationRequest
{
    public int QualId { get; set; }
    public int EmpId { get; set; }
    public int QualificationTypeId { get; set; }
    public string? DegreeName { get; set; }
    public string? University { get; set; }
    public string? Country { get; set; }
    public int? GraduationYear { get; set; }
    public string? Specialization { get; set; }
    public string? CertificateEquivalency { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
