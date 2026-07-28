using FluentAssertions;
using DistributedLogServer.Application.Services;
using DistributedLogServer.Domain.Enums;

namespace DistributedLogServer.Tests.Services;

public class LogGeneratorServiceTests
{
    private readonly LogGeneratorService _generator = new();

    [Fact]
    public void GenerateRandomLogs_ShouldReturnRequestedCount()
    {
        var logs = _generator.GenerateRandomLogs(50);

        logs.Should().HaveCount(50);
    }

    [Fact]
    public void GenerateRandomLogs_ShouldHaveAllRequiredFields()
    {
        var logs = _generator.GenerateRandomLogs(10);

        foreach (var log in logs)
        {
            log.Application.Should().NotBeNullOrWhiteSpace();
            log.Message.Should().NotBeNullOrWhiteSpace();
            log.Timestamp.Should().BeAfter(DateTime.MinValue);
            Enum.IsDefined(typeof(LogLevel), log.Level).Should().BeTrue();
            log.Environment.Should().NotBeNullOrWhiteSpace();
            log.Machine.Should().NotBeNullOrWhiteSpace();
        }
    }

    [Fact]
    public void GenerateRandomLogs_ShouldGenerateUniqueContent()
    {
        var logs = _generator.GenerateRandomLogs(100).ToList();

        var distinctMessages = logs.Select(l => $"{l.Application}-{l.Message}-{l.Timestamp.Ticks}").Distinct();
        distinctMessages.Should().HaveCount(100);
    }

    [Fact]
    public void GenerateRandomLogs_ConsistentlyGeneratesExceptions()
    {
        var allLogs = _generator.GenerateRandomLogs(500);

        var withExceptions = allLogs.Count(l => l.Exception is not null);
        withExceptions.Should().BeGreaterThan(0);
    }

    [Fact]
    public void GenerateRandomLogs_ShouldPopulateMetadata()
    {
        var logs = _generator.GenerateRandomLogs(10);

        foreach (var log in logs)
        {
            log.Metadata.Should().NotBeEmpty();
        }
    }
}
