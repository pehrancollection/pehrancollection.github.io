@echo off
cd /d "%~dp0"
git add -A
git -c user.name="PEHRAAN COLLECTION" -c user.email="noreply@users.noreply.github.com" commit -m "Update website"
git push
echo Done. Changes appear on the live site in 1-2 minutes.
pause
