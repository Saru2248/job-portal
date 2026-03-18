@echo off
cd /d "E:\IIT project executed\python\stock-market-data-analyzer"

echo Deleting old virtual environment...
rmdir .venv /s /q

echo Creating new virtual environment...
"C:\Users\Urmila Dhumal\AppData\Local\Programs\Python\Python311\python.exe" -m venv .venv

echo Activating venv...
call .venv\Scripts\activate

echo Installing required Python packages...
pip install fastapi uvicorn[standard] pandas numpy ta yfinance python-dotenv pydantic plotly requests

echo Initializing database...
python db\init_db.py

echo Installation complete!
pause
