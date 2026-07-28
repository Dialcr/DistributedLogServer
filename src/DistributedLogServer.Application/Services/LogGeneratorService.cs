using DistributedLogServer.Domain.Entities;
using DistributedLogServer.Domain.Enums;
using DistributedLogServer.Domain.Interfaces;

namespace DistributedLogServer.Application.Services;

public class LogGeneratorService : ILogGenerator
{
    private static readonly Random Rng = new();

    private static readonly string[] Applications =
    [
        "BillingService", "InventoryService", "IdentityService",
        "OrderService", "PaymentService", "ShippingService",
        "NotificationService", "GatewayService", "AnalyticsService"
    ];

    private static readonly string[] Environments = ["Production", "Staging", "Development", "QA"];

    private static readonly string[] Machines =
    [
        "web-prod-01", "web-prod-02", "api-prod-01", "api-prod-02",
        "worker-prod-01", "db-prod-01", "cache-prod-01"
    ];

    private static readonly string[] Categories =
    [
        "HTTP", "Database", "Cache", "Messaging", "FileIO",
        "Authentication", "Authorization", "External", "Internal"
    ];

    private static readonly string[] Sources =
    [
        "Controller", "Service", "Repository", "Middleware",
        "Handler", "Filter", "Interceptor", "Scheduler"
    ];

    private static readonly string[] InfoMessages =
    [
        "Request processed successfully",
        "User authenticated",
        "Cache hit for key",
        "Database query executed",
        "Background job completed",
        "Health check passed",
        "Configuration reloaded",
        "Connection pool stats updated"
    ];

    private static readonly string[] WarningMessages =
    [
        "High memory usage detected",
        "Slow query detected (>500ms)",
        "Cache miss rate above threshold",
        "Connection pool near capacity",
        "Rate limit approaching for client",
        "Deprecated API endpoint called",
        "Retry attempt for external service"
    ];

    private static readonly string[] ErrorMessages =
    [
        "Failed to connect to database",
        "Timeout waiting for response",
        "Invalid request payload",
        "Authentication token expired",
        "External service unavailable",
        "File not found",
        "Serialization error",
        "Null reference in pipeline"
    ];

    private static readonly string[] CriticalMessages =
    [
        "Database connection pool exhausted",
        "Out of memory exception",
        "Disk space critical",
        "Service completely unresponsive",
        "Data corruption detected",
        "Security breach attempt detected"
    ];

    private static readonly string[] ExceptionTypes =
    [
        "System.InvalidOperationException",
        "System.NullReferenceException",
        "System.TimeoutException",
        "System.Net.Http.HttpRequestException",
        "System.IO.FileNotFoundException",
        "System.UnauthorizedAccessException",
        "MongoDB.Driver.MongoConnectionException",
        "StackExchange.Redis.RedisConnectionException"
    ];

    private static readonly string[] ExceptionMessages =
    {
        "Object reference not set to an instance of an object",
        "The operation has timed out",
        "Connection refused",
        "The process cannot access the file because it is being used by another process",
        "Access to the path is denied",
        "A timeout has occurred during this operation",
        "Unable to connect to the remote server",
        "No such host is known"
    };

    private static readonly string[] UserIds =
    [
        "user-001", "user-002", "user-003", "admin-001",
        "service-account-001", "service-account-002", "anonymous"
    ];

    private static readonly string[] Tags =
    [
        "performance", "security", "audit", "diagnostic",
        "integration", "deprecated", "experimental", "critical-path"
    ];

    public IReadOnlyList<LogEntry> GenerateRandomLogs(int count)
    {
        var logs = new List<LogEntry>(count);
        var now = DateTime.UtcNow;

        for (var i = 0; i < count; i++)
        {
            var level = GetRandomLevel();
            var timestamp = now.AddMinutes(-Rng.Next(0, 60 * 24 * 7));
            var app = Applications[Rng.Next(Applications.Length)];

            var entry = new LogEntry
            {
                Application = app,
                Environment = Environments[Rng.Next(Environments.Length)],
                Machine = Machines[Rng.Next(Machines.Length)],
                Level = level,
                Message = GetRandomMessage(level),
                Category = Categories[Rng.Next(Categories.Length)],
                Source = Sources[Rng.Next(Sources.Length)],
                UserId = Rng.NextDouble() > 0.2 ? UserIds[Rng.Next(UserIds.Length)] : null,
                CorrelationId = Rng.NextDouble() > 0.3 ? Guid.NewGuid().ToString("N") : null,
                RequestId = Rng.NextDouble() > 0.3 ? Guid.NewGuid().ToString("N") : null,
                Timestamp = timestamp,
                DurationMs = Rng.Next(1, 5000),
                Tags = Tags.Where(_ => Rng.NextDouble() > 0.7).Take(3).ToList(),
                Metadata =
                [
                    new LogMetadata { Key = "TraceId", Value = MongoDB.Bson.BsonValue.Create(Guid.NewGuid().ToString("N")) },
                    new LogMetadata { Key = "SpanId", Value = MongoDB.Bson.BsonValue.Create(Rng.Next(1000, 9999).ToString()) },
                    new LogMetadata { Key = "ServiceVersion", Value = MongoDB.Bson.BsonValue.Create($"{Rng.Next(1, 5)}.{Rng.Next(0, 20)}.{Rng.Next(0, 50)}") }
                ],
                Exception = Rng.NextDouble() > 0.85 ? GenerateRandomException() : null
            };

            logs.Add(entry);
        }

        return logs;
    }

    private static LogLevel GetRandomLevel()
    {
        var roll = Rng.NextDouble();
        return roll switch
        {
            < 0.1 => LogLevel.Trace,
            < 0.3 => LogLevel.Debug,
            < 0.6 => LogLevel.Information,
            < 0.8 => LogLevel.Warning,
            < 0.95 => LogLevel.Error,
            _ => LogLevel.Critical
        };
    }

    private static string GetRandomMessage(LogLevel level) => level switch
    {
        LogLevel.Trace => InfoMessages[Rng.Next(InfoMessages.Length)],
        LogLevel.Debug => InfoMessages[Rng.Next(InfoMessages.Length)],
        LogLevel.Information => InfoMessages[Rng.Next(InfoMessages.Length)],
        LogLevel.Warning => WarningMessages[Rng.Next(WarningMessages.Length)],
        LogLevel.Error => ErrorMessages[Rng.Next(ErrorMessages.Length)],
        LogLevel.Critical => CriticalMessages[Rng.Next(CriticalMessages.Length)],
        _ => "Unknown log level"
    };

    private static ExceptionInfo GenerateRandomException()
    {
        var idx = Rng.Next(ExceptionTypes.Length);
        return new ExceptionInfo
        {
            Type = ExceptionTypes[idx],
            Message = ExceptionMessages[idx],
            StackTrace = $"   at DistributedLogServer.Services.{Applications[Rng.Next(Applications.Length)]}.{Sources[Rng.Next(Sources.Length)]}() in /src/{Applications[Rng.Next(Applications.Length)]}/line {Rng.Next(10, 500)}",
            InnerException = Rng.NextDouble() > 0.6 ? new ExceptionInfo
            {
                Type = ExceptionTypes[Rng.Next(ExceptionTypes.Length)],
                Message = ExceptionMessages[Rng.Next(ExceptionMessages.Length)]
            } : null
        };
    }
}
