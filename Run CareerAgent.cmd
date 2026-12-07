@echo off
set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"
set "PROJECT_DIR=%~dp0"
cd /d "%PROJECT_DIR%"
call npm run tauri dev
if errorlevel 1 pause
