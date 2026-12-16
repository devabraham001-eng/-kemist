@echo off
title Kemist App - Expo Web (port 8081)
cd /d C:\Users\HP\Desktop\kemist\apps\kemist
echo Kemist app: http://localhost:8081
echo Keep this window open. Close it to stop the app.
echo.
echo IMPORTANT (once, after any fresh npm install):
echo   node scripts\fix-node26-expo57.js
echo.
set CI=1
call .\node_modules\.bin\expo.cmd start --web --port 8081
pause
