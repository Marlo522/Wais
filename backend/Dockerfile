FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Wais.Api.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release --no-restore -o /publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /publish .
USER $APP_UID
CMD ["sh", "-c", "exec dotnet Wais.Api.dll --urls http://0.0.0.0:${PORT:-10000}"]
