using DistributedLogServer.Domain.Entities;

namespace DistributedLogServer.Domain.Interfaces;

public interface ILogRepository
{
    Task<LogEntry?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task InsertAsync(LogEntry entry, CancellationToken cancellationToken = default);
    Task InsertManyAsync(IEnumerable<LogEntry> entries, CancellationToken cancellationToken = default);
    Task DeleteAsync(string id, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<LogEntry> Items, long TotalCount)> SearchAsync(
        string? application,
        Enums.LogLevel? level,
        string? machine,
        DateTime? from,
        DateTime? to,
        string? textSearch,
        string? correlationId,
        string? userId,
        int page,
        int pageSize,
        string? sortBy,
        bool sortDescending,
        CancellationToken cancellationToken = default);
}
