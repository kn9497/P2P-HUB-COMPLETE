@echo off
setlocal
cd /d "%~dp0"
title P2P HUB - Build Windows Desktop App
if not exist package.json (
  echo package.json missing. Extract the complete project ZIP first.
  pause
  exit /b 1
)
where node >nul 2>nul || (echo Node.js LTS is required. Install Node.js and retry. & pause & exit /b 1)
where npm >nul 2>nul || (echo npm was not found. Reinstall Node.js with npm included. & pause & exit /b 1)
echo [1/3] Installing dependencies...
call npm install
if errorlevel 1 (echo Dependency installation failed. Check your network and retry. & pause & exit /b 1)
echo [2/3] Building web assets...
call npm run build
if errorlevel 1 (echo Web build failed. & pause & exit /b 1)
echo [3/3] Packaging Windows portable EXE...
call npx electron-builder --win portable --x64
if errorlevel 1 (echo EXE packaging failed. & pause & exit /b 1)
echo.
echo BUILD COMPLETE. EXE should be in the release folder.
explorer release
pause
