using Microsoft.Extensions.Logging;
using DistributedLogServer.Application.DTOs;
using DistributedLogServer.Application.Validators;
using DistributedLogServer.Domain.Entities;
using DistributedLogServer.Domain.Interfaces;

namespace DistributedLogServer.Application.Services;

public class LogService
{
    private readonly ILogRepository _repository;
    private readonly ILogger<LogService> _logger;

    public LogService(ILogRepository repository, ILogger<LogService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<LogEntryResponse> CreateLogAsync(CreateLogEntryRequest request, CancellationToken cancellationToken = default)
    {
        var entry = request.ToEntity();
        await _repository.InsertAsync(entry, cancellationToken);
        _logger.LogInformation("Log entry created: {Id} for application {Application}", entry.Id, entry.Application);
        return LogEntryResponse.FromEntity(entry);
    }

    public async Task<BulkInsertResponse> BulkInsertAsync(BulkInsertRequest request, CancellationToken cancellationToken = default)
    {
        var entries = request.Logs.Select(r => r.ToEntity()).ToList();
        await _repository.InsertManyAsync(entries, cancellationToken);
        _logger.LogInformation("Bulk inserted {Count} log entries", entries.Count);
        return new BulkInsertResponse { InsertedCount = entries.Count };
    }

    public async Task<LogEntryResponse?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        var entry = await _repository.GetByIdAsync(id, cancellationToken);
        return entry is null ? null : LogEntryResponse.FromEntity(entry);
    }

    public async Task<bool> DeleteAsync(string id, CancellationToken cancellationToken = default)
    {
        var entry = await _repository.GetByIdAsync(id, cancellationToken);
        if (entry is null) return false;

        await _repository.DeleteAsync(id, cancellationToken);
        _logger.LogInformation("Log entry deleted: {Id}", id);
        return true;
    }

    public async Task<PagedLogResponse> SearchAsync(SearchLogsRequest request, CancellationToken cancellationToken = default)
    {
        var (items, totalCount) = await _repository.SearchAsync(
            request.Application,
            request.Level,
            request.Machine,
            request.From,
            request.To,
            request.TextSearch,
            request.CorrelationId,
            request.UserId,
            request.Page,
            request.PageSize,
            request.SortBy,
            request.SortDescending,
            cancellationToken);

        return new PagedLogResponse
        {
            Items = items.Select(LogEntryResponse.FromEntity).ToList(),
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize
        };
    }
}
