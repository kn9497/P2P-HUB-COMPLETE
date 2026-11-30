@echo off
setlocal
cd /d "%~dp0"
if not exist package.json (echo package.json missing. Open the extracted P2P HUB folder. & pause & exit /b 1)
where node >nul 2>nul || (echo Node.js LTS is required. & pause & exit /b 1)
if not exist node_modules call npm install
if errorlevel 1 (echo npm install failed. & pause & exit /b 1)
start "P2P HUB local server" /min cmd /c "cd /d "%~dp0" && npm run dev -- --host 127.0.0.1"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ok=$false;for($i=0;$i-lt40;$i++){try{$c=New-Object Net.Sockets.TcpClient;$c.Connect('127.0.0.1',5173);$c.Close();$ok=$true;break}catch{Start-Sleep -Milliseconds 400}};if($ok){Start-Process 'http://127.0.0.1:5173'}else{Write-Host 'Vite server not ready. Check the terminal window.';exit 1}"
if errorlevel 1 pause
endlocal
