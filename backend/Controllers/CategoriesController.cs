using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Wais.Api.Dtos;
using Wais.Api.Services;

namespace Wais.Api.Controllers;

[ApiController, Route("api/categories"), Authorize(Roles = "User")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public sealed class CategoriesController(IExpenseService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(bool includePresets, CancellationToken token)
    {
        var categories = await service.CategoriesAsync(User.FindFirstValue(ClaimTypes.NameIdentifier)!, token);
        return includePresets ? Ok(new { categories, presets = Array.Empty<string>() }) : Ok(categories);
    }
}
