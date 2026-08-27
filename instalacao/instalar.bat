@echo off
chcp 65001 >nul
title Instalacao - Controle Almox 11 CT
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1"
