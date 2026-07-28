using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using DistributedLogServer.Domain.Enums;

namespace DistributedLogServer.Domain.Entities;

[BsonCollection("logs")]
public class LogEntry
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("application")]
    public string Application { get; set; } = string.Empty;

    [BsonElement("environment")]
    public string Environment { get; set; } = string.Empty;

    [BsonElement("machine")]
    public string Machine { get; set; } = string.Empty;

    [BsonElement("level")]
    public LogLevel Level { get; set; }

    [BsonElement("message")]
    public string Message { get; set; } = string.Empty;

    [BsonElement("category")]
    public string? Category { get; set; }

    [BsonElement("source")]
    public string? Source { get; set; }

    [BsonElement("userId")]
    public string? UserId { get; set; }

    [BsonElement("correlationId")]
    public string? CorrelationId { get; set; }

    [BsonElement("requestId")]
    public string? RequestId { get; set; }

    [BsonElement("timestamp")]
    public DateTime Timestamp { get; set; }

    [BsonElement("durationMs")]
    public long? DurationMs { get; set; }

    [BsonElement("tags")]
    public List<string> Tags { get; set; } = [];

    [BsonElement("metadata")]
    public List<LogMetadata> Metadata { get; set; } = [];

    [BsonElement("exception")]
    public ExceptionInfo? Exception { get; set; }
}
