using MongoDB.Bson.Serialization.Attributes;

namespace DistributedLogServer.Domain.Entities;

[AttributeUsage(AttributeTargets.Class, Inherited = false)]
public class BsonCollectionAttribute(string collectionName) : Attribute
{
    public string CollectionName { get; } = collectionName;
}
