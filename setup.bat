@echo off
echo 🌊 OceanGuard Setup Script
echo ==========================

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker first.
    echo Visit: https://docs.docker.com/get-docker/
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    echo Visit: https://docs.docker.com/compose/install/
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose are installed

REM Create necessary directories
echo 📁 Creating directories...
if not exist uploads mkdir uploads
if not exist frontend\public mkdir frontend\public
if not exist backend\services mkdir backend\services

REM Build and start containers
echo 🚀 Building and starting containers...
docker-compose up --build -d

echo.
echo 🎉 Setup complete!
echo.
echo 🌐 Access the application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:8000
echo    API Docs: http://localhost:8000/docs
echo.
echo 📚 For more information, see README.md
echo.
echo 🛑 To stop the application:
echo    docker-compose down
echo.
pause
