@echo off
echo.
echo ========================================
echo   LaborTrack - Worker Attendance System
echo ========================================
echo.

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js/npm is not installed
    echo Please download and install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Install backend dependencies if node_modules doesn't exist
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
)

REM Install frontend dependencies if node_modules doesn't exist
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

echo.
echo Please ensure MongoDB is running!
echo 1. Download MongoDB Community from: https://www.mongodb.com/try/download/community
echo 2. Install it and ensure MongoDB service is running
echo 3. Or use MongoDB Atlas: https://www.mongodb.com/cloud/atlas
echo.
pause

REM Open two terminals for backend and frontend
start "LaborTrack Backend (Port 5000)" cmd /k "cd backend && npm start"
timeout /t 3 /nobreak

start "LaborTrack Frontend (Port 3000)" cmd /k "cd frontend && npm start"

echo.
echo Servers are starting...
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Frontend will open in your browser when ready.
echo Close this window to stop the startup sequence.
pause
