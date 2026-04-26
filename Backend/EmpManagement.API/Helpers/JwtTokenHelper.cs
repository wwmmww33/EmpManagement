using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using EmpManagement.Models.Auth;
using Microsoft.IdentityModel.Tokens;

namespace EmpManagement.API.Helpers;

public static class JwtTokenHelper
{
    public static string GenerateToken(
        UserDetailModel user,
        string secretKey,
        string issuer,
        string audience,
        DateTime expiresAt)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub,   user.UserId.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.EmailId ?? string.Empty),
            new Claim(JwtRegisteredClaimNames.Jti,   Guid.NewGuid().ToString()),
            new Claim("empId",  user.EmpId.ToString()),
            new Claim("roleId", user.RoleId.ToString()),
            new Claim("role",   user.RoleName ?? string.Empty)
        };

        var token = new JwtSecurityToken(
            issuer:             issuer,
            audience:           audience,
            claims:             claims,
            expires:            expiresAt,
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
