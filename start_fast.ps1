# AI Medical Chatbot - Fast Startup Script
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "    AI Medical Chatbot - Fast Server Startup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# Function to check if port is available
function Test-Port {
    param($Port)
    try {
        $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
        $listener.Start()
        $listener.Stop()
        return $true
    }
    catch {
        return $false
    }
}

# Kill any existing processes on our ports
Write-Host "[CLEANUP] Stopping any existing servers..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {$_.MainWindowTitle -like "*3000*"} | Stop-Process -Force
Get-Process -Name "python" -ErrorAction SilentlyContinue | Where-Object {$_.CommandLine -like "*uvicorn*"} | Stop-Process -Force

Start-Sleep -Seconds 1

# Start Backend Server
Write-Host "[1/2] Starting Backend Server (FastAPI)..." -ForegroundColor Green
$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload --log-level warning
}

# Wait for backend to start
Write-Host "[WAIT] Backend initializing..." -ForegroundColor Yellow
Start-Sleep -Seconds 4

# Start Frontend Server
Write-Host "[2/2] Starting Frontend Server (React)..." -ForegroundColor Green
$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    $env:BROWSER = "none"  # Prevent auto-opening multiple browsers
    npm start
}

# Wait for frontend to start
Write-Host "[WAIT] Frontend initializing..." -ForegroundColor Yellow
Start-Sleep -Seconds 6

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   🎉 Servers Started Successfully!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   Backend:  http://127.0.0.1:8000" -ForegroundColor White
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "================================================" -ForegroundColor Cyan

# Open browser
Write-Host "[BROWSER] Opening application..." -ForegroundColor Magenta
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Red
Write-Host ""

# Keep script running and monitor jobs
try {
    while ($true) {
        if ($backendJob.State -eq "Failed") {
            Write-Host "Backend server failed!" -ForegroundColor Red
            break
        }
        if ($frontendJob.State -eq "Failed") {
            Write-Host "Frontend server failed!" -ForegroundColor Red
            break
        }
        Start-Sleep -Seconds 2
    }
}
finally {
    Write-Host "Cleaning up..." -ForegroundColor Yellow
    Stop-Job $backendJob, $frontendJob -ErrorAction SilentlyContinue
    Remove-Job $backendJob, $frontendJob -ErrorAction SilentlyContinue
}
