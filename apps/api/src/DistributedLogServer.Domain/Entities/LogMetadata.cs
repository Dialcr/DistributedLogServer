using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace DistributedLogServer.Domain.Entities;

public class LogMetadata
{
    [BsonElement("key")]
    public string Key { get; set; } = string.Empty;

    [BsonElement("value")]
    public BsonValue Value { get; set; } = BsonNull.Value;
}
