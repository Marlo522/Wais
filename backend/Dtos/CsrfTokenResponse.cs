namespace Wais.Api.Dtos;

/// <summary>The request token to send in the X-CSRF-Token header with a state-changing request.</summary>
public sealed record CsrfTokenResponse(string RequestToken);
