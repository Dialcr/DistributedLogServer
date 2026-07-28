using FluentAssertions;
using Moq;
using DistributedLogServer.Application.DTOs;
using DistributedLogServer.Application.Services;
using DistributedLogServer.Domain.Entities;
using DistributedLogServer.Domain.Enums;
using DistributedLogServer.Domain.Interfaces;

namespace DistributedLogServer.Tests.Services;

public class LogServiceTests
{
    private readonly Mock<ILogRepository> _repositoryMock = new();
    private readonly Mock<Microsoft.Extensions.Logging.ILogger<LogService>> _loggerMock = new();
    private readonly LogService _service;

    public LogServiceTests()
    {
        _service = new LogService(_repositoryMock.Object, _loggerMock.Object);
    }

    [Fact]
    public async Task CreateLogAsync_ShouldCallInsertAndReturnResponse()
    {
        var request = new CreateLogEntryRequest
        {
            Application = "TestApp",
            Message = "Test message"
        };

        _repositoryMock
            .Setup(r => r.InsertAsync(It.IsAny<LogEntry>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var result = await _service.CreateLogAsync(request);

        result.Should().NotBeNull();
        result.Application.Should().Be("TestApp");
        result.Message.Should().Be("Test message");
        _repositoryMock.Verify(r => r.InsertAsync(It.IsAny<LogEntry>(), It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetByIdAsync_ExistingId_ShouldReturnLog()
    {
        var entry = new LogEntry
        {
            Id = "test-id",
            Application = "App",
            Message = "Message",
            Timestamp = DateTime.UtcNow,
            Level = LogLevel.Information
        };

        _repositoryMock
            .Setup(r => r.GetByIdAsync("test-id", It.IsAny<CancellationToken>()))
            .ReturnsAsync(entry);

        var result = await _service.GetByIdAsync("test-id");

        result.Should().NotBeNull();
        result!.Id.Should().Be("test-id");
    }

    [Fact]
    public async Task GetByIdAsync_NonExistingId_ShouldReturnNull()
    {
        _repositoryMock
            .Setup(r => r.GetByIdAsync("nonexistent", It.IsAny<CancellationToken>()))
            .ReturnsAsync((LogEntry?)null);

        var result = await _service.GetByIdAsync("nonexistent");

        result.Should().BeNull();
    }

    [Fact]
    public async Task DeleteAsync_ExistingId_ShouldReturnTrue()
    {
        var entry = new LogEntry
        {
            Id = "test-id",
            Application = "App",
            Message = "Message",
            Timestamp = DateTime.UtcNow,
            Level = LogLevel.Information
        };

        _repositoryMock
            .Setup(r => r.GetByIdAsync("test-id", It.IsAny<CancellationToken>()))
            .ReturnsAsync(entry);
        _repositoryMock
            .Setup(r => r.DeleteAsync("test-id", It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var result = await _service.DeleteAsync("test-id");

        result.Should().BeTrue();
    }

    [Fact]
    public async Task DeleteAsync_NonExistingId_ShouldReturnFalse()
    {
        _repositoryMock
            .Setup(r => r.GetByIdAsync("nonexistent", It.IsAny<CancellationToken>()))
            .ReturnsAsync((LogEntry?)null);

        var result = await _service.DeleteAsync("nonexistent");

        result.Should().BeFalse();
    }

    [Fact]
    public async Task BulkInsertAsync_ShouldReturnInsertedCount()
    {
        var request = new BulkInsertRequest
        {
            Logs =
            [
                new CreateLogEntryRequest { Application = "App1", Message = "Msg1" },
                new CreateLogEntryRequest { Application = "App2", Message = "Msg2" }
            ]
        };

        _repositoryMock
            .Setup(r => r.InsertManyAsync(It.IsAny<IEnumerable<LogEntry>>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var result = await _service.BulkInsertAsync(request);

        result.InsertedCount.Should().Be(2);
    }

    [Fact]
    public async Task SearchAsync_ShouldReturnPagedResults()
    {
        var entries = new List<LogEntry>
        {
            new() { Id = "1", Application = "App", Message = "Msg", Timestamp = DateTime.UtcNow, Level = LogLevel.Information }
        };

        _repositoryMock
            .Setup(r => r.SearchAsync(
                It.IsAny<string?>(), It.IsAny<LogLevel?>(), It.IsAny<string?>(),
                It.IsAny<DateTime?>(), It.IsAny<DateTime?>(), It.IsAny<string?>(),
                It.IsAny<string?>(), It.IsAny<string?>(),
                It.IsAny<int>(), It.IsAny<int>(),
                It.IsAny<string?>(), It.IsAny<bool>(),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((entries, 1L));

        var request = new SearchLogsRequest { Page = 1, PageSize = 10 };
        var result = await _service.SearchAsync(request);

        result.Items.Should().HaveCount(1);
        result.TotalCount.Should().Be(1);
    }
}
