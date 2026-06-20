@echo off
title HAIR PORT - Dev Bootstrapper
echo ===================================================
echo            HAIR PORT DEV BOOTSTRAPPER
echo ===================================================
echo.

:: 1. Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not detected in your system PATH.
    echo.
    echo Please install it first using winget by running this in an Administrator shell:
    echo     winget install OpenJS.NodeJS.LTS
    echo.
    echo If you have already installed it, please restart this command prompt
    echo or restart your IDE to load the new environment path variables.
    echo.
    pause
    exit /b
)

echo [INFO] Node.js detected:
node -v
echo.

:: 2. Install dependencies if node_modules is missing
if not exist node_modules (
    echo [INFO] node_modules folder is missing. Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Dependency installation failed.
        pause
        exit /b
      )
) else (
    echo [INFO] Dependencies already installed. Skipping npm install.
)
echo.

:: 3. Setup SQLite database and schema sync
echo [INFO] Syncing database schema with SQLite...
call npx prisma db push
if %errorlevel% neq 0 (
    echo [ERROR] Database schema sync failed.
    pause
    exit /b
)
echo.

:: 4. Seed the database with Admin user and services
echo [INFO] Seeding initial data (Admin Account and Services)...
call npx prisma db seed
if %errorlevel% neq 0 (
    echo [ERROR] Database seeding failed.
    pause
    exit /b
)
echo.

:: 5. Boot Next.js dev server
echo [SUCCESS] Database and dependencies are ready!
echo [INFO] Starting Next.js Dev Server...
echo.
call npm run dev
