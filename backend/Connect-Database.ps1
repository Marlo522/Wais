param([string]$DatabaseUser = 'postgres')

$ErrorActionPreference = 'Stop'
$sdk = Join-Path $env:LOCALAPPDATA 'Microsoft/dotnet/dotnet.exe'
if (-not (Test-Path $sdk)) { $sdk = 'dotnet' }

$credential = Get-Credential -UserName $DatabaseUser -Message 'PostgreSQL login for the local wais database'
if (-not $credential) { return }

$connection = New-Object System.Data.Common.DbConnectionStringBuilder
$connection.set_ConnectionString('Host=localhost;Port=5432;Database=wais')
$connection['Username'] = $credential.UserName
$connection['Password'] = $credential.GetNetworkCredential().Password

$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
@{ 'ConnectionStrings:DefaultConnection' = $connection.get_ConnectionString() } |
    ConvertTo-Json -Compress |
    & $sdk user-secrets set --project "$PSScriptRoot/Wais.Api.csproj"
exit $LASTEXITCODE
