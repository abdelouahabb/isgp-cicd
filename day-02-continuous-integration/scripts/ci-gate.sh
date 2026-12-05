#!/usr/bin/env bash
set -euo pipefail

DAY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${DAY_DIR}"

echo "=================================================="
echo "Day 2 Continuous Integration Gate"
echo "=================================================="

echo ""
echo "--> Stage 1/2: Static Code Analysis"
node scripts/lint.js

echo ""
echo "--> Stage 2/2: Automated Unit Tests"
node --test tests/orderPricing.test.js

echo ""
echo "=================================================="
echo "[CI SUCCESS] Code is clean, tested, and ready to merge!"
echo "=================================================="
