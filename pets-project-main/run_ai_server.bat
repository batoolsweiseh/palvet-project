@echo off
echo ===================================================
echo   Starting Pets AI Assistant Server
echo ===================================================

cd vet-chatbot

echo [1/3] Checking dependencies...
pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo Error installing dependencies. Please check Python installation.
    pause
    exit /b
)

echo [2/3] Checking for Ollama...
echo       Make sure you have Ollama installed and running.
echo       Run "ollama pull llama3.2" in another terminal if you haven't yet.

echo [3/3] Starting Server...
python api.py
pause
