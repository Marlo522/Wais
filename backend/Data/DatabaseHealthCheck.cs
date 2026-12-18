using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Wais.Api.Data;

internal sealed class DatabaseHealthCheck(AppDb db) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken token)
    {
        // Read zero rows to verify the mapped tables and columns even on an empty database.
        await db.Users.Take(0).ToListAsync(token);
        await db.Categories.Take(0).ToListAsync(token);
        await db.Expenses.Take(0).ToListAsync(token);
        return HealthCheckResult.Healthy();
    }
}
