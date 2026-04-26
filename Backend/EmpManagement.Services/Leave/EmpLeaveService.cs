using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Leave;

public class EmpLeaveService : BaseService, IEmpLeaveService
{
    public async Task<ApiResponse<List<EmpLeaveModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT EEId AS LeaveId, EmpId, ExcuseType AS LeaveTypeName,
                   0 AS LeaveTypeId, DateOfExcuse AS FromDate, ExpiryDate AS ToDate,
                   1 AS TotalDays, Punishment AS Reason,
                   1 AS StatusId, Status AS StatusName,
                   NULL AS ApprovedBy, NULL AS ApprovedByName, NULL AS ApprovedDate,
                   NULL AS RejectReason, CreatedDate, IsDeleted
            FROM EmpExcuses
            WHERE EmpId = @EmpId AND IsDeleted = 0
            ORDER BY DateOfExcuse DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpLeaveModel>>.Ok(DataConverter.ToList<EmpLeaveModel>(table));
    }

    public async Task<ApiResponse<List<EmpLeaveBalanceModel>>> GetBalanceAsync(int empId)
    {
        // No dedicated balance table; return empty list
        return ApiResponse<List<EmpLeaveBalanceModel>>.Ok([]);
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpLeaveRequest request)
    {
        if (request.LeaveId == 0)
        {
            const string insert = """
                INSERT INTO EmpExcuses (EmpId, ExcuseType, DateOfExcuse, ExpiryDate, Punishment,
                                        Status, IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.EEId
                VALUES (@EmpId, @LeaveType, @FromDate, @ToDate, @Reason,
                        'Pending', 0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",     request.EmpId),
                Param("@LeaveType", request.LeaveTypeId.ToString()),
                Param("@FromDate",  request.FromDate),
                Param("@ToDate",    request.ToDate),
                Param("@Reason",    request.Reason),
                Param("@ActionBy",  request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Leave created.");
        }
        else
        {
            const string update = """
                UPDATE EmpExcuses SET ExcuseType = @LeaveType, DateOfExcuse = @FromDate,
                    ExpiryDate = @ToDate, Punishment = @Reason,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE EEId = @LeaveId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@LeaveId",   request.LeaveId),
                Param("@LeaveType", request.LeaveTypeId.ToString()),
                Param("@FromDate",  request.FromDate),
                Param("@ToDate",    request.ToDate),
                Param("@Reason",    request.Reason),
                Param("@ActionBy",  request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.LeaveId, "Leave updated.");
        }
    }

    public async Task<ApiResponse> ApproveRejectAsync(ApproveRejectLeaveRequest request)
    {
        const string sql = """
            UPDATE EmpExcuses SET Status = @Status, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EEId = @LeaveId AND IsDeleted = 0
            """;
        await ExecuteNonQueryAsync(sql,
        [
            Param("@LeaveId",  request.LeaveId),
            Param("@Status",   request.StatusId == 2 ? "Approved" : "Rejected"),
            Param("@ActionBy", request.ActionBy.ToString())
        ]);
        return ApiResponse.Ok("Leave status updated.");
    }

    public async Task<ApiResponse> DeleteAsync(int leaveId, int actionBy)
    {
        const string sql = """
            UPDATE EmpExcuses SET IsDeleted = 1, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EEId = @LeaveId
            """;
        await ExecuteNonQueryAsync(sql,
        [
            Param("@LeaveId",  leaveId),
            Param("@ActionBy", actionBy.ToString())
        ]);
        return ApiResponse.Ok("Leave deleted.");
    }
}
