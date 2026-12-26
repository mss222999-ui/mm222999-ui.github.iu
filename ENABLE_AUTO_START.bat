@echo off
setlocal
set "APPDIR=%~dp0"
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=(New-Object -COM WScript.Shell).CreateShortcut('%STARTUP%\STUDIO CK Auto Start.lnk'); $s.TargetPath='%APPDIR%START_STUDIO_CK.bat'; $s.WorkingDirectory='%APPDIR%'; $s.Save()"
if errorlevel 1 (
 echo Auto-start setup failed. Please run this file again.
) else (
 echo STUDIO CK will start automatically when Windows starts.
)
pause
