using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Transfer;

public class EmpTransferService : BaseService, IEmpTransferService
{
    public async Task<ApiResponse<List<EmpTransferModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT h.HistoryId AS TransferId, p.EmpId,
                   NULL AS EmpFullName,
                   0 AS FromDepartmentId, h.WorkSite AS FromDepartmentName,
                   0 AS ToDepartmentId, p.WorkSite AS ToDepartmentName,
                   h.LocationId AS FromLocationId, fl.LocationName AS FromLocationName,
                   p.LocationId AS ToLocationId, tl.LocationName AS ToLocationName,
                   h.OperationDate AS EffectiveDate,
                   h.OperationNotes AS Reason,
                   1 AS StatusId, h.OperationType AS StatusName,
                   NULL AS AttachmentPath, h.CreatedDate
            FROM PositionHistory h
            JOIN MT_Position p ON p.PositionId = h.PositionId
            JOIN EmployeeServiceData s ON s.EmpId = @EmpId
            LEFT JOIN MT_EmpLocation fl ON fl.LocationId = h.LocationId
            LEFT JOIN MT_EmpLocation tl ON tl.LocationId = p.LocationId
            WHERE h.IsDeleted = 0 AND p.IsActive = 1
            ORDER BY h.HistoryId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpTransferModel>>.Ok(DataConverter.ToList<EmpTransferModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpTransferRequest request)
    {
        // Log in PositionHistory as a transfer operation
        const string insert = """
            INSERT INTO PositionHistory
                (PositionId, Position, LocationId, WorkSite, OperationType,
                 OperationDate, OperationBy, OperationNotes,
                 IsDeleted, CreatedDate, CreatedBy)
            OUTPUT INSERTED.HistoryId
            VALUES (1, 'Transfer', @ToLocationId, @ToSite, 'Transfer',
                    @EffectiveDate, @ActionBy, @Reason,
                    0, GETDATE(), @ActionBy)
            """;
        var newId = await ExecuteScalarAsync(insert,
        [
            Param("@ToLocationId",   request.ToLocationId),
            Param("@ToSite",         request.ToDepartmentId.ToString()),
            Param("@EffectiveDate",  request.EffectiveDate),
            Param("@Reason",         request.Reason),
            Param("@ActionBy",       request.ActionBy.ToString())
        ]);
        return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Transfer recorded.");
    }

    public async Task<ApiResponse> DeleteAsync(int transferId, int actionBy)
    {
        const string sql = """
            UPDATE PositionHistory SET IsDeleted = 1,
                ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE HistoryId = @TransferId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@TransferId", transferId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Transfer deleted.");
    }
}
