FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/DistributedLogServer.Domain/DistributedLogServer.Domain.csproj src/DistributedLogServer.Domain/
COPY src/DistributedLogServer.Application/DistributedLogServer.Application.csproj src/DistributedLogServer.Application/
COPY src/DistributedLogServer.Infrastructure/DistributedLogServer.Infrastructure.csproj src/DistributedLogServer.Infrastructure/
COPY src/DistributedLogServer.Api/DistributedLogServer.Api.csproj src/DistributedLogServer.Api/

RUN dotnet restore src/DistributedLogServer.Api/DistributedLogServer.Api.csproj

COPY src/ src/

RUN dotnet publish src/DistributedLogServer.Api/DistributedLogServer.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production
ENV DOTNET_EnableDiagnostics=0

EXPOSE 5000

ENTRYPOINT ["dotnet", "DistributedLogServer.Api.dll"]
