@echo off
REM scripts/setup.bat - Windows Setup Script

echo 🚀 Setting up OfferSpy Application on Windows...

REM Check prerequisites
echo 📋 Checking prerequisites...

where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18 or later.
    exit /b 1
)

where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ Python is not installed. Please install Python 3.9 or later.
    exit /b 1
)

where docker >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo ✅ Docker found - you can use docker-compose for full setup
)

echo ✅ Prerequisites check completed

REM Create environment file
echo 🔧 Setting up environment variables...
if not exist .env (
    copy .env.example .env >nul 2>nul || (
        echo # Environment Variables > .env
        echo NODE_ENV=development >> .env
        echo PORT=5000 >> .env
        echo FRONTEND_URL=http://localhost:3000 >> .env
        echo. >> .env
        echo # Database >> .env
        echo MONGODB_URI=mongodb://localhost:27017/offerspy >> .env
        echo. >> .env
        echo # JWT Secret >> .env
        echo JWT_SECRET=your-super-secret-jwt-key-change-this >> .env
        echo. >> .env
        echo # Cloudinary >> .env
        echo CLOUDINARY_CLOUD_NAME=your-cloud-name >> .env
        echo CLOUDINARY_API_KEY=your-api-key >> .env
        echo CLOUDINARY_API_SECRET=your-api-secret >> .env
        echo. >> .env
        echo # AI Service >> .env
        echo AI_SERVICE_URL=http://localhost:5001 >> .env
    )
    echo 📝 Created .env file. Please update with your actual values.
)

REM Install dependencies
echo 📦 Installing dependencies...

echo Installing backend dependencies...
cd server
call npm install
cd ..

echo Installing frontend dependencies...
cd client
call npm install
cd ..

echo Installing AI service dependencies...
cd ai-service
python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt
call venv\Scripts\deactivate.bat
cd ..

echo ✅ All dependencies installed

echo 🎉 Setup completed successfully!
echo.
echo Next steps:
echo 1. Update .env file with your Cloudinary credentials
echo 2. Run start-dev.bat to start in development mode
echo 3. Visit http://localhost:3000 to see your app
echo.
echo 🐳 Or use Docker: docker-compose up -d

pause
