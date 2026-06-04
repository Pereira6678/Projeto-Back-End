@echo off
cd /d "C:\Users\junio\Desktop\Projeto Back-end\Projeto Back-end\Projeto Back-end"
echo [%date% %time%] Starting server >> server-start.log
"C:\nvm4w\nodejs\node.exe" server.js >> server-start.log 2>&1
if %ERRORLEVEL% neq 0 echo [%date% %time%] Server stopped with exit code %ERRORLEVEL% >> server-start.log
