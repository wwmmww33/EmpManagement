using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Salary;

public class EmpSalaryService : BaseService, IEmpSalaryService
{
    public async Task<ApiResponse<List<EmpSalaryModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT BId AS SalaryId, EmpId,
                   NULL AS EmpFullName,
                   0 AS BasicSalary, 0 AS HousingAllowance,
                   0 AS TransportAllowance, 0 AS OtherAllowances, 0 AS TotalSalary,
                   BonusPaymentDate AS EffectiveDate,
                   BonusStopDate AS EndDate,
                   CAST(CASE WHEN BonusStopDate IS NULL OR BonusStopDate > GETDATE() THEN 1 ELSE 0 END AS BIT) AS IsActive,
                   BonusName + ISNULL(' - '+Notes,'') AS Notes,
                   CreatedDate
            FROM Bonuses
            WHERE EmpId = @EmpId AND IsDeleted = 0
            ORDER BY BId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpSalaryModel>>.Ok(DataConverter.ToList<EmpSalaryModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpSalaryRequest request)
    {
        if (request.SalaryId == 0)
        {
            const string insert = """
                INSERT INTO Bonuses (EmpId, BonusName, BonusPaymentDate, BonusStopDate, Notes,
                                     IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.BId
                VALUES (@EmpId, @BonusName, @EffectiveDate, NULL, @Notes,
                        0, GETDATE(), @ActionBy)
                """;
            var total = request.BasicSalary + request.HousingAllowance +
                        request.TransportAllowance + request.OtherAllowances;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",         request.EmpId),
                Param("@BonusName",     $"Salary — Basic:{request.BasicSalary} Housing:{request.HousingAllowance} Transport:{request.TransportAllowance} Other:{request.OtherAllowances} Total:{total}"),
                Param("@EffectiveDate", request.EffectiveDate),
                Param("@Notes",         request.Notes),
                Param("@ActionBy",      request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Salary record added.");
        }
        else
        {
            var total = request.BasicSalary + request.HousingAllowance +
                        request.TransportAllowance + request.OtherAllowances;
            const string update = """
                UPDATE Bonuses SET
                    BonusName = @BonusName, BonusPaymentDate = @EffectiveDate,
                    Notes = @Notes, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE BId = @SalaryId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@SalaryId",      request.SalaryId),
                Param("@BonusName",     $"Salary — Basic:{request.BasicSalary} Housing:{request.HousingAllowance} Transport:{request.TransportAllowance} Other:{request.OtherAllowances} Total:{total}"),
                Param("@EffectiveDate", request.EffectiveDate),
                Param("@Notes",         request.Notes),
                Param("@ActionBy",      request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.SalaryId, "Salary record updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int salaryId, int actionBy)
    {
        const string sql = """
            UPDATE Bonuses SET IsDeleted = 1, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE BId = @SalaryId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@SalaryId", salaryId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Salary record deleted.");
    }
}
