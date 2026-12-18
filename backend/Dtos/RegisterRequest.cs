using System.ComponentModel.DataAnnotations;

using Wais.Api.Validation;

namespace Wais.Api.Dtos;

/// <summary>Creates a Wais account with a name and email address.</summary>
public sealed record RegisterRequest(
    [Required, MaxLength(100)] string FirstName,
    [Required, MaxLength(100)] string LastName,
    [Required, EmailAddress, MaxLength(256)] string Email,
    [Required, RegistrationPassword] string Password,
    [Required] string ConfirmPassword) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext context)
    {
        if (ConfirmPassword != Password)
            yield return new ValidationResult("Passwords must match.", [nameof(ConfirmPassword)]);
    }
}

