@echo off
setlocal
cd /d "%~dp0server"
title Zen Money - Labs 10-11
where node >nul 2>nul
if errorlevel 1 goto missing_node
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing_node
if exist "node_modules\better-sqlite3\build\Release\better_sqlite3.node" goto launch
echo Installing dependencies. Internet is required. Please wait...
call npm.cmd ci --include=dev --no-audit --no-fund
if errorlevel 1 goto failed
:launch
echo Keep this window open while using Zen Money.
start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:3001'"
call npm.cmd start
if errorlevel 1 goto failed
goto end
:missing_node
echo Install Node.js LTS 22 or 24 from https://nodejs.org/ and try again.
goto end
:failed
echo Could not start. Check internet, Node.js version and whether port 3001 is busy.
echo Send a photo of this window to the project sender if you need help.
:end
pause
