using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Wais.Api.Models;

[Table("expenses")]
public sealed class Expense
{
    [Column("id")] public int Id { get; set; }
    [Column("user_id")] public required string UserId { get; set; }
    [ForeignKey(nameof(UserId))] public AppUser? User { get; set; }
    [Column("category_id")] public int CategoryId { get; set; }
    public Category? Category { get; set; }
    [Column("expense_date")] public DateOnly ExpenseDate { get; set; }
    [Column("description"), MaxLength(200)] public required string Description { get; set; }
    [Column("archived")] public bool Archived { get; set; }
    [Column("amount"), Precision(18, 2)] public decimal Amount { get; set; }
}
