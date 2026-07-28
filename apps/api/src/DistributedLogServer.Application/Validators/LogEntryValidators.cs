using FluentValidation;
using DistributedLogServer.Application.DTOs;
using DistributedLogServer.Domain.Enums;

namespace DistributedLogServer.Application.Validators;

public class CreateLogEntryRequestValidator : AbstractValidator<CreateLogEntryRequest>
{
    public CreateLogEntryRequestValidator()
    {
        RuleFor(x => x.Application)
            .NotEmpty()
            .WithMessage("Application is required.");

        RuleFor(x => x.Message)
            .NotEmpty()
            .WithMessage("Message is required.");

        RuleFor(x => x.Timestamp)
            .LessThanOrEqualTo(DateTime.UtcNow.AddDays(1))
            .WithMessage("Timestamp cannot be in the far future.");

        RuleFor(x => x.Level)
            .IsInEnum()
            .WithMessage("Level must be a valid LogLevel value.");

        RuleFor(x => x.Env)
            .NotEmpty()
            .WithMessage("Environment is required.");
    }
}

public class BulkInsertRequestValidator : AbstractValidator<BulkInsertRequest>
{
    public BulkInsertRequestValidator()
    {
        RuleFor(x => x.Logs)
            .NotEmpty()
            .WithMessage("Logs list cannot be empty.");

        RuleFor(x => x.Logs.Count)
            .LessThanOrEqualTo(10000)
            .WithMessage("Bulk insert is limited to 10,000 logs per request.");

        RuleForEach(x => x.Logs)
            .SetValidator(new CreateLogEntryRequestValidator());
    }
}

public class SearchLogsRequestValidator : AbstractValidator<SearchLogsRequest>
{
    public SearchLogsRequestValidator()
    {
        RuleFor(x => x.Page)
            .GreaterThan(0)
            .WithMessage("Page must be greater than 0.");

        RuleFor(x => x.PageSize)
            .InclusiveBetween(1, 1000)
            .WithMessage("PageSize must be between 1 and 1000.");

        RuleFor(x => x.Level)
            .Must(level => level == null || Enum.IsDefined(typeof(LogLevel), level.Value))
            .WithMessage("Invalid log level.");

        RuleFor(x => x.From)
            .LessThanOrEqualTo(x => x.To)
            .When(x => x.From.HasValue && x.To.HasValue)
            .WithMessage("From date must be before or equal to To date.");
    }
}

public class RandomLogsRequestValidator : AbstractValidator<RandomLogsRequest>
{
    public RandomLogsRequestValidator()
    {
        RuleFor(x => x.Count)
            .InclusiveBetween(1, 10000)
            .WithMessage("Count must be between 1 and 10,000.");
    }
}
