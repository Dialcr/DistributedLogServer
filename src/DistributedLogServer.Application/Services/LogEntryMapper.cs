using DistributedLogServer.Domain.Entities;
using MongoDB.Bson;

namespace DistributedLogServer.Application.Services;

public static class LogEntryMapper
{
    public static LogEntry ToEntity(this DTOs.CreateLogEntryRequest request) => new()
    {
        Application = request.Application,
        Environment = request.Env,
        Machine = request.Machine,
        Level = request.Level,
        Message = request.Message,
        Category = request.Category,
        Source = request.Source,
        UserId = request.UserId,
        CorrelationId = request.CorrelationId,
        RequestId = request.RequestId,
        Timestamp = request.Timestamp ?? DateTime.UtcNow,
        DurationMs = request.DurationMs,
        Tags = request.Tags ?? [],
        Metadata = request.Metadata?.Select(m => new LogMetadata { Key = m.Key, Value = BsonValue.Create(m.Value?.ToString() ?? "") }).ToList() ?? [],
        Exception = request.Exception is null ? null : MapException(request.Exception)
    };

    private static ExceptionInfo MapException(DTOs.ExceptionInfoDto dto) => new()
    {
        Type = dto.Type,
        Message = dto.Message,
        StackTrace = dto.StackTrace,
        InnerException = dto.InnerException is null ? null : MapException(dto.InnerException)
    };
}
