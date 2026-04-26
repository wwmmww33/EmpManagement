using System.Text;
using EmpManagement.Common;
using EmpManagement.Services.Absence;
using EmpManagement.Services.Auth;
using EmpManagement.Models.Auth;
using EmpManagement.Services.Committee;
using EmpManagement.Services.Document;
using EmpManagement.Services.Employee;
using EmpManagement.Services.Leave;
using EmpManagement.Services.Lookup;
using EmpManagement.Services.Medical;
using EmpManagement.Services.Notification;
using EmpManagement.Services.Passport;
using EmpManagement.Services.Performance;
using EmpManagement.Services.Promotion;
using EmpManagement.Services.Qualification;
using EmpManagement.Services.Salary;
using EmpManagement.Services.Training;
using EmpManagement.Services.Transfer;
using EmpManagement.Services.Violation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// ─── Connection string ────────────────────────────────────────────────────────
APISettings.Initialize(builder.Configuration.GetConnectionString("EmpManagementDB")
    ?? throw new InvalidOperationException("Connection string 'EmpManagementDB' not found."));

// ─── Controllers ──────────────────────────────────────────────────────────────
builder.Services.AddControllers();

// ─── CORS ─────────────────────────────────────────────────────────────────────
var allowedOrigins = builder.Configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>() ?? [];

builder.Services.AddCors(options =>
    options.AddPolicy("EmpManagementCors", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()));

// ─── JWT Authentication ───────────────────────────────────────────────────────
var jwtSection = builder.Configuration.GetSection("JwtSettings");
var secretKey  = jwtSection["SecretKey"] ?? throw new InvalidOperationException("JwtSettings:SecretKey missing");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer           = true,
            ValidateAudience         = true,
            ValidateLifetime         = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer              = jwtSection["Issuer"],
            ValidAudience            = jwtSection["Audience"],
            IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
            ClockSkew                = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// ─── Swagger ──────────────────────────────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title   = "EmpManagement API",
        Version = "v1",
        Description = "Employee Management System REST API"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name         = "Authorization",
        Type         = SecuritySchemeType.Http,
        Scheme       = "Bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Enter: Bearer {token}"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            []
        }
    });
});

// ─── DI Services ──────────────────────────────────────────────────────────────
builder.Services.AddScoped<IAuthService,               AuthService>();
builder.Services.AddScoped<IRoleService,               RoleService>();
builder.Services.AddScoped<IEmpPersonalDetailService,  EmpPersonalDetailService>();
builder.Services.AddScoped<IEmpLeaveService,           EmpLeaveService>();
builder.Services.AddScoped<IEmpQualificationService,   EmpQualificationService>();
builder.Services.AddScoped<IEmpTrainingService,        EmpTrainingService>();
builder.Services.AddScoped<IEmpSalaryService,          EmpSalaryService>();
builder.Services.AddScoped<IEmpDocumentService,        EmpDocumentService>();
builder.Services.AddScoped<IEmpViolationService,       EmpViolationService>();
builder.Services.AddScoped<IEmpAbsenceService,         EmpAbsenceService>();
builder.Services.AddScoped<IEmpTransferService,        EmpTransferService>();
builder.Services.AddScoped<IEmpPromotionService,       EmpPromotionService>();
builder.Services.AddScoped<IEmpCommitteeService,       EmpCommitteeService>();
builder.Services.AddScoped<IEmpPassportService,        EmpPassportService>();
builder.Services.AddScoped<IEmpMedicalService,         EmpMedicalService>();
builder.Services.AddScoped<IEmpPerformanceService,     EmpPerformanceService>();
builder.Services.AddScoped<INotificationService,       NotificationService>();
builder.Services.AddScoped<ILookupService,             LookupService>();

// ─── Build ────────────────────────────────────────────────────────────────────
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "EmpManagement API v1"));
}

app.UseHttpsRedirection();
app.UseCors("EmpManagementCors");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
