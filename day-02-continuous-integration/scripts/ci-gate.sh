#!/usr/bin/env bash
# Mode strict Bash : -e stoppe au 1er exit != 0 (Fail-Fast !), -u interdit les variables vides
set -euo pipefail

# Étape 1 (la plus rapide : ~0.2s) -> bloque les erreurs de lint avant de lancer Pytest
echo "==> [1/2] Analyse Statique Python (Ruff)"
ruff check .

# Étape 2 -> lance unitaires + intégration Tornado + exige >= 80 % de couverture sur src/
echo "==> [2/2] Tests Unitaires + Intégration Tornado + Couverture >= 80%"
pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80

echo "==> [CI VERT] Code Python/Tornado propre, testé et couvert >= 80% !"
