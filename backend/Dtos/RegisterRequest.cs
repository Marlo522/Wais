using System.ComponentModel.DataAnnotations;

namespace Wais.Api.Dtos;

/// <summary>Creates a Wais account with a name and email address.</summary>
public sealed record RegisterRequest(
    [Required] string FirstName,
    [Required] string LastName,
    [Required, EmailAddress, MaxLength(256)] string Email,
    [Required, MinLength(8)] string Password);

