#!/bin/sh
cd "$(dirname "$0")"
command -v gh >/dev/null || { echo "Install GitHub CLI: https://cli.github.com"; exit 1; }
gh auth status >/dev/null 2>&1 || gh auth login --web --git-protocol https
OWNER=$(gh api user --jq .login)
gh repo view "$OWNER/pehraan-collection" >/dev/null 2>&1 && { echo "Repository already exists. Stopped so nothing is overwritten."; exit 1; }
[ -d .git ] || { git init -b main && git add -A && git -c user.name="PEHRAAN COLLECTION" -c user.email="noreply@users.noreply.github.com" commit -m "Initial PEHRAAN COLLECTION website"; }
gh repo create pehraan-collection --public --source=. --remote=origin --push || exit 1
gh api -X POST "repos/$OWNER/pehraan-collection/pages" -f "source[branch]=main" -f "source[path]=/"
echo "Live in 1-2 minutes: https://$OWNER.github.io/pehraan-collection/"
