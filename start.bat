@echo off
setlocal EnableExtensions
title HMS - Hospital Management System

cd /d "%~dp0"

echo.
echo ==========================================
echo   Hospital Management System - START
echo ==========================================
echo Project folder: %CD%
echo.

REM Verify Docker CLI.
where docker >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker CLI was not found. Install Docker Desktop first.
    goto :FAIL
)

REM Start Docker Desktop if the engine is not ready.
docker info >nul 2>&1
if errorlevel 1 (
    echo [INFO] Docker Engine is not ready. Starting Docker Desktop...

    if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" (
        start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
    ) else if exist "%LocalAppData%\Programs\Docker\Docker\Docker Desktop.exe" (
        start "" "%LocalAppData%\Programs\Docker\Docker\Docker Desktop.exe"
    ) else (
        echo [ERROR] Docker Desktop.exe was not found.
        echo Start Docker Desktop manually, wait until it says Running, then retry.
        goto :FAIL
    )

    echo [INFO] Waiting for Docker Engine...
    set "DOCKER_READY="
    for /L %%I in (1,1,60) do (
        docker info >nul 2>&1
        if not errorlevel 1 set "DOCKER_READY=1"
        if defined DOCKER_READY goto :ENGINE_READY
        timeout /t 2 /nobreak >nul
    )

    echo [ERROR] Docker Engine did not start within 2 minutes.
    goto :FAIL
)

:ENGINE_READY
echo [OK] Docker Engine is running.
echo.

REM Check for the Compose file in the project root.
if exist "compose.yaml" goto :COMPOSE_FOUND
if exist "compose.yml" goto :COMPOSE_FOUND
if exist "docker-compose.yaml" goto :COMPOSE_FOUND
if exist "docker-compose.yml" goto :COMPOSE_FOUND

echo [ERROR] No compose.yaml, compose.yml, docker-compose.yaml or docker-compose.yml
echo was found beside this start.bat file.
goto :FAIL

:COMPOSE_FOUND
echo [INFO] Validating Docker Compose configuration...
docker compose config -q
if errorlevel 1 (
    echo [ERROR] Docker Compose configuration validation failed.
    goto :SHOW_LOGS
)

echo.
echo [INFO] Building and starting PostgreSQL, Backend, and Frontend...
docker compose up -d --build
if errorlevel 1 (
    echo [ERROR] Docker Compose could not start the system.
    goto :SHOW_LOGS
)

echo.
echo [INFO] Current container status:
docker compose ps

echo.
echo [INFO] Waiting for the application ports (up to 90 seconds)...
set "APP_READY="
for /L %%I in (1,1,30) do (
    powershell -NoProfile -ExecutionPolicy Bypass -Command "$ports=3000,8000,5434; foreach($p in $ports){if(-not (Test-NetConnection 127.0.0.1 -Port $p -InformationLevel Quiet)){exit 1}}; exit 0" >nul 2>&1
    if not errorlevel 1 set "APP_READY=1"
    if defined APP_READY goto :APP_STARTED
    timeout /t 3 /nobreak >nul
)

echo [WARNING] One or more ports did not become available in time.
echo The containers may still be starting. Recent logs:
docker compose logs --tail=60
echo.
echo Check the container status and logs before trying again.
goto :OPEN_AND_FINISH

:APP_STARTED
echo [OK] Ports 3000, 8000, and 5434 are responding.
echo.

:OPEN_AND_FINISH
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:8000
echo PostgreSQL: localhost:5434
echo.
start "" "http://localhost:3000"
echo Useful commands:
echo   View logs:  docker compose logs -f
echo   Stop:       docker compose down
echo   Rebuild:    docker compose up -d --build
echo.
pause
endlocal
exit /b 0

:SHOW_LOGS
echo.
echo [INFO] Recent Docker Compose logs:
docker compose logs --tail=100
goto :FAIL

:FAIL
echo.
echo [FAILED] Startup did not complete successfully.
echo Keep this window open and send the error text shown above.
echo.
pause
endlocal
exit /b 1
