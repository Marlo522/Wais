using Wais.Api.Dtos;

namespace Wais.Api.Services;

public sealed record ExpenseSaveResult(ExpenseResponse? Expense = null, bool Missing = false);

public interface IExpenseService
{
    Task<int> SetArchivedAsync(string owner, int id, bool archived, CancellationToken token);
    Task<CategoryResponse[]> CategoriesAsync(string owner, CancellationToken token);
    Task<ExpenseSaveResult> SaveAsync(string owner, int? id, CreateExpenseRequest request, CancellationToken token);
    Task<ExpensesResponse> ListAsync(string owner, DateOnly? month, int? categoryId, DateOnly? from, DateOnly? to, string? categoryName, ExpenseListOptions options, bool archived, CancellationToken token);
}
