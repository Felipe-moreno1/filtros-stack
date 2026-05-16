#!/usr/bin/env bash
# Conecta GitHub + Supabase + Vercel en un solo paso (ejecutar en Terminal)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REPO_NAME="${GITHUB_REPO_NAME:-menu-saas-platform}"
SUPABASE_PROJECT_REF="${SUPABASE_PROJECT_REF:-}"

echo "==> 1/5 Git"
if [ ! -d .git ]; then
  git init -b main
fi
git add -A
if ! git diff --cached --quiet 2>/dev/null; then
  git commit -m "Initial commit: menu SaaS multi-tenant (Supabase + Vercel)"
fi

echo "==> 2/5 GitHub"
if ! gh auth status &>/dev/null; then
  echo "Inicia sesión en GitHub (se abrirá el navegador):"
  gh auth login -h github.com -p https -w
fi

if ! git remote get-url origin &>/dev/null; then
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
else
  git push -u origin main
fi

echo "Repo: $(gh repo view --json url -q .url)"

echo "==> 3/5 Supabase CLI"
if ! command -v supabase &>/dev/null; then
  echo "Instala: brew install supabase/tap/supabase"
  exit 1
fi

if [ -z "$SUPABASE_PROJECT_REF" ]; then
  echo "Define SUPABASE_PROJECT_REF (Dashboard → Settings → General → Reference ID)"
  read -r -p "Project ref: " SUPABASE_PROJECT_REF
fi

supabase login
supabase link --project-ref "$SUPABASE_PROJECT_REF"
supabase db push

echo "==> 4/5 Vercel"
if ! command -v vercel &>/dev/null; then
  npm i -g vercel
fi
vercel login
vercel link --yes
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add NEXT_PUBLIC_ROOT_DOMAIN production

echo "==> 5/5 Deploy"
vercel --prod

echo ""
echo "Listo. Añade en GitHub → Settings → Secrets:"
echo "  NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY"
echo "  SUPABASE_ACCESS_TOKEN, SUPABASE_PROJECT_ID, SUPABASE_DB_PASSWORD"
echo ""
echo "Superadmin en Supabase SQL:"
echo "  update public.profiles set is_superadmin = true where email = 'TU_EMAIL';"
