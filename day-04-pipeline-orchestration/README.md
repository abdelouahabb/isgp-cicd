# Jour 4 : Orchestration de Pipelines en Code (YAML)

## Comprendre le concept simplement
Un **Pipeline CI/CD** est la chaîne de montage automatique qui enchaîne vos contrôles sans oubli humain. Il s'écrit directement dans un fichier **YAML** versionné dans Git (*Pipeline as Code*) :
- `.github/workflows/ci-pipeline.yml` — Workflow réel au standard GitHub Actions (`on: [push, pull_request]`, dépendances `needs:`, actions épinglées `@v4`, secrets chiffrés `${{ secrets.* }}`).
- `pipeline-spec.yml` & `scripts/execute-pipeline.js` — Exécuteur local en 4 étapes chronométrées avec arrêt immédiat en cas d'erreur (*Fail-Fast*).
