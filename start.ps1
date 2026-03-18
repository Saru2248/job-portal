# Job Tracker - Quick Start Script
# This script sets up and runs the entire application

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Job Application Tracker Portal" -ForegroundColor Cyan
Write-Host "  Complete Setup & Launch Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

# Check Docker
try {
    docker --version | Out-Null
    Write-Host "✓ Docker found" -ForegroundColor Green
}
catch {
    Write-Host "✗ Docker not found. Please install Docker Desktop." -ForegroundColor Red
    exit 1
}

# Check Node.js
try {
    node --version | Out-Null
    Write-Host "✓ Node.js found" -ForegroundColor Green
}
catch {
    Write-Host "✗ Node.js not found. Please install Node.js 18+." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Starting Docker services..." -ForegroundColor Yellow
docker compose up -d postgres redis minio minio-setup nlp

Write-Host ""
Write-Host "Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "Setting up Backend..." -ForegroundColor Yellow
Set-Location "apps/api"

if (!(Test-Path "node_modules")) {
    Write-Host "Installing backend dependencies..." -ForegroundColor Cyan
    npm install
}

if (!(Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Cyan
    Copy-Item ".env.example" ".env"
}

Write-Host "Generating Prisma client..." -ForegroundColor Cyan
npx prisma generate

Write-Host "Running database migrations..." -ForegroundColor Cyan
npx prisma migrate deploy

Write-Host "Seeding database..." -ForegroundColor Cyan
npx prisma db seed

Write-Host "Starting backend server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run start:dev"

Set-Location "../.."

Write-Host ""
Write-Host "Setting up Frontend..." -ForegroundColor Yellow
Set-Location "apps/web"

if (!(Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
    npm install
}

if (!(Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Cyan
    Copy-Item ".env.example" ".env"
}

Write-Host "Starting frontend server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev"

Set-Location "../.."

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  🎉 Application is starting!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Services will be available at:" -ForegroundColor Yellow
Write-Host "  Frontend:        http://localhost:3000" -ForegroundColor Cyan
Write-Host "  Backend API:     http://localhost:4000" -ForegroundColor Cyan
Write-Host "  API Docs:        http://localhost:4000/api/docs" -ForegroundColor Cyan
Write-Host "  MinIO Console:   http://localhost:9001" -ForegroundColor Cyan
Write-Host ""
Write-Host "Default Login Credentials:" -ForegroundColor Yellow
Write-Host "  Email:    demo@example.com" -ForegroundColor Cyan
Write-Host "  Password: Password123!" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C in the terminal windows to stop the servers" -ForegroundColor Gray
Write-Host ""

# Wait a bit then open browser
Start-Sleep -Seconds 15
Write-Host "Opening browser..." -ForegroundColor Yellow
Start-Process "http://localhost:3000"
