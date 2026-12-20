@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required. Install it from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing project packages...
  call npm.cmd install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Building the restaurant ordering website...
call npm.cmd run build
if errorlevel 1 (
  pause
  exit /b 1
)
start "QR Food Ordering Server" cmd /k "cd /d ""%~dp0"" && npm.cmd start"
timeout /t 3 /nobreak >nul
start "" "http://localhost:4000/?table=04"
echo Website is opening at http://localhost:4000/?table=04