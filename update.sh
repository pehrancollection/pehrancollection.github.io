#!/bin/sh
cd "$(dirname "$0")"
git add -A
git -c user.name="PEHRAAN COLLECTION" -c user.email="noreply@users.noreply.github.com" commit -m "Update website"
git push
