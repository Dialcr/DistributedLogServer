using DistributedLogServer.Domain.Entities;

namespace DistributedLogServer.Domain.Interfaces;

public interface ILogGenerator
{
    IReadOnlyList<LogEntry> GenerateRandomLogs(int count);
}
