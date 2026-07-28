using DistributedLogServer.Domain.Entities;

namespace DistributedLogServer.Domain.Interfaces;

public interface IStatisticsService
{
    Task<IReadOnlyList<object>> GetErrorsPerDayAsync(DateTime? from, DateTime? to, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<object>> GetTopApplicationsAsync(int limit, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<object>> GetErrorsByLevelAsync(DateTime? from, DateTime? to, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<object>> GetTopMachinesAsync(int limit, CancellationToken cancellationToken = default);
}
