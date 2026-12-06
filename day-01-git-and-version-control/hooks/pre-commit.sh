#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="${1:-src}"

if grep -rnE '^(<<<<<<<|=======|>>>>>>>)' "${TARGET_DIR}" 2>/dev/null; then
  echo "[BLOQUÉ] Marqueurs de conflit détectés dans ${TARGET_DIR}/ !"
  exit 1
fi

if grep -rnE '(API_SECRET|DB_PASSWORD)\s*=' "${TARGET_DIR}" 2>/dev/null; then
  echo "[BLOQUÉ] Secret codé en dur détecté dans ${TARGET_DIR}/ !"
  exit 1
fi

echo "[PRE-COMMIT OK] Aucun conflit ni secret détecté."
