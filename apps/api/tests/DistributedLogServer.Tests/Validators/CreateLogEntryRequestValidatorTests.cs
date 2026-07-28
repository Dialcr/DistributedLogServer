using FluentAssertions;
using DistributedLogServer.Application.DTOs;
using DistributedLogServer.Application.Validators;
using DistributedLogServer.Domain.Enums;

namespace DistributedLogServer.Tests.Validators;

public class CreateLogEntryRequestValidatorTests
{
    private readonly CreateLogEntryRequestValidator _validator = new();

    [Fact]
    public void ValidRequest_ShouldPass()
    {
        var request = new CreateLogEntryRequest
        {
            Application = "TestApp",
            Message = "Test message"
        };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Fact]
    public void EmptyApplication_ShouldFail()
    {
        var request = new CreateLogEntryRequest
        {
            Application = string.Empty,
            Message = "Test message"
        };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateLogEntryRequest.Application));
    }

    [Fact]
    public void NullApplication_ShouldFail()
    {
        var request = new CreateLogEntryRequest
        {
            Application = null!,
            Message = "Test message"
        };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
    }

    [Fact]
    public void EmptyMessage_ShouldFail()
    {
        var request = new CreateLogEntryRequest
        {
            Application = "TestApp",
            Message = string.Empty
        };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateLogEntryRequest.Message));
    }

    [Fact]
    public void FutureTimestamp_ShouldFail()
    {
        var request = new CreateLogEntryRequest
        {
            Application = "TestApp",
            Message = "Test message",
            Timestamp = DateTime.UtcNow.AddDays(10)
        };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateLogEntryRequest.Timestamp));
    }
}
