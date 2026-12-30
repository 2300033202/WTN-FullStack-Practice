# Stops the local Apache Kafka broker cleanly
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
if (Test-Path "C:\kafka\bin\windows\kafka-server-stop.bat") {
    & "C:\kafka\bin\windows\kafka-server-stop.bat"
    Write-Host "Sent stop signal to Kafka broker." -ForegroundColor Green
} else {
    Write-Host "Kafka not found at C:\kafka." -ForegroundColor Yellow
}
