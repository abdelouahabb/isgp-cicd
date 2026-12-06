# TP Jour 4 : Pipelines CI/CD en Code (GitHub Actions, yamllint & Runner Auto-Hébergé sur VM Ubuntu)

Ce guide prolonge le dépôt `~/bootcamp-cicd/pulse-order` sur votre VM **Ubuntu 24.04 LTS (VMware Workstation)** pour automatiser l'ensemble des contrôles des Jours 2 et 3 dans un vrai workflow YAML.

---

## Étape 0 : Installer `yamllint` et `jq` sur Ubuntu 24.04 LTS

```bash
sudo apt update
sudo apt install -y yamllint jq
yamllint --version
```

---

## Étape 1 : Créer le Pipeline GitHub Actions Complet (`.github/workflows/ci-pipeline.yml`)

Ce pipeline exécute le Linter Ruff et l'audit Dockerfile en parallèle, lance les tests Pytest + Tornado sur une matrice Python `3.11` & `3.12`, puis construit et teste l'image Docker uniquement lors d'un push sur `main` :

```bash
cd ~/bootcamp-cicd/pulse-order
mkdir -p .github/workflows

cat << 'EOF' > .github/workflows/ci-pipeline.yml
name: PulseOrder Tornado CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  lint-and-docker-audit:
    name: Analyse Statique (Ruff) & Audit Dockerfile
    runs-on: ubuntu-latest
    steps:
      - name: Récupération du dépôt
        uses: actions/checkout@v4

      - name: Installation Python 3.12
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Vérification Ruff
        run: |
          pip install ruff==0.9.6
          ruff check .

      - name: Vérification des règles de sécurité Dockerfile
        run: |
          grep -qE '^FROM python:[0-9]+\.[0-9]+' Dockerfile
          grep -qE '^USER appuser' Dockerfile
          grep -qE '^HEALTHCHECK' Dockerfile

  tests-matrix:
    name: Tests Unitaires & Intégration Tornado
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ['3.11', '3.12']
    steps:
      - name: Récupération du dépôt
        uses: actions/checkout@v4

      - name: Installation Python ${{ matrix.python-version }}
        uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python-version }}
          cache: 'pip'

      - name: Installation des dépendances
        run: pip install -r requirements.txt

      - name: Exécution Pytest + Couverture >= 80%
        run: pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80

  build-and-smoke:
    name: Build Docker & Smoke Test HTTP
    needs: [lint-and-docker-audit, tests-matrix]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Récupération du dépôt
        uses: actions/checkout@v4

      - name: Construction image Docker
        run: docker build -t pulse-order-tornado:${{ github.sha }} .

      - name: Smoke Test du conteneur Tornado
        run: |
          docker run -d --name ci-smoke -p 8888:8888 pulse-order-tornado:${{ github.sha }}
          sleep 2
          curl -fsS http://127.0.0.1:8888/healthz
          docker rm -f ci-smoke
EOF
```

---

## Étape 2 : Valider le YAML Localement avec `yamllint`

```bash
yamllint -d "{extends: relaxed, rules: {line-length: {max: 120}}}" .github/workflows/ci-pipeline.yml
```

---

## Étape 3 : Pousser le Pipeline sur GitHub et Observer l'Exécution en Direct

```bash
git add .github/workflows/ci-pipeline.yml
git commit -m "ci: ajout workflow GitHub Actions Python/Tornado + matrice + Docker"
git push origin main
```
Ouvrez votre dépôt sur **GitHub -> onglet Actions** et observez les jobs parallèles (`lint-and-docker-audit` + `tests-matrix`) suivis du job conditionnel `build-and-smoke` !

---

## Étape 4 : Tester le Fail-Fast sur une Pull Request

```bash
git switch -c feature/test-pr-gate
sed -i '1i import os' src/pricing.py
git add src/pricing.py
git commit -m "test: vérification blocage CI sur PR"
git push -u origin feature/test-pr-gate
```
Ouvrez la Pull Request sur GitHub : le job `lint-and-docker-audit` passe au **ROUGE**, et `build-and-smoke` ne tourne pas ! Corrigez ensuite :

```bash
sed -i '1d' src/pricing.py
git add src/pricing.py
git commit -m "fix: suppression import inutilisé"
git push origin feature/test-pr-gate
git switch main
```

---

## Étape 5 : (Bonus Avancé) Connecter un Runner Auto-Hébergé depuis votre VM Ubuntu

Sur GitHub : **Settings -> Actions -> Runners -> New self-hosted runner -> Linux (x64)** pour récupérer votre token éphémère, puis sur votre VM Ubuntu :

```bash
mkdir -p ~/actions-runner && cd ~/actions-runner
curl -fsSL -o actions-runner-linux-x64.tar.gz \
  https://github.com/actions/runner/releases/download/v2.322.0/actions-runner-linux-x64-2.322.0.tar.gz
tar xzf actions-runner-linux-x64.tar.gz

# Remplacez URL et TOKEN par ceux affichés dans GitHub :
./config.sh --url https://github.com/VOTRE_PSEUDO/pulse-order --token VOTRE_TOKEN_EPHEMERE

# Installer en service systemd Ubuntu (démarre automatiquement) :
sudo ./svc.sh install
sudo ./svc.sh start
sudo ./svc.sh status
```
*(Dans votre YAML, il suffit alors de changer `runs-on: ubuntu-latest` en `runs-on: self-hosted` pour que votre VM Ubuntu exécute les jobs !)*
