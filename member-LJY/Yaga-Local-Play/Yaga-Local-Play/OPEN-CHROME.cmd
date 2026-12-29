@echo off
setlocal
set "GAME_FILE=%~dp0index.html"
if not exist "%GAME_FILE%" goto missing_game
set "CHROME_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME_EXE%" goto launch
set "CHROME_EXE=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME_EXE%" goto launch
set "CHROME_EXE=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME_EXE%" goto launch
echo Google Chrome was not found in the standard installation folders.
echo Open Chrome and drag index.html into its window.
pause
exit /b 1
:launch
start "" "%CHROME_EXE%" --new-window "%GAME_FILE%"
exit /b 0
:missing_game
echo index.html is missing. Extract the entire ZIP before starting.
pause
exit /b 1
