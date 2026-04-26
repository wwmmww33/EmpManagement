using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Qualification;

public class EmpQualificationService : BaseService, IEmpQualificationService
{
    public async Task<ApiResponse<List<EmpQualificationModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT q.EQDId AS QualId, q.EmpId, 0 AS QualificationTypeId,
                   q.QualificationType AS QualificationTypeName,
                   q.Qualification AS DegreeName,
                   q.EnterpriseEducational AS University,
                   c.CountryName AS Country,
                   NULL AS GraduationYear,
                   q.Specialization, q.CertificateEquivalency,
                   NULL AS AttachmentPath, q.CreatedDate
            FROM EmpQualificationDetail q
            LEFT JOIN Countries c ON c.CountryId = q.CountryId
            WHERE q.EmpId = @EmpId AND q.IsDeleted = 0
            ORDER BY q.EQDId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpQualificationModel>>.Ok(DataConverter.ToList<EmpQualificationModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpQualificationRequest request)
    {
        if (request.QualId == 0)
        {
            const string insert = """
                INSERT INTO EmpQualificationDetail
                    (EmpId, Qualification, QualificationType, Specialization,
                     CertificateEquivalency, IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.EQDId
                VALUES (@EmpId, @Degree, @QualType, @Specialization,
                        @CertEq, 0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",          request.EmpId),
                Param("@Degree",         request.DegreeName),
                Param("@QualType",       request.QualificationTypeId.ToString()),
                Param("@Specialization", request.Specialization),
                Param("@CertEq",         request.CertificateEquivalency),
                Param("@ActionBy",       request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Qualification added.");
        }
        else
        {
            const string update = """
                UPDATE EmpQualificationDetail SET
                    Qualification = @Degree, QualificationType = @QualType,
                    Specialization = @Specialization, CertificateEquivalency = @CertEq,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE EQDId = @QualId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@QualId",         request.QualId),
                Param("@Degree",         request.DegreeName),
                Param("@QualType",       request.QualificationTypeId.ToString()),
                Param("@Specialization", request.Specialization),
                Param("@CertEq",         request.CertificateEquivalency),
                Param("@ActionBy",       request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.QualId, "Qualification updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int qualId, int actionBy)
    {
        const string sql = """
            UPDATE EmpQualificationDetail SET IsDeleted = 1,
                ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EQDId = @QualId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@QualId", qualId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Qualification deleted.");
    }
}
