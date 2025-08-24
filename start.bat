@echo off
echo 🏥 Starting MadhumayMitra - Diabetes Health Companion
echo ==================================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Install dependencies
echo 📦 Installing dependencies...
call npm run install:all

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

REM Initialize database
echo 🗄️ Initializing database...
call npm run init-db

if %errorlevel% neq 0 (
    echo ❌ Failed to initialize database
    pause
    exit /b 1
)

echo ✅ Database initialized successfully

REM Start the application
echo 🚀 Starting MadhumayMitra...
echo 📱 Frontend will be available at: http://localhost:3000
echo 🔧 Backend API will be available at: http://localhost:8000
echo 👤 Demo account: demo@madhumaymitra.com / demo123
echo.
echo Press Ctrl+C to stop the application
echo.

call npm run dev
pause 