# PowerShell script to start the frontend server
Write-Host "Starting Chatbot Frontend Server..." -ForegroundColor Green
Write-Host ""

# Navigate to frontend directory
Set-Location -Path "frontend"

# Check if Python is available
try {
    $pythonVersion = python --version
    Write-Host "Python found: $pythonVersion" -ForegroundColor Cyan
} catch {
    Write-Host "Error: Python not found. Please install Python 3.7 or higher." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Green
Write-Host "Starting web server on http://localhost:8000" -ForegroundColor Green
Write-Host "Open http://localhost:8000 in your browser" -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "=" * 60 -ForegroundColor Green
Write-Host ""

python -m http.server 8000
