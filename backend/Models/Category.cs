using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Wais.Api.Models;

[Table("categories")]
public sealed class Category
{
    [Column("id")] public int Id { get; set; }
    [Column("user_id")] public required string UserId { get; set; }
    [Column("name"), MaxLength(50)] public required string Name { get; set; }
}
