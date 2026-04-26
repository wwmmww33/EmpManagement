using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Training;

public class EmpTrainingService : BaseService, IEmpTrainingService
{
    public async Task<ApiResponse<List<EmpTrainingModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT EAEId AS TrainingId, EmpId, 0 AS TrainingTypeId,
                   TypeOfExam AS TrainingTypeName, ExamName AS TrainingName,
                   ExamNameAR AS Institution, NULL AS Country,
                   ExaminationDate AS StartDate, ValidityDuration AS EndDate,
                   NULL AS DurationDays, YearOfExamination AS CertificateNo,
                   NULL AS AttachmentPath, CreatedDate
            FROM EmpAnnualExamination
            WHERE EmpId = @EmpId AND IsDeleted = 0
            ORDER BY EAEId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpTrainingModel>>.Ok(DataConverter.ToList<EmpTrainingModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpTrainingRequest request)
    {
        if (request.TrainingId == 0)
        {
            const string insert = """
                INSERT INTO EmpAnnualExamination
                    (EmpId, ExamName, ExamNameAR, TypeOfExam, ExaminationDate,
                     ValidityDuration, YearOfExamination, Notes,
                     IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.EAEId
                VALUES (@EmpId, @TrainingName, @Institution, @TrainingType,
                        @StartDate, @EndDate, @CertNo, @Notes,
                        0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",        request.EmpId),
                Param("@TrainingName", request.TrainingName),
                Param("@Institution",  request.Institution),
                Param("@TrainingType", request.TrainingTypeId.ToString()),
                Param("@StartDate",    request.StartDate),
                Param("@EndDate",      request.EndDate),
                Param("@CertNo",       request.CertificateNo),
                Param("@Notes",        null),
                Param("@ActionBy",     request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Training added.");
        }
        else
        {
            const string update = """
                UPDATE EmpAnnualExamination SET
                    ExamName = @TrainingName, ExamNameAR = @Institution,
                    TypeOfExam = @TrainingType, ExaminationDate = @StartDate,
                    ValidityDuration = @EndDate, YearOfExamination = @CertNo,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE EAEId = @TrainingId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@TrainingId",   request.TrainingId),
                Param("@TrainingName", request.TrainingName),
                Param("@Institution",  request.Institution),
                Param("@TrainingType", request.TrainingTypeId.ToString()),
                Param("@StartDate",    request.StartDate),
                Param("@EndDate",      request.EndDate),
                Param("@CertNo",       request.CertificateNo),
                Param("@ActionBy",     request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.TrainingId, "Training updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int trainingId, int actionBy)
    {
        const string sql = """
            UPDATE EmpAnnualExamination SET IsDeleted = 1,
                ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EAEId = @TrainingId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@TrainingId", trainingId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Training deleted.");
    }
}
