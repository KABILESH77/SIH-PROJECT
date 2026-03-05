@echo off
echo ========================================
echo Starting Kolam Frontend
echo ========================================
echo.
echo Frontend will start on http://localhost:3000
echo Make sure the backend is running on http://localhost:5001
echo.

npx serve -s build -l 3000
