#!/usr/bin/env bash
set -euo pipefail

DAY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "${DAY_DIR}/.." && pwd)"
SANDBOX_DIR="${ROOT_DIR}/.sandbox/day-01-repo"

rm -rf "${SANDBOX_DIR}"
mkdir -p "${SANDBOX_DIR}/src"

echo "==> Step 1: Initializing isolated Git repository in .sandbox/day-01-repo"
cd "${SANDBOX_DIR}"
git init -b main
git config user.name "Bootcamp Student"
git config user.email "student@devops-bootcamp.local"

echo "==> Step 2: Installing pre-commit hook into .git/hooks/pre-commit"
cp "${DAY_DIR}/hooks/pre-commit.sh" .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit

echo "==> Step 3: Creating initial commit on 'main' (Git automatically runs .git/hooks/pre-commit)"
cp "${DAY_DIR}/src/app.js" src/app.js
git add src/app.js
git commit -m "chore: initial service metadata module"

echo "==> Step 4: Creating feature branch 'feature/health-probe'"
git checkout -b feature/health-probe
cat << 'EOF' >> src/app.js

export function checkReadiness() {
  return { ready: true, checks: ['config', 'memory'] };
}
EOF

git add src/app.js
git commit -m "feat(health): add checkReadiness endpoint helper"

echo "==> Step 5: Merging 'feature/health-probe' into 'main' (--no-ff)"
git checkout main
git merge --no-ff feature/health-probe -m "Merge branch 'feature/health-probe' into main"

echo ""
echo "==> Resulting Git Commit Graph:"
git log --graph --oneline --decorate --all
