using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Wais.Api.Validation;

namespace Wais.Api.Dtos;

[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record UpdateProfileRequest(
    [Required, MaxLength(100)] string FirstName,
    [Required, MaxLength(100)] string LastName,
    [Required, EmailAddress, MaxLength(256)] string Email,
    [Required] string CurrentPassword,
    [RegistrationPassword] string? NewPassword,
    string? ConfirmPassword) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext context)
    {
        if (NewPassword != ConfirmPassword)
            yield return new ValidationResult("Passwords must match.", [nameof(ConfirmPassword)]);
    }
}
