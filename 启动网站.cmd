@echo off
cd /d "%~dp0"
curl.exe --silent --fail --max-time 2 http://localhost:5173/ >nul 2>&1
if not errorlevel 1 (
  start "" "http://localhost:5173/"
  exit /b
)
echo Starting ApexPrecision Flow in your default browser...
call npm run dev
if errorlevel 1 pause
