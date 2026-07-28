using System.Net.Mime;
using Microsoft.AspNetCore.Mvc;
using DistributedLogServer.Domain.Interfaces;

namespace DistributedLogServer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces(MediaTypeNames.Application.Json)]
public class StatisticsController : ControllerBase
{
    private readonly IStatisticsService _statisticsService;

    public StatisticsController(IStatisticsService statisticsService)
    {
        _statisticsService = statisticsService;
    }

    /// <summary>
    /// Gets error counts per day for a given date range.
    /// </summary>
    [HttpGet("errors-per-day")]
    [ProducesResponseType(typeof(object[]), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetErrorsPerDay(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        CancellationToken cancellationToken)
    {
        var result = await _statisticsService.GetErrorsPerDayAsync(from, to, cancellationToken);
        return Ok(result);
    }

    /// <summary>
    /// Gets top applications by log count.
    /// </summary>
    [HttpGet("top-applications")]
    [ProducesResponseType(typeof(object[]), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetTopApplications(
        [FromQuery] int limit = 10,
        CancellationToken cancellationToken = default)
    {
        var result = await _statisticsService.GetTopApplicationsAsync(limit, cancellationToken);
        return Ok(result);
    }

    /// <summary>
    /// Gets error distribution by log level.
    /// </summary>
    [HttpGet("errors-by-level")]
    [ProducesResponseType(typeof(object[]), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetErrorsByLevel(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        CancellationToken cancellationToken)
    {
        var result = await _statisticsService.GetErrorsByLevelAsync(from, to, cancellationToken);
        return Ok(result);
    }

    /// <summary>
    /// Gets top machines by log count.
    /// </summary>
    [HttpGet("top-machines")]
    [ProducesResponseType(typeof(object[]), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetTopMachines(
        [FromQuery] int limit = 10,
        CancellationToken cancellationToken = default)
    {
        var result = await _statisticsService.GetTopMachinesAsync(limit, cancellationToken);
        return Ok(result);
    }
}
