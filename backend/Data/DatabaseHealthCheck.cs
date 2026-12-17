using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Wais.Api.Data;

internal sealed class DatabaseHealthCheck(AppDb db) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken token)
    {
        return await db.Database.CanConnectAsync(token)
            ? HealthCheckResult.Healthy()
            : HealthCheckResult.Unhealthy("Database connection unavailable.");
    }
}

