using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Wais.Api.Dtos;
using Wais.Api.Services;

namespace Wais.Api.Controllers;

[ApiController, Route("api/expenses"), Authorize(Roles = "User")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public sealed class ExpensesController(IExpenseService service) : ControllerBase
{
    private string Owner => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpPost]
    [ProducesResponseType<ExpenseResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    public Task<IActionResult> Create(CreateExpenseRequest request, CancellationToken token) => Save(null, request, token);

    [HttpPut("{id:int}")]
    public Task<IActionResult> Update(int id, CreateExpenseRequest request, CancellationToken token) => Save(id, request, token);

    private async Task<IActionResult> Save(int? id, CreateExpenseRequest request, CancellationToken token)
    {
        var result = await service.SaveAsync(Owner, id, request, token);
        if (result.Missing) return NotFound();
        if (result.Expense is not null) return id.HasValue ? Ok(result.Expense) : StatusCode(StatusCodes.Status201Created, result.Expense);
        ModelState.AddModelError(nameof(request.CategoryName), "This category already exists.");
        return ValidationProblem(ModelState);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken token) =>
        await service.SetArchivedAsync(Owner, id, true, token) == 0 ? NotFound() : NoContent();

    [HttpPost("{id:int}/restore")]
    public async Task<IActionResult> Restore(int id, CancellationToken token) =>
        await service.SetArchivedAsync(Owner, id, false, token) == 0 ? NotFound() : NoContent();

    [HttpGet]
    [ProducesResponseType<ExpensesResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Get(string? month, int? categoryId, DateOnly? from, DateOnly? to, string? categoryName, int? limit, bool archived, CancellationToken token)
    {
        DateOnly? start = null;
        if (month is not null)
        {
            if (!DateOnly.TryParseExact(month + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
            {
                ModelState.AddModelError(nameof(month), "Use YYYY-MM.");
                return ValidationProblem(ModelState);
            }
            start = date;
        }
        if (from > to)
        {
            ModelState.AddModelError(nameof(to), "To date must be on or after From date.");
            return ValidationProblem(ModelState);
        }
        if (limit is <= 0) return BadRequest("Limit must be positive.");
        return Ok(await service.ListAsync(Owner, start, categoryId, from, to, categoryName, limit, archived, token));
    }
}
