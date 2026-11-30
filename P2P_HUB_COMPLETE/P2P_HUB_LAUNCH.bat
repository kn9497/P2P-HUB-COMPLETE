@echo off
setlocal
 title P2P HUB Launcher
cd /d "%~dp0"

if not exist "package.json" (
    echo ERROR: package.json was not found.
    echo Keep this launcher inside the P2P HUB project folder.
    pause
    exit /b 1
)

where node >nul 2>nul || (
    echo ERROR: Node.js is not installed or is not on PATH.
    echo Install Node.js, then run this launcher again.
    pause
    exit /b 1
)
where npm >nul 2>nul || (
    echo ERROR: npm is not available on PATH.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo First-time setup: installing project dependencies...
    call npm install
    if errorlevel 1 (
        echo Dependency installation failed.
        pause
        exit /b 1
    )
)

echo Starting P2P HUB server...
start "P2P HUB - Vite Server" /min cmd /c "cd /d "%~dp0" && npm run dev -- --host 127.0.0.1"

echo Waiting for the local server...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ready=$false; for($i=0;$i -lt 40;$i++){try{$c=New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1',5173); $c.Close(); $ready=$true; break}catch{Start-Sleep -Milliseconds 500}}; if($ready){Start-Process 'http://localhost:5173'}else{Write-Host 'Server did not become ready in time. Check the server window.'; exit 1}"
if errorlevel 1 pause
endlocal
