#!/usr/bin/env bash
set -euo pipefail

DAY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "${DAY_DIR}/.." && pwd)"
STUDENT_REPO="${ROOT_DIR}/.sandbox/live-git-lab/student-repo"

if [ ! -d "${STUDENT_REPO}/.git" ]; then
  bash "${DAY_DIR}/scripts/setup-live-repo.sh"
fi

cd "${STUDENT_REPO}"
git merge --abort 2>/dev/null || true
git switch main

# S'assurer qu'il y a au moins 2 commits pour reculer d'un cran
echo "// note d'évolution" >> src/app.js
git add src/app.js
git commit -m "chore: mise à jour mineure sur main" >/dev/null 2>&1 || true

FIRST_SHA="$(git rev-list --max-parents=0 HEAD | head -n 1 | cut -c1-7)"

echo "==> Inspection directe d'un ancien commit (${FIRST_SHA}) avec 'git checkout ${FIRST_SHA}'..."
git checkout "${FIRST_SHA}" 2>&1

echo ""
echo "[HEAD DÉTACHÉ] Vous n'êtes plus sur une branche, HEAD pointe directement sur le commit ${FIRST_SHA} !"
echo "==> Comment en sortir proprement :"
echo "  - Pour simplement revenir au présent sur main : git switch main"
echo "  - Pour créer une nouvelle branche à partir d'ici : git switch -c exploration-v1"
