using EmpManagement.Common;
using EmpManagement.Common.Helpers;
using EmpManagement.Models.Lookup;
using EmpManagement.Services.Base;

namespace EmpManagement.Services.Lookup;

public class LookupService : BaseService, ILookupService
{
    // ── Dropdown reads ─────────────────────────────────────────────────────────

    public async Task<ApiResponse<List<LookupModel>>> GetNationalitiesAsync()
    {
        const string sql = """
            SELECT CountryId AS Id, CountryName AS Name, CountryNameAR AS NameAR,
                   CountryCode AS Code, CAST(1 AS BIT) AS IsActive
            FROM Countries
            ORDER BY CountryName
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LookupModel>>.Ok(DataConverter.ToList<LookupModel>(table));
    }

    public async Task<ApiResponse<List<DepartmentModel>>> GetDepartmentsAsync()
    {
        const string sql = """
            SELECT UnitId AS DepartmentId, UnitNameEnglish AS DepartmentName,
                   UnitNameArabic AS DepartmentNameAR,
                   ParentUnit AS ParentDepartmentId, NULL AS ParentDepartmentName,
                   LocationId, Notes, IsActive
            FROM MT_Unit
            WHERE IsDeleted = 0
            ORDER BY UnitNameEnglish
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<DepartmentModel>>.Ok(DataConverter.ToList<DepartmentModel>(table));
    }

    public async Task<ApiResponse<List<JobTitleModel>>> GetJobTitlesAsync()
    {
        const string sql = """
            SELECT PositionId AS JobTitleId, Position AS JobTitleName,
                   ISNULL(PositionAR, Position) AS JobTitleNameAR,
                   UnitId, NULL AS GradeId, LocationId, Phone, Notes, IsActive
            FROM MT_Position
            WHERE IsDeleted = 0
            ORDER BY Position
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<JobTitleModel>>.Ok(DataConverter.ToList<JobTitleModel>(table));
    }

    public async Task<ApiResponse<List<LookupModel>>> GetLocationsAsync()
    {
        const string sql = """
            SELECT LocationId AS Id, LocationName AS Name,
                   ISNULL(LocationNameAR, LocationName) AS NameAR,
                   NULL AS Code, CAST(1 AS BIT) AS IsActive
            FROM MT_EmpLocation
            WHERE IsDeleted = 0
            ORDER BY LocationName
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LookupModel>>.Ok(DataConverter.ToList<LookupModel>(table));
    }

    public async Task<ApiResponse<List<GradeModel>>> GetGradesAsync()
    {
        const string sql = """
            SELECT RId AS GradeId, RankNameEng AS GradeName, RankNameArabic AS GradeNameAR,
                   NULL AS MinSalary, NULL AS MaxSalary, CAST(1 AS BIT) AS IsActive
            FROM MT_Rank
            WHERE IsDeleted = 0
            ORDER BY RankNameEng
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<GradeModel>>.Ok(DataConverter.ToList<GradeModel>(table));
    }

    public async Task<ApiResponse<List<LookupModel>>> GetLeaveTypesAsync()
    {
        const string sql = """
            SELECT TypeId AS Id, TypeName AS Name,
                   ISNULL(TypeNameAR, TypeName) AS NameAR,
                   NULL AS Code, CAST(1 AS BIT) AS IsActive
            FROM MT_Type
            WHERE IsDeleted = 0
            ORDER BY TypeName
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LookupModel>>.Ok(DataConverter.ToList<LookupModel>(table));
    }

    public async Task<ApiResponse<List<LookupModel>>> GetDocumentTypesAsync()
    {
        const string sql = """
            SELECT DTId AS Id, DocumentType AS Name,
                   ISNULL(DocumentTypeAR, DocumentType) AS NameAR,
                   NULL AS Code, CAST(1 AS BIT) AS IsActive
            FROM MT_DocumentType
            WHERE IsDeleted = 0
            ORDER BY DocumentType
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LookupModel>>.Ok(DataConverter.ToList<LookupModel>(table));
    }

    public async Task<ApiResponse<List<LookupModel>>> GetQualificationTypesAsync()
        => await GetLeaveTypesAsync();

    public async Task<ApiResponse<List<LookupModel>>> GetTrainingTypesAsync()
        => await GetLeaveTypesAsync();

    public async Task<ApiResponse<List<LookupModel>>> GetCommitteeTypesAsync()
    {
        const string sql = """
            SELECT CTId AS Id, CommitteeType AS Name,
                   ISNULL(CommitteeTypeAR, CommitteeType) AS NameAR,
                   NULL AS Code, CAST(1 AS BIT) AS IsActive
            FROM MT_CommitteeType
            WHERE IsDeleted = 0
            ORDER BY CommitteeType
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LookupModel>>.Ok(DataConverter.ToList<LookupModel>(table));
    }

    // ── Admin CRUD: Departments ────────────────────────────────────────────────

    public async Task<ApiResponse<int>> SaveDepartmentAsync(SaveDepartmentRequest r)
    {
        if (r.DepartmentId == 0)
        {
            const string sql = """
                INSERT INTO MT_Unit (UnitNameEnglish, UnitNameArabic, ParentUnit, LocationId, Notes, IsActive, IsDeleted)
                OUTPUT INSERTED.UnitId
                VALUES (@Name, @NameAR, @ParentId, @LocationId, @Notes, @IsActive, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",       r.DepartmentName),
                Param("@NameAR",     r.DepartmentNameAR),
                Param("@ParentId",   r.ParentDepartmentId),
                Param("@LocationId", r.LocationId),
                Param("@Notes",      r.Notes),
                Param("@IsActive",   r.IsActive),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = """
                UPDATE MT_Unit SET UnitNameEnglish=@Name, UnitNameArabic=@NameAR,
                    ParentUnit=@ParentId, LocationId=@LocationId, Notes=@Notes, IsActive=@IsActive
                WHERE UnitId=@Id AND IsDeleted=0
                """;
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",       r.DepartmentName),
                Param("@NameAR",     r.DepartmentNameAR),
                Param("@ParentId",   r.ParentDepartmentId),
                Param("@LocationId", r.LocationId),
                Param("@Notes",      r.Notes),
                Param("@IsActive",   r.IsActive),
                Param("@Id",         r.DepartmentId),
            ]);
            return ApiResponse<int>.Ok(r.DepartmentId, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteDepartmentAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_Unit SET IsDeleted=1, IsActive=0 WHERE UnitId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    public async Task<ApiResponse> MoveDepartmentAsync(int id, int? newParentId, int actionBy)
    {
        const string sql = "UPDATE MT_Unit SET ParentUnit=@ParentId WHERE UnitId=@Id AND IsDeleted=0";
        await ExecuteNonQueryAsync(sql, [Param("@ParentId", newParentId), Param("@Id", id)]);
        return ApiResponse.Ok("Moved.");
    }

    // ── Admin CRUD: Job Titles ─────────────────────────────────────────────────

    public async Task<ApiResponse<int>> SaveJobTitleAsync(SaveJobTitleRequest r)
    {
        if (r.JobTitleId == 0)
        {
            const string sql = """
                INSERT INTO MT_Position (Position, PositionAR, UnitId, LocationId, Phone, Notes, IsActive, IsDeleted)
                OUTPUT INSERTED.PositionId
                VALUES (@Name, @NameAR, @UnitId, @LocationId, @Phone, @Notes, @IsActive, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",       r.JobTitleName),
                Param("@NameAR",     r.JobTitleNameAR),
                Param("@UnitId",     r.UnitId),
                Param("@LocationId", r.LocationId),
                Param("@Phone",      r.Phone),
                Param("@Notes",      r.Notes),
                Param("@IsActive",   r.IsActive),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = """
                UPDATE MT_Position
                SET Position=@Name, PositionAR=@NameAR, UnitId=@UnitId,
                    LocationId=@LocationId, Phone=@Phone, Notes=@Notes, IsActive=@IsActive
                WHERE PositionId=@Id AND IsDeleted=0
                """;
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",       r.JobTitleName),
                Param("@NameAR",     r.JobTitleNameAR),
                Param("@UnitId",     r.UnitId),
                Param("@LocationId", r.LocationId),
                Param("@Phone",      r.Phone),
                Param("@Notes",      r.Notes),
                Param("@IsActive",   r.IsActive),
                Param("@Id",         r.JobTitleId),
            ]);
            return ApiResponse<int>.Ok(r.JobTitleId, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteJobTitleAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_Position SET IsDeleted=1, IsActive=0 WHERE PositionId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    // ── Admin CRUD: Grades ─────────────────────────────────────────────────────

    public async Task<ApiResponse<List<GradeModel>>> GetGradesAdminAsync()
    {
        const string sql = """
            SELECT RId AS GradeId, RankNameEng AS GradeName, RankNameArabic AS GradeNameAR,
                   NULL AS MinSalary, NULL AS MaxSalary, CAST(1 AS BIT) AS IsActive
            FROM MT_Rank
            WHERE IsDeleted = 0
            ORDER BY RankNameEng
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<GradeModel>>.Ok(DataConverter.ToList<GradeModel>(table));
    }

    public async Task<ApiResponse<int>> SaveGradeAsync(SaveGradeRequest r)
    {
        if (r.GradeId == 0)
        {
            const string sql = """
                INSERT INTO MT_Rank (RankNameEng, RankNameArabic, IsDeleted)
                OUTPUT INSERTED.RId
                VALUES (@Name, @NameAR, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",   r.GradeName),
                Param("@NameAR", r.GradeNameAR),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = """
                UPDATE MT_Rank SET RankNameEng=@Name, RankNameArabic=@NameAR
                WHERE RId=@Id AND IsDeleted=0
                """;
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",   r.GradeName),
                Param("@NameAR", r.GradeNameAR),
                Param("@Id",     r.GradeId),
            ]);
            return ApiResponse<int>.Ok(r.GradeId, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteGradeAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_Rank SET IsDeleted=1 WHERE RId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    // ── Admin CRUD: Locations ──────────────────────────────────────────────────

    public async Task<ApiResponse<List<LocationModel>>> GetLocationsAdminAsync()
    {
        const string sql = """
            SELECT LocationId, LocationName, ISNULL(LocationNameAR,'') AS LocationNameAR,
                   CAST(1 AS BIT) AS IsActive
            FROM MT_EmpLocation
            WHERE IsDeleted = 0
            ORDER BY LocationName
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LocationModel>>.Ok(DataConverter.ToList<LocationModel>(table));
    }

    public async Task<ApiResponse<int>> SaveLocationAsync(SaveLocationRequest r)
    {
        if (r.LocationId == 0)
        {
            const string sql = """
                INSERT INTO MT_EmpLocation (LocationName, LocationNameAR, IsDeleted)
                OUTPUT INSERTED.LocationId
                VALUES (@Name, @NameAR, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",   r.LocationName),
                Param("@NameAR", r.LocationNameAR),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = """
                UPDATE MT_EmpLocation SET LocationName=@Name, LocationNameAR=@NameAR
                WHERE LocationId=@Id AND IsDeleted=0
                """;
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",   r.LocationName),
                Param("@NameAR", r.LocationNameAR),
                Param("@Id",     r.LocationId),
            ]);
            return ApiResponse<int>.Ok(r.LocationId, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteLocationAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_EmpLocation SET IsDeleted=1 WHERE LocationId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    // ── Admin CRUD: Types (MT_Type) ────────────────────────────────────────────

    public async Task<ApiResponse<int>> SaveTypeAsync(SaveLookupRequest r)
    {
        if (r.Id == 0)
        {
            const string sql = """
                INSERT INTO MT_Type (TypeName, TypeNameAR, IsDeleted)
                OUTPUT INSERTED.TypeId
                VALUES (@Name, @NameAR, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",   r.Name),
                Param("@NameAR", r.NameAR),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = "UPDATE MT_Type SET TypeName=@Name, TypeNameAR=@NameAR WHERE TypeId=@Id AND IsDeleted=0";
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",   r.Name),
                Param("@NameAR", r.NameAR),
                Param("@Id",     r.Id),
            ]);
            return ApiResponse<int>.Ok(r.Id, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteTypeAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_Type SET IsDeleted=1 WHERE TypeId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    // ── Admin CRUD: Document Types ─────────────────────────────────────────────

    public async Task<ApiResponse<List<LookupModel>>> GetDocumentTypesAdminAsync()
    {
        const string sql = """
            SELECT DTId AS Id, DocumentType AS Name,
                   ISNULL(DocumentTypeAR,'') AS NameAR,
                   NULL AS Code, CAST(1 AS BIT) AS IsActive
            FROM MT_DocumentType
            WHERE IsDeleted = 0
            ORDER BY DocumentType
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LookupModel>>.Ok(DataConverter.ToList<LookupModel>(table));
    }

    public async Task<ApiResponse<int>> SaveDocumentTypeAsync(SaveLookupRequest r)
    {
        if (r.Id == 0)
        {
            const string sql = """
                INSERT INTO MT_DocumentType (DocumentType, DocumentTypeAR, IsDeleted)
                OUTPUT INSERTED.DTId
                VALUES (@Name, @NameAR, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",   r.Name),
                Param("@NameAR", r.NameAR),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = "UPDATE MT_DocumentType SET DocumentType=@Name, DocumentTypeAR=@NameAR WHERE DTId=@Id AND IsDeleted=0";
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",   r.Name),
                Param("@NameAR", r.NameAR),
                Param("@Id",     r.Id),
            ]);
            return ApiResponse<int>.Ok(r.Id, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteDocumentTypeAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_DocumentType SET IsDeleted=1 WHERE DTId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }

    // ── Admin CRUD: Committee Types ────────────────────────────────────────────

    public async Task<ApiResponse<List<LookupModel>>> GetCommitteeTypesAdminAsync()
    {
        const string sql = """
            SELECT CTId AS Id, CommitteeType AS Name,
                   ISNULL(CommitteeTypeAR,'') AS NameAR,
                   NULL AS Code, CAST(1 AS BIT) AS IsActive
            FROM MT_CommitteeType
            WHERE IsDeleted = 0
            ORDER BY CommitteeType
            """;
        var table = await ExecuteQueryAsync(sql);
        return ApiResponse<List<LookupModel>>.Ok(DataConverter.ToList<LookupModel>(table));
    }

    public async Task<ApiResponse<int>> SaveCommitteeTypeAsync(SaveLookupRequest r)
    {
        if (r.Id == 0)
        {
            const string sql = """
                INSERT INTO MT_CommitteeType (CommitteeType, CommitteeTypeAR, IsDeleted)
                OUTPUT INSERTED.CTId
                VALUES (@Name, @NameAR, 0)
                """;
            var id = await ExecuteScalarAsync(sql, [
                Param("@Name",   r.Name),
                Param("@NameAR", r.NameAR),
            ]);
            return ApiResponse<int>.Ok(Convert.ToInt32(id), "Saved.");
        }
        else
        {
            const string sql = "UPDATE MT_CommitteeType SET CommitteeType=@Name, CommitteeTypeAR=@NameAR WHERE CTId=@Id AND IsDeleted=0";
            await ExecuteNonQueryAsync(sql, [
                Param("@Name",   r.Name),
                Param("@NameAR", r.NameAR),
                Param("@Id",     r.Id),
            ]);
            return ApiResponse<int>.Ok(r.Id, "Saved.");
        }
    }

    public async Task<ApiResponse> DeleteCommitteeTypeAsync(int id, int actionBy)
    {
        const string sql = "UPDATE MT_CommitteeType SET IsDeleted=1 WHERE CTId=@Id";
        await ExecuteNonQueryAsync(sql, [Param("@Id", id)]);
        return ApiResponse.Ok("Deleted.");
    }
}
