@echo off
cd /d "%~dp0"
echo Installing project dependencies...
npm install
if errorlevel 1 (
  echo Dependency installation failed. Check your Node.js and npm installation.
  pause
  exit /b 1
)
echo Starting ClassOrbit...
npm start
if errorlevel 1 pause
