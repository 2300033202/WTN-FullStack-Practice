# Stops all Gadapa services tracked in logs\running-pids.txt
$root = Split-Path $PSScriptRoot -Parent
$pidFile = Join-Path $root "logs\running-pids.txt"

if (-not (Test-Path $pidFile)) {
    Write-Host "No running-pids.txt found. Checking Java processes running gadapa JARs..." -ForegroundColor Yellow
    Get-CimInstance Win32_Process -Filter "Name = 'java.exe'" | Where-Object { $_.CommandLine -like "*Capstone_Project*" -or $_.CommandLine -like "*1.0.0.jar*" } | ForEach-Object {
        Write-Host "Stopping PID $($_.ProcessId)"
        Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
    }
    exit 0
}

Get-Content $pidFile | ForEach-Object {
    if ($_ -match "^(.+)=(\d+)$") {
        $name = $matches[1]
        $id = [int]$matches[2]
        if (Get-Process -Id $id -ErrorAction SilentlyContinue) {
            Stop-Process -Id $id -Force -ErrorAction SilentlyContinue
            Write-Host "Stopped $name (PID $id)" -ForegroundColor Green
        } else {
            Write-Host "$name (PID $id) was already stopped." -ForegroundColor Gray
        }
    }
}
Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
Write-Host "All tracked services stopped." -ForegroundColor Green
