namespace DistributedLogServer.Domain.Interfaces;

public interface IIndexInitializer
{
    Task InitializeIndexesAsync(CancellationToken cancellationToken = default);
}
