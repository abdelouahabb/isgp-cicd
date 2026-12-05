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

echo "==> Simulation de l'erreur classique : un débutant commite '.env' et 'debug.log' par accident !"
cat << 'EOF' > .env
DATABASE_URL=postgres://admin:motdepasse_local@localhost:5432/orders
STRIPE_TEST_KEY=sk_test_exemple_ne_pas_versionner
EOF

cat << 'EOF' > debug.log
[2026-12-05] Démarrage local en mode debug...
EOF

git add .env debug.log
git commit -m "wip: ajout temporaire de la config locale (OUPS .env inclus !)"

echo ""
echo "[PIÈGE ACTIVÉ] '.env' et 'debug.log' sont maintenant suivis par Git !"
echo "Même si vous créez un fichier .gitignore maintenant, Git continuera à suivre .env tant que vous ne le retirez pas de l'Index."
echo ""
echo "==> Mission à réaliser dans le laboratoire :"
echo "  1. Créez un fichier '.gitignore' (bouton + Nouveau fichier) contenant '.env' et '*.log', puis cliquez sur Enregistrer."
echo "  2. Exécutez : git rm --cached .env debug.log"
echo "  3. Exécutez : git add .gitignore"
echo "  4. Exécutez : git commit -m \"chore: ignorer .env et les logs\""
echo "  5. Vérifiez avec 'git status' : .env est toujours sur votre disque, mais Git l'ignore enfin !"
