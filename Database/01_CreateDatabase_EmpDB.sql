-- ============================================================
-- Employee Management System - Database Creation Script
-- Database: EmpManagementDB
-- ============================================================

USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = 'EmpManagementDB')
BEGIN
    ALTER DATABASE EmpManagementDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE EmpManagementDB;
END
GO

CREATE DATABASE EmpManagementDB
    COLLATE Arabic_CI_AS;
GO

USE EmpManagementDB;
GO

-- ============================================================
-- SECTION 1: LOOKUP / REFERENCE TABLES
-- ============================================================

-- Countries
CREATE TABLE [dbo].[Countries](
    [CountryId]    [int]           IDENTITY(1,1) NOT NULL,
    [CountryName]  [nvarchar](100) NOT NULL,
    [CountryNameAR][nvarchar](500) NULL,
    [CountryCode]  [nvarchar](10)  NULL,
    CONSTRAINT [PK_Countries] PRIMARY KEY CLUSTERED ([CountryId] ASC)
);
GO

-- States (Governorates)
CREATE TABLE [dbo].[States](
    [StateId]     [int]           IDENTITY(1,1) NOT NULL,
    [StateName]   [nvarchar](255) NOT NULL,
    [StateNameAR] [nvarchar](500) NULL,
    [CountryId]   [int]           NOT NULL,
    CONSTRAINT [PK_States] PRIMARY KEY CLUSTERED ([StateId] ASC),
    CONSTRAINT [FK_States_Countries] FOREIGN KEY ([CountryId]) REFERENCES [Countries]([CountryId])
);
GO

-- Cities
CREATE TABLE [dbo].[Cities](
    [CityId]      [int]           IDENTITY(1,1) NOT NULL,
    [CityName]    [nvarchar](255) NOT NULL,
    [CityNameAR]  [nvarchar](500) NULL,
    [StateId]     [int]           NOT NULL,
    [CountryId]   [int]           NOT NULL,
    CONSTRAINT [PK_Cities] PRIMARY KEY CLUSTERED ([CityId] ASC),
    CONSTRAINT [FK_Cities_States]    FOREIGN KEY ([StateId])   REFERENCES [States]([StateId]),
    CONSTRAINT [FK_Cities_Countries] FOREIGN KEY ([CountryId]) REFERENCES [Countries]([CountryId])
);
GO

-- Villages
CREATE TABLE [dbo].[Village](
    [VillageId]    [int]           IDENTITY(1,1) NOT NULL,
    [VillageName]  [nvarchar](500) NULL,
    [VillageNameAR][nvarchar](200) NULL,
    [CityId]       [int]           NULL,
    [StateId]      [int]           NULL,
    [CountryId]    [int]           NULL,
    CONSTRAINT [PK_Village] PRIMARY KEY CLUSTERED ([VillageId] ASC)
);
GO

-- Ranks (Military/Civil Ranks)
CREATE TABLE [dbo].[MT_Rank](
    [RId]          [int]            IDENTITY(1,1) NOT NULL,
    [RankNameEng]  [nvarchar](200)  NULL,
    [RankNameArabic][nvarchar](200) NULL,
    [CreatedDate]  [datetime]       NULL,
    [CreatedBy]    [nvarchar](200)  NULL,
    [ModifiedDate] [datetime]       NULL,
    [ModifiedBy]   [nvarchar](200)  NULL,
    [IsDeleted]    [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_MT_Rank] PRIMARY KEY CLUSTERED ([RId] ASC)
);
GO

-- Organizational Units
CREATE TABLE [dbo].[MT_Unit](
    [UnitId]              [int]           IDENTITY(1,1) NOT NULL,
    [ParentUnit]          [int]           NULL,
    [UnitNameEnglish]     [nvarchar](200) NULL,
    [UnitNameArabic]      [nvarchar](200) NULL,
    [ShortUnitNameEnglish][nvarchar](200) NULL,
    [ShortUnitNameArabic] [nvarchar](200) NULL,
    [UnitClassification]  [nvarchar](200) NULL,
    [UnitDescription]     [nvarchar](max) NULL,
    [IsActive]            [bit]           NULL DEFAULT(1),
    [CreatedDate]         [datetime]      NULL,
    [CreatedBy]           [nvarchar](200) NULL,
    [ModifiedDate]        [datetime]      NULL,
    [ModifiedBy]          [nvarchar](200) NULL,
    [IsDeleted]           [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_Unit] PRIMARY KEY CLUSTERED ([UnitId] ASC),
    CONSTRAINT [FK_MT_Unit_Parent] FOREIGN KEY ([ParentUnit]) REFERENCES [MT_Unit]([UnitId])
);
GO

-- Positions (Job Posts)
CREATE TABLE [dbo].[MT_Position](
    [PositionId]      [int]           IDENTITY(1,1) NOT NULL,
    [UnitId]          [int]           NULL,
    [ParentPositionId][int]           NULL,
    [Position]        [nvarchar](200) NULL,
    [PositionRank]    [nvarchar](300) NULL,
    [Trade]           [nvarchar](300) NULL,
    [Rank]            [nvarchar](300) NULL,
    [LocationId]      [int]           NULL,
    [WorkSite]        [nvarchar](100) NULL,
    [PostNumber]      [nvarchar](300) NULL,
    [IsActive]        [bit]           NULL DEFAULT(1),
    [NoOfEmp]         [int]           NULL,
    [CreatedDate]     [datetime]      NULL,
    [CreatedBy]       [nvarchar](200) NULL,
    [ModifiedDate]    [datetime]      NULL,
    [ModifiedBy]      [nvarchar](200) NULL,
    [IsDeleted]       [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_Position] PRIMARY KEY CLUSTERED ([PositionId] ASC),
    CONSTRAINT [FK_MT_Position_Unit] FOREIGN KEY ([UnitId]) REFERENCES [MT_Unit]([UnitId])
);
GO

-- Position History (Audit)
CREATE TABLE [dbo].[PositionHistory](
    [HistoryId]     [int]           IDENTITY(1,1) NOT NULL,
    [PositionId]    [int]           NULL,
    [Position]      [nvarchar](255) NULL,
    [PositionRank]  [nvarchar](255) NULL,
    [Trade]         [nvarchar](255) NULL,
    [Rank]          [nvarchar](255) NULL,
    [LocationId]    [int]           NULL,
    [WorkSite]      [nvarchar](255) NULL,
    [PostNumber]    [nvarchar](255) NULL,
    [IsActive]      [bit]           NULL,
    [NoOfEmp]       [int]           NULL,
    [OperationType] [nvarchar](50)  NULL,
    [OperationDate] [datetime]      NULL,
    [OperationBy]   [nvarchar](300) NULL,
    [OperationNotes][nvarchar](500) NULL,
    [CreatedDate]   [datetime]      NULL,
    [CreatedBy]     [nvarchar](300) NULL,
    [ModifiedDate]  [datetime]      NULL,
    [ModifiedBy]    [nvarchar](300) NULL,
    [IsDeleted]     [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_PositionHistory] PRIMARY KEY CLUSTERED ([HistoryId] ASC)
);
GO

-- Position Attachments
CREATE TABLE [dbo].[PositionAttachment](
    [PAId]         [int]           IDENTITY(1,1) NOT NULL,
    [PositionId]   [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](200) NULL,
    [Notes]        [nvarchar](200) NULL,
    [CreatedDate]  [datetime]      NULL,
    [CreatedBy]    [nvarchar](200) NULL,
    [ModifiedDate] [datetime]      NULL,
    [ModifiedBy]   [nvarchar](200) NULL,
    [IsDeleted]    [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_PositionAttachment] PRIMARY KEY CLUSTERED ([PAId] ASC),
    CONSTRAINT [FK_PositionAttachment_Position] FOREIGN KEY ([PositionId]) REFERENCES [MT_Position]([PositionId])
);
GO

-- Document Types
CREATE TABLE [dbo].[MT_DocumentType](
    [DTId]         [int]            IDENTITY(1,1) NOT NULL,
    [DocumentType] [nvarchar](2000) NULL,
    [CreatedDate]  [datetime]       NULL,
    [CreatedBy]    [nvarchar](200)  NULL,
    [ModifiedDate] [datetime]       NULL,
    [ModifiedBy]   [nvarchar](200)  NULL,
    [IsDeleted]    [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_MT_DocumentType] PRIMARY KEY CLUSTERED ([DTId] ASC)
);
GO

-- Committee Types
CREATE TABLE [dbo].[MT_CommitteeType](
    [CTId]          [smallint]       IDENTITY(1,1) NOT NULL,
    [CommitteeType] [nvarchar](2000) NULL,
    [CreatedDate]   [datetime]       NULL,
    [CreatedBy]     [nvarchar](200)  NULL,
    [ModifiedDate]  [datetime]       NULL,
    [ModifiedBy]    [nvarchar](200)  NULL,
    [IsDeleted]     [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_MT_CommitteeType] PRIMARY KEY CLUSTERED ([CTId] ASC)
);
GO

-- General Types Master
CREATE TABLE [dbo].[MT_Type](
    [TypeId]      [smallint]      IDENTITY(1,1) NOT NULL,
    [TypeName]    [nvarchar](200) NOT NULL,
    [Note]        [nvarchar](max) NULL,
    [CreatedDate] [datetime]      NULL,
    [CreatedBy]   [nvarchar](200) NULL,
    [ModifiedDate][datetime]      NULL,
    [ModifiedBy]  [nvarchar](200) NULL,
    [IsDeleted]   [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_Type] PRIMARY KEY CLUSTERED ([TypeId] ASC)
);
GO

-- Employment Contract Status Categories
CREATE TABLE [dbo].[MT_EmploymentContractStatus](
    [CategoryId]         [int]           IDENTITY(1,1) NOT NULL,
    [ParentCategoryId]   [int]           NULL,
    [CategoryName]       [nvarchar](200) NULL,
    [CategoryNameInArabic][nvarchar](200) NULL,
    [Status]             [nvarchar](200) NULL,
    [Description]        [nvarchar](max) NULL,
    [CreatedDate]        [datetime]      NULL,
    [CreatedBy]          [nvarchar](200) NULL,
    [ModifiedDate]       [datetime]      NULL,
    [ModifiedBy]         [nvarchar](200) NULL,
    [IsDeleted]          [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_EmploymentContractStatus] PRIMARY KEY CLUSTERED ([CategoryId] ASC)
);
GO

-- Employee Locations (Work Sites)
CREATE TABLE [dbo].[MT_EmpLocation](
    [LocationId]   [int]           IDENTITY(1,1) NOT NULL,
    [LocationName] [nvarchar](200) NOT NULL,
    [DateFrom]     [datetime]      NULL,
    [DateTo]       [datetime]      NULL,
    [Address1]     [nvarchar](max) NULL,
    [Address2]     [nvarchar](max) NULL,
    [WorkSite]     [nvarchar](200) NULL,
    [CreatedDate]  [datetime]      NULL,
    [CreatedBy]    [nvarchar](200) NULL,
    [ModifiedDate] [datetime]      NULL,
    [ModifiedBy]   [nvarchar](200) NULL,
    [IsDeleted]    [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_EmpLocation] PRIMARY KEY CLUSTERED ([LocationId] ASC)
);
GO

-- Expected Date Of Promotion Configuration
CREATE TABLE [dbo].[ExpectedDateOfPromotion](
    [ID]          [int]            IDENTITY(1,1) NOT NULL,
    [RankList]    [nvarchar](100)  NULL,
    [JobGrade]    [nvarchar](100)  NULL,
    [RankType]    [nvarchar](100)  NULL,
    [Years]       [int]            NULL,
    [Months]      [int]            NULL,
    [CreatedDate] [datetime]       NULL,
    [CreatedBy]   [nvarchar](200)  NULL,
    [ModifiedDate][datetime]       NULL,
    [ModifiedBy]  [nvarchar](200)  NULL,
    [IsDeleted]   [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_ExpectedDateOfPromotion] PRIMARY KEY CLUSTERED ([ID] ASC)
);
GO


-- ============================================================
-- SECTION 2: AUTHENTICATION & AUTHORIZATION TABLES
-- ============================================================

-- User Types
CREATE TABLE [dbo].[MT_UserType](
    [UserTypeId]  [smallint]      IDENTITY(1,1) NOT NULL,
    [UserType]    [nvarchar](200) NOT NULL,
    [CreatedDate] [datetime]      NULL,
    [CreatedBy]   [nvarchar](200) NULL,
    [ModifiedDate][datetime]      NULL,
    [ModifiedBy]  [nvarchar](200) NULL,
    [IsDeleted]   [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_UserType] PRIMARY KEY CLUSTERED ([UserTypeId] ASC)
);
GO

-- Roles
CREATE TABLE [dbo].[MT_Role](
    [RoleId]          [tinyint]       IDENTITY(1,1) NOT NULL,
    [Role]            [nvarchar](200) NOT NULL,
    [RoleDescription] [nvarchar](max) NULL,
    [CreatedDate]     [datetime]      NULL,
    [CreatedBy]       [nvarchar](200) NULL,
    [ModifiedDate]    [datetime]      NULL,
    [ModifiedBy]      [nvarchar](200) NULL,
    [IsDeleted]       [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_Role] PRIMARY KEY CLUSTERED ([RoleId] ASC)
);
GO

-- System Modules
CREATE TABLE [dbo].[MT_Modules](
    [ModuleId]         [smallint]      IDENTITY(1,1) NOT NULL,
    [ModuleName]       [nvarchar](200) NULL,
    [ModuleNameArabic] [nvarchar](200) NULL,
    [ModuleDescription][nvarchar](max) NULL,
    [PMId]             [int]           NULL,
    [RedirectUrl]      [nvarchar](200) NULL,
    [TableName]        [nvarchar](200) NULL,
    [OrderNo]          [int]           NULL,
    [CreatedDate]      [datetime]      NULL,
    [CreatedBy]        [nvarchar](200) NULL,
    [ModifiedDate]     [datetime]      NULL,
    [ModifiedBy]       [nvarchar](200) NULL,
    [IsDeleted]        [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_Modules] PRIMARY KEY CLUSTERED ([ModuleId] ASC)
);
GO

-- Role Permissions
CREATE TABLE [dbo].[MT_AssignPermission](
    [APId]             [int]      IDENTITY(1,1) NOT NULL,
    [RoleId]           [tinyint]  NOT NULL,
    [ModuleId]         [smallint] NOT NULL,
    [IsAdd]            [bit]      NULL DEFAULT(0),
    [IsView]           [bit]      NULL DEFAULT(0),
    [IsEdit]           [bit]      NULL DEFAULT(0),
    [IsDelete]         [bit]      NULL DEFAULT(0),
    [isApproved]       [bit]      NULL DEFAULT(0),
    [IsEntry]          [bit]      NULL DEFAULT(0),
    [IsConfirmer]      [bit]      NULL DEFAULT(0),
    [isImpersonateUser][bit]      NULL DEFAULT(0),
    [CreatedDate]      [datetime]      NULL,
    [CreatedBy]        [nvarchar](200) NULL,
    [ModifiedDate]     [datetime]      NULL,
    [ModifiedBy]       [nvarchar](200) NULL,
    [IsDeleted]        [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_AssignPermission] PRIMARY KEY CLUSTERED ([APId] ASC),
    CONSTRAINT [FK_MT_AssignPermission_Role]   FOREIGN KEY ([RoleId])   REFERENCES [MT_Role]([RoleId]),
    CONSTRAINT [FK_MT_AssignPermission_Module] FOREIGN KEY ([ModuleId]) REFERENCES [MT_Modules]([ModuleId])
);
GO

-- Users
CREATE TABLE [dbo].[MT_UserDetail](
    [UDId]             [int]           IDENTITY(1,1) NOT NULL,
    [UserTypeId]       [smallint]      NULL,
    [UserId]           [nvarchar](200) NULL,
    [UserName]         [nvarchar](200) NULL,
    [EmailId]          [nvarchar](200) NOT NULL,
    [Passwd]           [nvarchar](200) NULL,
    [RegistrationDate] [datetime]      NOT NULL,
    [Rank]             [nvarchar](500) NULL,
    [Position]         [nvarchar](500) NULL,
    [CivilNo]          [nvarchar](500) NULL,
    [MainModuleId]     [int]           NULL,
    [Location]         [nvarchar](100) NULL,
    [CreatedDate]      [datetime]      NULL,
    [CreatedBy]        [nvarchar](200) NULL,
    [ModifiedDate]     [datetime]      NULL,
    [ModifiedBy]       [nvarchar](200) NULL,
    [IsDeleted]        [bit]           NOT NULL DEFAULT(0),
    CONSTRAINT [PK_MT_UserDetail] PRIMARY KEY CLUSTERED ([UDId] ASC),
    CONSTRAINT [FK_MT_UserDetail_UserType] FOREIGN KEY ([UserTypeId]) REFERENCES [MT_UserType]([UserTypeId])
);
GO

-- User Profile / Signature
CREATE TABLE [dbo].[MT_ProfileDetails](
    [PDID]              [int]           IDENTITY(1,1) NOT NULL,
    [UserId]            [int]           NULL,
    [Signature_Doc_Name][nvarchar](200) NULL,
    [Signature_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]       [datetime]      NULL,
    [CreatedBy]         [nvarchar](200) NULL,
    [ModifiedDate]      [datetime]      NULL,
    [ModifiedBy]        [nvarchar](200) NULL,
    [IsDeleted]         [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_ProfileDetails] PRIMARY KEY CLUSTERED ([PDID] ASC),
    CONSTRAINT [FK_MT_ProfileDetails_User] FOREIGN KEY ([UserId]) REFERENCES [MT_UserDetail]([UDId])
);
GO

-- User Photo/Attachment
CREATE TABLE [dbo].[MT_UserAttachment](
    [UAId]              [int]            IDENTITY(1,1) NOT NULL,
    [UDId]              [int]            NULL,
    [Attach_ID_Doc_Name][nvarchar](500)  NOT NULL,
    [Attach_ID_Doc_Loc] [nvarchar](max)  NOT NULL,
    [Notes]             [nvarchar](200)  NULL,
    [CreatedDate]       [datetime]       NULL,
    [CreatedBy]         [nvarchar](200)  NOT NULL,
    [ModifiedDate]      [datetime]       NULL,
    [ModifiedBy]        [nvarchar](200)  NULL,
    [IsDeleted]         [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_MT_UserAttachment] PRIMARY KEY CLUSTERED ([UAId] ASC),
    CONSTRAINT [FK_MT_UserAttachment_User] FOREIGN KEY ([UDId]) REFERENCES [MT_UserDetail]([UDId])
);
GO

-- Assign Role to User
CREATE TABLE [dbo].[AssignRole](
    [ARId]        [int]      IDENTITY(1,1) NOT NULL,
    [RoleId]      [tinyint]  NULL,
    [UserId]      [int]      NULL,
    [CreatedDate] [datetime]      NULL,
    [CreatedBy]   [nvarchar](200) NULL,
    [ModifiedDate][datetime]      NULL,
    [ModifiedBy]  [nvarchar](200) NULL,
    [IsDeleted]   [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_AssignRole] PRIMARY KEY CLUSTERED ([ARId] ASC),
    CONSTRAINT [FK_AssignRole_Role] FOREIGN KEY ([RoleId]) REFERENCES [MT_Role]([RoleId]),
    CONSTRAINT [FK_AssignRole_User] FOREIGN KEY ([UserId]) REFERENCES [MT_UserDetail]([UDId])
);
GO


-- ============================================================
-- SECTION 3: CORE EMPLOYEE TABLES
-- ============================================================

-- Employee Personal Detail (Master Record)
CREATE TABLE [dbo].[MT_EmpPersonalDetail](
    [EmpId]                  [int]           IDENTITY(1,1) NOT NULL,
    [FirstName]              [nvarchar](200) NULL,
    [FirstNameAR]            [nvarchar](200) NULL,
    [MiddleName]             [nvarchar](200) NULL,
    [MiddleNameAR]           [nvarchar](200) NULL,
    [LastName]               [nvarchar](200) NULL,
    [LastNameAR]             [nvarchar](200) NULL,
    [FourthName]             [nvarchar](200) NULL,
    [FourthNameAR]           [nvarchar](200) NULL,
    [Tribe]                  [nvarchar](200) NULL,
    [TribeAR]                [nvarchar](200) NULL,
    [Gender]                 [nvarchar](50)  NULL,
    [DOB]                    [datetime]      NULL,
    [PlaceOfBirth]           [nvarchar](200) NULL,
    [BloodGroup]             [nvarchar](50)  NULL,
    [SocialStatus]           [nvarchar](200) NULL,
    [CountryId]              [int]           NULL,
    [StateId]                [int]           NULL,
    [CityId]                 [int]           NULL,
    [VillageId]              [int]           NULL,
    [LocationId]             [int]           NULL,
    [PermanentAddress]       [nvarchar](max) NULL,
    [CurrentAddress]         [nvarchar](max) NULL,
    [PhoneNo_1]              [nvarchar](50)  NULL,
    [CountryCode_1]          [int]           NULL,
    [PhoneNo_2]              [nvarchar](50)  NULL,
    [CountryCode_2]          [int]           NULL,
    [EmailId]                [nvarchar](200) NOT NULL,
    [PassportNo]             [nvarchar](100) NULL,
    [ExpiryDate_PassportNo]  [datetime]      NULL,
    [CivilNo]                [nvarchar](50)  NULL,
    [ExpiryDate_CivilNo]     [datetime]      NULL,
    [ObtainingCitizenshipDate][datetime]     NULL,
    [ClosestRelativeName]    [nvarchar](500) NULL,
    [ClosestRelativeNameAR]  [nvarchar](500) NULL,
    [RelationWithRelative]   [nvarchar](500) NULL,
    [RelativeMobileNo]       [nvarchar](50)  NULL,
    [RelativeAddress]        [nvarchar](max) NULL,
    [SheikhName]             [nvarchar](500) NULL,
    [SheikhNameAR]           [nvarchar](500) NULL,
    [Status]                 [nvarchar](200) NULL,
    [IsActive]               [bit]           NULL DEFAULT(1),
    [EmpRegDate]             [datetime]      NULL,
    [CreatedDate]            [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]              [nvarchar](200) NULL,
    [ModifiedDate]           [datetime]      NULL,
    [ModifiedBy]             [nvarchar](200) NULL,
    [IsDeleted]              [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_EmpPersonalDetail] PRIMARY KEY CLUSTERED ([EmpId] ASC),
    CONSTRAINT [FK_EmpPersonal_Country]  FOREIGN KEY ([CountryId])  REFERENCES [Countries]([CountryId]),
    CONSTRAINT [FK_EmpPersonal_State]    FOREIGN KEY ([StateId])    REFERENCES [States]([StateId]),
    CONSTRAINT [FK_EmpPersonal_City]     FOREIGN KEY ([CityId])     REFERENCES [Cities]([CityId]),
    CONSTRAINT [FK_EmpPersonal_Location] FOREIGN KEY ([LocationId]) REFERENCES [MT_EmpLocation]([LocationId])
);
GO

-- Employee Personal Photo / Attachments
CREATE TABLE [dbo].[MT_EmpPersonalAttachment](
    [EPAId]             [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]             [int]           NULL,
    [Attach_ID_Doc_Name][nvarchar](500) NULL,
    [Attach_ID_Doc_Loc] [nvarchar](max) NULL,
    [Notes]             [nvarchar](200) NULL,
    [CreatedDate]       [datetime]      NULL,
    [CreatedBy]         [nvarchar](200) NULL,
    [ModifiedDate]      [datetime]      NULL,
    [ModifiedBy]        [nvarchar](200) NULL,
    [IsDeleted]         [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_EmpPersonalAttachment] PRIMARY KEY CLUSTERED ([EPAId] ASC),
    CONSTRAINT [FK_EmpPersonalAttachment_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Employee Service Data (Current Service Info)
CREATE TABLE [dbo].[EmployeeServiceData](
    [ESDId]                      [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]                      [int]            NULL,
    [RankType]                   [nvarchar](1000) NULL,
    [EmpRankId]                  [nvarchar](1000) NULL,
    [JobTitle]                   [nvarchar](1000) NULL,
    [EmploymentDate]             [datetime]       NULL,
    [AcquisitionRankDate]        [datetime]       NULL,
    [EmpRankAcquisitionDate]     [datetime]       NULL,
    [ServiceDescription]         [nvarchar](3000) NULL,
    [ServiceDescriptionAR]       [nvarchar](3000) NULL,
    [EmpContractCategory]        [int]            NULL,
    [JobCategory]                [nvarchar](200)  NULL,
    [JobCategoryStartDate]       [datetime]       NULL,
    [JobCategoryEndDate]         [datetime]       NULL,
    [ServiceLength]              [nvarchar](1000) NULL,
    [RegularRetirementDate]      [datetime]       NULL,
    [RetirementPeriodRemaining]  [nvarchar](1000) NULL,
    [Service30YearsCompletionDate][datetime]      NULL,
    [PromotionExpectedDate]      [datetime]       NULL,
    [NextUpgradePeriodRemaining] [nvarchar](1000) NULL,
    [CurrentRankPeriodCompleted] [nvarchar](1000) NULL,
    [OfficePeriodCompleted]      [nvarchar](1000) NULL,
    [SeaPeriodCompleted]         [nvarchar](1000) NULL,
    [Specialization]             [nvarchar](1000) NULL,
    [Speciality]                 [nvarchar](1000) NULL,
    [SecurityNumber]             [nvarchar](200)  NULL,
    [PreviousRankNumber]         [nvarchar](200)  NULL,
    [Title]                      [nvarchar](1000) NULL,
    [Prefix]                     [nvarchar](200)  NULL,
    [RankNumber]                 [nvarchar](200)  NULL,
    [Status]                     [nvarchar](300)  NULL,
    [CreatedDate]                [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]                  [nvarchar](200)  NULL,
    [ModifiedDate]               [datetime]       NULL,
    [ModifiedBy]                 [nvarchar](200)  NULL,
    [IsDeleted]                  [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmployeeServiceData] PRIMARY KEY CLUSTERED ([ESDId] ASC),
    CONSTRAINT [FK_EmployeeServiceData_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId]),
    CONSTRAINT [FK_EmployeeServiceData_ContractStatus] FOREIGN KEY ([EmpContractCategory]) REFERENCES [MT_EmploymentContractStatus]([CategoryId])
);
GO

-- Employee Service Data History (Audit Log)
CREATE TABLE [dbo].[EmpServiceDataHistory](
    [HistoryId]                  [int]            IDENTITY(1,1) NOT NULL,
    [ESDId]                      [int]            NULL,
    [EmpId]                      [int]            NULL,
    [RankType]                   [nvarchar](1000) NULL,
    [EmpRank]                    [nvarchar](1000) NULL,
    [JobTitle]                   [nvarchar](1000) NULL,
    [EmploymentDate]             [datetime]       NULL,
    [AcquisitionRankDate]        [datetime]       NULL,
    [ServiceDescription]         [nvarchar](3000) NULL,
    [EmpContractCategory]        [int]            NULL,
    [JobCategory]                [nvarchar](200)  NULL,
    [JobCategoryStartDate]       [datetime]       NULL,
    [JobCategoryEndDate]         [datetime]       NULL,
    [ServiceLength]              [nvarchar](1000) NULL,
    [RegularRetirementDate]      [datetime]       NULL,
    [RetirementPeriodRemaining]  [nvarchar](1000) NULL,
    [Service30YearsCompletionDate][datetime]      NULL,
    [PromotionExpectedDate]      [datetime]       NULL,
    [NextUpgradePeriodRemaining] [nvarchar](1000) NULL,
    [CurrentRankPeriodCompleted] [nvarchar](1000) NULL,
    [OfficePeriodCompleted]      [nvarchar](1000) NULL,
    [SeaPeriodCompleted]         [nvarchar](1000) NULL,
    [Specialization]             [nvarchar](1000) NULL,
    [Speciality]                 [nvarchar](1000) NULL,
    [SecurityNumber]             [nvarchar](200)  NULL,
    [EmpRankAcquisitionDate]     [datetime]       NULL,
    [PreviousRankNumber]         [nvarchar](200)  NULL,
    [Title]                      [nvarchar](1000) NULL,
    [OperationType]              [nvarchar](50)   NULL,
    [OperationDate]              [datetime]       NULL,
    [OperationBy]                [nvarchar](300)  NULL,
    [OperationNotes]             [nvarchar](255)  NULL,
    [CreatedDate]                [datetime]       NULL,
    [CreatedBy]                  [nvarchar](300)  NULL,
    [ModifiedDate]               [datetime]       NULL,
    [ModifiedBy]                 [nvarchar](300)  NULL,
    [IsDeleted]                  [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpServiceDataHistory] PRIMARY KEY CLUSTERED ([HistoryId] ASC)
);
GO

-- Employee Detail (Supplemental / OS-Tree)
CREATE TABLE [dbo].[MT_EmployeeDetail](
    [EId]         [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]       [int]           NULL,
    [CivilNo]     [nvarchar](200) NULL,
    [Name]        [nvarchar](200) NULL,
    [Unit]        [nvarchar](200) NULL,
    [Rank]        [nvarchar](200) NULL,
    [MedalId]     [int]           NULL,
    [Action]      [nvarchar](max) NULL,
    [CreatedDate] [datetime]      NULL,
    [CreatedBy]   [nvarchar](200) NULL,
    [ModifiedDate][datetime]      NULL,
    [ModifiedBy]  [nvarchar](200) NULL,
    [IsDeleted]   [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_MT_EmployeeDetail] PRIMARY KEY CLUSTERED ([EId] ASC),
    CONSTRAINT [FK_MT_EmployeeDetail_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO


-- ============================================================
-- SECTION 4: EMPLOYEE CAREER TABLES
-- ============================================================

-- Appointments (Job Assignments)
CREATE TABLE [dbo].[Appointments](
    [AId]                [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]              [int]            NULL,
    [UnitId]             [int]            NULL,
    [PositionId]         [int]            NULL,
    [AppointmentType]    [nvarchar](500)  NULL,
    [AppointmentTypeAR]  [nvarchar](500)  NULL,
    [PeriodFrom]         [datetime]       NULL,
    [PeriodTo]           [datetime]       NULL,
    [PeriodOfStayInOffice][nvarchar](1000) NULL,
    [Notes]              [nvarchar](3000) NULL,
    [Status]             [nvarchar](200)  NULL,
    [CreatedDate]        [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]          [nvarchar](200)  NULL,
    [ModifiedDate]       [datetime]       NULL,
    [ModifiedBy]         [nvarchar](200)  NULL,
    [IsDeleted]          [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_Appointments] PRIMARY KEY CLUSTERED ([AId] ASC),
    CONSTRAINT [FK_Appointments_Emp]      FOREIGN KEY ([EmpId])      REFERENCES [MT_EmpPersonalDetail]([EmpId]),
    CONSTRAINT [FK_Appointments_Unit]     FOREIGN KEY ([UnitId])     REFERENCES [MT_Unit]([UnitId]),
    CONSTRAINT [FK_Appointments_Position] FOREIGN KEY ([PositionId]) REFERENCES [MT_Position]([PositionId])
);
GO

-- Appointments History (Audit)
CREATE TABLE [dbo].[AppointmentsHistory](
    [HistoryId]           [int]            IDENTITY(1,1) NOT NULL,
    [AId]                 [int]            NULL,
    [EmpId]               [int]            NULL,
    [UnitId]              [int]            NULL,
    [PositionId]          [int]            NULL,
    [AppointmentType]     [nvarchar](500)  NULL,
    [PeriodFrom]          [datetime]       NULL,
    [PeriodTo]            [datetime]       NULL,
    [PeriodOfStayInOffice][nvarchar](1000) NULL,
    [Notes]               [nvarchar](3000) NULL,
    [Status]              [nvarchar](200)  NULL,
    [OperationType]       [nvarchar](50)   NULL,
    [OperationDate]       [datetime]       NULL,
    [OperationBy]         [nvarchar](300)  NULL,
    [OperationNotes]      [nvarchar](255)  NULL,
    [CreatedDate]         [datetime]       NULL,
    [CreatedBy]           [nvarchar](300)  NULL,
    [ModifiedDate]        [datetime]       NULL,
    [ModifiedBy]          [nvarchar](300)  NULL,
    [IsDeleted]           [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_AppointmentsHistory] PRIMARY KEY CLUSTERED ([HistoryId] ASC)
);
GO

-- Promotions
CREATE TABLE [dbo].[Promotions](
    [Pid]                 [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]               [int]            NULL,
    [ActionType]          [nvarchar](1000) NULL,
    [ActionTypeAR]        [nvarchar](1000) NULL,
    [PromotionFromRankId] [nvarchar](1000) NULL,
    [PromotionToRankId]   [nvarchar](1000) NULL,
    [UpgradeDate]         [datetime]       NULL,
    [UpgradeTo]           [datetime]       NULL,
    [UpgradeType]         [nvarchar](1000) NULL,
    [UpgradeTypeAR]       [nvarchar](1000) NULL,
    [Validity]            [nvarchar](1000) NULL,
    [Notes]               [nvarchar](3000) NULL,
    [Status]              [nvarchar](300)  NULL,
    [CreatedDate]         [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]           [nvarchar](200)  NULL,
    [ModifiedDate]        [datetime]       NULL,
    [ModifiedBy]          [nvarchar](200)  NULL,
    [IsDeleted]           [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_Promotions] PRIMARY KEY CLUSTERED ([Pid] ASC),
    CONSTRAINT [FK_Promotions_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Promotions Attachments
CREATE TABLE [dbo].[PromotionsAttachment](
    [PAId]         [int]           IDENTITY(1,1) NOT NULL,
    [PId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]  [datetime]      NULL,
    [CreatedBy]    [nvarchar](200) NULL,
    [ModifiedDate] [datetime]      NULL,
    [ModifiedBy]   [nvarchar](200) NULL,
    [IsDeleted]    [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_PromotionsAttachment] PRIMARY KEY CLUSTERED ([PAId] ASC),
    CONSTRAINT [FK_PromotionsAttachment_Promotion] FOREIGN KEY ([PId]) REFERENCES [Promotions]([Pid])
);
GO

-- Promotions History (Audit)
CREATE TABLE [dbo].[PromotionsHistory](
    [HistoryId]           [int]            IDENTITY(1,1) NOT NULL,
    [PId]                 [int]            NOT NULL,
    [EmpId]               [int]            NULL,
    [ActionType]          [nvarchar](1000) NULL,
    [PromotionFromRankId] [nvarchar](1000) NULL,
    [PromotionToRankId]   [nvarchar](1000) NULL,
    [UpgradeDate]         [datetime]       NULL,
    [UpgradeTo]           [datetime]       NULL,
    [UpgradeType]         [nvarchar](1000) NULL,
    [Validity]            [nvarchar](1000) NULL,
    [Notes]               [nvarchar](3000) NULL,
    [OperationType]       [nvarchar](50)   NULL,
    [OperationDate]       [datetime]       NULL,
    [OperationBy]         [nvarchar](300)  NULL,
    [OperationNotes]      [nvarchar](255)  NULL,
    [CreatedDate]         [datetime]       NULL,
    [CreatedBy]           [nvarchar](300)  NULL,
    [ModifiedDate]        [datetime]       NULL,
    [ModifiedBy]          [nvarchar](300)  NULL,
    [IsDeleted]           [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_PromotionsHistory] PRIMARY KEY CLUSTERED ([HistoryId] ASC)
);
GO

-- Change Status (Employee Status Changes: Active/Retired/Suspended...)
CREATE TABLE [dbo].[ChangeStatus](
    [StatusId]       [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]          [int]           NULL,
    [Status]         [nvarchar](200) NULL,
    [StatusAR]       [nvarchar](200) NULL,
    [EffectiveDate]  [datetime]      NULL,
    [DateAdded]      [datetime]      NULL,
    [Notes]          [nvarchar](max) NULL,
    [ProcedureStatus][nvarchar](300) NULL,
    [CreatedDate]    [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_ChangeStatus] PRIMARY KEY CLUSTERED ([StatusId] ASC),
    CONSTRAINT [FK_ChangeStatus_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Service Contract
CREATE TABLE [dbo].[ServiceContract](
    [SCId]               [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]              [int]           NULL,
    [FromDate]           [datetime]      NULL,
    [UntilDate]          [datetime]      NULL,
    [DurationOfContract] [nvarchar](200) NULL,
    [NoOfContractRenew]  [int]           NULL,
    [Note]               [nvarchar](max) NULL,
    [Status]             [nvarchar](300) NULL,
    [CreatedDate]        [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]          [nvarchar](200) NULL,
    [ModifiedDate]       [datetime]      NULL,
    [ModifiedBy]         [nvarchar](200) NULL,
    [IsDeleted]          [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_ServiceContract] PRIMARY KEY CLUSTERED ([SCId] ASC),
    CONSTRAINT [FK_ServiceContract_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Previous Service (Before Joining)
CREATE TABLE [dbo].[PreviousService](
    [PSId]                      [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]                     [int]           NULL,
    [JobTitle]                  [nvarchar](max) NULL,
    [FromDate]                  [datetime]      NULL,
    [UntilDate]                 [datetime]      NULL,
    [Duration]                  [nvarchar](max) NULL,
    [LengthService]             [nvarchar](max) NULL,
    [Employer]                  [nvarchar](max) NULL,
    [PurposeOfReward]           [nvarchar](max) NULL,
    [PurposeOfRetirementPension][nvarchar](max) NULL,
    [DateOfAddition]            [datetime]      NULL,
    [Status]                    [nvarchar](300) NULL,
    [CreatedDate]               [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]                 [nvarchar](200) NULL,
    [ModifiedDate]              [datetime]      NULL,
    [ModifiedBy]                [nvarchar](200) NULL,
    [IsDeleted]                 [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_PreviousService] PRIMARY KEY CLUSTERED ([PSId] ASC),
    CONSTRAINT [FK_PreviousService_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Previous Service Attachments
CREATE TABLE [dbo].[PreviousServiceAttachment](
    [PSAId]          [int]           IDENTITY(1,1) NOT NULL,
    [PSId]           [int]           NULL,
    [Attach_Doc_Name][nvarchar](max) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [Notes]          [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_PreviousServiceAttachment] PRIMARY KEY CLUSTERED ([PSAId] ASC),
    CONSTRAINT [FK_PreviousServiceAttachment_PS] FOREIGN KEY ([PSId]) REFERENCES [PreviousService]([PSId])
);
GO

-- Decorations and Medals
CREATE TABLE [dbo].[DecorationsAndMedals](
    [DMId]          [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]         [int]            NULL,
    [MedalName]     [nvarchar](1000) NULL,
    [MedalNameAR]   [nvarchar](1000) NULL,
    [MedalAwardDate][datetime]       NULL,
    [DateAdded]     [datetime]       NULL,
    [Validity]      [nvarchar](1000) NULL,
    [Notes]         [nvarchar](3000) NULL,
    [Status]        [nvarchar](300)  NULL,
    [CreatedDate]   [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]     [nvarchar](200)  NULL,
    [ModifiedDate]  [datetime]       NULL,
    [ModifiedBy]    [nvarchar](200)  NULL,
    [IsDeleted]     [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_DecorationsAndMedals] PRIMARY KEY CLUSTERED ([DMId] ASC),
    CONSTRAINT [FK_DecorationsAndMedals_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Decorations and Medals Attachments
CREATE TABLE [dbo].[DecorationsAndMedalsAttachment](
    [DMAId]          [int]           IDENTITY(1,1) NOT NULL,
    [DMId]           [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_DecorationsAndMedalsAttachment] PRIMARY KEY CLUSTERED ([DMAId] ASC),
    CONSTRAINT [FK_DecorationsAndMedalsAttachment_DM] FOREIGN KEY ([DMId]) REFERENCES [DecorationsAndMedals]([DMId])
);
GO

-- Bonuses
CREATE TABLE [dbo].[Bonuses](
    [BId]             [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]           [int]            NULL,
    [BonusName]       [nvarchar](1000) NULL,
    [BonusNameAR]     [nvarchar](1000) NULL,
    [ExpiryDate]      [datetime]       NULL,
    [BonusPaymentDate][datetime]       NULL,
    [BonusStopDate]   [datetime]       NULL,
    [Validity]        [nvarchar](1000) NULL,
    [Procedure]       [nvarchar](1000) NULL,
    [Notes]           [nvarchar](3000) NULL,
    [Status]          [nvarchar](200)  NULL,
    [CreatedDate]     [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]       [nvarchar](200)  NULL,
    [ModifiedDate]    [datetime]       NULL,
    [ModifiedBy]      [nvarchar](200)  NULL,
    [IsDeleted]       [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_Bonuses] PRIMARY KEY CLUSTERED ([BId] ASC),
    CONSTRAINT [FK_Bonuses_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Bonuses Attachments
CREATE TABLE [dbo].[BonusesAttachments](
    [BAId]           [int]           IDENTITY(1,1) NOT NULL,
    [BId]            [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_BonusesAttachments] PRIMARY KEY CLUSTERED ([BAId] ASC),
    CONSTRAINT [FK_BonusesAttachments_Bonus] FOREIGN KEY ([BId]) REFERENCES [Bonuses]([BId])
);
GO

-- Achievements
CREATE TABLE [dbo].[Achievements](
    [AId]              [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]            [int]            NULL,
    [AchievementType]  [nvarchar](1000) NULL,
    [AchievementTypeAR][nvarchar](1000) NULL,
    [AchievementName]  [nvarchar](1000) NULL,
    [PeriodFrom]       [date]           NULL,
    [PeriodTo]         [date]           NULL,
    [Period]           [nvarchar](1000) NULL,
    [Validity]         [nvarchar](1000) NULL,
    [Notes]            [nvarchar](3000) NULL,
    [Status]           [nvarchar](300)  NULL,
    [CreatedDate]      [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]        [nvarchar](200)  NULL,
    [ModifiedDate]     [datetime]       NULL,
    [ModifiedBy]       [nvarchar](200)  NULL,
    [IsDeleted]        [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_Achievements] PRIMARY KEY CLUSTERED ([AId] ASC),
    CONSTRAINT [FK_Achievements_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Achievements Attachments
CREATE TABLE [dbo].[AchievementsAttachment](
    [AAId]           [int]           IDENTITY(1,1) NOT NULL,
    [AId]            [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_AchievementsAttachment] PRIMARY KEY CLUSTERED ([AAId] ASC),
    CONSTRAINT [FK_AchievementsAttachment_Achievement] FOREIGN KEY ([AId]) REFERENCES [Achievements]([AId])
);
GO

-- Administrative Procedure
CREATE TABLE [dbo].[AdministrativeProcedure](
    [APId]                   [int]           IDENTITY(1,1) NOT NULL,
    [ServiceType]            [nvarchar](2000) NULL,
    [ServiceSettings]        [nvarchar](3000) NULL,
    [SignDocEmpId]           [int]            NULL,
    [NumberOfTimesUsedService][smallint]      NULL,
    [SigningDate]            [datetime]       NULL,
    [Notes]                  [nvarchar](max)  NULL,
    [Status]                 [nvarchar](200)  NULL,
    [CreatedDate]            [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]              [nvarchar](200)  NULL,
    [ModifiedDate]           [datetime]       NULL,
    [ModifiedBy]             [nvarchar](200)  NULL,
    [IsDeleted]              [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_AdministrativeProcedure] PRIMARY KEY CLUSTERED ([APId] ASC)
);
GO


-- ============================================================
-- SECTION 5: EMPLOYEE TRANSACTION TABLES
-- ============================================================

-- Family Details
CREATE TABLE [dbo].[EmpFamilyDetail](
    [EFDId]           [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]           [int]            NULL,
    [FullName]        [nvarchar](200)  NOT NULL,
    [CivilNo]         [nvarchar](50)   NULL,
    [RelativeRelation][nvarchar](200)  NULL,
    [ClosestRelatives][nvarchar](2000) NULL,
    [Nationality]     [nvarchar](1000) NULL,
    [DateOfBirth]     [datetime]       NULL,
    [DateOfDeath]     [datetime]       NULL,
    [RelativeAddress] [nvarchar](max)  NULL,
    [NotesOrCondition][nvarchar](max)  NULL,
    [Status]          [nvarchar](300)  NULL,
    [CreatedDate]     [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]       [nvarchar](200)  NULL,
    [ModifiedDate]    [datetime]       NULL,
    [ModifiedBy]      [nvarchar](200)  NULL,
    [IsDeleted]       [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpFamilyDetail] PRIMARY KEY CLUSTERED ([EFDId] ASC),
    CONSTRAINT [FK_EmpFamilyDetail_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Family Detail Attachments
CREATE TABLE [dbo].[EmpFamilyDetailAttachment](
    [EFDAId]         [int]           IDENTITY(1,1) NOT NULL,
    [EFDId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](100) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpFamilyDetailAttachment] PRIMARY KEY CLUSTERED ([EFDAId] ASC),
    CONSTRAINT [FK_EmpFamilyDetailAttachment_Family] FOREIGN KEY ([EFDId]) REFERENCES [EmpFamilyDetail]([EFDId])
);
GO

-- Employee Documents (ID, Passport, etc.)
CREATE TABLE [dbo].[EmpDocuments](
    [EDId]          [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]         [int]            NOT NULL,
    [DTId]          [int]            NULL,
    [DocNo]         [nvarchar](2000) NULL,
    [IssueDate]     [date]           NULL,
    [ExpirationDate][date]           NULL,
    [Notes]         [nvarchar](200)  NULL,
    [Status]        [nvarchar](300)  NULL,
    [CreatedDate]   [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]     [nvarchar](200)  NULL,
    [ModifiedDate]  [datetime]       NULL,
    [ModifiedBy]    [nvarchar](200)  NULL,
    [IsDeleted]     [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpDocuments] PRIMARY KEY CLUSTERED ([EDId] ASC),
    CONSTRAINT [FK_EmpDocuments_Emp]      FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId]),
    CONSTRAINT [FK_EmpDocuments_DocType]  FOREIGN KEY ([DTId])  REFERENCES [MT_DocumentType]([DTId])
);
GO

-- Employee Document Attachments
CREATE TABLE [dbo].[EmpDocumentAttachment](
    [EDAId]          [int]           IDENTITY(1,1) NOT NULL,
    [EDId]           [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpDocumentAttachment] PRIMARY KEY CLUSTERED ([EDAId] ASC),
    CONSTRAINT [FK_EmpDocumentAttachment_Doc] FOREIGN KEY ([EDId]) REFERENCES [EmpDocuments]([EDId])
);
GO

-- Qualifications (Education)
CREATE TABLE [dbo].[EmpQualificationDetail](
    [EQDId]                   [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]                   [int]           NULL,
    [Qualification]           [nvarchar](2000) NOT NULL,
    [QualificationType]       [nvarchar](2000) NULL,
    [Specialization]          [nvarchar](2000) NULL,
    [SubSpeciality]           [nvarchar](2000) NULL,
    [EnterpriseEducational]   [nvarchar](2000) NULL,
    [CumulativeAverage]       [decimal](12, 2) NULL,
    [Appreciation]            [nvarchar](2000) NULL,
    [CertificateEquivalency]  [nvarchar](200)  NULL,
    [CertificateEquivalencyDate][datetime]     NULL,
    [CountryId]               [int]            NULL,
    [Notes]                   [nvarchar](max)  NULL,
    [Status]                  [nvarchar](300)  NULL,
    [CreatedDate]             [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]               [nvarchar](200)  NULL,
    [ModifiedDate]            [datetime]       NULL,
    [ModifiedBy]              [nvarchar](200)  NULL,
    [IsDeleted]               [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpQualificationDetail] PRIMARY KEY CLUSTERED ([EQDId] ASC),
    CONSTRAINT [FK_EmpQualificationDetail_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Qualification Attachments
CREATE TABLE [dbo].[EmpQualificationAttachment](
    [EQAId]          [int]           IDENTITY(1,1) NOT NULL,
    [EQDId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](500) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpQualificationAttachment] PRIMARY KEY CLUSTERED ([EQAId] ASC),
    CONSTRAINT [FK_EmpQualificationAttachment_Qual] FOREIGN KEY ([EQDId]) REFERENCES [EmpQualificationDetail]([EQDId])
);
GO

-- Professional Certificates
CREATE TABLE [dbo].[EmpProfessionalCertificate](
    [EPCId]                       [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]                       [int]            NULL,
    [Specialization]              [nvarchar](2000) NOT NULL,
    [CertificateName]             [nvarchar](2000) NULL,
    [CertificateDate]             [datetime]       NULL,
    [EducationalInstituteName]    [nvarchar](2000) NULL,
    [CertificateIssuingCountryName][nvarchar](2000) NULL,
    [Result]                      [nvarchar](200)  NULL,
    [Expiry]                      [datetime]       NULL,
    [Notes]                       [nvarchar](max)  NULL,
    [Status]                      [nvarchar](300)  NULL,
    [CreatedDate]                 [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]                   [nvarchar](200)  NULL,
    [ModifiedDate]                [datetime]       NULL,
    [ModifiedBy]                  [nvarchar](200)  NULL,
    [IsDeleted]                   [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpProfessionalCertificate] PRIMARY KEY CLUSTERED ([EPCId] ASC),
    CONSTRAINT [FK_EmpProfessionalCertificate_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Professional Certificate Attachments
CREATE TABLE [dbo].[EmpProfessionalCertificateAttachment](
    [EPCAId]         [int]           IDENTITY(1,1) NOT NULL,
    [EPCId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](100) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpProfessionalCertificateAttachment] PRIMARY KEY CLUSTERED ([EPCAId] ASC),
    CONSTRAINT [FK_EmpProfCertAttachment_Cert] FOREIGN KEY ([EPCId]) REFERENCES [EmpProfessionalCertificate]([EPCId])
);
GO

-- Skills
CREATE TABLE [dbo].[EmpSkillsDetail](
    [ESDId]       [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]       [int]           NULL,
    [Skills]      [nvarchar](200) NOT NULL,
    [SkillType]   [nvarchar](200) NULL,
    [SkillsLevel] [nvarchar](200) NULL,
    [SkillsLevelAR][nvarchar](200) NULL,
    [DateAdded]   [datetime]      NULL,
    [Notes]       [nvarchar](max) NULL,
    [Status]      [nvarchar](300) NULL,
    [CreatedDate] [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]   [nvarchar](200) NULL,
    [ModifiedDate][datetime]      NULL,
    [ModifiedBy]  [nvarchar](200) NULL,
    [IsDeleted]   [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpSkillsDetail] PRIMARY KEY CLUSTERED ([ESDId] ASC),
    CONSTRAINT [FK_EmpSkillsDetail_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Skills Attachments
CREATE TABLE [dbo].[EmpSkillsAttachment](
    [ESAId]          [int]           IDENTITY(1,1) NOT NULL,
    [ESDId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](100) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpSkillsAttachment] PRIMARY KEY CLUSTERED ([ESAId] ASC),
    CONSTRAINT [FK_EmpSkillsAttachment_Skill] FOREIGN KEY ([ESDId]) REFERENCES [EmpSkillsDetail]([ESDId])
);
GO

-- Committee Membership
CREATE TABLE [dbo].[EmpCommittee](
    [ECId]            [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]           [int]           NOT NULL,
    [CTId]            [smallint]      NOT NULL,
    [CommitteeAgenda] [nvarchar](max) NULL,
    [CommiteeDecision][nvarchar](max) NULL,
    [Status]          [nvarchar](300) NULL,
    [CreatedDate]     [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]       [nvarchar](200) NULL,
    [ModifiedDate]    [datetime]      NULL,
    [ModifiedBy]      [nvarchar](200) NULL,
    [IsDeleted]       [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpCommittee] PRIMARY KEY CLUSTERED ([ECId] ASC),
    CONSTRAINT [FK_EmpCommittee_Emp]           FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId]),
    CONSTRAINT [FK_EmpCommittee_CommitteeType] FOREIGN KEY ([CTId])  REFERENCES [MT_CommitteeType]([CTId])
);
GO

-- Committee Attachments
CREATE TABLE [dbo].[EmpCommitteeAttachment](
    [CAId]              [int]           IDENTITY(1,1) NOT NULL,
    [ECId]              [int]           NULL,
    [Attach_ID_Doc_Name][nvarchar](100) NULL,
    [Attach_ID_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]       [datetime]      NULL,
    [CreatedBy]         [nvarchar](200) NULL,
    [ModifiedDate]      [datetime]      NULL,
    [ModifiedBy]        [nvarchar](200) NULL,
    [IsDeleted]         [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpCommitteeAttachment] PRIMARY KEY CLUSTERED ([CAId] ASC),
    CONSTRAINT [FK_EmpCommitteeAttachment_Committee] FOREIGN KEY ([ECId]) REFERENCES [EmpCommittee]([ECId])
);
GO

-- Annual Examinations / Performance Evaluations
CREATE TABLE [dbo].[EmpAnnualExamination](
    [EAEId]          [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]          [int]            NULL,
    [ExamName]       [nvarchar](2000) NOT NULL,
    [ExamNameAR]     [nvarchar](2000) NULL,
    [TypeOfExam]     [nvarchar](2000) NULL,
    [TypeOfExamAR]   [nvarchar](2000) NULL,
    [Degree]         [nvarchar](2000) NOT NULL,
    [YearOfExamination][nvarchar](20) NULL,
    [ExaminationDate][datetime]       NULL,
    [ValidityDuration][datetime]      NULL,
    [Validity]       [nvarchar](2000) NULL,
    [Notes]          [nvarchar](max)  NULL,
    [Status]         [nvarchar](300)  NULL,
    [CreatedDate]    [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]      [nvarchar](200)  NULL,
    [ModifiedDate]   [datetime]       NULL,
    [ModifiedBy]     [nvarchar](200)  NULL,
    [IsDeleted]      [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpAnnualExamination] PRIMARY KEY CLUSTERED ([EAEId] ASC),
    CONSTRAINT [FK_EmpAnnualExamination_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Annual Examination Attachments
CREATE TABLE [dbo].[EmpAnnualExaminationAttachment](
    [EAEAId]         [int]           IDENTITY(1,1) NOT NULL,
    [EAEId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpAnnualExaminationAttachment] PRIMARY KEY CLUSTERED ([EAEAId] ASC),
    CONSTRAINT [FK_EmpAnnualExaminationAttachment_Exam] FOREIGN KEY ([EAEId]) REFERENCES [EmpAnnualExamination]([EAEId])
);
GO

-- Trials and Punishment
CREATE TABLE [dbo].[TrialsAndPunishment](
    [TPId]               [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]              [int]            NULL,
    [Crime]              [nvarchar](2000) NOT NULL,
    [CrimeDate]          [datetime]       NULL,
    [UntilDate]          [datetime]       NULL,
    [FromDate]           [datetime]       NULL,
    [LocationId]         [int]            NULL,
    [Unity]              [nvarchar](200)  NULL,
    [PunishmentTypeId]   [nvarchar](200)  NULL,
    [JudgementStatus]    [nvarchar](200)  NULL,
    [JudgementDate]      [datetime]       NULL,
    [InvestigationResult][nvarchar](200)  NULL,
    [DiscountAmt]        [nvarchar](50)   NULL,
    [IsEffective]        [nvarchar](50)   NULL,
    [IsEffectiveAR]      [nvarchar](50)   NULL,
    [ParagraphLaw]       [nvarchar](max)  NULL,
    [DateAdded]          [datetime]       NULL,
    [ConfirmedNotes]     [nvarchar](max)  NULL,
    [Notes]              [nvarchar](max)  NULL,
    [Status]             [nvarchar](300)  NULL,
    [CreatedDate]        [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]          [nvarchar](200)  NULL,
    [ModifiedDate]       [datetime]       NULL,
    [ModifiedBy]         [nvarchar](200)  NULL,
    [IsDeleted]          [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_TrialsAndPunishment] PRIMARY KEY CLUSTERED ([TPId] ASC),
    CONSTRAINT [FK_TrialsAndPunishment_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Trials and Punishment Attachments
CREATE TABLE [dbo].[TrialsAndPunishmentAttachment](
    [TPAId]          [int]           IDENTITY(1,1) NOT NULL,
    [TPId]           [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_TrialsAndPunishmentAttachment] PRIMARY KEY CLUSTERED ([TPAId] ASC),
    CONSTRAINT [FK_TrialsAndPunishmentAttachment_Trial] FOREIGN KEY ([TPId]) REFERENCES [TrialsAndPunishment]([TPId])
);
GO

-- Absence Records
CREATE TABLE [dbo].[EmpAbsence](
    [EAId]          [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]         [int]            NOT NULL,
    [ProcedureTypeId][int]           NULL,
    [ExcuseType]    [nvarchar](2000) NULL,
    [ExcuseTypeAR]  [nvarchar](2000) NULL,
    [FromDate]      [datetime]       NULL,
    [UntillDate]    [datetime]       NULL,
    [WithExcuse]    [nvarchar](50)   NULL,
    [AbsenceNumber] [nvarchar](200)  NULL,
    [LocationId]    [int]            NULL,
    [DateAdded]     [datetime]       NULL,
    [Comments]      [nvarchar](max)  NULL,
    [Status]        [nvarchar](300)  NULL,
    [CreatedDate]   [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]     [nvarchar](200)  NULL,
    [ModifiedDate]  [datetime]       NULL,
    [ModifiedBy]    [nvarchar](200)  NULL,
    [IsDeleted]     [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpAbsence] PRIMARY KEY CLUSTERED ([EAId] ASC),
    CONSTRAINT [FK_EmpAbsence_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Excuses
CREATE TABLE [dbo].[EmpExcuses](
    [EEId]            [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]           [int]            NOT NULL,
    [ExcuseType]      [nvarchar](2000) NOT NULL,
    [DurationOfExcuse][nvarchar](200)  NULL,
    [DateOfExcuse]    [datetime]       NULL,
    [ExpiryDate]      [datetime]       NULL,
    [Punishment]      [nvarchar](2000) NULL,
    [ExcuseNumber]    [smallint]       NULL,
    [Status]          [nvarchar](300)  NULL,
    [CreatedDate]     [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]       [nvarchar](200)  NULL,
    [ModifiedDate]    [datetime]       NULL,
    [ModifiedBy]      [nvarchar](200)  NULL,
    [IsDeleted]       [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpExcuses] PRIMARY KEY CLUSTERED ([EEId] ASC),
    CONSTRAINT [FK_EmpExcuses_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Excuses Attachments
CREATE TABLE [dbo].[EmpExcusesAttachment](
    [EEAId]          [int]           IDENTITY(1,1) NOT NULL,
    [EEId]           [int]           NULL,
    [Attach_Doc_Name][nvarchar](100) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpExcusesAttachment] PRIMARY KEY CLUSTERED ([EEAId] ASC),
    CONSTRAINT [FK_EmpExcusesAttachment_Excuse] FOREIGN KEY ([EEId]) REFERENCES [EmpExcuses]([EEId])
);
GO

-- Alerts
CREATE TABLE [dbo].[EmpAlerts](
    [EAId]        [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]       [int]            NOT NULL,
    [AlertType]   [nvarchar](2000) NOT NULL,
    [AlertTypeAR] [nvarchar](200)  NULL,
    [AlertDate]   [datetime]       NULL,
    [AlertNumber] [smallint]       NULL,
    [Punishment]  [nvarchar](2000) NULL,
    [Status]      [nvarchar](300)  NULL,
    [CreatedDate] [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]   [nvarchar](200)  NULL,
    [ModifiedDate][datetime]       NULL,
    [ModifiedBy]  [nvarchar](200)  NULL,
    [IsDeleted]   [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpAlerts] PRIMARY KEY CLUSTERED ([EAId] ASC),
    CONSTRAINT [FK_EmpAlerts_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Additional Tasks and Initiatives
CREATE TABLE [dbo].[EmpAdditionalTaskAndInitiative](
    [EATId]         [int]            IDENTITY(1,1) NOT NULL,
    [EmpId]         [int]            NULL,
    [TypeOfTask]    [int]            NOT NULL,
    [TaskName]      [nvarchar](2000) NOT NULL,
    [TaskNameAR]    [nvarchar](2000) NULL,
    [TaskLocation]  [nvarchar](200)  NULL,
    [TaskStartDate] [datetime]       NULL,
    [TaskEndDate]   [datetime]       NULL,
    [ExpirationDate][datetime]       NULL,
    [NumberOfTask]  [nvarchar](200)  NULL,
    [Validity]      [nvarchar](max)  NULL,
    [MoreDetails]   [nvarchar](max)  NULL,
    [Notes]         [nvarchar](max)  NULL,
    [Status]        [nvarchar](200)  NULL,
    [CreatedDate]   [datetime]       NULL DEFAULT(GETDATE()),
    [CreatedBy]     [nvarchar](200)  NULL,
    [ModifiedDate]  [datetime]       NULL,
    [ModifiedBy]    [nvarchar](200)  NULL,
    [IsDeleted]     [bit]            NULL DEFAULT(0),
    CONSTRAINT [PK_EmpAdditionalTaskAndInitiative] PRIMARY KEY CLUSTERED ([EATId] ASC),
    CONSTRAINT [FK_EmpAdditionalTask_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Additional Task Attachments
CREATE TABLE [dbo].[EmpAdditionalTaskAndInitiativeAttachment](
    [EATAId]         [int]           IDENTITY(1,1) NOT NULL,
    [EATId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpAdditionalTaskAttachment] PRIMARY KEY CLUSTERED ([EATAId] ASC),
    CONSTRAINT [FK_EmpAdditionalTaskAttachment_Task] FOREIGN KEY ([EATId]) REFERENCES [EmpAdditionalTaskAndInitiative]([EATId])
);
GO

-- CV / Resume
CREATE TABLE [dbo].[EmpCVResume](
    [ECRId]         [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]         [int]           NULL,
    [CVResumeTitle] [nvarchar](200) NOT NULL,
    [Notes]         [nvarchar](max) NULL,
    [Status]        [nvarchar](300) NULL,
    [CreatedDate]   [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]     [nvarchar](200) NULL,
    [ModifiedDate]  [datetime]      NULL,
    [ModifiedBy]    [nvarchar](200) NULL,
    [IsDeleted]     [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpCVResume] PRIMARY KEY CLUSTERED ([ECRId] ASC),
    CONSTRAINT [FK_EmpCVResume_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- CV Attachments
CREATE TABLE [dbo].[EmpCVResumeAttachment](
    [ECRAId]         [int]           IDENTITY(1,1) NOT NULL,
    [ECRId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpCVResumeAttachment] PRIMARY KEY CLUSTERED ([ECRAId] ASC),
    CONSTRAINT [FK_EmpCVResumeAttachment_CV] FOREIGN KEY ([ECRId]) REFERENCES [EmpCVResume]([ECRId])
);
GO

-- Internal Messages
CREATE TABLE [dbo].[EmpMessage](
    [MsgId]             [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]             [int]           NULL,
    [EmpIdSignDoc]      [int]           NULL,
    [EmpUsedServiceType][int]           NULL,
    [ServiceType]       [nvarchar](200) NULL,
    [ServiceSetup]      [nvarchar](max) NULL,
    [SignDate]          [datetime]      NULL,
    [Subject]           [nvarchar](200) NULL,
    [ContentMessage]    [nvarchar](max) NULL,
    [SentTo]            [nvarchar](200) NULL,
    [Position]          [nvarchar](200) NULL,
    [Destination]       [nvarchar](max) NULL,
    [Appendices]        [nvarchar](max) NULL,
    [BankEmpName]       [nvarchar](max) NULL,
    [Phone]             [nvarchar](100) NULL,
    [Number]            [int]           NULL,
    [DateInEnglish]     [datetime]      NULL,
    [HijriDate]         [nvarchar](max) NULL,
    [HijriMonth]        [nvarchar](max) NULL,
    [HijriYear]         [nvarchar](max) NULL,
    [Procedure]         [nvarchar](200) NULL,
    [Notes]             [nvarchar](max) NULL,
    [Status]            [nvarchar](300) NULL,
    [CreatedDate]       [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]         [nvarchar](200) NULL,
    [ModifiedDate]      [datetime]      NULL,
    [ModifiedBy]        [nvarchar](200) NULL,
    [IsDeleted]         [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpMessage] PRIMARY KEY CLUSTERED ([MsgId] ASC),
    CONSTRAINT [FK_EmpMessage_Emp] FOREIGN KEY ([EmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Message Attachments
CREATE TABLE [dbo].[EmpMessageAttachment](
    [AttachmentId]   [int]           IDENTITY(1,1) NOT NULL,
    [MsgId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](max) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [AttachmentNotes][nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpMessageAttachment] PRIMARY KEY CLUSTERED ([AttachmentId] ASC),
    CONSTRAINT [FK_EmpMessageAttachment_Msg] FOREIGN KEY ([MsgId]) REFERENCES [EmpMessage]([MsgId])
);
GO

-- Personnel Directorate Notes
CREATE TABLE [dbo].[EmpPersonelDirectorate](
    [EPDId]        [int]           IDENTITY(1,1) NOT NULL,
    [EmpId]        [int]           NULL,
    [OfficerEmpId] [int]           NULL,
    [Note]         [nvarchar](max) NULL,
    [Status]       [nvarchar](300) NULL,
    [CreatedDate]  [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]    [nvarchar](200) NULL,
    [ModifiedDate] [datetime]      NULL,
    [ModifiedBy]   [nvarchar](200) NULL,
    [IsDeleted]    [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpPersonelDirectorate] PRIMARY KEY CLUSTERED ([EPDId] ASC),
    CONSTRAINT [FK_EmpPersonelDirectorate_Emp]        FOREIGN KEY ([EmpId])       REFERENCES [MT_EmpPersonalDetail]([EmpId]),
    CONSTRAINT [FK_EmpPersonelDirectorate_OfficerEmp] FOREIGN KEY ([OfficerEmpId]) REFERENCES [MT_EmpPersonalDetail]([EmpId])
);
GO

-- Personnel Directorate Attachments
CREATE TABLE [dbo].[EmpPersonelDirectorateAttachment](
    [EPDAId]         [int]           IDENTITY(1,1) NOT NULL,
    [EPDId]          [int]           NULL,
    [Attach_Doc_Name][nvarchar](200) NULL,
    [Attach_Doc_Loc] [nvarchar](max) NULL,
    [CreatedDate]    [datetime]      NULL,
    [CreatedBy]      [nvarchar](200) NULL,
    [ModifiedDate]   [datetime]      NULL,
    [ModifiedBy]     [nvarchar](200) NULL,
    [IsDeleted]      [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_EmpPersonelDirectorateAttachment] PRIMARY KEY CLUSTERED ([EPDAId] ASC),
    CONSTRAINT [FK_EmpPersonelDirectorateAttachment_EPD] FOREIGN KEY ([EPDId]) REFERENCES [EmpPersonelDirectorate]([EPDId])
);
GO


-- ============================================================
-- SECTION 6: NOTIFICATIONS
-- ============================================================

CREATE TABLE [dbo].[Notification](
    [NId]          [int]           IDENTITY(1,1) NOT NULL,
    [Title]        [nvarchar](500) NULL,
    [TitleAR]      [nvarchar](500) NULL,
    [NotificationDate][datetime]   NULL,
    [NotificationType][nvarchar](200) NULL,
    [RelatedModule][nvarchar](200) NULL,
    [IsRead]       [bit]           NULL DEFAULT(0),
    [CreatedDate]  [datetime]      NULL DEFAULT(GETDATE()),
    [CreatedBy]    [nvarchar](200) NULL,
    [IsDeleted]    [bit]           NULL DEFAULT(0),
    CONSTRAINT [PK_Notification] PRIMARY KEY CLUSTERED ([NId] ASC)
);
GO

CREATE TABLE [dbo].[NotificationDetail](
    [NDId]         [int]      IDENTITY(1,1) NOT NULL,
    [NId]          [int]      NULL,
    [UserId]       [int]      NULL,
    [IsRead]       [bit]      NULL DEFAULT(0),
    [ReadDate]     [datetime] NULL,
    [CreatedDate]  [datetime] NULL DEFAULT(GETDATE()),
    [IsDeleted]    [bit]      NULL DEFAULT(0),
    CONSTRAINT [PK_NotificationDetail] PRIMARY KEY CLUSTERED ([NDId] ASC),
    CONSTRAINT [FK_NotificationDetail_Notification] FOREIGN KEY ([NId])    REFERENCES [Notification]([NId]),
    CONSTRAINT [FK_NotificationDetail_User]         FOREIGN KEY ([UserId]) REFERENCES [MT_UserDetail]([UDId])
);
GO


-- ============================================================
-- SECTION 7: INDEXES FOR PERFORMANCE
-- ============================================================

-- Lookup table FK indexes
CREATE NONCLUSTERED INDEX [IX_States_CountryId]         ON [States]  ([CountryId]);
CREATE NONCLUSTERED INDEX [IX_Cities_StateId_CountryId] ON [Cities]  ([StateId], [CountryId]);
CREATE NONCLUSTERED INDEX [IX_Village_CityId]           ON [Village] ([CityId]);
CREATE NONCLUSTERED INDEX [IX_MT_Position_UnitId]       ON [MT_Position] ([UnitId]);
CREATE NONCLUSTERED INDEX [IX_AssignRole_UserId]        ON [AssignRole]  ([UserId]);
CREATE NONCLUSTERED INDEX [IX_AssignRole_RoleId]        ON [AssignRole]  ([RoleId]);
GO

-- Employee master
CREATE NONCLUSTERED INDEX [IX_MT_EmpPersonalDetail_CivilNo]
    ON [MT_EmpPersonalDetail] ([CivilNo]);
GO
CREATE NONCLUSTERED INDEX [IX_MT_EmpPersonalDetail_IsActive_IsDeleted]
    ON [MT_EmpPersonalDetail] ([IsActive], [IsDeleted]);
GO

-- Service data
CREATE NONCLUSTERED INDEX [IX_EmployeeServiceData_EmpId]
    ON [EmployeeServiceData] ([EmpId], [IsDeleted]);
GO

-- Career tables
CREATE NONCLUSTERED INDEX [IX_Appointments_EmpId]
    ON [Appointments] ([EmpId], [IsDeleted]);
GO
CREATE NONCLUSTERED INDEX [IX_Appointments_UnitId_PositionId]
    ON [Appointments] ([UnitId], [PositionId]);
GO
CREATE NONCLUSTERED INDEX [IX_Promotions_EmpId]
    ON [Promotions] ([EmpId], [IsDeleted]);
GO
CREATE NONCLUSTERED INDEX [IX_ChangeStatus_EmpId]
    ON [ChangeStatus] ([EmpId], [IsDeleted]);
GO
CREATE NONCLUSTERED INDEX [IX_ServiceContract_EmpId_UntilDate]
    ON [ServiceContract] ([EmpId], [UntilDate]);
GO
CREATE NONCLUSTERED INDEX [IX_DecorationsAndMedals_EmpId]
    ON [DecorationsAndMedals] ([EmpId], [IsDeleted]);
GO
CREATE NONCLUSTERED INDEX [IX_Bonuses_EmpId]
    ON [Bonuses] ([EmpId], [IsDeleted]);
GO
CREATE NONCLUSTERED INDEX [IX_Achievements_EmpId]
    ON [Achievements] ([EmpId], [IsDeleted]);
GO
CREATE NONCLUSTERED INDEX [IX_PreviousService_EmpId]
    ON [PreviousService] ([EmpId]);
GO

-- Transaction tables
CREATE NONCLUSTERED INDEX [IX_EmpDocuments_EmpId_ExpirationDate]
    ON [EmpDocuments] ([EmpId], [ExpirationDate]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpDocuments_DTId]
    ON [EmpDocuments] ([DTId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpFamilyDetail_EmpId]
    ON [EmpFamilyDetail] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpQualificationDetail_EmpId]
    ON [EmpQualificationDetail] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpProfessionalCertificate_EmpId]
    ON [EmpProfessionalCertificate] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpSkillsDetail_EmpId]
    ON [EmpSkillsDetail] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpCommittee_EmpId]
    ON [EmpCommittee] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpCommittee_CTId]
    ON [EmpCommittee] ([CTId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpAnnualExamination_EmpId]
    ON [EmpAnnualExamination] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_TrialsAndPunishment_EmpId]
    ON [TrialsAndPunishment] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpAbsence_EmpId]
    ON [EmpAbsence] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpExcuses_EmpId_ExpiryDate]
    ON [EmpExcuses] ([EmpId], [ExpiryDate]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpAlerts_EmpId]
    ON [EmpAlerts] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpAdditionalTask_EmpId]
    ON [EmpAdditionalTaskAndInitiative] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpCVResume_EmpId]
    ON [EmpCVResume] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpMessage_EmpId]
    ON [EmpMessage] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_EmpPersonelDirectorate_EmpId]
    ON [EmpPersonelDirectorate] ([EmpId]);
GO
CREATE NONCLUSTERED INDEX [IX_NotificationDetail_UserId]
    ON [NotificationDetail] ([UserId], [IsRead]);
GO

PRINT 'EmpManagementDB created successfully.';
PRINT 'Total tables: 67';
GO
