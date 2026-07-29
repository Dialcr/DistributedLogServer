using MongoDB.Bson;
using MongoDB.Driver;
using DistributedLogServer.Domain.Entities;
using DistributedLogServer.Domain.Interfaces;
using DistributedLogServer.Domain.Enums;
using DistributedLogServer.Infrastructure.Mongo;

namespace DistributedLogServer.Infrastructure.Repositories;

public class StatisticsService : IStatisticsService
{
    private readonly IMongoDbContext _context;

    public StatisticsService(IMongoDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<object>> GetErrorsPerDayAsync(DateTime? from, DateTime? to, CancellationToken cancellationToken = default)
    {
        var collection = _context.GetCollection<LogEntry>("logs");

        var startDate = from ?? DateTime.UtcNow.AddDays(-30);
        var endDate = to ?? DateTime.UtcNow;

        var pipeline = new[]
        {
            new BsonDocument("$match", new BsonDocument
            {
                { "level", new BsonDocument("$in", new BsonArray { (int)LogLevel.Error, (int)LogLevel.Critical }) },
                { "timestamp", new BsonDocument
                {
                    { "$gte", startDate },
                    { "$lte", endDate }
                }}
            }),
            new BsonDocument("$group", new BsonDocument
            {
                { "_id", new BsonDocument("$dateToString", new BsonDocument
                {
                    { "format", "%Y-%m-%d" },
                    { "date", "$timestamp" }
                })},
                { "count", new BsonDocument("$sum", 1) }
            }),
            new BsonDocument("$sort", new BsonDocument("_id", 1))
        };

        var cursor = await collection.AggregateAsync<BsonDocument>(pipeline, cancellationToken: cancellationToken);
        var result = new List<BsonDocument>();
        await cursor.ForEachAsync(doc => result.Add(doc), cancellationToken);

        return result.Select(d => (object)new
        {
            Date = d["_id"].AsString,
            Count = d["count"].AsInt32
        }).ToList();
    }

    public async Task<IReadOnlyList<object>> GetTopApplicationsAsync(int limit, CancellationToken cancellationToken = default)
    {
        var collection = _context.GetCollection<LogEntry>("logs");

        var pipeline = new[]
        {
            new BsonDocument("$group", new BsonDocument
            {
                { "_id", "$application" },
                { "count", new BsonDocument("$sum", 1) },
                { "errorCount", new BsonDocument("$sum", new BsonDocument("$cond", new BsonArray
                {
                    new BsonDocument("$in", new BsonArray { "$level", new BsonArray { (int)LogLevel.Error, (int)LogLevel.Critical } }),
                    1,
                    0
                }))},
                { "lastLog", new BsonDocument("$max", "$timestamp") }
            }),
            new BsonDocument("$sort", new BsonDocument("count", -1)),
            new BsonDocument("$limit", limit)
        };

        var cursor = await collection.AggregateAsync<BsonDocument>(pipeline, cancellationToken: cancellationToken);
        var result = new List<BsonDocument>();
        await cursor.ForEachAsync(doc => result.Add(doc), cancellationToken);

        return result.Select(d => (object)new
        {
            Application = d["_id"].AsString,
            TotalCount = d["count"].AsInt32,
            ErrorCount = d["errorCount"].AsInt32,
            LastLog = d["lastLog"].ToUniversalTime()
        }).ToList();
    }

    public async Task<IReadOnlyList<object>> GetErrorsByLevelAsync(DateTime? from, DateTime? to, CancellationToken cancellationToken = default)
    {
        var collection = _context.GetCollection<LogEntry>("logs");

        var startDate = from ?? DateTime.UtcNow.AddDays(-30);
        var endDate = to ?? DateTime.UtcNow;

        var pipeline = new[]
        {
            new BsonDocument("$match", new BsonDocument
            {
                { "level", new BsonDocument("$in", new BsonArray { (int)LogLevel.Error, (int)LogLevel.Critical }) },
                { "timestamp", new BsonDocument
                {
                    { "$gte", startDate },
                    { "$lte", endDate }
                }}
            }),
            new BsonDocument("$group", new BsonDocument
            {
                { "_id", "$level" },
                { "count", new BsonDocument("$sum", 1) }
            }),
            new BsonDocument("$sort", new BsonDocument("count", -1))
        };

        var cursor = await collection.AggregateAsync<BsonDocument>(pipeline, cancellationToken: cancellationToken);
        var result = new List<BsonDocument>();
        await cursor.ForEachAsync(doc => result.Add(doc), cancellationToken);

        return result.Select(d => (object)new
        {
            Level = ((LogLevel)d["_id"].AsInt32).ToString(),
            Count = d["count"].AsInt32
        }).ToList();
    }

    public async Task<IReadOnlyList<object>> GetTopMachinesAsync(int limit, CancellationToken cancellationToken = default)
    {
        var collection = _context.GetCollection<LogEntry>("logs");

        var pipeline = new[]
        {
            new BsonDocument("$group", new BsonDocument
            {
                { "_id", "$machine" },
                { "totalLogs", new BsonDocument("$sum", 1) },
                { "errorCount", new BsonDocument("$sum", new BsonDocument("$cond", new BsonArray
                {
                    new BsonDocument("$in", new BsonArray { "$level", new BsonArray { (int)LogLevel.Error, (int)LogLevel.Critical } }),
                    1,
                    0
                }))},
                { "applications", new BsonDocument("$addToSet", "$application") }
            }),
            new BsonDocument("$sort", new BsonDocument("totalLogs", -1)),
            new BsonDocument("$limit", limit)
        };

        var cursor = await collection.AggregateAsync<BsonDocument>(pipeline, cancellationToken: cancellationToken);
        var result = new List<BsonDocument>();
        await cursor.ForEachAsync(doc => result.Add(doc), cancellationToken);

        return result.Select(d => (object)new
        {
            Machine = d["_id"].AsString,
            TotalLogs = d["totalLogs"].AsInt32,
            ErrorCount = d["errorCount"].AsInt32,
            Applications = d["applications"].AsBsonArray.Select(v => v.AsString).ToList()
        }).ToList();
    }
}
