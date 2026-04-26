namespace EmpManagement.Models.Employee;

public class EmpMedicalModel
{
    public int MedicalId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public int MedicalTypeId { get; set; }
    public string? MedicalTypeName { get; set; }
    public DateTime? CheckDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public string? Result { get; set; }
    public string? Notes { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpMedicalRequest
{
    public int MedicalId { get; set; }
    public int EmpId { get; set; }
    public int MedicalTypeId { get; set; }
    public DateTime? CheckDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public string? Result { get; set; }
    public string? Notes { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
