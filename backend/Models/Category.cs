using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Wais.Api.Models;

[Table("categories")]
[Index(nameof(Name), IsUnique = true)]
public sealed class Category
{
    [Column("id")] public int Id { get; set; }
    [Column("name"), MaxLength(50)] public required string Name { get; set; }
}
