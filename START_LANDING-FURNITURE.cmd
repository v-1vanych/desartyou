@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "assets\site\cover_9.jpg" (
  echo Downloading photos once...
  powershell -NoProfile -ExecutionPolicy Bypass -File "tools\fetch_site_interiors.ps1"
)
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\server.ps1"
