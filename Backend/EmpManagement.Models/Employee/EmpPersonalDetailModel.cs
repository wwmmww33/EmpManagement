namespace EmpManagement.Models.Employee;

public class EmpPersonalDetailModel
{
    public int EmpId { get; set; }
    public string? FirstName { get; set; }
    public string? FirstNameAR { get; set; }
    public string? MiddleName { get; set; }
    public string? MiddleNameAR { get; set; }
    public string? LastName { get; set; }
    public string? LastNameAR { get; set; }
    public string? CivilNo { get; set; }
    public string? FileNo { get; set; }
    public string EmailId { get; set; } = string.Empty;
    public string? MobileNo { get; set; }
    public string? PhoneNo { get; set; }
    public string? Gender { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public DateTime? HireDate { get; set; }
    public int? NationalityId { get; set; }
    public string? NationalityName { get; set; }
    public int? MaritalStatusId { get; set; }
    public string? MaritalStatusName { get; set; }
    public int? ReligionId { get; set; }
    public string? ReligionName { get; set; }
    public string? BloodGroup { get; set; }
    public string? Address { get; set; }
    public string? CurrentAddress { get; set; }
    public string? ProfileImage { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;
    public DateTime? CreatedDate { get; set; }
    public DateTime? ModifiedDate { get; set; }

    // Name (4-part)
    public string? FourthName { get; set; }
    public string? FourthNameAR { get; set; }

    // Personal details
    public string? PlaceOfBirth { get; set; }
    public DateTime? ExpiryDateCivilNo { get; set; }

    // Passport
    public string? PassportNo { get; set; }
    public DateTime? ExpiryDatePassportNo { get; set; }

    // Emergency contact
    public string? ClosestRelativeName { get; set; }
    public string? ClosestRelativeNameAR { get; set; }
    public string? RelationWithRelative { get; set; }
    public string? RelativeMobileNo { get; set; }

    // Current position (joined from career tables)
    public int? DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public int? JobTitleId { get; set; }
    public string? JobTitleName { get; set; }
    public int? GradeId { get; set; }
    public string? GradeName { get; set; }
    public int? LocationId { get; set; }
    public string? LocationName { get; set; }
}

public class EmpListItemModel
{
    public int EmpId { get; set; }
    public string? FullName { get; set; }
    public string? FullNameAR { get; set; }
    public string? CivilNo { get; set; }
    public string? FileNo { get; set; }
    public string? EmailId { get; set; }
    public string? DepartmentName { get; set; }
    public string? JobTitleName { get; set; }
    public string? GradeName { get; set; }
    public bool IsActive { get; set; }
    public DateTime? HireDate { get; set; }
}

public class EmpDropdownModel
{
    public int EmpId { get; set; }
    public string? FullName { get; set; }
    public string? FullNameAR { get; set; }
    public string? FileNo { get; set; }
}

public class EmpStatsModel
{
    public int Total { get; set; }
    public int Active { get; set; }
    public int Inactive { get; set; }
    public int NewThisMonth { get; set; }
}

public class SaveEmpPersonalDetailRequest
{
    public int EmpId { get; set; }
    public string? FirstName { get; set; }
    public string? FirstNameAR { get; set; }
    public string? MiddleName { get; set; }
    public string? MiddleNameAR { get; set; }
    public string? LastName { get; set; }
    public string? LastNameAR { get; set; }
    public string? CivilNo { get; set; }
    public string? FileNo { get; set; }
    public string EmailId { get; set; } = string.Empty;
    public string? MobileNo { get; set; }
    public string? PhoneNo { get; set; }
    public string? Gender { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public DateTime? HireDate { get; set; }
    public int? NationalityId { get; set; }
    public int? MaritalStatusId { get; set; }
    public int? ReligionId { get; set; }
    public string? BloodGroup { get; set; }
    public string? Address { get; set; }
    public string? CurrentAddress { get; set; }
    public string? ProfileImage { get; set; }
    public bool IsActive { get; set; } = true;
    public string? FourthName { get; set; }
    public string? FourthNameAR { get; set; }
    public string? PlaceOfBirth { get; set; }
    public DateTime? ExpiryDateCivilNo { get; set; }
    public string? PassportNo { get; set; }
    public DateTime? ExpiryDatePassportNo { get; set; }
    public string? ClosestRelativeName { get; set; }
    public string? ClosestRelativeNameAR { get; set; }
    public string? RelationWithRelative { get; set; }
    public string? RelativeMobileNo { get; set; }
    public int? DepartmentId { get; set; }
    public int? JobTitleId { get; set; }
    public int? GradeId { get; set; }
    public int? LocationId { get; set; }
    public int ActionBy { get; set; }
}
