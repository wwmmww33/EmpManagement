using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Passport;

public class EmpPassportService : BaseService, IEmpPassportService
{
    // Passport data lives directly in MT_EmpPersonalDetail
    public async Task<ApiResponse<List<EmpPassportModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT EmpId AS PassportId, EmpId,
                   PassportNo, NULL AS IssueDate,
                   ExpiryDate_PassportNo AS ExpiryDate,
                   NULL AS IssuedBy, NULL AS IssuedCountry,
                   CAST(1 AS BIT) AS IsWithEmployee,
                   NULL AS Notes, NULL AS AttachmentPath, CreatedDate
            FROM MT_EmpPersonalDetail
            WHERE EmpId = @EmpId AND IsDeleted = 0
              AND PassportNo IS NOT NULL
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpPassportModel>>.Ok(DataConverter.ToList<EmpPassportModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpPassportRequest request)
    {
        const string sql = """
            UPDATE MT_EmpPersonalDetail SET
                PassportNo = @PassportNo,
                ExpiryDate_PassportNo = @ExpiryDate,
                ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EmpId = @EmpId AND IsDeleted = 0
            """;
        await ExecuteNonQueryAsync(sql,
        [
            Param("@EmpId",      request.EmpId),
            Param("@PassportNo", request.PassportNo),
            Param("@ExpiryDate", request.ExpiryDate),
            Param("@ActionBy",   request.ActionBy.ToString())
        ]);
        return ApiResponse<int>.Ok(request.EmpId, "Passport updated.");
    }

    public async Task<ApiResponse> DeleteAsync(int passportId, int actionBy)
    {
        const string sql = """
            UPDATE MT_EmpPersonalDetail SET
                PassportNo = NULL, ExpiryDate_PassportNo = NULL,
                ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EmpId = @PassportId AND IsDeleted = 0
            """;
        await ExecuteNonQueryAsync(sql, [Param("@PassportId", passportId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Passport cleared.");
    }
}
