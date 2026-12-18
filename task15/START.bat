@echo off
setlocal
cd /d "%~dp0"
title Angular Todo - Labs 15-16
set NG_CLI_ANALYTICS=false
if not exist "angular.json" goto missing_files
if not exist "src\main.ts" goto missing_files
where node >nul 2>nul
if errorlevel 1 goto missing_node
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing_node
node -e "const [m,n]=process.versions.node.split('.').map(Number);process.exit((m===20&&n>=19)||(m===22&&n>=12)||m>=24?0:1)"
if errorlevel 1 goto missing_node
if exist "node_modules\.bin\ng.cmd" goto launch
echo First start: installing dependencies. Internet is required.
echo Please wait until installation finishes.
call npm.cmd ci --include=dev --no-audit --no-fund
if errorlevel 1 goto install_error
:launch
node -e "const s=require('net').createServer();s.once('error',()=>process.exit(1));s.listen(4200,'127.0.0.1',()=>s.close())"
if errorlevel 1 goto port_busy
echo Starting Angular Todo at http://127.0.0.1:4200
echo Keep this window open. Close it to stop the app.
call npm.cmd start -- --host 127.0.0.1 --port 4200 --open
if errorlevel 1 goto start_error
goto end
:missing_files
echo Extract the ENTIRE archive first. START.bat must be next to angular.json.
goto end
:missing_node
echo Install Node.js 22.12+ or 24 LTS from https://nodejs.org/
echo Then restart this window. Restart VS Code if needed.
goto end
:install_error
echo Installation failed. Check internet and run START.bat again.
echo Send a photo of this window to the project sender if needed.
goto end
:port_busy
echo Port 4200 is busy. Close the previous Todo window and try again.
goto end
:start_error
echo Could not start. Send a photo of this window to the project sender.
:end
echo.
pause
endlocal
