using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Wais.Api.Data;
using Wais.Api.Dtos;
using Wais.Api.Models;

namespace Wais.Api.Services;

public sealed class AuthService(AppDb db, IPasswordHasher<AppUser> hasher) : IAuthService
{
    public async Task<bool> RegisterAsync(RegisterRequest request, CancellationToken token)
    {
        var email = request.Email.Trim();
        var user = new AppUser
        {
            Id = Guid.NewGuid().ToString(),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = email,
            NormalizedEmail = email.ToUpperInvariant(),
            PasswordHash = string.Empty
        };
        user.PasswordHash = hasher.HashPassword(user, request.Password);
        db.Users.Add(user);
        try
        {
            await db.SaveChangesAsync(token);
            return true;
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                TableName: "AspNetUsers",
                ConstraintName: "AspNetUsers_NormalizedEmail_key" or "IX_AspNetUsers_NormalizedEmail"
            })
        {
            return false;
        }
    }

    public async Task<AppUser?> AuthenticateAsync(LoginRequest request, CancellationToken token)
    {
        var email = request.Email.Trim().ToUpperInvariant();
        var user = await db.Users.SingleOrDefaultAsync(u => u.NormalizedEmail == email, token);
        if (user is null)
            return null;

        var result = hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed)
            return null;

        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            var upgradedHash = hasher.HashPassword(user, request.Password);
            await db.Users.Where(u => u.Id == user.Id && u.PasswordHash == user.PasswordHash)
                .ExecuteUpdateAsync(set => set.SetProperty(u => u.PasswordHash, upgradedHash), token);
        }
        return user;
    }
}
