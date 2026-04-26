using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Document;

public class EmpDocumentService : BaseService, IEmpDocumentService
{
    public async Task<ApiResponse<List<EmpDocumentModel>>> GetByEmpIdAsync(int empId)
    {
        const string sql = """
            SELECT d.EDId AS DocId, d.EmpId, d.DTId AS DocumentTypeId,
                   dt.DocumentType AS DocumentTypeName,
                   d.DocNo AS DocumentNo, d.IssueDate, d.ExpirationDate,
                   d.Notes AS IssuedBy, NULL AS AttachmentPath,
                   CAST(CASE WHEN d.ExpirationDate < GETDATE() THEN 1 ELSE 0 END AS BIT) AS IsExpired,
                   DATEDIFF(day, GETDATE(), d.ExpirationDate) AS DaysToExpiry,
                   d.CreatedDate
            FROM EmpDocuments d
            LEFT JOIN MT_DocumentType dt ON dt.DTId = d.DTId
            WHERE d.EmpId = @EmpId AND d.IsDeleted = 0
            ORDER BY d.EDId DESC
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        return ApiResponse<List<EmpDocumentModel>>.Ok(DataConverter.ToList<EmpDocumentModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpDocumentRequest request)
    {
        if (request.DocId == 0)
        {
            const string insert = """
                INSERT INTO EmpDocuments (EmpId, DTId, DocNo, IssueDate, ExpirationDate,
                                          Notes, IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.EDId
                VALUES (@EmpId, @DTId, @DocNo, @IssueDate, @ExpirationDate,
                        @IssuedBy, 0, GETDATE(), @ActionBy)
                """;
            var newId = await ExecuteScalarAsync(insert,
            [
                Param("@EmpId",         request.EmpId),
                Param("@DTId",          request.DocumentTypeId),
                Param("@DocNo",         request.DocumentNo),
                Param("@IssueDate",     request.IssueDate),
                Param("@ExpirationDate",request.ExpirationDate),
                Param("@IssuedBy",      request.IssuedBy),
                Param("@ActionBy",      request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Document added.");
        }
        else
        {
            const string update = """
                UPDATE EmpDocuments SET
                    DTId = @DTId, DocNo = @DocNo, IssueDate = @IssueDate,
                    ExpirationDate = @ExpirationDate, Notes = @IssuedBy,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE EDId = @DocId AND IsDeleted = 0
                """;
            await ExecuteNonQueryAsync(update,
            [
                Param("@DocId",          request.DocId),
                Param("@DTId",           request.DocumentTypeId),
                Param("@DocNo",          request.DocumentNo),
                Param("@IssueDate",      request.IssueDate),
                Param("@ExpirationDate", request.ExpirationDate),
                Param("@IssuedBy",       request.IssuedBy),
                Param("@ActionBy",       request.ActionBy.ToString())
            ]);
            return ApiResponse<int>.Ok(request.DocId, "Document updated.");
        }
    }

    public async Task<ApiResponse<List<EmpDocumentModel>>> GetExpiringAsync(int daysThreshold)
    {
        const string sql = """
            SELECT d.EDId AS DocId, d.EmpId, d.DTId AS DocumentTypeId,
                   dt.DocumentType AS DocumentTypeName,
                   d.DocNo AS DocumentNo, d.IssueDate, d.ExpirationDate,
                   d.Notes AS IssuedBy, NULL AS AttachmentPath,
                   CAST(CASE WHEN d.ExpirationDate < GETDATE() THEN 1 ELSE 0 END AS BIT) AS IsExpired,
                   DATEDIFF(day, GETDATE(), d.ExpirationDate) AS DaysToExpiry,
                   d.CreatedDate
            FROM EmpDocuments d
            LEFT JOIN MT_DocumentType dt ON dt.DTId = d.DTId
            WHERE d.IsDeleted = 0
              AND d.ExpirationDate IS NOT NULL
              AND DATEDIFF(day, GETDATE(), d.ExpirationDate) BETWEEN 0 AND @Days
            ORDER BY d.ExpirationDate
            """;
        var table = await ExecuteQueryAsync(sql, [Param("@Days", daysThreshold)]);
        return ApiResponse<List<EmpDocumentModel>>.Ok(DataConverter.ToList<EmpDocumentModel>(table));
    }

    public async Task<ApiResponse> DeleteAsync(int docId, int actionBy)
    {
        const string sql = """
            UPDATE EmpDocuments SET IsDeleted = 1, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EDId = @DocId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@DocId", docId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Document deleted.");
    }
}
