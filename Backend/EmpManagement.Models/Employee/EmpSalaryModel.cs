namespace EmpManagement.Models.Employee;

public class EmpSalaryModel
{
    public int SalaryId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public decimal BasicSalary { get; set; }
    public decimal HousingAllowance { get; set; }
    public decimal TransportAllowance { get; set; }
    public decimal OtherAllowances { get; set; }
    public decimal TotalSalary { get; set; }
    public DateTime EffectiveDate { get; set; }
    public DateTime? EndDate { get; set; }
    public bool IsActive { get; set; }
    public string? Notes { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class SaveEmpSalaryRequest
{
    public int SalaryId { get; set; }
    public int EmpId { get; set; }
    public decimal BasicSalary { get; set; }
    public decimal HousingAllowance { get; set; }
    public decimal TransportAllowance { get; set; }
    public decimal OtherAllowances { get; set; }
    public DateTime EffectiveDate { get; set; }
    public string? Notes { get; set; }
    public int ActionBy { get; set; }
}
