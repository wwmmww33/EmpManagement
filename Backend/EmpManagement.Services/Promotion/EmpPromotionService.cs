using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Promotion;

public class EmpPromotionService : BaseService, IEmpPromotionService
{
    public async Task<ApiResponse<List<EmpPromotionModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT Pid AS PromotionId, EmpId,
                   NULL AS EmpFullName,
                   0 AS FromGradeId, PromotionFromRankId AS FromGradeName,
                   0 AS ToGradeId, PromotionToRankId AS ToGradeName,
                   NULL AS FromJobTitleId, NULL AS FromJobTitleName,
                   NULL AS ToJobTitleId, NULL AS ToJobTitleName,
                   UpgradeDate AS EffectiveDate,
                   ActionType AS DecisionNo,
                   Notes AS Reason, NULL AS AttachmentPath, CreatedDate
            FROM Promotions
            WHERE EmpId = @EmpId AND IsDeleted = 0
            ORDER BY Pid DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpPromotionModel>>.Ok(DataConverter.ToList<EmpPromotionModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpPromotionRequest request)
    {
        if (request.PromotionId == 0)
        {
            const string insert = """
                INSERT INTO Promotions
                    (EmpId, ActionType, PromotionFromRankId, PromotionToRankId,
                     UpgradeDate, Notes, IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.Pid
                VALUES (@EmpId, @DecisionNo, @FromRank, @ToRank,
                        @EffectiveDate, @Reason, 0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",         request.EmpId),
                Param("@DecisionNo",    request.DecisionNo),
                Param("@FromRank",      request.FromGradeId.ToString()),
                Param("@ToRank",        request.ToGradeId.ToString()),
                Param("@EffectiveDate", request.EffectiveDate),
                Param("@Reason",        request.Reason),
                Param("@ActionBy",      request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Promotion added.");
        }
        else
        {
            const string update = """
                UPDATE Promotions SET
                    ActionType = @DecisionNo, PromotionFromRankId = @FromRank,
                    PromotionToRankId = @ToRank, UpgradeDate = @EffectiveDate,
                    Notes = @Reason, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE Pid = @PromotionId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@PromotionId",   request.PromotionId),
                Param("@DecisionNo",    request.DecisionNo),
                Param("@FromRank",      request.FromGradeId.ToString()),
                Param("@ToRank",        request.ToGradeId.ToString()),
                Param("@EffectiveDate", request.EffectiveDate),
                Param("@Reason",        request.Reason),
                Param("@ActionBy",      request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.PromotionId, "Promotion updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int promotionId, int actionBy)
    {
        const string sql = """
            UPDATE Promotions SET IsDeleted = 1, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE Pid = @PromotionId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@PromotionId", promotionId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Promotion deleted.");
    }
}
