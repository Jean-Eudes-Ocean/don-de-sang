@echo off
chcp 65001 > nul
title Plateforme Don de Sang

echo ===================================================
echo     Demarrage de la Plateforme Don de Sang 
echo ===================================================
echo.

set "SCRIPT_DIR=%~dp0"

set "MAVEN_CMD=C:\Program Files\Apache NetBeans\java\maven\bin\mvn.cmd"
where mvn >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set "MAVEN_CMD=mvn"
)

echo [1/2] Lancement du Backend Spring Boot (Port 8080)...
start "Don de Sang - Backend" /D "%SCRIPT_DIR%backend" cmd /k ""%MAVEN_CMD%" spring-boot:run"

echo [2/2] Lancement du Frontend React (Port 5173)...
start "Don de Sang - Frontend" /D "%SCRIPT_DIR%frontend" cmd /k "npm run dev"

echo.
echo ===================================================
echo Les serveurs sont lances en arriere-plan !
echo - Backend API : http://localhost:8080/
echo - Frontend UI : http://localhost:5173/
echo ===================================================
echo.
echo Ouverture de l'application dans votre navigateur...
ping 127.0.0.1 -n 6 > nul
start http://localhost:5173/
