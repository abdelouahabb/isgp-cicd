#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -n "${1:-}" ]; then
  TARGET_DIR="$1"
elif [[ "${SCRIPT_DIR}" == *"/.git/hooks" ]]; then
  TARGET_DIR="$(git rev-parse --show-toplevel)/src"
else
  TARGET_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)/src"
fi

echo "=================================================="
echo "[Pre-Commit Gate] Scanning directory: ${TARGET_DIR}"
echo "=================================================="

FAILED=0

# 1. Check for unresolved Git merge conflict markers
echo "[1/3] Checking for unresolved merge conflict markers..."
if grep -rnE '^(<<<<<<<|=======|>>>>>>>)' "${TARGET_DIR}" 2>/dev/null; then
  echo "  [FAIL] Merge conflict markers found! Resolve conflicts before committing."
  FAILED=1
else
  echo "  [PASS] No merge conflict markers detected."
fi

# 2. Check for hardcoded secrets / API keys
echo "[2/3] Scanning for hardcoded credentials or tokens..."
SECRET_MATCHES="$(grep -rnE '(API_SECRET|SECRET_KEY|AWS_SECRET|PRIVATE_KEY|PASSWORD)\s*=\s*["'\''][^"'\'']{6,}["'\'']' "${TARGET_DIR}" 2>/dev/null | grep -vE '^[^:]+:[0-9]+:[[:space:]]*//' || true)"
if [ -n "${SECRET_MATCHES}" ]; then
  echo "${SECRET_MATCHES}"
  echo "  [FAIL] Hardcoded secret detected! Move secrets to environment variables."
  FAILED=1
else
  echo "  [PASS] Zero hardcoded credentials found."
fi

# 3. Validate JavaScript syntax with node --check
echo "[3/3] Validating JavaScript syntax..."
for file in "${TARGET_DIR}"/*.js; do
  if [ -f "${file}" ]; then
    if node --check "${file}"; then
      echo "  [PASS] Syntax valid: $(basename "${file}")"
    else
      echo "  [FAIL] Syntax error in $(basename "${file}")"
      FAILED=1
    fi
  fi
done

echo "--------------------------------------------------"
if [ "${FAILED}" -ne 0 ]; then
  echo "[BLOCKED] Commit rejected by pre-commit hook."
  exit 1
fi

echo "[APPROVED] All pre-commit checks passed!"
exit 0
