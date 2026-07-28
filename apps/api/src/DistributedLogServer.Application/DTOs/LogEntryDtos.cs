using DistributedLogServer.Domain.Entities;
using DistributedLogServer.Domain.Enums;

namespace DistributedLogServer.Application.DTOs;

public record CreateLogEntryRequest
{
    public required string Application { get; init; }
    public string Env { get; init; } = "Production";
    public string Machine { get; init; } = System.Environment.MachineName;
    public LogLevel Level { get; init; } = LogLevel.Information;
    public required string Message { get; init; }
    public string? Category { get; init; }
    public string? Source { get; init; }
    public string? UserId { get; init; }
    public string? CorrelationId { get; init; }
    public string? RequestId { get; init; }
    public DateTime? Timestamp { get; init; }
    public long? DurationMs { get; init; }
    public List<string>? Tags { get; init; }
    public List<MetadataEntry>? Metadata { get; init; }
    public ExceptionInfoDto? Exception { get; init; }
}

public record MetadataEntry
{
    public required string Key { get; init; }
    public object? Value { get; init; }
}

public record ExceptionInfoDto
{
    public string Type { get; init; } = string.Empty;
    public string Message { get; init; } = string.Empty;
    public string? StackTrace { get; init; }
    public ExceptionInfoDto? InnerException { get; init; }
}

public record LogEntryResponse
{
    public string Id { get; init; } = string.Empty;
    public string Application { get; init; } = string.Empty;
    public string Environment { get; init; } = string.Empty;
    public string Machine { get; init; } = string.Empty;
    public LogLevel Level { get; init; }
    public string Message { get; init; } = string.Empty;
    public string? Category { get; init; }
    public string? Source { get; init; }
    public string? UserId { get; init; }
    public string? CorrelationId { get; init; }
    public string? RequestId { get; init; }
    public DateTime Timestamp { get; init; }
    public long? DurationMs { get; init; }
    public List<string> Tags { get; init; } = [];
    public List<MetadataEntry> Metadata { get; init; } = [];
    public ExceptionInfoDto? Exception { get; init; }

    public static LogEntryResponse FromEntity(LogEntry entry) => new()
    {
        Id = entry.Id,
        Application = entry.Application,
        Environment = entry.Environment,
        Machine = entry.Machine,
        Level = entry.Level,
        Message = entry.Message,
        Category = entry.Category,
        Source = entry.Source,
        UserId = entry.UserId,
        CorrelationId = entry.CorrelationId,
        RequestId = entry.RequestId,
        Timestamp = entry.Timestamp,
        DurationMs = entry.DurationMs,
        Tags = entry.Tags,
        Metadata = entry.Metadata.Select(m => new MetadataEntry { Key = m.Key, Value = m.Value }).ToList(),
        Exception = entry.Exception is null ? null : MapException(entry.Exception)
    };

    private static ExceptionInfoDto MapException(ExceptionInfo ex) => new()
    {
        Type = ex.Type,
        Message = ex.Message,
        StackTrace = ex.StackTrace,
        InnerException = ex.InnerException is null ? null : MapException(ex.InnerException)
    };
}

public record SearchLogsRequest
{
    public string? Application { get; init; }
    public LogLevel? Level { get; init; }
    public string? Machine { get; init; }
    public DateTime? From { get; init; }
    public DateTime? To { get; init; }
    public string? TextSearch { get; init; }
    public string? CorrelationId { get; init; }
    public string? UserId { get; init; }
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 50;
    public string? SortBy { get; init; }
    public bool SortDescending { get; init; } = true;
}

public record PagedLogResponse
{
    public IReadOnlyList<LogEntryResponse> Items { get; init; } = [];
    public long TotalCount { get; init; }
    public int Page { get; init; }
    public int PageSize { get; init; }
    public int TotalPages => (int)Math.Ceiling((double)TotalCount / PageSize);
}

public record BulkInsertRequest
{
    public required List<CreateLogEntryRequest> Logs { get; init; }
}

public record BulkInsertResponse
{
    public int InsertedCount { get; init; }
}

public record RandomLogsRequest
{
    public int Count { get; init; } = 100;
}
