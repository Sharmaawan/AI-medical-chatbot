@echo off
title AI Medical Chatbot - Server Launcher
echo ================================================
echo    AI Medical Chatbot - Fast Server Startup
echo ================================================
echo.

echo [1/3] Starting Backend Server (FastAPI)...
start "Backend Server" cmd /k "python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload"

echo [2/3] Waiting for backend to initialize...
timeout /t 3 /nobreak >nul

echo [3/3] Starting Frontend Server (React)...
start "Frontend Server" cmd /k "npm start"

echo.
echo ================================================
echo   Servers are starting up!
echo ================================================
echo   Backend:  http://127.0.0.1:8000
echo   Frontend: http://localhost:3000
echo ================================================
echo.
echo The application will open automatically in your browser.
echo Close this window to stop both servers.
echo.

timeout /t 8 /nobreak >nul
start http://localhost:3000

pause
