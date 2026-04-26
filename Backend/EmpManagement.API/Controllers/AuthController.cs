using EmpManagement.API.Helpers;
using EmpManagement.Common;
using EmpManagement.Models.Auth;
using EmpManagement.Services.Auth;
using Microsoft.AspNetCore.Mvc;

namespace EmpManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IConfiguration _config;

    public AuthController(IAuthService authService, IConfiguration config)
    {
        _authService = authService;
        _config      = config;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _authService.ValidateCredentialsAsync(request);
        if (!result.Success) return Ok(result);

        var expiresAt = DateTime.UtcNow.AddMinutes(
            int.Parse(_config["JwtSettings:ExpiryMinutes"] ?? "480"));

        var token = JwtTokenHelper.GenerateToken(
            result.Data!,
            _config["JwtSettings:SecretKey"]!,
            _config["JwtSettings:Issuer"]!,
            _config["JwtSettings:Audience"]!,
            expiresAt);

        return Ok(ApiResponse<LoginResponse>.Ok(new LoginResponse
        {
            Token     = token,
            ExpiresAt = expiresAt,
            User      = result.Data!
        }));
    }

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        var result = await _authService.ChangePasswordAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
