using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Performance;

public class EmpPerformanceService : BaseService, IEmpPerformanceService
{
    public async Task<ApiResponse<List<EmpPerformanceModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT AId AS PerformanceId, EmpId,
                   YEAR(ISNULL(PeriodFrom, GETDATE())) AS Year,
                   NULL AS QuarterId, NULL AS QuarterName,
                   CAST(0 AS DECIMAL(5,2)) AS Score,
                   Validity AS Grade,
                   Notes, NULL AS EvaluatedBy, NULL AS EvaluatedByName,
                   PeriodFrom AS EvaluationDate, CreatedDate
            FROM Achievements
            WHERE EmpId = @EmpId AND IsDeleted = 0
            ORDER BY AId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpPerformanceModel>>.Ok(DataConverter.ToList<EmpPerformanceModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpPerformanceRequest request)
    {
        if (request.PerformanceId == 0)
        {
            const string insert = """
                INSERT INTO Achievements
                    (EmpId, AchievementType, AchievementTypeAR, AchievementName,
                     PeriodFrom, PeriodTo, Validity, Notes,
                     IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.AId
                VALUES (@EmpId, 'Performance', 'الأداء', @Year,
                        DATEFROMPARTS(@Year,1,1), DATEFROMPARTS(@Year,12,31),
                        @Grade, @Notes,
                        0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",    request.EmpId),
                Param("@Year",     request.Year.ToString()),
                Param("@Grade",    request.Score >= 90 ? "Excellent" : request.Score >= 75 ? "Very Good" : request.Score >= 60 ? "Good" : "Acceptable"),
                Param("@Notes",    request.Notes),
                Param("@ActionBy", request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Performance evaluation added.");
        }
        else
        {
            const string update = """
                UPDATE Achievements SET
                    AchievementName = @Year,
                    Validity = @Grade, Notes = @Notes,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE AId = @PerformanceId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@PerformanceId", request.PerformanceId),
                Param("@Year",          request.Year.ToString()),
                Param("@Grade",         request.Score >= 90 ? "Excellent" : request.Score >= 75 ? "Very Good" : request.Score >= 60 ? "Good" : "Acceptable"),
                Param("@Notes",         request.Notes),
                Param("@ActionBy",      request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.PerformanceId, "Performance evaluation updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int performanceId, int actionBy)
    {
        const string sql = """
            UPDATE Achievements SET IsDeleted = 1, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE AId = @PerformanceId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@PerformanceId", performanceId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Performance evaluation deleted.");
    }
}
