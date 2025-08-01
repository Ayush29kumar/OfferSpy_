# start-dev.ps1 - PowerShell Development Startup

Write-Host "🚀 Starting OfferSpy in Development Mode..." -ForegroundColor Green

# Function to start a service in background
function Start-Service {
    param($Name, $Path, $Command)
    
    Write-Host "Starting $Name..." -ForegroundColor Yellow
    Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$Path'; $Command" -WindowStyle Minimized
}

# Start AI service
Start-Service "AI Service" "$(Get-Location)\ai-service" "venv\Scripts\Activate.ps1; python app.py"

# Start backend
Start-Service "Backend API" "$(Get-Location)\server" "npm run dev"

# Start frontend (in visible window)
Write-Host "Starting Frontend..." -ForegroundColor Yellow
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$(Get-Location)\client'; npm start"

Write-Host "✅ All services started!" -ForegroundColor Green
Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🔧 Backend API: http://localhost:5000" -ForegroundColor Cyan
Write-Host "🤖 AI Service: http://localhost:5001" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to stop all services..." -ForegroundColor Yellow
Read-Host

# Kill all Node.js and Python processes
Write-Host "🛑 Stopping all services..." -ForegroundColor Red
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Stop-Process -Name "python" -Force -ErrorAction SilentlyContinue
Write-Host "All services stopped." -ForegroundColor Green
