namespace EmpManagement.Models.Employee;

public class EmpTrainingModel
{
    public int TrainingId { get; set; }
    public int EmpId { get; set; }
    public int TrainingTypeId { get; set; }
    public string? TrainingTypeName { get; set; }
    public string? TrainingName { get; set; }
    public string? Institution { get; set; }
    public string? Country { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int? DurationDays { get; set; }
    public string? CertificateNo { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpTrainingRequest
{
    public int TrainingId { get; set; }
    public int EmpId { get; set; }
    public int TrainingTypeId { get; set; }
    public string? TrainingName { get; set; }
    public string? Institution { get; set; }
    public string? Country { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? CertificateNo { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
