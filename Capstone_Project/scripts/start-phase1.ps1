# Starts all Phase 1 Gadapa microservices with small -Xmx256m heaps + tracks PIDs
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot "load-env.ps1")

if (-not $env:DB_PASSWORD) {
    Write-Host "WARNING: DB_PASSWORD is empty in .env. MySQL login will fail if your root user has a password." -ForegroundColor Yellow
}

$logDir = Join-Path $root "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$pidFile = Join-Path $logDir "running-pids.txt"
if (Test-Path $pidFile) { Remove-Item $pidFile -Force }

$javaExe = "C:\Program Files\Java\jdk-21\bin\java.exe"
if (-not (Test-Path $javaExe)) { $javaExe = "java" }

$services = @(
    @{ Name = "eureka-server";    Jar = "eureka-server\target\eureka-server-1.0.0.jar";       WaitSec = 10 },
    @{ Name = "auth-service";     Jar = "auth-service\target\auth-service-1.0.0.jar";         WaitSec = 4 },
    @{ Name = "property-service"; Jar = "property-service\target\property-service-1.0.0.jar"; WaitSec = 4 },
    @{ Name = "api-gateway";      Jar = "api-gateway\target\api-gateway-1.0.0.jar";           WaitSec = 3 }
)

foreach ($svc in $services) {
    $jarPath = Join-Path $root $svc.Jar
    if (-not (Test-Path $jarPath)) {
        throw "JAR not found: $jarPath. Run 'mvn package -DskipTests' first."
    }
    $outLog = Join-Path $logDir "$($svc.Name).log"
    $errLog = Join-Path $logDir "$($svc.Name).err.log"
    Write-Host "Starting $($svc.Name) (-Xmx256m)..." -ForegroundColor Cyan
    $proc = Start-Process -FilePath $javaExe `
        -ArgumentList "-Xmx256m", "-Xms128m", "-jar", "`"$jarPath`"" `
        -WorkingDirectory $root `
        -RedirectStandardOutput $outLog `
        -RedirectStandardError $errLog `
        -WindowStyle Hidden `
        -PassThru
    Add-Content -Path $pidFile -Value "$($svc.Name)=$($proc.Id)"
    Start-Sleep -Seconds $svc.WaitSec
}

Write-Host "`nAll Phase 1 services launched!" -ForegroundColor Green
Write-Host "Eureka Dashboard: http://localhost:$($env:EUREKA_PORT)"
Write-Host "API Gateway:      http://localhost:$($env:GATEWAY_PORT)"
Write-Host "Logs folder:      $logDir"
Write-Host "To stop all:      .\scripts\stop-all.ps1"
