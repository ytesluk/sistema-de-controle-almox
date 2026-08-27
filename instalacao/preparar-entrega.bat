@echo off
chcp 65001 >nul
title Preparar entrega - Controle Almox 11 CT
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0preparar-entrega.ps1"
