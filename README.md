# DistributedLogServer

A high-performance log ingestion and querying platform built with .NET 10, MongoDB, and React — organized as a Turborepo monorepo.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | .NET 10, ASP.NET Core, MongoDB.Driver 3.x, FluentValidation, Serilog, xUnit |
| **Frontend** | React 19, TypeScript, Vite, React Router v7, TanStack Query v5, TanStack Table, Zustand, Tailwind CSS v4 |
| **Tooling** | Turborepo, pnpm workspaces, ESLint, Prettier |

## Monorepo Structure

```
DistributedLogServer/
├── apps/
│   ├── api/              # .NET 10 backend (Clean Architecture)
│   │   ├── src/
│   │   │   ├── DistributedLogServer.Domain/
│   │   │   ├── DistributedLogServer.Application/
│   │   │   ├── DistributedLogServer.Infrastructure/
│   │   │   └── DistributedLogServer.Api/
│   │   ├── tests/
│   │   ├── DistributedLogServer.slnx
│   │   └── Dockerfile
│   └── web/              # React 19 frontend (Vite)
│       ├── src/
│       │   ├── api/              # Typed SDK (Axios)
│       │   ├── components/       # Shared UI components
│       │   ├── features/         # Feature-based pages
│       │   │   ├── dashboard/
│       │   │   ├── statistics/
│       │   │   ├── logs/
│       │   │   ├── generator/
│       │   │   ├── health/
│       │   │   ├── settings/
│       │   │   └── api-explorer/
│       │   ├── hooks/            # TanStack Query hooks
│       │   ├── layouts/          # App shell (sidebar, topbar)
│       │   ├── lib/              # Axios client, utilities
│       │   ├── stores/           # Zustand stores
│       │   └── types/            # API TypeScript types
│       └── package.json
├── packages/
│   ├── ui/               # Shared UI components (planned)
│   ├── shared/           # Shared types/utils (planned)
│   └── config/           # Shared configs (planned)
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

## Backend Architecture

Built using **Clean Architecture** with clear separation of concerns across four layers:

```
Domain Layer       → Business entities, enums, interfaces
Application Layer  → Services, DTOs, validators, business logic
Infrastructure     → MongoDB driver, repositories, index management
API Layer          → Controllers, middleware, DI, configuration
```

### Why MongoDB?

- **Schema flexibility**: Log entries vary wildly across services. MongoDB's document model handles nested objects without rigid schemas.
- **Write throughput**: Optimized for high-volume write operations essential for log ingestion.
- **Aggregation Pipeline**: Built-in analytics without external tools.
- **TTL Indexes**: Automatic log rotation without manual cron jobs.
- **Text Search**: Full-text search on messages and exceptions.
- **Horizontal scaling**: Sharding support for massive log volumes.

### MongoDB Indexes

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

## Frontend Pages

| Page | Description |
|------|-------------|
| **Dashboard** | Overview with stat cards, error trends chart, top apps, latest logs (auto-refresh) |
| **Statistics** | Full analytics: errors per day, top apps, errors by level pie chart, top machines |
| **Log Explorer** | Search/filter/sort/delete logs with pagination and date range picker |
| **Log Details** | Single log entry detail view with full metadata |
| **Generate Logs** | Form to generate random test logs via the API |
| **Health** | Backend and MongoDB health status with connection details |
| **API Explorer** | Interactive API testing tool for all backend endpoints |
| **Settings** | User preferences (dark mode, items per page, etc.) |

## Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)
- [pnpm](https://pnpm.io/)
- [MongoDB](https://www.mongodb.com/) (local or Docker)

### Install Dependencies

```bash
pnpm install
```

### Run Everything (Development)

```bash
# Start API + MongoDB via Docker
cd apps/api && docker compose up -d

# Start frontend dev server (port 3000)
pnpm --filter web dev
```

- **Frontend**: http://localhost:3000
- **API**: http://localhost:5134
- **Swagger**: http://localhost:5134/swagger
- **Mongo Express**: http://localhost:8081

### Run Individual Apps

```bash
# Backend only
cd apps/api && dotnet run --project src/DistributedLogServer.Api

# Frontend only
pnpm --filter web dev
```

### Available Scripts

```bash
pnpm --filter web build       # Build frontend for production
pnpm --filter web typecheck   # TypeScript type checking
pnpm --filter web lint        # ESLint
pnpm --filter web test        # Run frontend tests (when added)

dotnet test --project apps/api/tests  # Run backend tests
```

### Docker Compose

```bash
cd apps/api && docker compose up --build
```

Services:
- API: http://localhost:5000
- Swagger: http://localhost:5000/swagger
- Mongo Express: http://localhost:8081
- MongoDB: mongodb://localhost:27017

## Example API Requests

### Create a Log
```bash
curl -X POST http://localhost:5134/api/logs \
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
curl "http://localhost:5134/api/logs?application=BillingService&level=Error&from=2026-01-01&to=2026-12-31&page=1&pageSize=20&sortBy=timestamp&sortDescending=true"
```

### Generate Random Logs
```bash
curl -X POST "http://localhost:5134/api/logs/generator/random?count=1000"
```

### Health Check
```bash
curl http://localhost:5134/health
```

## Configuration

Backend configuration is in `apps/api/src/DistributedLogServer.Api/appsettings.json`:

```json
{
  "MongoDb": {
    "ConnectionString": "mongodb://localhost:27017",
    "Database": "DistributedLogServer"
  }
}
```

Frontend Vite proxy forwards `/api` and `/health` to the backend at `http://localhost:5134`.
