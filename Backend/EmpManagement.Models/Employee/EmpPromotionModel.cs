namespace EmpManagement.Models.Employee;

public class EmpPromotionModel
{
    public int PromotionId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public int FromGradeId { get; set; }
    public string? FromGradeName { get; set; }
    public int ToGradeId { get; set; }
    public string? ToGradeName { get; set; }
    public int? FromJobTitleId { get; set; }
    public string? FromJobTitleName { get; set; }
    public int? ToJobTitleId { get; set; }
    public string? ToJobTitleName { get; set; }
    public DateTime EffectiveDate { get; set; }
    public string? DecisionNo { get; set; }
    public string? Reason { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpPromotionRequest
{
    public int PromotionId { get; set; }
    public int EmpId { get; set; }
    public int FromGradeId { get; set; }
    public int ToGradeId { get; set; }
    public int? FromJobTitleId { get; set; }
    public int? ToJobTitleId { get; set; }
    public DateTime EffectiveDate { get; set; }
    public string? DecisionNo { get; set; }
    public string? Reason { get; set; }
    public string? AttachmentPath { get; set; }
    public int ActionBy { get; set; }
}
