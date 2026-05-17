#!/usr/bin/env bash
# Solo GitHub (si ya tienes Supabase/Vercel aparte)
set -euo pipefail
cd "$(dirname "$0")/.."
REPO_NAME="${1:-menu-saas-platform}"

[ -d .git ] || git init -b main
git add -A
git diff --cached --quiet || git commit -m "Menu SaaS: multi-tenant + membresías + WebP"
gh auth status || gh auth login -h github.com -p https -w
gh repo create "$REPO_NAME" --public --source=. --remote=origin --push 2>/dev/null || git push -u origin main
gh repo view --web
