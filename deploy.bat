@echo off
cd /d "%~dp0"
where gh >nul 2>nul || (echo Install GitHub CLI from https://cli.github.com, then run this file again. & pause & exit /b 1)
gh auth status >nul 2>nul || gh auth login --web --git-protocol https
for /f %%i in ('gh api user --jq .login') do set OWNER=%%i
gh repo view %OWNER%/pehraan-collection >nul 2>nul && (echo Repository already exists. Stopped so nothing is overwritten. & pause & exit /b 1)
if not exist .git (git init -b main & git add -A & git -c user.name="PEHRAAN COLLECTION" -c user.email="noreply@users.noreply.github.com" commit -m "Initial PEHRAAN COLLECTION website")
gh repo create pehraan-collection --public --source=. --remote=origin --push || (pause & exit /b 1)
gh api -X POST repos/%OWNER%/pehraan-collection/pages -f "source[branch]=main" -f "source[path]=/"
echo.
echo Done. Site will be live in 1-2 minutes at: https://%OWNER%.github.io/pehraan-collection/
pause
