# Employee Management System — نظام إدارة الموظفين

A full-stack HR management system built with **ASP.NET Core 8 Web API** (backend) and **React 19 + TypeScript + Vite + Ant Design 5** (frontend), supporting Arabic and English (RTL/LTR).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | ASP.NET Core 8, Clean Architecture (Models / Services / API) |
| Database | SQL Server — `EmpManagementDB` |
| Frontend | React 19, TypeScript, Vite, Ant Design 5 |
| State | Zustand (`useAuthStore`, `useLangStore`) |
| i18n | react-i18next (AR / EN) |
| Auth | JWT Bearer tokens |

---

## Project Structure

```
EmpManagement/
├── Backend/
│   ├── EmpManagement.API/          # Controllers, Program.cs, JWT config
│   ├── EmpManagement.Models/       # Request/Response models (C#)
│   ├── EmpManagement.Services/     # Business logic, SQL queries
│   └── EmpManagement.Common/       # DataConverter, shared utilities
├── Frontend/
│   └── src/
│       ├── api/                    # Axios API functions
│       ├── hooks/                  # usePermission, etc.
│       ├── pages/                  # Employee, Admin, Dashboard, Login
│       ├── store/                  # Zustand stores
│       ├── types/                  # TypeScript interfaces
│       └── i18n/locales/           # en.json / ar.json
└── Database/                       # SQL migration scripts
```

---

## Features Implemented

### Employee Management
- Employee list with search (name, civil no, file no, email), active/inactive filter, pagination
- Add / Edit employees via modal form (bilingual: EN + AR names)
- Employee profile page with full detail tabs
- Employee tabs: Leave, Salary, Documents, Qualifications, Training, Passports, Medical, Violations, Absences, Transfers, Promotions, Committees, Performance

### Admin Panel
- **Departments** — hierarchical tree with drag-and-drop reordering, linked to work location, notes
- **Job Titles** — tree-based department assignment, drag job title row onto department node to reassign, search filter, phone + notes fields
- **Grades** — bilingual CRUD
- **Work Locations** — bilingual CRUD
- **Leave Types** — bilingual CRUD
- **Document Types** — bilingual CRUD
- **Committee Types** — bilingual CRUD

### Roles & Permissions (RBAC)
- Dynamic **Modules** (system sections) — add / delete via admin UI
- **Roles** — create roles with EN + AR names
- **Permission Matrix** — per role, per module: View / Add / Edit / Delete / Approve / Export
- **Users** — assign roles to system users, activate/deactivate
- `usePermission(moduleKey)` React hook used across pages to conditionally show/hide Add, Edit, Delete buttons

### UI / UX
- Full RTL support for Arabic locale
- Language switcher (AR / EN) persisted in Zustand + localStorage
- JWT authentication with permissions loaded on login
- Responsive Ant Design layout with sidebar navigation

---

## Running Locally

### Backend
```bash
cd Backend
dotnet build EmpManagement.slnx
dotnet run --project EmpManagement.API
# Runs on https://localhost:7001
```

### Frontend
```bash
cd Frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Database
Run the SQL scripts in `Database/` folder against SQL Server in order:
1. `01_CreateDatabase_EmpDB.sql`
2. `02_AlterTable_CareerColumns.sql`

Update the connection string in `Backend/EmpManagement.API/appsettings.json`.

---

## Key DB Tables

| Table | Purpose |
|-------|---------|
| `MT_EmpMaster` | Core employee records |
| `MT_Unit` | Departments (hierarchical, with LocationId, Notes) |
| `MT_Position` | Job Titles (with LocationId, Phone, Notes) |
| `MT_EmpLocation` | Work Locations lookup |
| `MT_Grade` | Grades lookup |
| `MT_Module` | System modules (for RBAC) |
| `MT_Role` | Roles |
| `MT_AssignPermission` | Role × Module permissions |
| `AssignRole` | User → Role mapping |
| `MT_UserDetail` | System users |
| `EmpLeave` | Leave records |
| `EmpSalary` | Salary history |
| `EmpDocument` | Employee documents |
| `EmpQualification` | Qualifications |
| `EmpTraining` | Training records |
| `EmpPassport` | Passport records |
| `EmpMedical` | Medical checks |
| `EmpViolation` | Violations |
| `EmpAbsence` | Absence records |
| `EmpTransfer` | Transfer history |
| `EmpPromotion` | Promotion history |
| `EmpCommittee` | Committee memberships |
| `EmpPerformance` | Performance reviews |
