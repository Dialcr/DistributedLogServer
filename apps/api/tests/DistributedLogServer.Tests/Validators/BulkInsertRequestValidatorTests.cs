using FluentAssertions;
using DistributedLogServer.Application.DTOs;
using DistributedLogServer.Application.Validators;

namespace DistributedLogServer.Tests.Validators;

public class BulkInsertRequestValidatorTests
{
    private readonly BulkInsertRequestValidator _validator = new();

    [Fact]
    public void ValidBulkRequest_ShouldPass()
    {
        var request = new BulkInsertRequest
        {
            Logs =
            [
                new CreateLogEntryRequest { Application = "App1", Message = "Message1" },
                new CreateLogEntryRequest { Application = "App2", Message = "Message2" }
            ]
        };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Fact]
    public void EmptyLogs_ShouldFail()
    {
        var request = new BulkInsertRequest { Logs = [] };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
    }

    [Fact]
    public void ExceedsMaxCount_ShouldFail()
    {
        var request = new BulkInsertRequest
        {
            Logs = Enumerable.Range(0, 10001)
                .Select(i => new CreateLogEntryRequest { Application = $"App{i}", Message = $"Msg{i}" })
                .ToList()
        };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
    }
}
