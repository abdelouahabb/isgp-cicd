# TP Jour 4 : Orchestration CI/CD — On-Premise Offline-First (Jenkins LTS) & Option Cloud (GitHub Actions YAML)

> **Environnement :** Ubuntu 24.04 LTS · On-Premise Jenkins LTS · yamllint · Option GitHub Actions

Fidèle à notre approche Offline-First (réplicable en banque ou réseau privé sans cloud tiers), vous orchestrez votre chaîne 100 % en local sur votre VM Ubuntu avec Jenkins LTS + Jenkinsfile (relié à votre dépôt Git local ~/serveur-git/pulse-order.git), ET vous maîtrisez l’équivalent YAML déclaratif (.github/workflows/ci-pipeline.yml) validé localement avec yamllint.

## Prérequis

- 100 % indépendant des Jours 1–3 : si vous démarrez directement au Jour 4, exécutez le bloc « Démarrage autonome » ci-dessus pour récupérer en 1 seconde Dockerfile, requirements.txt, src/, tests/ et le dépôt Git local !
- Voie On-Premise (recommandée, zéro cloud) : Jenkins LTS + HashiCorp Vault sur votre VM Ubuntu.
- Option Cloud (facultative) : un compte GitHub uniquement si vous souhaitez tester l’Étape 4 en ligne.

## Étape 0 — (Voie Souveraine On-Premise) Installer Docker (si absent), Java 21 & Jenkins LTS (:8090)

**Objectif :** Installer tous les outils requis du Jour 4 (Git, Python 3.12 venv, jq, yamllint, Docker Engine si vous démarrez sur une VM neuve, OpenJDK 21 et Jenkins LTS en service systemd natif sur le port 8090).

```bash
# 1. Installer les paquets système Ubuntu 24.04 + OpenJDK 21 (requis par Jenkins LTS) :
sudo apt update
sudo apt install -y git fontconfig openjdk-21-jre python3 python3-venv python3-pip curl wget jq yamllint gnupg ca-certificates nano

# 2. Installer Docker Engine automatiquement s'il n'a pas encore été installé au Jour 3 :
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
fi

# 3. Ajouter le dépôt officiel Jenkins LTS et installer le service systemd :
sudo wget -qO /usr/share/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key
echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null
sudo apt update && sudo apt install -y jenkins

# 4. Configurer Jenkins sur le port 8090 + autoriser les dépôts Git locaux (file://) + accès Docker :
sudo mkdir -p /etc/systemd/system/jenkins.service.d
sudo nano /etc/systemd/system/jenkins.service.d/override.conf
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[Service]
Environment="JENKINS_PORT=8090"
Environment="JAVA_OPTS=-Djava.awt.headless=true -Dhudson.plugins.git.GitSCM.ALLOW_LOCAL_CHECKOUT=true"

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Donner à l'utilisateur système "jenkins" l'accès à Docker (-aG) et la permission de traverser (o+rx) vers ~/serveur-git,
# puis recharger la configuration systemd (daemon-reload) avant de redémarrer Jenkins :
sudo usermod -aG docker jenkins
chmod o+rx "$HOME" && [ -d "$HOME/serveur-git" ] && chmod -R a+rX "$HOME/serveur-git" || true
sudo systemctl daemon-reload && sudo systemctl restart jenkins

# 5. Vérifier Java/Jenkins/Docker et afficher le mot de passe administrateur initial :
java -version && docker --version
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```

> **Note :** Ouvrez http://127.0.0.1:8090 dans le navigateur de votre VM Ubuntu : collez le mot de passe initial -> cliquez sur "Install suggested plugins" -> créez votre compte administrateur local.

**Résultat attendu :** L’interface web Jenkins LTS répond sur http://127.0.0.1:8090 avec accès direct à Python, Docker et votre dépôt Git local.

## Étape 1 — (On-Premise) Créer votre Jenkinsfile déclaratif et exécuter le pipeline depuis votre dépôt Git local

**Objectif :** Versionner la chaîne CI/CD (création .venv + Lint Ruff + Tests Pytest >= 80 % + Build Docker + Smoke Test) dans un Jenkinsfile et le lancer depuis ~/serveur-git/pulse-order.git.

```bash
mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order

# Autonomie totale Jour 4 : si vous démarrez au Jour 4, récupère le projet + initialise Git et le serveur bare local !
if [ ! -f Dockerfile ] || [ ! -f src/app.py ]; then
  curl -fsSL https://abdelouahabb.github.io/isgp-cicd/static-api/bundles/day-04-flat.tar.gz | tar -xz
fi
git config user.email >/dev/null 2>&1 || (git config --global user.name "DevOps Bootcamp" && git config --global user.email "devops@pulse.local")
[ -d .git ] || (git init -b main && git add . && git commit -m "chore: initialisation autonome Jour 4")
[ -d ~/serveur-git/pulse-order.git ] || (mkdir -p ~/serveur-git && git init --bare ~/serveur-git/pulse-order.git)
git remote get-url origin >/dev/null 2>&1 || git remote add origin ~/serveur-git/pulse-order.git

# Créer un Jenkinsfile déclaratif autonome (Pipeline-as-Code 100 % souverain)
# Ouvrir Jenkinsfile avec nano :
nano Jenkinsfile
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
pipeline {
    agent any

    options {
        timestamps()
        timeout(time: 10, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    stages {
        stage('1. Environnement .venv, Lint Ruff & Sécurité Dockerfile') {
            steps {
                sh '''
                    set -euo pipefail
                    python3 -m venv .venv
                    . .venv/bin/activate
                    pip install --quiet -r requirements.txt
                    ruff check .
                    grep -qE "^USER appuser" Dockerfile
                    grep -qE "^HEALTHCHECK" Dockerfile
                '''
            }
        }
        stage('2. Tests Pytest & Couverture >= 80%') {
            steps {
                sh '.venv/bin/pytest -v --cov=src --cov-fail-under=80'
            }
        }
        stage('3. Build Docker & Smoke Test') {
            steps {
                sh 'docker build -t pulse-order-tornado:${BUILD_NUMBER} .'
                sh '''
                    docker run -d --name ci-smoke-${BUILD_NUMBER} -p 127.0.0.1:18888:8888 pulse-order-tornado:${BUILD_NUMBER}
                    sleep 2
                    curl -fsS http://127.0.0.1:18888/healthz
                '''
            }
        }
    }

    post {
        always {
            sh 'docker rm -f ci-smoke-${BUILD_NUMBER} 2>/dev/null || true'
        }
    }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git add Jenkinsfile
git diff --cached --quiet || git commit -m "ci(jenkins): ajout Jenkinsfile déclaratif Python/Tornado + Docker"
git push -u origin main
echo "URL locale exacte à coller dans Jenkins -> file://$HOME/serveur-git/pulse-order.git"
```

> **Note :** Dans Jenkins (http://127.0.0.1:8090) : "New Item" -> "pulse-order-pipeline" -> "Pipeline" -> OK -> section Pipeline -> "Pipeline script from SCM" -> Git -> Repository URL : collez l’URL file:///home/... affichée ci-dessus (aucun besoin de GitHub !) -> Branches to build : */main -> Script Path : Jenkinsfile -> Save -> "Build Now".

**Résultat attendu :** Les 3 stages du Jenkinsfile passent au VERT dans la Stage View de Jenkins dès le premier "Build Now" !

## Étape 2 — (On-Premise) Tester le blocage Fail-Fast dans Jenkins (100 % local)

**Objectif :** Prouver que Jenkins bloque automatiquement un commit contenant une erreur Ruff et empêche la construction de l’image Docker, puis repasse au vert après correction.

```bash
cd ~/bootcamp-cicd/pulse-order

# 1. Injecter volontairement un import inutilisé dans src/pricing.py et pousser sur le dépôt local
sed -i '1i import os' src/pricing.py
git add src/pricing.py
git commit -m "test: vérification blocage Fail-Fast dans Jenkins"
git push origin main
```

> **Note :** Cliquez sur "Build Now" dans Jenkins : l’étape 1 (Lint Ruff) échoue immédiatement en ROUGE et le Build Docker n’est jamais lancé ! Corrigez ensuite le fichier avec les commandes ci-dessous et relancez "Build Now" :

```bash
sed -i '1d' src/pricing.py
git add src/pricing.py
git commit -m "fix: suppression import inutilisé"
git push origin main
```

**Résultat attendu :** Jenkins échoue en Fail-Fast sur l’import inutilisé, puis repasse immédiatement au VERT après le commit de correction.

## Étape 3 — (On-Premise Souverain) Installer Vault CLI & Démarrer HashiCorp Vault (:8200)

**Objectif :** Installer le client officiel vault sur Ubuntu 24.04 (si absent) et démarrer votre propre coffre-fort de secrets HashiCorp Vault local, prêt à être interrogé par Jenkins.

```bash
# 1. Installer le client officiel HashiCorp Vault CLI sur Ubuntu 24.04 (si absent) :
if ! command -v vault >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y gpg wget lsb-release
  wget -qO - https://apt.releases.hashicorp.com/gpg | gpg --dearmor | sudo tee /usr/share/keyrings/hashicorp-archive-keyring.gpg > /dev/null
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list > /dev/null
  sudo apt update && sudo apt install -y vault
fi
vault version

# 2. Démarrer le serveur HashiCorp Vault localement sur le port 8200 (mode labo) :
#    (--cap-add=IPC_LOCK autorise Vault à verrouiller les secrets en RAM pour qu'ils ne soient jamais écrits sur le swap disque !)
docker rm -f vault 2>/dev/null || true
docker run -d --name vault --cap-add=IPC_LOCK -p 8200:8200 \
  -e VAULT_DEV_ROOT_TOKEN_ID="bootcamp-root" \
  -e VAULT_DEV_LISTEN_ADDRESS="0.0.0.0:8200" \
  hashicorp/vault:1.18
sleep 2

# 3. Enregistrer puis relire un secret chiffré PulseOrder dans Vault (-field extrait uniquement la valeur brute sans tableau) :
export VAULT_ADDR="http://127.0.0.1:8200"
export VAULT_TOKEN="bootcamp-root"
vault kv put secret/pulse-order/prod DB_PASSWORD="BankProdSecret!2026"
vault kv get -field=DB_PASSWORD secret/pulse-order/prod
```

> **Note :** Ouvrez http://127.0.0.1:8200 (Token : bootcamp-root). Pour la session complète (Policy moindre privilège, AppRole Jenkins et PKI HTTPS Nginx), consultez Addendum -> 5. Stack On-Premise -> 4. HashiCorp Vault.

**Résultat attendu :** Vault stocke le secret en version 1 et retourne BankProdSecret!2026 à la demande.

## Étape 4 — (Équivalent YAML / Option Cloud) Installer yamllint et créer .github/workflows/ci-pipeline.yml

**Objectif :** Savoir aussi traduire exactement le même pipeline en YAML déclaratif (GitLab CI / GitHub Actions) et le valider 100 % en local avec yamllint sans même avoir besoin d’Internet.

```bash
# 1. Installer le validateur YAML local sur Ubuntu
sudo apt update && sudo apt install -y yamllint jq

# 2. Créer le workflow YAML déclaratif équivalent
cd ~/bootcamp-cicd/pulse-order
mkdir -p .github/workflows

# Ouvrir .github/workflows/ci-pipeline.yml avec nano :
nano .github/workflows/ci-pipeline.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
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
    timeout-minutes: 10
    steps:
      - name: Récupération du dépôt
        uses: actions/checkout@v4

      - name: Construction image Docker
        run: docker build -t pulse-order-tornado:${{ github.sha }} .

      - name: Smoke Test du conteneur Tornado (loopback 127.0.0.1)
        run: |
          docker run -d --name ci-smoke -p 127.0.0.1:8888:8888 pulse-order-tornado:${{ github.sha }}
          sleep 2
          curl -fsS http://127.0.0.1:8888/healthz

      - name: Nettoyage garanti du conteneur de test
        if: always()
        run: docker rm -f ci-smoke 2>/dev/null || true

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 3. Valider la syntaxe YAML 100 % en local (-d passe la règle de validation directement en ligne de commande) :
yamllint -d "{extends: relaxed, rules: {line-length: {max: 120}}}" .github/workflows/ci-pipeline.yml
```

**Résultat attendu :** yamllint ne renvoie aucune erreur (code 0) : votre workflow YAML déclaratif est valide.

## Étape 5 — (Option Cloud GitHub uniquement) Pousser le workflow, utiliser l’UI ou gh (GitHub CLI) et tester une PR

**Objectif :** Si votre entreprise autorise GitHub, observer l’exécution des 2 jobs parallèles (Ruff + Matrice Python 3.11/3.12) via le navigateur ou l’outil optionnel gh (GitHub CLI — binaire distinct de git).

```bash
cd ~/bootcamp-cicd/pulse-order
git add .github/workflows/ci-pipeline.yml
git commit -m "ci: ajout workflow GitHub Actions Python/Tornado + matrice + Docker"
git push origin main

# Tester le blocage Fail-Fast sur une Pull Request :
git switch -c feature/test-pr-gate
sed -i '1i import os' src/pricing.py
git add src/pricing.py
git commit -m "test: vérification blocage CI sur PR"
git push -u origin feature/test-pr-gate

# OPTIONNEL — Installer "gh" (GitHub CLI, client API officiel de GitHub, distinct de "git" !)
# pour ouvrir la PR et lire les logs GitHub Actions directement dans le terminal Ubuntu :
if ! command -v gh >/dev/null 2>&1; then
  sudo mkdir -p -m 755 /etc/apt/keyrings
  curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg > /dev/null
  sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
  sudo apt update && sudo apt install -y gh
fi
gh --version
```

> **Note :** Ouvrez la Pull Request sur GitHub dans le navigateur (ou via gh auth login && gh pr create --fill puis gh run list) -> onglet Actions pour voir le statut ROUGE. Corrigez ensuite la branche avec les commandes ci-dessous :

```bash
sed -i '1d' src/pricing.py
git add src/pricing.py
git commit -m "fix: suppression import inutilisé"
git push origin feature/test-pr-gate
git switch main
```

**Résultat attendu :** La PR repasse immédiatement au VERT sur GitHub Actions dès que le correctif est poussé.

## Étape 6 — (Option Hybride Avancée) Installer un GitHub Self-Hosted Runner sur votre VM Ubuntu

**Objectif :** Pour les entreprises qui utilisent GitHub en ligne tout en gardant l’exécution des builds sur leurs serveurs internes (HTTPS sortant uniquement, zéro port pare-feu ouvert).

```bash
mkdir -p ~/actions-runner && cd ~/actions-runner
curl -fsSL -o actions-runner-linux-x64.tar.gz \
  https://github.com/actions/runner/releases/download/v2.322.0/actions-runner-linux-x64-2.322.0.tar.gz
# tar xzf : x = extraire (extract), z = décompresser gzip, f = lire le fichier archive indiqué
tar xzf actions-runner-linux-x64.tar.gz

# Récupérez votre token dans GitHub -> Settings -> Actions -> Runners -> New self-hosted runner
./config.sh --url https://github.com/VOTRE_PSEUDO/pulse-order --token VOTRE_TOKEN_EPHEMERE

# Installer et démarrer le runner en service systemd
sudo ./svc.sh install
sudo ./svc.sh start
sudo ./svc.sh status
```

**Résultat attendu :** Le runner apparaît "Idle" (vert) dans GitHub -> Settings -> Actions -> Runners.

## Checklist de Validation de Fin de Journée

- [ ] Serveur Jenkins LTS démarré en local sur la VM Ubuntu (http://127.0.0.1:8090, 100 % Offline-First).
- [ ] Jenkinsfile déclaratif versionné dans Git et exécuté depuis votre dépôt local ~/serveur-git/pulse-order.git.
- [ ] Blocage Fail-Fast vérifié en direct dans Jenkins (erreur Ruff -> ROUGE, correction -> VERT).
- [ ] Coffre-fort HashiCorp Vault (:8200) démarré en local avec stockage/lecture KV v2.
- [ ] Équivalent YAML (.github/workflows/ci-pipeline.yml) créé et validé localement avec yamllint.
