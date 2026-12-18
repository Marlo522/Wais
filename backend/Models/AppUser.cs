using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Wais.Api.Models;

[Table("AspNetUsers")]
[Index(nameof(NormalizedEmail), IsUnique = true)]
public sealed class AppUser
{
    public required string Id { get; set; }
    [MaxLength(256)] public required string Email { get; set; }
    [MaxLength(256)] public required string NormalizedEmail { get; set; }
    public required string PasswordHash { get; set; }
    public long SessionVersion { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
}
