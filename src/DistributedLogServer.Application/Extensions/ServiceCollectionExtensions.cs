using Microsoft.Extensions.DependencyInjection;
using DistributedLogServer.Domain.Interfaces;
using DistributedLogServer.Application.Services;
using FluentValidation;

namespace DistributedLogServer.Application.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<LogService>();
        services.AddSingleton<ILogGenerator, LogGeneratorService>();
        services.AddValidatorsFromAssembly(typeof(LogService).Assembly);

        return services;
    }
}
