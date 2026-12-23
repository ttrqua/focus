@echo off
rem Creates a "Fokus" shortcut on the desktop and starts the app.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start.ps1" -Shortcut
pause
