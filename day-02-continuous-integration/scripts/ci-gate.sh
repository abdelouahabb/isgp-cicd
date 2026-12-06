#!/usr/bin/env bash
set -euo pipefail

echo "==> [1/2] Analyse Statique Python (Ruff)"
ruff check .

echo "==> [2/2] Tests Unitaires + Intégration Tornado + Couverture >= 80%"
pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80

echo "==> [CI VERT] Code Python/Tornado propre, testé et couvert >= 80% !"
