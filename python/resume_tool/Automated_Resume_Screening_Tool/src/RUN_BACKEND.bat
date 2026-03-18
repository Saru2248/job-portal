@echo off
cd /d "E:\IIT project executed\python\stock-market-data-analyzer"

echo Activating virtual environment...
call .venv\Scripts\activate

echo Starting FastAPI backend on port 8000...
python -m uvicorn api.app:app --reload --port 8000
pause
