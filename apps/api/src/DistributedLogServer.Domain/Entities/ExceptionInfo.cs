using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace DistributedLogServer.Domain.Entities;

public class ExceptionInfo
{
    [BsonElement("type")]
    public string Type { get; set; } = string.Empty;

    [BsonElement("message")]
    public string Message { get; set; } = string.Empty;

    [BsonElement("stackTrace")]
    public string? StackTrace { get; set; }

    [BsonElement("innerException")]
    public ExceptionInfo? InnerException { get; set; }
}
