@echo off
cd /d "E:\IIT project executed\python\stock-market-data-analyzer\apps\web"

echo Installing Node modules (first time only)...
npm install

echo Starting Next.js frontend on port 3000...
npm run dev
pause
