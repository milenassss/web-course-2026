@echo off
setlocal
cd /d "%~dp0"
title Lab 14 - Tests
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing
if exist "node_modules\.bin\vitest.cmd" goto test
echo Installing dependencies. Internet is required...
call npm.cmd ci --include=dev --no-audit --no-fund
if errorlevel 1 goto failed
:test
call npm.cmd test
if errorlevel 1 goto failed
echo All tests passed.
goto end
:missing
echo Install Node.js LTS from https://nodejs.org/ and try again.
goto end
:failed
echo The command failed. Read the output above or send a photo to the project sender.
:end
pause
