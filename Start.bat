@echo off
title Big Data Quest
cd /d "%~dp0"
where py >nul 2>nul && (py -3 server.py & goto end)
where python >nul 2>nul && (python server.py & goto end)
echo Python was not found, so the site opens without the AI helper.
start "" index.html
:end
if errorlevel 1 pause
