#!/bin/bash
# Doble clic en Finder para conectar GitHub + Supabase + Vercel
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

echo "=============================================="
echo "  Menu SaaS — Conexión automática"
echo "=============================================="

if ! gh auth status &>/dev/null; then
  echo ""
  echo ">>> Inicia sesión en GitHub (se abrirá el navegador)..."
  gh auth login -h github.com -p https -w
fi

chmod +x scripts/*.sh
./scripts/connect-stack.sh

echo ""
echo "Pulsa Enter para cerrar..."
read -r
