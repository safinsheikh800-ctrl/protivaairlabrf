@echo off
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (node serve.mjs) else (py -m http.server 8765 --directory dist)
pause
