@echo off
set projectName=%1

if not "%projectName%"=="" (
    for /f "delims=" %%i in ('node "%~dp0env_loader\cli.js" load cmd %projectName%') do %%i
) else (
    for /f "delims=" %%i in ('node "%~dp0env_loader\cli.js" load cmd') do %%i
)