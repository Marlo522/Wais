using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Wais.Api.Data;
using Wais.Api.Dtos;
using Wais.Api.Models;

namespace Wais.Api.Services;

public sealed class ExpenseService(AppDb db) : IExpenseService
{
    public Task<CategoryResponse[]> CategoriesAsync(string owner, CancellationToken token) =>
        db.Categories.Where(c => c.UserId == owner).OrderBy(c => c.Name)
            .Select(c => new CategoryResponse(c.Id, c.Name)).ToArrayAsync(token);

    public async Task<ExpenseSaveResult> SaveAsync(string owner, int? id, CreateExpenseRequest request, CancellationToken token)
    {
        var name = request.CategoryName!.Trim();
        await using var transaction = await db.Database.BeginTransactionAsync(token);
        // Keep category lookup and last-reference cleanup ordered across this user's saves.
        await db.Database.ExecuteSqlInterpolatedAsync($"""
            SELECT "Id" FROM "AspNetUsers" WHERE "Id" = {owner} FOR NO KEY UPDATE
            """, token);
        var inserted = await db.Database.ExecuteSqlInterpolatedAsync($"""
            INSERT INTO categories (user_id, name) VALUES ({owner}, {name})
            ON CONFLICT (user_id, lower(name)) DO NOTHING
            """, token);
        if (request.NewCategory && inserted == 0) return new();
        var category = await db.Categories.FromSqlInterpolated($"""
            SELECT * FROM categories WHERE user_id = {owner} AND lower(name) = lower({name})
            """).SingleAsync(token);
        var expense = new Expense
        {
            UserId = owner, ExpenseDate = request.ExpenseDate!.Value, Description = request.Description!.Trim(),
            Category = category, Amount = request.Amount!.Value
        };
        if (id.HasValue)
        {
            var target = db.Expenses.Where(e => e.UserId == owner && e.Id == id && !e.Archived);
            var previousCategoryId = await target.Select(e => (int?)e.CategoryId).SingleOrDefaultAsync(token);
            if (previousCategoryId is null) return new(Missing: true);
            var updated = await target.ExecuteUpdateAsync(set => set.SetProperty(e => e.ExpenseDate, expense.ExpenseDate)
                    .SetProperty(e => e.Description, expense.Description)
                    .SetProperty(e => e.CategoryId, category.Id)
                    .SetProperty(e => e.Amount, expense.Amount), token);
            if (updated == 0) return new(Missing: true);
            if (previousCategoryId != category.Id)
                await db.Categories.Where(c => c.UserId == owner && c.Id == previousCategoryId
                    && !db.Expenses.Any(e => e.CategoryId == c.Id)).ExecuteDeleteAsync(token);
            expense.Id = id.Value;
            expense.CategoryId = category.Id;
        }
        else
        {
            db.Expenses.Add(expense);
            await db.SaveChangesAsync(token);
        }
        await transaction.CommitAsync(token);
        return new(ToResponse(expense));
    }

    public async Task<ExpensesResponse> ListAsync(string owner, DateOnly? month, int? categoryId, DateOnly? from, DateOnly? to, string? categoryName, ExpenseListOptions options, bool archived, CancellationToken token)
    {
        var query = db.Expenses.AsNoTracking().Where(e => e.UserId == owner && e.Archived == archived);
        if (month is { } start)
        {
            var lastDay = new DateOnly(start.Year, start.Month, DateTime.DaysInMonth(start.Year, start.Month));
            query = query.Where(e => e.ExpenseDate >= start && e.ExpenseDate <= lastDay);
        }
        if (from.HasValue) query = query.Where(e => e.ExpenseDate >= from.Value);
        if (to.HasValue) query = query.Where(e => e.ExpenseDate <= to.Value);
        if (categoryName is not null)
            query = query.Where(e => e.Category!.Name.ToLower() == categoryName.ToLower());
        if (categoryId.HasValue)
            query = query.Where(e => e.CategoryId == categoryId.Value);
        // Keep the page and its full-period aggregates on the same database snapshot.
        await using var snapshot = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.RepeatableRead, token);
        List<Expense> rows = [];
        if (options.View != ExpenseView.Summary)
            rows = await query.Include(e => e.Category).OrderByDescending(e => e.ExpenseDate)
                .ThenByDescending(e => e.Id).Skip(options.Offset).Take(options.Limit + 1).ToListAsync(token);

        decimal total = 0;
        CategorySubtotal[] subtotals = [];
        if (!archived && options.View != ExpenseView.Rows)
        {
            total = await query.SumAsync(e => e.Amount, token);
            var groups = await query.GroupBy(e => new { e.CategoryId, e.Category!.Name })
                .Select(g => new { g.Key.CategoryId, g.Key.Name, Amount = g.Sum(e => e.Amount) })
                .OrderByDescending(g => g.Amount).ThenBy(g => g.CategoryId).ToArrayAsync(token);
            subtotals = groups.Select(g => new CategorySubtotal(new(g.CategoryId, g.Name), Money(g.Amount))).ToArray();
        }
        await snapshot.CommitAsync(token);
        return new(rows.Take(options.Limit).Select(ToResponse).ToArray(), Money(total), subtotals, rows.Count > options.Limit);
    }

    public Task<int> SetArchivedAsync(string owner, int id, bool archived, CancellationToken token) =>
        db.Expenses.Where(e => e.UserId == owner && e.Id == id && e.Archived != archived)
            .ExecuteUpdateAsync(set => set.SetProperty(e => e.Archived, archived), token);

    private static string Money(decimal value) => value.ToString("F2", CultureInfo.InvariantCulture);
    private static ExpenseResponse ToResponse(Expense e) =>
        new(e.Id, e.ExpenseDate, e.Description, new(e.CategoryId, e.Category!.Name), Money(e.Amount));
}
