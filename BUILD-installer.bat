@echo off
rem Builds release\Fokus-Setup.exe on this PC. See README.md for requirements.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\build-windows.ps1"
pause
