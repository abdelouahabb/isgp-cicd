#!/usr/bin/env bash
set -euo pipefail

DAY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "${DAY_DIR}/.." && pwd)"
LAB_ROOT="${ROOT_DIR}/.sandbox/live-git-lab"
TEAMMATE_REPO="${LAB_ROOT}/teammate-repo"

if [ ! -d "${TEAMMATE_REPO}/.git" ]; then
  bash "${DAY_DIR}/scripts/setup-live-repo.sh"
fi

echo "==> Teammate (Alex) pulling latest 'origin/main' and pushing a new commit..."
cd "${TEAMMATE_REPO}"
git pull --ff-only origin main

cat << 'EOF' >> README.md

## Team Note (Pushed by Alex)
- Remember to run `git fetch origin` and `git pull origin main` before starting a new feature branch.
EOF

git add README.md
git commit -m "docs: add team sync reminder from Alex"
git push origin main

echo ""
echo "[TEAMMATE PUSHED] 'origin/main' now has a new commit ahead of your local student-repo!"
echo "Try running in your Live Git Terminal:"
echo "  1. git fetch origin"
echo "  2. git log --oneline --graph --decorate --all"
echo "  3. git pull origin main"
