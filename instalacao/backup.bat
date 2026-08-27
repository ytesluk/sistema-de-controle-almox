@echo off
chcp 65001 >nul
title Backup - Controle Almox 11 CT
cd /d "%~dp0.."
set "DESTINO=%~1"
if "%DESTINO%"=="" set /p DESTINO=Onde salvar o backup (ex: D:\Backups ou E:\ do pendrive): 
if "%DESTINO%"=="" goto :fim
call npm run backup -- "%DESTINO%"
:fim
echo.
pause
