using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Medical;

public class EmpMedicalService : BaseService, IEmpMedicalService
{
    public async Task<ApiResponse<List<EmpMedicalModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT EAEId AS MedicalId, EmpId,
                   1 AS MedicalTypeId, TypeOfExam AS MedicalTypeName,
                   ExaminationDate AS CheckDate,
                   ValidityDuration AS ExpiryDate,
                   Degree AS Result, Notes,
                   NULL AS AttachmentPath, CreatedDate
            FROM EmpAnnualExamination
            WHERE EmpId = @EmpId AND IsDeleted = 0
            ORDER BY EAEId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpMedicalModel>>.Ok(DataConverter.ToList<EmpMedicalModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpMedicalRequest request)
    {
        if (request.MedicalId == 0)
        {
            const string insert = """
                INSERT INTO EmpAnnualExamination
                    (EmpId, TypeOfExam, TypeOfExamAR, ExaminationDate,
                     ValidityDuration, Degree, Notes,
                     IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.EAEId
                VALUES (@EmpId, @MedType, @MedType, @CheckDate,
                        @ExpiryDate, @Result, @Notes,
                        0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",      request.EmpId),
                Param("@MedType",    request.MedicalTypeId.ToString()),
                Param("@CheckDate",  request.CheckDate),
                Param("@ExpiryDate", request.ExpiryDate),
                Param("@Result",     request.Result),
                Param("@Notes",      request.Notes),
                Param("@ActionBy",   request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Medical record added.");
        }
        else
        {
            const string update = """
                UPDATE EmpAnnualExamination SET
                    TypeOfExam = @MedType, TypeOfExamAR = @MedType,
                    ExaminationDate = @CheckDate, ValidityDuration = @ExpiryDate,
                    Degree = @Result, Notes = @Notes,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE EAEId = @MedicalId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@MedicalId",  request.MedicalId),
                Param("@MedType",    request.MedicalTypeId.ToString()),
                Param("@CheckDate",  request.CheckDate),
                Param("@ExpiryDate", request.ExpiryDate),
                Param("@Result",     request.Result),
                Param("@Notes",      request.Notes),
                Param("@ActionBy",   request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.MedicalId, "Medical record updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int medicalId, int actionBy)
    {
        const string sql = """
            UPDATE EmpAnnualExamination SET IsDeleted = 1,
                ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EAEId = @MedicalId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@MedicalId", medicalId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Medical record deleted.");
    }
}
