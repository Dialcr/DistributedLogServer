using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MongoDB.Driver;
using DistributedLogServer.Domain.Interfaces;
using DistributedLogServer.Infrastructure.Mongo;
using DistributedLogServer.Infrastructure.Repositories;

namespace DistributedLogServer.Infrastructure.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration["MongoDb:ConnectionString"] ?? "mongodb://localhost:27017";
        var databaseName = configuration["MongoDb:Database"] ?? "DistributedLogServer";

        services.AddSingleton<IMongoClient>(new MongoClient(connectionString));
        services.AddSingleton<IMongoDbContext>(new MongoDbContext(
            new MongoClient(connectionString), databaseName));
        services.AddScoped<ILogRepository, LogRepository>();
        services.AddScoped<IStatisticsService, Repositories.StatisticsService>();
        services.AddScoped<IIndexInitializer, IndexInitializer>();

        return services;
    }
}
