namespace Wais.Api.Dtos;

/// <summary>The signed-in user's display name.</summary>
public sealed record MeResponse(string DisplayName, string FirstName, string LastName, string Email);
