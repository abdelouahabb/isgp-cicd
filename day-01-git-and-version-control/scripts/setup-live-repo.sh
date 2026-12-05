#!/usr/bin/env bash
set -euo pipefail

DAY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "${DAY_DIR}/.." && pwd)"
LAB_ROOT="${ROOT_DIR}/.sandbox/live-git-lab"
REMOTE_DIR="${LAB_ROOT}/origin.git"
STUDENT_REPO="${LAB_ROOT}/student-repo"
TEAMMATE_REPO="${LAB_ROOT}/teammate-repo"

rm -rf "${LAB_ROOT}"
mkdir -p "${LAB_ROOT}"

echo "==> 1. Creating bare remote repository (origin.git)"
git init --bare -b main "${REMOTE_DIR}"

echo "==> 2. Cloning student working repository from origin.git"
git clone "${REMOTE_DIR}" "${STUDENT_REPO}"
cd "${STUDENT_REPO}"
git config user.name "Bootcamp Developer"
git config user.email "dev@bootcamp.local"

mkdir -p src
cp "${DAY_DIR}/src/config.js" src/config.js
cp "${DAY_DIR}/src/app.js" src/app.js
cat << 'EOF' > README.md
# PulseOrder Live Git Lab Repository

Edit files in `src/`, stage with `git add`, commit with `git commit`, branch with `git switch -c`, and push to `origin`!
EOF

git add .
git commit -m "chore: initial project structure with config and app"
git push -u origin main

echo "==> 3. Preparing secondary teammate clone for collaboration exercises"
git clone "${REMOTE_DIR}" "${TEAMMATE_REPO}"
cd "${TEAMMATE_REPO}"
git config user.name "Alex (Teammate)"
git config user.email "alex@bootcamp.local"

echo ""
echo "[READY] Live Git workspace initialized at .sandbox/live-git-lab/student-repo"
cd "${STUDENT_REPO}"
git status -sb
git remote -v
