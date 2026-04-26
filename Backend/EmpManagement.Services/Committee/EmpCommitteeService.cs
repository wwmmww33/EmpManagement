using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Committee;

public class EmpCommitteeService : BaseService, IEmpCommitteeService
{
    public async Task<ApiResponse<List<EmpCommitteeModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT ec.ECId, ec.EmpId, ec.CTId,
                   ct.CommitteeType AS CommitteeTypeName,
                   ec.CommitteeAgenda AS CommitteeName,
                   ec.CommitteeAgenda AS CommitteeNameAR,
                   NULL AS Role, NULL AS StartDate, NULL AS EndDate,
                   ec.CommiteeDecision AS DecisionNo, ec.CreatedDate
            FROM EmpCommittee ec
            LEFT JOIN MT_CommitteeType ct ON ct.CTId = ec.CTId
            WHERE ec.EmpId = @EmpId AND ec.IsDeleted = 0
            ORDER BY ec.ECId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpCommitteeModel>>.Ok(DataConverter.ToList<EmpCommitteeModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpCommitteeRequest request)
    {
        if (request.ECId == 0)
        {
            const string insert = """
                INSERT INTO EmpCommittee (EmpId, CTId, CommitteeAgenda, CommiteeDecision,
                                          IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.ECId
                VALUES (@EmpId, @CTId, @Agenda, @Decision, 0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",    request.EmpId),
                Param("@CTId",     request.CTId),
                Param("@Agenda",   request.CommitteeName),
                Param("@Decision", request.DecisionNo),
                Param("@ActionBy", request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Committee added.");
        }
        else
        {
            const string update = """
                UPDATE EmpCommittee SET
                    CTId = @CTId, CommitteeAgenda = @Agenda,
                    CommiteeDecision = @Decision,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE ECId = @ECId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@ECId",     request.ECId),
                Param("@CTId",     request.CTId),
                Param("@Agenda",   request.CommitteeName),
                Param("@Decision", request.DecisionNo),
                Param("@ActionBy", request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.ECId, "Committee updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int ecId, int actionBy)
    {
        const string sql = """
            UPDATE EmpCommittee SET IsDeleted = 1, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE ECId = @ECId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@ECId", ecId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Committee deleted.");
    }
}
