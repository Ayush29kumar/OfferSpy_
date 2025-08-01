@echo off
REM start-dev.bat - Windows Development Startup

echo 🚀 Starting OfferSpy in Development Mode...

REM Start AI service in background
echo Starting AI service...
cd ai-service
start /B cmd /c "venv\Scripts\activate.bat && python app.py"
cd ..

REM Start backend in background
echo Starting backend API...
cd server
start /B cmd /c "npm run dev"
cd ..

REM Start frontend
echo Starting frontend...
cd client
start cmd /k "npm start"
cd ..

echo ✅ All services started!
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:5000
echo 🤖 AI Service: http://localhost:5001
echo.
echo Press any key to stop all services...
pause

REM Kill all related processes
taskkill /f /im node.exe >nul 2>nul
taskkill /f /im python.exe >nul 2>nul
echo 🛑 All services stopped.
