# Starts single-node Apache Kafka in KRaft mode (C:\kafka) with a small 256 MB heap
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:KAFKA_HEAP_OPTS = "-Xmx256m -Xms128m"
if (-not (Test-Path "C:\kafka\bin\windows\kafka-server-start.bat")) {
    throw "Kafka not found at C:\kafka."
}
Write-Host "Starting Apache Kafka (KRaft mode, -Xmx256m)..." -ForegroundColor Cyan
& "C:\kafka\bin\windows\kafka-server-start.bat" "C:\kafka\config\server.properties"
