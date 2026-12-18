using System.ComponentModel.DataAnnotations;
using System.Text;
using Wais.Api.Dtos;

namespace Wais.Api.Validation;

internal sealed class RegistrationPasswordAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext context)
    {
        if (value is not string password)
            return ValidationResult.Success; // Required handles missing values.

        var characters = password.EnumerateRunes();
        if (characters.Count() is < 8 or > 128)
            return new ValidationResult("Use a password between 8 and 128 characters.");

        if (!characters.Any(Rune.IsUpper) || !characters.Any(Rune.IsLower) ||
            !characters.Any(Rune.IsDigit) || !characters.Any(c => Rune.IsPunctuation(c) || Rune.IsSymbol(c)))
            return new ValidationResult("Include an uppercase letter, a lowercase letter, a number, and a special character.");

        var candidate = password.Trim();
        var email = context.ObjectInstance switch
        {
            RegisterRequest registration => registration.Email,
            UpdateProfileRequest update => update.Email,
            _ => throw new InvalidOperationException("Unsupported password validation context.")
        };
        if (string.Equals(candidate, email?.Trim(), StringComparison.OrdinalIgnoreCase) ||
            string.Equals(candidate, email?.Split('@')[0].Trim(), StringComparison.OrdinalIgnoreCase))
            return new ValidationResult("Choose a password different from your email address and email username.");

        return ValidationResult.Success;
    }
}
