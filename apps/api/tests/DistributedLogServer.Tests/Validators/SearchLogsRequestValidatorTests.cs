using FluentAssertions;
using DistributedLogServer.Application.DTOs;
using DistributedLogServer.Application.Validators;

namespace DistributedLogServer.Tests.Validators;

public class SearchLogsRequestValidatorTests
{
    private readonly SearchLogsRequestValidator _validator = new();

    [Fact]
    public void ValidRequest_ShouldPass()
    {
        var request = new SearchLogsRequest { Page = 1, PageSize = 50 };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Fact]
    public void ZeroPage_ShouldFail()
    {
        var request = new SearchLogsRequest { Page = 0, PageSize = 50 };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
    }

    [Fact]
    public void PageSizeZero_ShouldFail()
    {
        var request = new SearchLogsRequest { Page = 1, PageSize = 0 };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
    }

    [Fact]
    public void PageSizeExceedsMax_ShouldFail()
    {
        var request = new SearchLogsRequest { Page = 1, PageSize = 1001 };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
    }

    [Fact]
    public void ValidPageSizeRange_ShouldPass()
    {
        var request = new SearchLogsRequest { Page = 1, PageSize = 1000 };

        var result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }
}
