using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Wais.Api.Dtos;
using Wais.Api.Services;

namespace Wais.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(IAuthService accounts) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request, CancellationToken token)
    {
        if (!await accounts.RegisterAsync(request, token))
            return Conflict();
        return Created("/api/me", null);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken token)
    {
        var user = await accounts.AuthenticateAsync(request, token);
        if (user is null)
            return Unauthorized();

        var identity = new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}"),
            new Claim(ClaimTypes.Role, "User")
        ], CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(identity));
        return NoContent();
    }

    [Authorize(Roles = "User")]
    [HttpGet("/api/me")]
    public IActionResult Me() => Ok(new { displayName = User.Identity!.Name });

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync();
        return NoContent();
    }
}
