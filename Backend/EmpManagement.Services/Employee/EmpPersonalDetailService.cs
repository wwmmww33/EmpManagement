using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Employee;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Employee;

public class EmpPersonalDetailService : BaseService, IEmpPersonalDetailService
{
    public async Task<ApiResponse<EmpPersonalDetailModel>> GetByIdAsync(int empId)
    {
        const string sql = """
            SELECT e.EmpId,
                   e.FirstName, e.FirstNameAR, e.MiddleName, e.MiddleNameAR,
                   e.LastName, e.LastNameAR, e.FourthName, e.FourthNameAR,
                   e.FileNo, e.CivilNo, e.Gender, e.DOB AS DateOfBirth,
                   e.PlaceOfBirth, e.BloodGroup,
                   e.PermanentAddress AS Address, e.CurrentAddress,
                   e.EmailId, e.PhoneNo_1 AS MobileNo, e.PhoneNo_2 AS PhoneNo,
                   e.CountryId AS NationalityId, c.CountryName AS NationalityName,
                   e.SocialStatus AS MaritalStatusName, e.IsActive,
                   e.CreatedDate, e.EmploymentDate AS HireDate,
                   e.ExpiryDate_CivilNo AS ExpiryDateCivilNo,
                   e.PassportNo, e.ExpiryDate_PassportNo AS ExpiryDatePassportNo,
                   e.ClosestRelativeName, e.ClosestRelativeNameAR,
                   e.RelationWithRelative, e.RelativeMobileNo,
                   e.LocationId,    l.LocationName,
                   e.UnitId     AS DepartmentId, u.UnitNameEnglish AS DepartmentName,
                   e.PositionId AS JobTitleId,   p.Position       AS JobTitleName,
                   e.RankId     AS GradeId,      r.RankNameEng    AS GradeName
            FROM MT_EmpPersonalDetail e
            LEFT JOIN Countries      c ON c.CountryId  = e.CountryId
            LEFT JOIN MT_EmpLocation l ON l.LocationId = e.LocationId
            LEFT JOIN MT_Unit        u ON u.UnitId      = e.UnitId
            LEFT JOIN MT_Position    p ON p.PositionId  = e.PositionId
            LEFT JOIN MT_Rank        r ON r.RId          = e.RankId
            WHERE e.EmpId = @EmpId AND e.IsDeleted = 0
            """;

        var table = await ExecuteQueryAsync(sql, [Param("@EmpId", empId)]);
        var model = DataConverter.ToSingleObject<EmpPersonalDetailModel>(table);
        return model is null
            ? ApiResponse<EmpPersonalDetailModel>.Fail("Employee not found.")
            : ApiResponse<EmpPersonalDetailModel>.Ok(model);
    }

    public async Task<ApiResponse<List<EmpListItemModel>>> GetAllAsync(
        string? searchText, bool? isActive, int pageNumber, int pageSize)
    {
        int offset = (pageNumber - 1) * pageSize;
        string filter = string.IsNullOrWhiteSpace(searchText) ? "" :
            "AND (e.FirstName LIKE @Search OR e.LastName LIKE @Search OR e.CivilNo LIKE @Search OR e.EmailId LIKE @Search)";
        string activeFilter = isActive.HasValue ? "AND e.IsActive = @IsActive" : "";

        string sql = $"""
            SELECT e.EmpId,
                   CONCAT(ISNULL(e.FirstName,''),' ',ISNULL(e.MiddleName,''),' ',ISNULL(e.LastName,'')) AS FullName,
                   CONCAT(ISNULL(e.FirstNameAR,''),' ',ISNULL(e.MiddleNameAR,''),' ',ISNULL(e.LastNameAR,'')) AS FullNameAR,
                   e.CivilNo, e.EmailId, e.IsActive, e.EmploymentDate AS HireDate,
                   e.FileNo,
                   p.Position       AS JobTitleName,
                   u.UnitNameEnglish AS DepartmentName,
                   r.RankNameEng    AS GradeName
            FROM MT_EmpPersonalDetail e
            LEFT JOIN MT_Unit     u ON u.UnitId     = e.UnitId
            LEFT JOIN MT_Position p ON p.PositionId = e.PositionId
            LEFT JOIN MT_Rank     r ON r.RId         = e.RankId
            WHERE e.IsDeleted = 0 {filter} {activeFilter}
            ORDER BY e.EmpId DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
            """;

        string countSql = $"""
            SELECT COUNT(*) FROM MT_EmpPersonalDetail e
            WHERE e.IsDeleted = 0 {filter} {activeFilter}
            """;

        var parameters = new List<Microsoft.Data.SqlClient.SqlParameter>
        {
            Param("@Offset",   offset),
            Param("@PageSize", pageSize)
        };
        if (!string.IsNullOrWhiteSpace(searchText))
            parameters.Add(Param("@Search", $"%{searchText}%"));
        if (isActive.HasValue)
            parameters.Add(Param("@IsActive", isActive.Value));

        var countParams = new List<Microsoft.Data.SqlClient.SqlParameter>();
        if (!string.IsNullOrWhiteSpace(searchText))
            countParams.Add(Param("@Search", $"%{searchText}%"));
        if (isActive.HasValue)
            countParams.Add(Param("@IsActive", isActive.Value));

        var table = await ExecuteQueryAsync(sql, [.. parameters]);
        var total = Convert.ToInt32(await ExecuteScalarAsync(countSql, [.. countParams]));

        var items = DataConverter.ToList<EmpListItemModel>(table);
        return ApiResponse<List<EmpListItemModel>>.Ok(items, totalCount: total);
    }

    public async Task<ApiResponse<EmpStatsModel>> GetStatsAsync()
    {
        const string sql = """
            SELECT
                COUNT(*)                                                   AS Total,
                SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END)             AS Active,
                SUM(CASE WHEN IsActive = 0 THEN 1 ELSE 0 END)             AS Inactive,
                SUM(CASE WHEN MONTH(CreatedDate) = MONTH(GETDATE())
                          AND YEAR(CreatedDate)  = YEAR(GETDATE())  THEN 1 ELSE 0 END) AS NewThisMonth
            FROM MT_EmpPersonalDetail
            WHERE IsDeleted = 0
            """;
        var table = await ExecuteQueryAsync(sql);
        var stats = DataConverter.ToSingleObject<EmpStatsModel>(table) ?? new EmpStatsModel();
        return ApiResponse<EmpStatsModel>.Ok(stats);
    }

    public async Task<ApiResponse<List<EmpDropdownModel>>> GetDropdownListAsync()
    {
        const string sql = """
            SELECT EmpId,
                   CONCAT(ISNULL(FirstName,''),' ',ISNULL(LastName,'')) AS FullName,
                   CONCAT(ISNULL(FirstNameAR,''),' ',ISNULL(LastNameAR,'')) AS FullNameAR
            FROM MT_EmpPersonalDetail
            WHERE IsDeleted = 0 AND IsActive = 1
            ORDER BY FirstName
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<EmpDropdownModel>>.Ok(DataConverter.ToList<EmpDropdownModel>(table));
    }

    public async Task<ApiResponse<int>> SaveAsync(SaveEmpPersonalDetailRequest request)
    {
        if (request.EmpId == 0)
        {
            const string insert = """
                INSERT INTO MT_EmpPersonalDetail
                    (FirstName, FirstNameAR, MiddleName, MiddleNameAR, LastName, LastNameAR,
                     FourthName, FourthNameAR, FileNo, CivilNo,
                     EmailId, PhoneNo_1, PhoneNo_2, Gender, DOB,
                     PlaceOfBirth, CountryId, SocialStatus, BloodGroup,
                     PermanentAddress, CurrentAddress,
                     ExpiryDate_CivilNo, PassportNo, ExpiryDate_PassportNo,
                     ClosestRelativeName, ClosestRelativeNameAR,
                     RelationWithRelative, RelativeMobileNo,
                     LocationId, UnitId, PositionId, RankId, EmploymentDate,
                     IsActive, IsDeleted, CreatedDate, CreatedBy)
                OUTPUT INSERTED.EmpId
                VALUES
                    (@FirstName, @FirstNameAR, @MiddleName, @MiddleNameAR, @LastName, @LastNameAR,
                     @FourthName, @FourthNameAR, @FileNo, @CivilNo,
                     @EmailId, @MobileNo, @PhoneNo, @Gender, @DateOfBirth,
                     @PlaceOfBirth, @NationalityId, @MaritalStatus, @BloodGroup,
                     @Address, @CurrentAddress,
                     @ExpiryDateCivilNo, @PassportNo, @ExpiryDatePassportNo,
                     @ClosestRelativeName, @ClosestRelativeNameAR,
                     @RelationWithRelative, @RelativeMobileNo,
                     @LocationId, @UnitId, @PositionId, @RankId, @HireDate,
                     @IsActive, 0, GETDATE(), @ActionBy)
                """;

            var newId = await ExecuteScalarAsync(insert, BuildParams(request));
            return ApiResponse<int>.Ok(Convert.ToInt32(newId), "Employee created.");
        }
        else
        {
            const string update = """
                UPDATE MT_EmpPersonalDetail SET
                    FirstName = @FirstName, FirstNameAR = @FirstNameAR,
                    MiddleName = @MiddleName, MiddleNameAR = @MiddleNameAR,
                    LastName = @LastName, LastNameAR = @LastNameAR,
                    FourthName = @FourthName, FourthNameAR = @FourthNameAR,
                    FileNo = @FileNo, CivilNo = @CivilNo,
                    EmailId = @EmailId, PhoneNo_1 = @MobileNo, PhoneNo_2 = @PhoneNo,
                    Gender = @Gender, DOB = @DateOfBirth,
                    PlaceOfBirth = @PlaceOfBirth,
                    CountryId = @NationalityId, SocialStatus = @MaritalStatus,
                    BloodGroup = @BloodGroup, PermanentAddress = @Address,
                    CurrentAddress = @CurrentAddress,
                    ExpiryDate_CivilNo = @ExpiryDateCivilNo,
                    PassportNo = @PassportNo, ExpiryDate_PassportNo = @ExpiryDatePassportNo,
                    ClosestRelativeName = @ClosestRelativeName,
                    ClosestRelativeNameAR = @ClosestRelativeNameAR,
                    RelationWithRelative = @RelationWithRelative,
                    RelativeMobileNo = @RelativeMobileNo,
                    LocationId = @LocationId, UnitId = @UnitId,
                    PositionId = @PositionId, RankId = @RankId,
                    EmploymentDate = @HireDate, IsActive = @IsActive,
                    ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
                WHERE EmpId = @EmpId AND IsDeleted = 0
                """;

            await ExecuteNonQueryAsync(update, [.. BuildParams(request), Param("@EmpId", request.EmpId)]);
            return ApiResponse<int>.Ok(request.EmpId, "Employee updated.");
        }
    }

    public async Task<ApiResponse> DeleteAsync(int empId, int actionBy)
    {
        const string sql = """
            UPDATE MT_EmpPersonalDetail
            SET IsDeleted = 1, IsActive = 0, ModifiedDate = GETDATE(), ModifiedBy = @ActionBy
            WHERE EmpId = @EmpId
            """;
        await ExecuteNonQueryAsync(sql, [Param("@EmpId", empId), Param("@ActionBy", actionBy.ToString())]);
        return ApiResponse.Ok("Employee deleted.");
    }

    private static Microsoft.Data.SqlClient.SqlParameter[] BuildParams(SaveEmpPersonalDetailRequest r) =>
    [
        Param("@FirstName",             r.FirstName),
        Param("@FirstNameAR",           r.FirstNameAR),
        Param("@MiddleName",            r.MiddleName),
        Param("@MiddleNameAR",          r.MiddleNameAR),
        Param("@LastName",              r.LastName),
        Param("@LastNameAR",            r.LastNameAR),
        Param("@FourthName",            r.FourthName),
        Param("@FourthNameAR",          r.FourthNameAR),
        Param("@FileNo",                r.FileNo),
        Param("@CivilNo",               r.CivilNo),
        Param("@EmailId",               r.EmailId),
        Param("@MobileNo",              r.MobileNo),
        Param("@PhoneNo",               r.PhoneNo),
        Param("@Gender",                r.Gender),
        Param("@DateOfBirth",           r.DateOfBirth),
        Param("@PlaceOfBirth",          r.PlaceOfBirth),
        Param("@NationalityId",         r.NationalityId),
        Param("@MaritalStatus",         r.MaritalStatusId?.ToString()),
        Param("@BloodGroup",            r.BloodGroup),
        Param("@Address",               r.Address),
        Param("@CurrentAddress",        r.CurrentAddress),
        Param("@ExpiryDateCivilNo",     r.ExpiryDateCivilNo),
        Param("@PassportNo",            r.PassportNo),
        Param("@ExpiryDatePassportNo",  r.ExpiryDatePassportNo),
        Param("@ClosestRelativeName",   r.ClosestRelativeName),
        Param("@ClosestRelativeNameAR", r.ClosestRelativeNameAR),
        Param("@RelationWithRelative",  r.RelationWithRelative),
        Param("@RelativeMobileNo",      r.RelativeMobileNo),
        Param("@LocationId",            r.LocationId),
        Param("@UnitId",                r.DepartmentId),
        Param("@PositionId",            r.JobTitleId),
        Param("@RankId",                r.GradeId),
        Param("@HireDate",              r.HireDate),
        Param("@IsActive",              r.IsActive),
        Param("@ActionBy",              r.ActionBy.ToString()),
    ];
}
