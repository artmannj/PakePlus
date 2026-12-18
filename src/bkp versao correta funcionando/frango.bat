@echo off
cd /d "%~dp0"
title Servidor Frangos - Artmann Softwares

echo ==========================================
echo   INICIANDO SISTEMA DE VENDAS DE FRANGOS
echo   Artmann Softwares
echo ==========================================
echo.
echo Abrindo o navegador em http://localhost:8000
echo.
echo IMPORTANTE: NAO FECHE ESTA JANELA enquanto
echo estiver usando o aplicativo.
echo.
echo Para parar o servidor: feche esta janela.
echo ==========================================
echo.

start "" "http://localhost:8000/index.html"

python -m http.server 8000

pause