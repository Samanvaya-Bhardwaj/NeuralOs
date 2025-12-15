@echo off
REM Neural OS - Full Stack Development Server
REM Starts both Frontend (React) and Backend (Express) servers

echo.
echo ===============================================
echo   Neural OS - Full Stack Development Server
echo ===============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Checking dependencies...
echo.

REM Check if frontend dependencies are installed
if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install frontend dependencies
        pause
        exit /b 1
    )
)

REM Check if backend dependencies are installed
if not exist "server\node_modules\" (
    echo Installing backend dependencies...
    pushd server
    call npm install
    popd
    if errorlevel 1 (
        echo ERROR: Failed to install backend dependencies
        pause
        exit /b 1
    )
)

echo.
echo ===============================================
echo   Starting Backend Server (Express)...
echo ===============================================
echo.
echo Backend running at: http://localhost:5000
echo API endpoint: POST http://localhost:5000/api/ai
echo.

REM Start backend in new window
start /D server cmd /k npm run dev

timeout /t 3 /nobreak

echo ===============================================
echo   Starting Frontend Server (React)...
echo ===============================================
echo.
echo Frontend running at: http://localhost:3000
echo Login: dev@neuralos.local / DevPass123!
echo.

REM Start frontend in new window
start cmd /k npm start

timeout /t 2 /nobreak

echo.
echo ===============================================
echo   Both servers are starting...
echo ===============================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
echo Press any key in the windows above to stop the servers.
echo.
pause
