using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Absence;

public class EmpAbsenceService : BaseService, IEmpAbsenceService
{
    public async Task<ApiResponse<List<EmpAbsenceModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT a.EAId AS AbsenceId, a.EmpId, a.FromDate AS AbsenceDate,
                   a.LocationId, l.LocationName,
                   a.Comments AS Reason,
                   CAST(CASE WHEN a.WithExcuse = 'Yes' THEN 1 ELSE 0 END AS BIT) AS IsExcused,
                   a.IsDeleted, a.CreatedDate
            FROM EmpAbsence a
            LEFT JOIN MT_EmpLocation l ON l.LocationId = a.LocationId
            WHERE a.EmpId = @EmpId AND a.IsDeleted = 0
            ORDER BY a.EAId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpAbsenceModel>>.Ok(DataConverter.ToList<EmpAbsenceModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpAbsenceRequest request)
    {
        if (request.AbsenceId == 0)
        {
            const string insert = """
                INSERT INTO EmpAbsence (EmpId, FromDate, UntillDate, LocationId,
                                        WithExcuse, Comments, IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.EAId
                VALUES (@EmpId, @AbsenceDate, @AbsenceDate, @LocationId,
                        @WithExcuse, @Reason, 0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",       request.EmpId),
                Param("@AbsenceDate", request.AbsenceDate),
                Param("@LocationId",  request.LocationId),
                Param("@WithExcuse",  request.IsExcused ? "Yes" : "No"),
                Param("@Reason",      request.Reason),
                Param("@ActionBy",    request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Absence added.");
        }
        else
        {
            const string update = """
                UPDATE EmpAbsence SET
                    FromDate = @AbsenceDate, UntillDate = @AbsenceDate,
                    LocationId = @LocationId, WithExcuse = @WithExcuse,
                    Comments = @Reason, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE EAId = @AbsenceId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@AbsenceId",   request.AbsenceId),
                Param("@AbsenceDate", request.AbsenceDate),
                Param("@LocationId",  request.LocationId),
                Param("@WithExcuse",  request.IsExcused ? "Yes" : "No"),
                Param("@Reason",      request.Reason),
                Param("@ActionBy",    request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.AbsenceId, "Absence updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int absenceId, int actionBy)
    {
        const string sql = """
            UPDATE EmpAbsence SET IsDeleted = 1, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EAId = @AbsenceId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@AbsenceId", absenceId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Absence deleted.");
    }
}
