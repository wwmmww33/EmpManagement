using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Violation;

public class EmpViolationService : BaseService, IEmpViolationService
{
    public async Task<ApiResponse<List<EmpViolationModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT TPId AS ViolationId, EmpId, 1 AS ViolationTypeId,
                   PunishmentTypeId AS ViolationTypeName,
                   CrimeDate AS ViolationDate, Crime AS Description,
                   InvestigationResult AS Penalty,
                   1 AS StatusId, JudgementStatus AS StatusName,
                   NULL AS AttachmentPath, CreatedDate
            FROM TrialsAndPunishment
            WHERE EmpId = @EmpId AND IsDeleted = 0
            ORDER BY TPId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpViolationModel>>.Ok(DataConverter.ToList<EmpViolationModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpViolationRequest request)
    {
        if (request.ViolationId == 0)
        {
            const string insert = """
                INSERT INTO TrialsAndPunishment
                    (EmpId, Crime, CrimeDate, PunishmentTypeId, InvestigationResult,
                     JudgementStatus, IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.TPId
                VALUES (@EmpId, @Crime, @CrimeDate, @PunishType, @Penalty,
                        'Pending', 0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",      request.EmpId),
                Param("@Crime",      request.Description),
                Param("@CrimeDate",  request.ViolationDate),
                Param("@PunishType", request.ViolationTypeId.ToString()),
                Param("@Penalty",    request.Penalty),
                Param("@ActionBy",   request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Violation added.");
        }
        else
        {
            const string update = """
                UPDATE TrialsAndPunishment SET
                    Crime = @Crime, CrimeDate = @CrimeDate,
                    PunishmentTypeId = @PunishType, InvestigationResult = @Penalty,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE TPId = @ViolationId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@ViolationId", request.ViolationId),
                Param("@Crime",       request.Description),
                Param("@CrimeDate",   request.ViolationDate),
                Param("@PunishType",  request.ViolationTypeId.ToString()),
                Param("@Penalty",     request.Penalty),
                Param("@ActionBy",    request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.ViolationId, "Violation updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int violationId, int actionBy)
    {
        const string sql = """
            UPDATE TrialsAndPunishment SET IsDeleted = 1,
                ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE TPId = @ViolationId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@ViolationId", violationId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Violation deleted.");
    }
}
