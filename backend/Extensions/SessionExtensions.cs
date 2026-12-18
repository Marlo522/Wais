using System.Security.Claims;
using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Wais.Api.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Wais.Api.Models;

namespace Wais.Api.Extensions;

internal static class SessionExtensions
{
    private const string VersionClaim = "session_version";

    internal static async Task ValidateSessionAsync(CookieValidatePrincipalContext context)
    {
        var principal = context.Principal;
        var owner = principal?.FindFirstValue(ClaimTypes.NameIdentifier);
        if (owner is not null && long.TryParse(principal?.FindFirstValue(VersionClaim),
            NumberStyles.None, CultureInfo.InvariantCulture, out var version))
        {
            var db = context.HttpContext.RequestServices.GetRequiredService<AppDb>();
            if (await db.Users.AnyAsync(u => u.Id == owner && u.SessionVersion == version, context.HttpContext.RequestAborted))
                return;
        }
        context.RejectPrincipal();
        await context.HttpContext.SignOutAsync(context.Scheme.Name);
    }

    internal static Task SignInUserAsync(this HttpContext context, AppUser user)
    {
        var identity = new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(VersionClaim, user.SessionVersion.ToString(CultureInfo.InvariantCulture)),
            new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}"),
            new Claim(ClaimTypes.Role, "User")
        ], CookieAuthenticationDefaults.AuthenticationScheme);
        return context.SignInAsync(new ClaimsPrincipal(identity));
    }
}
