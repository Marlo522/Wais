using Wais.Api.Dtos;
using Wais.Api.Models;

namespace Wais.Api.Services;

public interface IAuthService
{
    Task<bool> RegisterAsync(RegisterRequest request, CancellationToken token);
    Task<AppUser?> AuthenticateAsync(LoginRequest request, CancellationToken token);
}
