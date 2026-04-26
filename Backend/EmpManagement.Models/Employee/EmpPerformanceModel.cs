namespace EmpManagement.Models.Employee;

public class EmpPerformanceModel
{
    public int PerformanceId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public int Year { get; set; }
    public int? QuarterId { get; set; }
    public string? QuarterName { get; set; }
    public decimal Score { get; set; }
    public string? Grade { get; set; }
    public string? Notes { get; set; }
    public int? EvaluatedBy { get; set; }
    public string? EvaluatedByName { get; set; }
    public DateTime? EvaluationDate { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
}

public class SaveEmpPerformanceRequest
{
    public int PerformanceId { get; set; }
    public int EmpId { get; set; }
    public int Year { get; set; }
    public int? QuarterId { get; set; }
    public decimal Score { get; set; }
    public string? Notes { get; set; }
    public int ActionBy { get; set; }
}
