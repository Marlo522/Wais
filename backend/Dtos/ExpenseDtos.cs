using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Wais.Api.Dtos;

/// <summary>An expense and the personal category to create or reuse.</summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record CreateExpenseRequest : IValidatableObject
{
    public bool NewCategory { get; init; }
    [Required] public DateOnly? ExpenseDate { get; init; }
    [Required] public string? Description { get; init; }
    [Required] public string? CategoryName { get; init; }
    [Required, JsonConverter(typeof(PesoAmountConverter))] public decimal? Amount { get; init; }

    public IEnumerable<ValidationResult> Validate(ValidationContext context)
    {
        if (Description!.Trim().Length > 200)
            yield return new("Use at most 200 characters.", [nameof(Description)]);
        if (CategoryName!.Trim().Length > 50)
            yield return new("Use at most 50 characters.", [nameof(CategoryName)]);
    }
}

// Inspect the wire representation before decimal conversion can round excess precision.
public sealed class PesoAmountConverter : JsonConverter<decimal?>
{
    public override decimal? Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
    {
        using var document = JsonDocument.ParseValue(ref reader);
        var value = document.RootElement;
        var text = value.ValueKind == JsonValueKind.String ? value.GetString() : value.GetRawText();
        if (text is null || !System.Text.RegularExpressions.Regex.IsMatch(text, @"\A[0-9]+(?:\.[0-9]{1,2})?\z") ||
            !decimal.TryParse(text, NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out var amount) ||
            amount <= 0 || amount > 9999999999999999.99m)
            throw new JsonException("Enter a positive peso amount with at most 16 whole digits and two decimal places.");
        return amount;
    }

    public override void Write(Utf8JsonWriter writer, decimal? value, JsonSerializerOptions options) =>
        writer.WriteStringValue(value?.ToString("F2", CultureInfo.InvariantCulture));
}

public sealed record CategoryResponse(int Id, string Name);
public sealed record ExpenseResponse(int Id, DateOnly ExpenseDate, string Description, CategoryResponse Category, string Amount);
public sealed record CategorySubtotal(CategoryResponse Category, string Amount);
public enum ExpenseView { Ledger, Summary, Rows }

public sealed class ExpenseListOptions
{
    [Range(1, 100)] public int Limit { get; init; } = 25;
    [Range(0, int.MaxValue)] public int Offset { get; init; }
    public ExpenseView View { get; init; }
}

public sealed record ExpensesResponse(IReadOnlyList<ExpenseResponse> Expenses, string Total, IReadOnlyList<CategorySubtotal> Subtotals, bool HasMore);
