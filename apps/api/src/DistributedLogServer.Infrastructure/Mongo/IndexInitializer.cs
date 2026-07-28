using MongoDB.Driver;
using DistributedLogServer.Domain.Entities;
using DistributedLogServer.Domain.Interfaces;
using DistributedLogServer.Infrastructure.Mongo;

namespace DistributedLogServer.Infrastructure.Mongo;

public class IndexInitializer : IIndexInitializer
{
    private readonly IMongoDbContext _context;

    public IndexInitializer(IMongoDbContext context)
    {
        _context = context;
    }

    public async Task InitializeIndexesAsync(CancellationToken cancellationToken = default)
    {
        var collection = _context.GetCollection<LogEntry>("logs");

        var indexKeys = new[]
        {
            Builders<LogEntry>.IndexKeys.Descending(e => e.Timestamp),
            Builders<LogEntry>.IndexKeys.Ascending(e => e.Application),
            Builders<LogEntry>.IndexKeys.Ascending(e => e.Level),
            Builders<LogEntry>.IndexKeys.Ascending(e => e.Machine),
            Builders<LogEntry>.IndexKeys.Ascending(e => e.CorrelationId),
            Builders<LogEntry>.IndexKeys.Ascending(e => e.UserId),
            Builders<LogEntry>.IndexKeys.Combine(
                Builders<LogEntry>.IndexKeys.Ascending(e => e.Application),
                Builders<LogEntry>.IndexKeys.Descending(e => e.Timestamp)),
            Builders<LogEntry>.IndexKeys.Text(e => e.Message)
                .Text(e => e.Exception!.Message)
                .Text(e => e.Category),
        };

        foreach (var keys in indexKeys)
        {
            var model = new CreateIndexModel<LogEntry>(keys);
            await collection.Indexes.CreateOneAsync(model, cancellationToken: cancellationToken);
        }

        var ttlFilter = Builders<LogEntry>.Filter.Empty;
        var ttlIndexKeys = Builders<LogEntry>.IndexKeys.Ascending(e => e.Timestamp);
        var ttlModel = new CreateIndexModel<LogEntry>(
            ttlIndexKeys,
            new CreateIndexOptions
            {
                ExpireAfter = TimeSpan.FromDays(30),
                Name = "timestamp_ttl_30d"
            });

        await collection.Indexes.CreateOneAsync(ttlModel, cancellationToken: cancellationToken);
    }
}
