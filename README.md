# DistributedLogServer

A high-performance log ingestion and querying platform built with .NET 10 and MongoDB, similar to a simplified Elastic Stack.

## Architecture

Built using **Clean Architecture** with clear separation of concerns across four layers:

```
Domain Layer       → Business entities, enums, interfaces
Application Layer  → Services, DTOs, validators, business logic
Infrastructure     → MongoDB driver, repositories, index management
API Layer          → Controllers, middleware, DI, configuration
```

### Folder Structure

```
DistributedLogServer/
├── DistributedLogServer.sln
├── Directory.Build.props
├── Dockerfile
├── docker-compose.yml
├── src/
│   ├── DistributedLogServer.Domain/
│   │   ├── Entities/
│   │   │   ├── BsonCollectionAttribute.cs
│   │   │   ├── ExceptionInfo.cs
│   │   │   ├── LogEntry.cs
│   │   │   └── LogMetadata.cs
│   │   ├── Enums/
│   │   │   └── LogLevel.cs
│   │   └── Interfaces/
│   │       ├── IIndexInitializer.cs
│   │       ├── ILogGenerator.cs
│   │       ├── ILogRepository.cs
│   │       └── IStatisticsService.cs
│   ├── DistributedLogServer.Application/
│   │   ├── DTOs/
│   │   │   └── LogEntryDtos.cs
│   │   ├── Extensions/
│   │   │   └── ServiceCollectionExtensions.cs
│   │   ├── Services/
│   │   │   ├── LogEntryMapper.cs
│   │   │   ├── LogGeneratorService.cs
│   │   │   └── LogService.cs
│   │   └── Validators/
│   │       └── LogEntryValidators.cs
│   ├── DistributedLogServer.Infrastructure/
│   │   ├── Extensions/
│   │   │   └── ServiceCollectionExtensions.cs
│   │   ├── Mongo/
│   │   │   ├── IndexInitializer.cs
│   │   │   └── MongoDbContext.cs
│   │   └── Repositories/
│   │       ├── LogRepository.cs
│   │       └── StatisticsService.cs
│   └── DistributedLogServer.Api/
│       ├── Controllers/
│       │   ├── LogsController.cs
│       │   └── StatisticsController.cs
│       ├── Extensions/
│       ├── Middleware/
│       │   ├── CorrelationIdMiddleware.cs
│       │   └── GlobalExceptionMiddleware.cs
│       ├── Program.cs
│       └── appsettings.json
└── tests/
    └── DistributedLogServer.Tests/
        ├── Validators/
        │   ├── BulkInsertRequestValidatorTests.cs
        │   ├── CreateLogEntryRequestValidatorTests.cs
        │   └── SearchLogsRequestValidatorTests.cs
        └── Services/
            ├── LogGeneratorServiceTests.cs
            └── LogServiceTests.cs
```

## Why MongoDB?

MongoDB is ideal for log storage because:

- **Schema flexibility**: Log entries vary wildly across services. MongoDB's document model handles nested objects (exceptions, metadata) without rigid schemas.
- **Write throughput**: Optimized for high-volume write operations essential for log ingestion.
- **Aggregation Pipeline**: Built-in analytics without external tools.
- **TTL Indexes**: Automatic log rotation without manual cron jobs.
- **Text Search**: Full-text search on messages and exceptions without Elasticsearch.
- **Horizontal scaling**: Sharding support for massive log volumes.

## Configuration

```json
{
  "MongoDb": {
    "ConnectionString": "mongodb://localhost:27017",
    "Database": "DistributedLogServer"
  }
}
```

## MongoDB Indexes

Automatically created on startup:

| Index | Type | Purpose |
|-------|------|---------|
| `timestamp: -1` | Descending | Date range queries |
| `application` | Ascending | Filter by app |
| `level` | Ascending | Filter by log level |
| `machine` | Ascending | Filter by machine |
| `correlationId` | Ascending | Trace correlation |
| `userId` | Ascending | User-specific logs |
| `application + timestamp` | Compound | App-specific date queries |
| `message + exception.message + category` | Text | Full-text search |
| `timestamp` | TTL (30 days) | Auto-cleanup |

## Aggregation Pipelines

### Errors Per Day
```javascript
db.logs.aggregate([
  { $match: { level: { $in: ["Error", "Critical"] }, timestamp: { $gte: ISODate("..."), $lte: ISODate("...") } } },
  { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } }, count: { $sum: 1 } } },
  { $sort: { _id: 1 } }
])
```

### Top Applications
```javascript
db.logs.aggregate([
  { $group: { _id: "$application", count: { $sum: 1 }, errorCount: { $sum: { $cond: [{ $in: ["$level", ["Error", "Critical"]] }, 1, 0] } }, lastLog: { $max: "$timestamp" } } },
  { $sort: { count: -1 } },
  { $limit: 10 }
])
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/logs` | Create a single log entry |
| POST | `/api/logs/bulk` | Bulk insert up to 10,000 logs |
| GET | `/api/logs` | Search with filtering, pagination, sorting |
| GET | `/api/logs/{id}` | Get log by ID |
| DELETE | `/api/logs/{id}` | Delete log by ID |
| POST | `/api/logs/generator/random` | Generate random test logs |
| GET | `/api/statistics/errors-per-day` | Error counts by day |
| GET | `/api/statistics/top-applications` | Top apps by volume |
| GET | `/api/statistics/errors-by-level` | Error distribution |
| GET | `/api/statistics/top-machines` | Top machines by volume |
| GET | `/health` | Health check (includes MongoDB) |

## Example API Requests

### Create a Log
```bash
curl -X POST http://localhost:5000/api/logs \
  -H "Content-Type: application/json" \
  -d '{
    "application": "BillingService",
    "env": "Production",
    "machine": "web-prod-01",
    "level": "Error",
    "message": "Payment processing failed for order #12345",
    "category": "Payment",
    "source": "PaymentProcessor",
    "userId": "user-001",
    "correlationId": "abc123",
    "durationMs": 1500,
    "tags": ["payment", "critical-path"],
    "exception": {
      "type": "System.TimeoutException",
      "message": "The operation has timed out",
      "stackTrace": "   at BillingService.ProcessPayment()"
    }
  }'
```

### Search Logs
```bash
curl "http://localhost:5000/api/logs?application=BillingService&level=Error&from=2026-01-01&to=2026-12-31&page=1&pageSize=20&sortBy=timestamp&sortDescending=true"
```

### Generate Random Logs
```bash
curl -X POST "http://localhost:5000/api/logs/generator/random?count=1000"
```

### Get Statistics
```bash
curl "http://localhost:5000/api/statistics/errors-per-day?from=2026-07-01&to=2026-07-31"
curl "http://localhost:5000/api/statistics/top-applications?limit=5"
```

### Health Check
```bash
curl http://localhost:5000/health
```

## Example Response

```json
{
  "id": "64a1b2c3d4e5f6a7b8c9d0e1",
  "application": "BillingService",
  "environment": "Production",
  "machine": "web-prod-01",
  "level": "Error",
  "message": "Payment processing failed for order #12345",
  "category": "Payment",
  "source": "PaymentProcessor",
  "userId": "user-001",
  "correlationId": "abc123",
  "requestId": null,
  "timestamp": "2026-07-28T15:30:00Z",
  "durationMs": 1500,
  "tags": ["payment", "critical-path"],
  "metadata": [],
  "exception": {
    "type": "System.TimeoutException",
    "message": "The operation has timed out",
    "stackTrace": "   at BillingService.ProcessPayment()",
    "innerException": null
  }
}
```

## MongoDB Shell Commands

```javascript
// Connect
mongosh mongodb://localhost:27017

// Switch to database
use DistributedLogServer

// Count all logs
db.logs.countDocuments()

// Find recent errors
db.logs.find({ level: "Error" }).sort({ timestamp: -1 }).limit(10)

// Text search
db.logs.find({ $text: { $search: "timeout" } })

// Aggregation: errors per day
db.logs.aggregate([
  { $match: { level: { $in: ["Error", "Critical"] } } },
  { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } }, count: { $sum: 1 } } },
  { $sort: { _id: -1 } }
])

// Check indexes
db.logs.getIndexes()

// Check TTL
db.logs.find().sort({ timestamp: 1 }).limit(1)
```

## MongoDB Compass Screenshots (How to Reproduce)

1. **Connect**: Open MongoDB Compass → `mongodb://localhost:27017`
2. **Navigate**: Click `DistributedLogServer` → `logs` collection
3. **Documents**: View all log documents with nested exceptions and metadata
4. **Indexes**: Click `Indexes` tab → see all 9 indexes including TTL
5. **Schema**: Click `Schema` tab → analyze field distribution
6. **Explain Plan**: Use `Filter` bar with queries like `{ level: "Error" }` and click `Explain` to verify index usage

## Running

### Local Development
```bash
dotnet run --project src/DistributedLogServer.Api
```

### Docker Compose (with MongoDB)
```bash
docker compose up --build
```

- API: http://localhost:5000
- Swagger: http://localhost:5000/swagger
- Mongo Express: http://localhost:8081
- MongoDB: mongodb://localhost:27017

### Run Tests
```bash
dotnet test
```

## Tech Stack

- .NET 10
- ASP.NET Core Web API
- MongoDB.Driver 3.x
- FluentValidation
- Serilog (Console + File)
- xUnit + Moq + FluentAssertions
- Swagger/OpenAPI
- HealthChecks
- Response Compression
