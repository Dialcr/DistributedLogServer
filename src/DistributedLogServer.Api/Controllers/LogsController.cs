using System.Net.Mime;
using Microsoft.AspNetCore.Mvc;
using DistributedLogServer.Application.DTOs;
using DistributedLogServer.Application.Services;





using DistributedLogServer.Domain.Interfaces;

namespace DistributedLogServer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces(MediaTypeNames.Application.Json)]
public class LogsController : ControllerBase
{
    private readonly LogService _logService;
    private readonly ILogGenerator _logGenerator;

    public LogsController(LogService logService, ILogGenerator logGenerator)
    {
        _logService = logService;
        _logGenerator = logGenerator;
    }

    /// <summary>
    /// Creates a new log entry.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(LogEntryResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateLog([FromBody] CreateLogEntryRequest request, CancellationToken cancellationToken)
    {
        var result = await _logService.CreateLogAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetLogById), new { id = result.Id }, result);
    }

    /// <summary>
    /// Bulk inserts multiple log entries.
    /// </summary>
    [HttpPost("bulk")]
    [ProducesResponseType(typeof(BulkInsertResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> BulkInsert([FromBody] BulkInsertRequest request, CancellationToken cancellationToken)
    {
        var result = await _logService.BulkInsertAsync(request, cancellationToken);
        return Ok(result);
    }

    /// <summary>
    /// Searches log entries with filtering, pagination, and sorting.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedLogResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> SearchLogs([FromQuery] SearchLogsRequest request, CancellationToken cancellationToken)
    {
        var result = await _logService.SearchAsync(request, cancellationToken);
        return Ok(result);
    }

    /// <summary>
    /// Gets a log entry by its ID.
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(LogEntryResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetLogById(string id, CancellationToken cancellationToken)
    {
        var result = await _logService.GetByIdAsync(id, cancellationToken);
        if (result is null) return NotFound();
        return Ok(result);
    }

    /// <summary>
    /// Deletes a log entry by its ID.
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteLog(string id, CancellationToken cancellationToken)
    {
        var deleted = await _logService.DeleteAsync(id, cancellationToken);
        if (!deleted) return NotFound();
        return NoContent();
    }

    /// <summary>
    /// Generates random log entries for testing.
    /// </summary>
    [HttpPost("generator/random")]
    [ProducesResponseType(typeof(BulkInsertResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> GenerateRandomLogs([FromQuery] int count = 100, CancellationToken cancellationToken = default)
    {
        if (count is < 1 or > 10000)
            return BadRequest(new ProblemDetails { Title = "Count must be between 1 and 10,000." });

        var logs = _logGenerator.GenerateRandomLogs(count);
        var bulkRequest = new BulkInsertRequest
        {
            Logs = logs.Select(l => new CreateLogEntryRequest
            {
                Application = l.Application,
                Env = l.Environment,
                Machine = l.Machine,
                Level = l.Level,
                Message = l.Message,
                Category = l.Category,
                Source = l.Source,
                UserId = l.UserId,
                CorrelationId = l.CorrelationId,
                RequestId = l.RequestId,
                Timestamp = l.Timestamp,
                DurationMs = l.DurationMs,
                Tags = l.Tags,
                Exception = l.Exception is null ? null : new ExceptionInfoDto
                {
                    Type = l.Exception.Type,
                    Message = l.Exception.Message,
                    StackTrace = l.Exception.StackTrace
                }
            }).ToList()
        };

        var result = await _logService.BulkInsertAsync(bulkRequest, cancellationToken);
        return Ok(result);
    }
}
