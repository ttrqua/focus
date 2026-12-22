@echo off
rem Fokus: run without building anything. Needs Microsoft Edge or Google Chrome.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start.ps1"
if errorlevel 1 pause
