# Cours Complet Jour 2 : L'Intégration Continue (CI), le Linting & les Tests Automatisés

Bienvenue dans la deuxième journée du Bootcamp DevOps & CI/CD. Hier, nous avons appris à versionner notre code proprement avec **Git**. Aujourd'hui, nous répondons à la question suivante : *comment s'assurer automatiquement que chaque nouveau commit ne casse rien avant de le fusionner dans `main` ?*

---

## 1. C'est quoi l'Intégration Continue (CI) ?

Autrefois, les développeurs travaillaient chacun dans leur coin pendant plusieurs semaines, puis tentaient de réunir tout le code juste avant la mise en production. Résultat : des dizaines de bugs cachés surgissaient en même temps (« l'enfer de l'intégration »).

**L'Intégration Continue (CI)** repose sur deux règles simples :
1. Fusionner son code souvent (petits changements réguliers via Pull Request).
2. Faire vérifier **automatiquement** chaque changement par un robot dans un environnement propre et identique pour tout le monde (ce qui met fin au célèbre *« Pourtant ça marchait sur ma machine ! »*).

---

## 2. La Pyramide des Tests

```text
          /\
         /  \        Tests End-to-End (E2E) ~10 %
        / E2E\       Simulent un vrai utilisateur dans le navigateur (lents)
       /------\
      / Intég. \     Tests d'Intégration ~20 %
     /----------\    Vérifient que plusieurs briques communiquent bien (ex: API HTTP + calcul)
    /  Unitaires \   Tests Unitaires ~70 %
   /--------------\  Testent une seule fonction isolée en quelques millisecondes
```

- **Tests Unitaires** (`tests/orderPricing.test.js`) : Rapides, isolés, sans réseau ni base de données. Ils vérifient la logique métier pure (remises, TVA, frais de port, cas invalides).
- **Tests d'Intégration** (`tests/api.integration.test.js`) : Démarrent le vrai serveur HTTP (`src/apiServer.js`) et envoient de vraies requêtes `POST /api/quote` pour vérifier que l'API et le moteur de calcul fonctionnent ensemble.

---

## 3. Les 4 Étapes de notre Portail CI (Fail-Fast)

Notre script `scripts/ci-gate.sh` exécute 4 contrôles successifs. Dès qu'une étape renvoie un **code de sortie différent de `0`**, le pipeline s'arrête immédiatement (*Fail-Fast*) :
1. **Analyse Statique / Linter (`scripts/lint.js`)** : Vérifie la syntaxe et bloque `debugger`, `eval()` et `var`.
2. **Tests Unitaires (`node --test tests/orderPricing.test.js`)** : Vérifie les règles métier selon le modèle **AAA** (*Arrange, Act, Assert*).
3. **Tests d'Intégration API (`node --test tests/api.integration.test.js`)** : Vérifie les routes HTTP `/healthz` et `/api/quote`.
4. **Couverture de Code (`scripts/coverage-check.js`)** : Mesure le pourcentage réel de lignes exécutées par les tests et exige un seuil minimum de `80 %`.
