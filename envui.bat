@echo off
cd /d "%~dp0env_loader"
if not exist node_modules (
    echo [EnvLoader] First time setup: Installing dependencies...
    npm install
)
echo [EnvLoader] Starting UI Server...
node server.js
