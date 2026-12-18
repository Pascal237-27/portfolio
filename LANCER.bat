@echo off
title Portfolio Blaise
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js n est pas installe. Installe la version LTS sur https://nodejs.org puis relance ce fichier.
  pause
  exit /b
)
if not exist node_modules (
  echo Installation des dependances, patiente...
  call npm install
)
start "" http://localhost:5173
call npm run dev
pause
