#!/usr/bin/env bash
# Mode strict Bash : -e stoppe au 1er exit != 0 (Fail-Fast !), -u interdit variables vides, -o pipefail protège les pipes
set -euo pipefail

# Étape 1 (la plus rapide : ~0.2s) -> bloque les erreurs de lint/formatage avant la sécurité et les tests
echo "==> [1/3] Analyse Statique & Formatage Python (Ruff)"
ruff check .
ruff format --check .

# Étape 2 -> audit sécurité statique SAST sur src/ (-r récursif, -ll sévérité Moyenne et Haute uniquement)
echo "==> [2/3] Audit Sécurité Statique SAST (Bandit)"
bandit -r src/ -ll

# Étape 3 -> lance unitaires + intégration Tornado + exige >= 80 % de couverture Lignes & Branches sur src/
echo "==> [3/3] Tests Unitaires + Intégration Tornado + Couverture >= 80% (--cov-branch)"
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80

echo "==> [CI VERT] Code Python/Tornado propre, audité SAST, testé et couvert >= 80% !"
