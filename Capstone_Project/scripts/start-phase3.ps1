# Starts Kafka (KRaft) + all 9 Gadapa microservices with small -Xmx256m heaps
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot "load-env.ps1")

$logDir = Join-Path $root "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$pidFile = Join-Path $logDir "running-pids.txt"
if (Test-Path $pidFile) { Remove-Item $pidFile -Force }

# Start Kafka if not already listening on 9092
$kafkaListening = Get-NetTCPConnection -LocalPort 9092 -State Listen -ErrorAction SilentlyContinue
if (-not $kafkaListening -and (Test-Path "C:\kafka\bin\windows\kafka-server-start.bat")) {
    Write-Host "Starting Apache Kafka (KRaft, -Xmx256m)..." -ForegroundColor Cyan
    $env:KAFKA_HEAP_OPTS = "-Xmx256m -Xms128m"
    $kProc = Start-Process -FilePath "cmd.exe" `
        -ArgumentList "/c", "`"C:\kafka\bin\windows\kafka-server-start.bat C:\kafka\config\server.properties`"" `
        -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $logDir "kafka.log") `
        -RedirectStandardError (Join-Path $logDir "kafka.err.log") `
        -PassThru
    Add-Content -Path $pidFile -Value "kafka=$($kProc.Id)"
    Start-Sleep -Seconds 10
}

$javaExe = "C:\Program Files\Java\jdk-21\bin\java.exe"
if (-not (Test-Path $javaExe)) { $javaExe = "java" }

$services = @(
    @{ Name = "eureka-server";        Jar = "eureka-server\target\eureka-server-1.0.0.jar";               WaitSec = 10 },
    @{ Name = "auth-service";         Jar = "auth-service\target\auth-service-1.0.0.jar";                 WaitSec = 3 },
    @{ Name = "user-service";         Jar = "user-service\target\user-service-1.0.0.jar";                 WaitSec = 3 },
    @{ Name = "property-service";     Jar = "property-service\target\property-service-1.0.0.jar";         WaitSec = 3 },
    @{ Name = "search-service";       Jar = "search-service\target\search-service-1.0.0.jar";             WaitSec = 3 },
    @{ Name = "enquiry-service";      Jar = "enquiry-service\target\enquiry-service-1.0.0.jar";           WaitSec = 3 },
    @{ Name = "visit-service";        Jar = "visit-service\target\visit-service-1.0.0.jar";               WaitSec = 3 },
    @{ Name = "notification-service"; Jar = "notification-service\target\notification-service-1.0.0.jar"; WaitSec = 3 },
    @{ Name = "api-gateway";          Jar = "api-gateway\target\api-gateway-1.0.0.jar";                   WaitSec = 3 }
)

foreach ($svc in $services) {
    $jarPath = Join-Path $root $svc.Jar
    $outLog = Join-Path $logDir "$($svc.Name).log"
    $errLog = Join-Path $logDir "$($svc.Name).err.log"
    Write-Host "Starting $($svc.Name) (-Xmx256m)..." -ForegroundColor Cyan
    $proc = Start-Process -FilePath $javaExe `
        -ArgumentList "-Xmx256m", "-Xms96m", "-jar", "`"$jarPath`"" `
        -WorkingDirectory $root `
        -RedirectStandardOutput $outLog `
        -RedirectStandardError $errLog `
        -WindowStyle Hidden `
        -PassThru
    Add-Content -Path $pidFile -Value "$($svc.Name)=$($proc.Id)"
    Start-Sleep -Seconds $svc.WaitSec
}

Write-Host "`nAll 9 Gadapa services + Kafka launched!" -ForegroundColor Green
Write-Host "To stop all: .\scripts\stop-all.ps1"
