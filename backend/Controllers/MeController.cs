using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Npgsql;
using Wais.Api.Extensions;
using Wais.Api.Models;
using Microsoft.EntityFrameworkCore;
using Wais.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Wais.Api.Dtos;

namespace Wais.Api.Controllers;

[ApiController]
[Route("api/me")]
[Authorize(Roles = "User")]
public sealed class MeController(AppDb db, IPasswordHasher<AppUser> hasher) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<MeResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<MeResponse>> Get(CancellationToken token)
    {
        var owner = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var profile = await db.Users.Where(u => u.Id == owner)
            .Select(u => new MeResponse(u.FirstName + " " + u.LastName, u.FirstName, u.LastName, u.Email)).SingleOrDefaultAsync(token);
        return profile is null ? Unauthorized() : Ok(profile);
    }

    [HttpPatch]
    [EnableRateLimiting(AuthRateLimitingExtensions.PolicyName)]
    public async Task<IActionResult> Update(UpdateProfileRequest request, CancellationToken token)
    {
        var owner = User.FindFirstValue(ClaimTypes.NameIdentifier);
        await using var transaction = await db.Database.BeginTransactionAsync(token);
        var user = await db.Users.FromSqlInterpolated(
            $"""SELECT * FROM "AspNetUsers" WHERE "Id" = {owner} FOR UPDATE""").SingleOrDefaultAsync(token);
        if (user is null) return Unauthorized();
        if (hasher.VerifyHashedPassword(user, user.PasswordHash, request.CurrentPassword) == PasswordVerificationResult.Failed)
        {
            ModelState.AddModelError(nameof(request.CurrentPassword), "Current password is incorrect.");
            return ValidationProblem(ModelState);
        }
        user.FirstName = request.FirstName.Trim();
        user.LastName = request.LastName.Trim();
        user.Email = request.Email.Trim();
        user.NormalizedEmail = user.Email.ToUpperInvariant();
        if (request.NewPassword is not null)
        {
            user.PasswordHash = hasher.HashPassword(user, request.NewPassword);
            user.SessionVersion++;
        }
        try
        {
            await db.SaveChangesAsync(token);
            await transaction.CommitAsync(token);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return Conflict(new ProblemDetails { Title = "That email address is already in use." });
        }
        await HttpContext.SignInUserAsync(user);
        return Ok(new MeResponse(user.FirstName + " " + user.LastName, user.FirstName, user.LastName, user.Email));
    }
}
