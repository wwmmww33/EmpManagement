namespace EmpManagement.Models.Employee;

public class EmpLeaveModel
{
    public int LeaveId { get; set; }
    public int EmpId { get; set; }
    public string? EmpFullName { get; set; }
    public int LeaveTypeId { get; set; }
    public string? LeaveTypeName { get; set; }
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
    public int TotalDays { get; set; }
    public string? Reason { get; set; }
    public int StatusId { get; set; }
    public string? StatusName { get; set; }
    public int? ApprovedBy { get; set; }
    public string? ApprovedByName { get; set; }
    public DateTime? ApprovedDate { get; set; }
    public string? RejectReason { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? CreatedDate { get; set; }
    public int? CreatedBy { get; set; }
}

public class EmpLeaveBalanceModel
{
    public int EmpId { get; set; }
    public int LeaveTypeId { get; set; }
    public string? LeaveTypeName { get; set; }
    public decimal TotalEntitled { get; set; }
    public decimal TotalUsed { get; set; }
    public decimal Balance { get; set; }
}

public class SaveEmpLeaveRequest
{
    public int LeaveId { get; set; }
    public int EmpId { get; set; }
    public int LeaveTypeId { get; set; }
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
    public string? Reason { get; set; }
    public int ActionBy { get; set; }
}

public class ApproveRejectLeaveRequest
{
    public int LeaveId { get; set; }
    public int StatusId { get; set; }
    public string? RejectReason { get; set; }
    public int ActionBy { get; set; }
}
