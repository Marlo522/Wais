using System.ComponentModel.DataAnnotations;

namespace Wais.Api.Dtos;

/// <summary>Signs in with an existing account.</summary>
public sealed record LoginRequest(
    [Required, EmailAddress, MaxLength(256)] string Email,
    [Required] string Password);

