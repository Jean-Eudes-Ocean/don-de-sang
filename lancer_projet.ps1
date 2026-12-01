# Script PowerShell pour lancer le projet Don de Sang
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$mvnCmd = "C:\Program Files\Apache NetBeans\java\maven\bin\mvn.cmd"
if (Get-Command mvn -ErrorAction SilentlyContinue) {
    $mvnCmd = "mvn"
}

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "    Démarrage de la Plateforme Don de Sang         " -ForegroundColor Red
Write-Host "===================================================" -ForegroundColor Cyan

Write-Host "`n[1/2] Lancement du Backend Spring Boot (Port 8080)..." -ForegroundColor Yellow
Start-Process cmd.exe -WorkingDirectory "$scriptDir\backend" -ArgumentList "/k", "`"$mvnCmd`" spring-boot:run"

Write-Host "[2/2] Lancement du Frontend React (Port 5173)..." -ForegroundColor Yellow
Start-Process cmd.exe -WorkingDirectory "$scriptDir\frontend" -ArgumentList "/k", "npm run dev"

Write-Host "`nLes serveurs démarrent !" -ForegroundColor Green
Write-Host " - Backend API : http://localhost:8080/" -ForegroundColor Gray
Write-Host " - Frontend UI : http://localhost:5173/" -ForegroundColor Gray

Start-Sleep -Seconds 5
Start-Process "http://localhost:5173/"
