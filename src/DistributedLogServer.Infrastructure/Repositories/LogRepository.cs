using MongoDB.Driver;
using DistributedLogServer.Domain.Entities;
using DistributedLogServer.Domain.Enums;
using DistributedLogServer.Domain.Interfaces;

namespace DistributedLogServer.Infrastructure.Repositories;

public class LogRepository : ILogRepository
{
    private readonly Mongo.IMongoDbContext _context;
    private readonly IMongoCollection<LogEntry> _collection;

    public LogRepository(Mongo.IMongoDbContext context)
    {
        _context = context;
        var attr = (BsonCollectionAttribute)Attribute.GetCustomAttribute(typeof(LogEntry), typeof(BsonCollectionAttribute))!;
        _collection = context.GetCollection<LogEntry>(attr.CollectionName);
    }

    public async Task<LogEntry?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        var filter = Builders<LogEntry>.Filter.Eq(e => e.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync(cancellationToken);
    }

    public async Task InsertAsync(LogEntry entry, CancellationToken cancellationToken = default)
    {
        await _collection.InsertOneAsync(entry, cancellationToken: cancellationToken);
    }

    public async Task InsertManyAsync(IEnumerable<LogEntry> entries, CancellationToken cancellationToken = default)
    {
        await _collection.InsertManyAsync(entries, cancellationToken: cancellationToken);
    }

    public async Task DeleteAsync(string id, CancellationToken cancellationToken = default)
    {
        var filter = Builders<LogEntry>.Filter.Eq(e => e.Id, id);
        await _collection.DeleteOneAsync(filter, cancellationToken);
    }

    public async Task<(IReadOnlyList<LogEntry> Items, long TotalCount)> SearchAsync(
        string? application,
        LogLevel? level,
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
        CancellationToken cancellationToken = default)
    {
        var filters = new List<FilterDefinition<LogEntry>>();

        if (!string.IsNullOrEmpty(application))
            filters.Add(Builders<LogEntry>.Filter.Eq(e => e.Application, application));

        if (level.HasValue)
            filters.Add(Builders<LogEntry>.Filter.Eq(e => e.Level, level.Value));

        if (!string.IsNullOrEmpty(machine))
            filters.Add(Builders<LogEntry>.Filter.Eq(e => e.Machine, machine));

        if (from.HasValue)
            filters.Add(Builders<LogEntry>.Filter.Gte(e => e.Timestamp, from.Value));

        if (to.HasValue)
            filters.Add(Builders<LogEntry>.Filter.Lte(e => e.Timestamp, to.Value));

        if (!string.IsNullOrEmpty(correlationId))
            filters.Add(Builders<LogEntry>.Filter.Eq(e => e.CorrelationId, correlationId));

        if (!string.IsNullOrEmpty(userId))
            filters.Add(Builders<LogEntry>.Filter.Eq(e => e.UserId, userId));

        if (!string.IsNullOrEmpty(textSearch))
        {
            var textFilter = Builders<LogEntry>.Filter.Text(textSearch);
            filters.Add(textFilter);
        }

        var combinedFilter = filters.Count > 0
            ? Builders<LogEntry>.Filter.And(filters)
            : FilterDefinition<LogEntry>.Empty;

        var totalCount = await _collection.CountDocumentsAsync(combinedFilter, cancellationToken: cancellationToken);

        var sortDefinition = sortBy?.ToLowerInvariant() switch
        {
            "application" => sortDescending
                ? Builders<LogEntry>.Sort.Descending(e => e.Application)
                : Builders<LogEntry>.Sort.Ascending(e => e.Application),
            "level" => sortDescending
                ? Builders<LogEntry>.Sort.Descending(e => e.Level)
                : Builders<LogEntry>.Sort.Ascending(e => e.Level),
            "machine" => sortDescending
                ? Builders<LogEntry>.Sort.Descending(e => e.Machine)
                : Builders<LogEntry>.Sort.Ascending(e => e.Machine),
            _ => sortDescending
                ? Builders<LogEntry>.Sort.Descending(e => e.Timestamp)
                : Builders<LogEntry>.Sort.Ascending(e => e.Timestamp)
        };

        var skip = (page - 1) * pageSize;

        var items = await _collection
            .Find(combinedFilter)
            .Sort(sortDefinition)
            .Skip(skip)
            .Limit(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }
}
