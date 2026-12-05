#!/usr/bin/env bash
set -euo pipefail

DAY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "${DAY_DIR}/.." && pwd)"
STUDENT_REPO="${ROOT_DIR}/.sandbox/live-git-lab/student-repo"

if [ ! -d "${STUDENT_REPO}/.git" ]; then
  bash "${DAY_DIR}/scripts/setup-live-repo.sh"
fi

cd "${STUDENT_REPO}"

# Abort any unfinished merge and return cleanly to main first
git merge --abort 2>/dev/null || true
git reset --hard HEAD
git switch main

# Delete branch if it existed from a prior run
git branch -D feature/regional-tax 2>/dev/null || true

echo "==> 1. Creating branch 'feature/regional-tax' and updating src/config.js"
git switch -c feature/regional-tax
cat << 'EOF' > src/config.js
// Day 1 Starter Configuration Module
export const SERVICE_NAME = 'pulse-order-service';
export const REQUEST_TIMEOUT_MS = 8000;
export const MAX_RETRIES = 5;
export const DEFAULT_TAX_RATE = 0.12;
EOF
git add src/config.js
git commit -m "feat(config): raise timeout to 8000ms and tax rate to 12% for EU"

echo "==> 2. Switching back to 'main' and committing a competing change on the same lines"
git switch main
cat << 'EOF' > src/config.js
// Day 1 Starter Configuration Module
export const SERVICE_NAME = 'pulse-order-service';
export const REQUEST_TIMEOUT_MS = 2500;
export const MAX_RETRIES = 2;
export const DEFAULT_TAX_RATE = 0.09;
EOF
git add src/config.js
git commit -m "perf(config): tighten timeout to 2500ms and adjust tax rate to 9%"

echo "==> 3. Attempting 'git merge feature/regional-tax' into 'main'..."
set +e
MERGE_OUTPUT="$(git merge feature/regional-tax 2>&1)"
MERGE_EXIT=$?
set -e

echo "${MERGE_OUTPUT}"
echo ""
echo "==> Current 'git status -s' (UU = Unmerged / Both Modified):"
git status -s
echo ""
echo "==> Next Steps to Resolve:"
echo "  1. Open src/config.js in the Live Repo Editor and remove <<<<<<<, =======, >>>>>>> markers."
echo "  2. Save src/config.js."
echo "  3. Run: git add src/config.js"
echo "  4. Run: git commit -m \"fix: resolve config merge conflict\""
exit 0
