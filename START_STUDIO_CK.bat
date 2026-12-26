@echo off
cd /d "%~dp0"
where pythonw >nul 2>nul
if %errorlevel%==0 (
  start "" pythonw "%~dp0server.py"
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    start "" pyw -3 "%~dp0server.py"
  ) else (
    start "" python "%~dp0server.py"
  )
)
timeout /t 2 /nobreak >nul
start "" "http://localhost:8000"
exit /b
