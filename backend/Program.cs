using Wais.Api.Extensions;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.OpenApi;
using Wais.Api.Models;
using Wais.Api.Services;
using Wais.Api.Data;

var builder = WebApplication.CreateBuilder(args);
const string csrfHeader = "X-CSRF-Token";
builder.Services.AddAuthRateLimiting();
builder.Services.AddDbContext<AppDb>(options => options.UseNpgsql(
    builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("Set ConnectionStrings:DefaultConnection for the Wais database.")));
builder.Services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("postgres");
builder.Services.AddControllersWithViews(options => options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));
var cookieSecurity = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = csrfHeader;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = cookieSecurity;
});
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IExpenseService, ExpenseService>();
builder.Services.AddScoped<IPasswordHasher<AppUser>, PasswordHasher<AppUser>>();
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "Wais.Session";
        options.ExpireTimeSpan = TimeSpan.FromDays(14);
        options.SlidingExpiration = true;
        options.Events.OnValidatePrincipal = Wais.Api.Extensions.SessionExtensions.ValidateSessionAsync;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = cookieSecurity;
    });
builder.Services.AddAuthorization();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi(options => options.AddOperationTransformer((operation, context, _) =>
{
    if (context.Description.HttpMethod is "POST" or "PUT" or "PATCH" or "DELETE")
    {
        operation.Parameters ??= [];
        operation.Parameters.Add(new OpenApiParameter
        {
            Name = csrfHeader,
            In = ParameterLocation.Header,
            Required = true,
            Description = "Fetch a request token from /api/auth/csrf using the current cookie session.",
            Schema = new OpenApiSchema { Type = JsonSchemaType.String }
        });
    }
    return Task.CompletedTask;
}));

var app = builder.Build();
// Render terminates TLS. Accept the original client address only from our Worker.
var proxySecret = builder.Configuration["WAIS_PROXY_SECRET"];
if (!string.IsNullOrEmpty(proxySecret))
{
    app.Use(async (context, next) =>
    {
        if (context.Request.Path == "/api/health")
        {
            await next();
            return;
        }
        if (!string.Equals(context.Request.Headers["X-Wais-Proxy"].ToString(), proxySecret, StringComparison.Ordinal))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }
        context.Request.Headers.Remove("X-Wais-Proxy");
        context.Request.Scheme = "https";
        if (System.Net.IPAddress.TryParse(context.Request.Headers["X-Wais-Client"].ToString(), out var address))
            context.Connection.RemoteIpAddress = address;
        await next();
    });
}
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

app.MapHealthChecks("/api/health", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/api/health/database");
app.Run();

