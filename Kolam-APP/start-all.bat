@echo off
echo ========================================
echo Starting Complete Kolam Application
echo ========================================
echo.
echo This will start:
echo - Backend on http://localhost:5001
echo - Frontend on http://localhost:3000
echo.
echo Press Ctrl+C to stop both servers
echo.

start cmd /k "cd /d %~dp0 && call start-backend.bat"
timeout /t 3 /nobreak >nul
start cmd /k "cd /d %~dp0 && call start-frontend.bat"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5001
echo Frontend: http://localhost:3000
echo.
pause
