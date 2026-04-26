using EmpManagement.Common;
using EmpManagement.Models.Employee;

namespace EmpManagement.Services.Document;

public interface IEmpDocumentService
{
    Task<ApiResponse<List<EmpDocumentModel>>> GetByEmpIdAsync(int empId);
    Task<ApiResponse<List<EmpDocumentModel>>> GetExpiringAsync(int daysThreshold);
    Task<ApiResponse<int>> SaveAsync(SaveEmpDocumentRequest request);
    Task<ApiResponse> DeleteAsync(int docId, int actionBy);
}
