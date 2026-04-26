-- Migration: Add career columns to MT_EmpPersonalDetail
-- Run this script once in SQL Server Management Studio

ALTER TABLE [dbo].[MT_EmpPersonalDetail]
ADD [UnitId]          INT      NULL,
    [PositionId]      INT      NULL,
    [RankId]          INT      NULL,
    [EmploymentDate]  DATETIME NULL;
GO

ALTER TABLE [dbo].[MT_EmpPersonalDetail]
ADD CONSTRAINT [FK_EmpPersonal_Unit]     FOREIGN KEY ([UnitId])     REFERENCES [MT_Unit]([UnitId]),
    CONSTRAINT [FK_EmpPersonal_Position] FOREIGN KEY ([PositionId]) REFERENCES [MT_Position]([PositionId]),
    CONSTRAINT [FK_EmpPersonal_Rank]     FOREIGN KEY ([RankId])     REFERENCES [MT_Rank]([RId]);
GO
