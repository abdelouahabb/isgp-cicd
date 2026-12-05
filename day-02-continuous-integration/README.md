# Jour 2 : Intégration Continue (CI) — Linting & Tests Unitaires Automatisés

## Comprendre le concept simplement
Autrefois, chaque développeur travaillait dans son coin pendant des semaines avant de fusionner son code à la dernière minute : c'était l'assurance de tout casser.
Avec **l'Intégration Continue (CI)**, chaque modification déclenche immédiatement deux gardes du corps automatiques :
1. **Le Linter (`scripts/lint.js`)** : Vérifie la grammaire du code et bloque les instructions interdites (`eval()`, `debugger`, `var`).
2. **Les Tests Unitaires (`tests/orderPricing.test.js`)** : Vérifient mathématiquement que le calcul des prix, remises promo (`DEVOPS20`), TVA et frais de port gratuits dès 100 € donne toujours le résultat exact attendu.

## Fichiers du dossier
- `src/orderPricing.js` — Moteur de calcul de commande.
- `tests/orderPricing.test.js` — Suite de tests unitaires automatisés (`node:test`).
- `scripts/lint.js` — Analyseur statique du code.
- `scripts/ci-gate.sh` — Script complet du portail CI (échoue immédiatement si une étape échoue).
