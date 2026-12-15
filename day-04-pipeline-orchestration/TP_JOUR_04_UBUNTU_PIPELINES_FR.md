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
# 1. Installer les paquets système Ubuntu 24.04 :
#    - openjdk-21-jre + fontconfig : Jenkins est écrit en Java (Java 21 obligatoire + polices système)
#    - yamllint : validateur local qui détecte les erreurs d'espaces/tabulations YAML avant tout git push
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

# 3. Ajouter le dépôt officiel Jenkins LTS (Long Term Support = version stable entreprise) et installer le service :
sudo wget -qO /usr/share/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key
echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null
sudo apt update && sudo apt install -y jenkins

# 4. Surcharger la config systemd de Jenkins (override.conf survit aux mises à jour d'APT !) :
#    - JENKINS_PORT=8090 : évite le conflit avec le port 8080 souvent utilisé par nos apps locales
#    - -Djava.awt.headless=true : indique à Java qu'il tourne sur serveur sans écran graphique
#    - ALLOW_LOCAL_CHECKOUT=true : autorise Jenkins à lire votre dépôt Git local file:///home/... (hors-ligne !)
sudo mkdir -p /etc/systemd/system/jenkins.service.d
sudo nano /etc/systemd/system/jenkins.service.d/override.conf
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[Service]
Environment="JENKINS_PORT=8090"
Environment="JAVA_OPTS=-Djava.awt.headless=true -Dhudson.plugins.git.GitSCM.ALLOW_LOCAL_CHECKOUT=true"

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# - usermod -aG docker jenkins : autorise le compte système "jenkins" à lancer "docker build" / "docker run"
# - chmod o+rx "$HOME" + chmod -R a+rX ~/serveur-git : permet au compte "jenkins" de traverser votre dossier et lire le dépôt bare
# - systemctl daemon-reload : oblige Linux à relire override.conf avant de redémarrer Jenkins
sudo usermod -aG docker jenkins
chmod o+rx "$HOME" && [ -d "$HOME/serveur-git" ] && chmod -R a+rX "$HOME/serveur-git" || true
sudo systemctl daemon-reload && sudo systemctl restart jenkins

# 5. Vérifier Java, Docker, l'état du service Jenkins et afficher le mot de passe administrateur initial :
java -version && docker --version
sudo systemctl is-active jenkins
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
    agent any                                // Exécute sur le premier Agent disponible (ici votre VM Ubuntu)

    options {
        timestamps()                         // Affiche la date et l'heure exacte sur chaque ligne de log (pratique pour mesurer les durées)
        timeout(time: 10, unit: 'MINUTES')   // Coupe automatiquement tout build bloqué > 10 min
        disableConcurrentBuilds()            // Empêche deux builds simultanés de se disputer le port 18888 !
    }

    stages {
        stage('1. Environnement .venv, Lint Ruff, Bandit SAST & Audit Dockerfile') {
            steps {
                // Triples guillemets SIMPLES (''') : Bash interprète lui-même ses variables (évite les pièges Groovy !)
                sh '''
                    set -euo pipefail
                    python3 -m venv .venv
                    . .venv/bin/activate
                    pip install --quiet -r requirements.txt
                    ruff check .
                    ruff format --check .
                    bandit -r src/ -ll
                    grep -qE "^USER appuser" Dockerfile
                    grep -qE "^HEALTHCHECK" Dockerfile
                '''
            }
        }
        stage('2. Tests Pytest, Couverture Branches >= 80% & Rapport JUnit') {
            steps {
                sh '.venv/bin/pytest -v --cov=src --cov-branch --cov-fail-under=80 --junitxml=junit-report.xml'
            }
        }
        stage('3. Build Docker & Smoke Test') {
            steps {
                sh 'docker build -t pulse-order-tornado:${BUILD_NUMBER} .'
                sh '''
                    set -euo pipefail
                    docker run -d --name ci-smoke-${BUILD_NUMBER} -p 127.0.0.1:18888:8888 pulse-order-tornado:${BUILD_NUMBER}
                    sleep 2
                    curl -fsS http://127.0.0.1:18888/healthz
                '''
            }
        }
    }

    post {
        always {
            // Exécuté MÊME EN CAS D'ÉCHEC : libère toujours le port 18888 pour le prochain build !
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

## Étape 3 — (On-Premise Souverain) HashiCorp Vault (:8200) : Rotation KV v2 (v1/v2), Policy Moindre Privilège, Token 15m & API REST

**Objectif :** Déployer Vault, pratiquer le versionnement des secrets (v1 -> v2 -> lecture v1), créer une vraie Policy HCL lecture seule, prouver le refus 403 en écriture et lire le secret via l’API REST curl + jq.

```bash
# 1. Installer le client officiel HashiCorp Vault CLI sur Ubuntu 24.04 (si absent) :
if ! command -v vault >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y gpg wget lsb-release
  wget -qO - https://apt.releases.hashicorp.com/gpg | gpg --dearmor | sudo tee /usr/share/keyrings/hashicorp-archive-keyring.gpg > /dev/null
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list > /dev/null
  sudo apt update && sudo apt install -y vault
fi
vault version

# 2. Démarrer le serveur HashiCorp Vault localement sur le port 8200 (mode labo dev ; en prod : stockage chiffré + unseal) :
#    - --cap-add=IPC_LOCK : autorise Vault à verrouiller sa mémoire RAM pour qu'aucun secret ne soit jamais écrit sur le swap disque
docker rm -f vault 2>/dev/null || true
docker run -d --name vault --cap-add=IPC_LOCK -p 8200:8200 \
  -e VAULT_DEV_ROOT_TOKEN_ID="bootcamp-root" \
  -e VAULT_DEV_LISTEN_ADDRESS="0.0.0.0:8200" \
  hashicorp/vault:1.18
sleep 2

# 3. ROTATION & HISTORIQUE KV v2 : enregistrer v1, faire tourner vers v2, puis relire l'ancienne v1 !
export VAULT_ADDR="http://127.0.0.1:8200"
export VAULT_TOKEN="bootcamp-root"
vault kv put secret/pulse-order/prod DB_PASSWORD="BankProdSecret!2026"
vault kv put secret/pulse-order/prod DB_PASSWORD="BankRotatedSecret!2027"
vault kv metadata get secret/pulse-order/prod                     # Affiche l'historique complet (versions 1 et 2) !
vault kv get -field=DB_PASSWORD secret/pulse-order/prod           # -> Version actuelle (v2)
vault kv get -version=1 -field=DB_PASSWORD secret/pulse-order/prod # -> Ancienne version (v1) en cas de rollback !

# 4. MOINDRE PRIVILÈGE : créer une Policy HCL qui autorise UNIQUEMENT la lecture sur secret/data/pulse-order/* :
printf 'path "secret/data/pulse-order/*" {\n  capabilities = ["read"]\n}\n' > /tmp/pulse-read.hcl
vault policy write pulse-read /tmp/pulse-read.hcl

# Créer un token éphémère de 15 minutes (-ttl=15m) lié à cette seule policy (JAMAIS le root token dans Jenkins !) :
CI_TOKEN=$(vault token create -policy=pulse-read -ttl=15m -field=token)
echo "Token CI éphémère (15m) généré avec succès."

# 5. PROUVER LA SÉCURITÉ EN DIRECT (lecture OK sur pulse-order, mais 403 INTERDIT sur écriture ou autre équipe !) :
VAULT_TOKEN="$CI_TOKEN" vault kv get -field=DB_PASSWORD secret/pulse-order/prod
VAULT_TOKEN="$CI_TOKEN" vault kv put secret/pulse-order/prod DB_PASSWORD="hack" || echo "[PARFAIT] Écriture bloquée (403 permission denied) !"
VAULT_TOKEN="$CI_TOKEN" vault kv get secret/autre-equipe/prod || echo "[PARFAIT] Cloisonnement inter-équipes vérifié (403) !"

# 6. Interroger Vault directement en HTTP REST API (exactement comme un script Jenkins ou Python) :
curl -fsS -H "X-Vault-Token: $CI_TOKEN" \
  http://127.0.0.1:8200/v1/secret/data/pulse-order/prod | jq -r '.data.data.DB_PASSWORD'
```

> **Note :** Ouvrez http://127.0.0.1:8200 (Token : bootcamp-root). Pour AppRole Jenkins et la PKI HTTPS Nginx, consultez Addendum -> 5. Stack On-Premise -> 4. HashiCorp Vault.

**Résultat attendu :** Rotation v1/v2 vérifiée, token éphémère 15m autorisé en lecture sur pulse-order mais rejeté en 403 en écriture et sur autre-equipe, et secret lu via curl + jq !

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

## Étape 7 — Déclenchement Automatique 100 % Hors-Ligne : Hook Git post-receive -> Webhook Jenkins

**Objectif :** Comprendre concrètement comment fonctionne un Webhook Git en écrivant vous-même un hook serveur post-receive sur ~/serveur-git/pulse-order.git qui notifie Jenkins à chaque git push !

```bash
# 1. Dans Jenkins (http://127.0.0.1:8090 -> pulse-order-pipeline -> Configure -> Triggers) :
#    Cochez "Poll SCM" (laissez la case Schedule VIDE : Jenkins attendra alors une notification HTTP push !) -> Save.
#
# 2. Créer le hook serveur "post-receive" dans votre dépôt bare local (exécuté automatiquement par Git après CHAQUE git push !) :
printf '#!/usr/bin/env bash\necho "[WEBHOOK LOCAL] Nouveau push détecté -> notification de Jenkins (:8090)..."\ncurl -fsS "http://127.0.0.1:8090/git/notifyCommit?url=file://%s/serveur-git/pulse-order.git" || true\n' "$HOME" > ~/serveur-git/pulse-order.git/hooks/post-receive
chmod +x ~/serveur-git/pulse-order.git/hooks/post-receive

# 3. PROUVER LE DÉCLENCHEMENT AUTOMATIQUE SANS CLIQUER SUR "BUILD NOW" :
cd ~/bootcamp-cicd/pulse-order
git commit --allow-empty -m "ci: test déclenchement automatique par Webhook local post-receive"
git push origin main
```

**Résultat attendu :** Le terminal affiche "[WEBHOOK LOCAL] ... Scheduled polling of pulse-order-pipeline", et Jenkins lance immédiatement un nouveau build tout seul sans aucun clic !

## Étape 8 — Laboratoire des 4 Catastrophes Pipeline : Tabulation YAML, Sous-Shells, Bypass Base64 & Port Bloqué

**Objectif :** Provoquer et réparer en direct les 4 pièges CI/CD qui bloquent les équipes en production (tabulation YAML invisible, état perdu entre 2 steps, secret qui fuit en Base64 et conteneur smoke oublié).

```bash
cd ~/bootcamp-cicd/pulse-order

# ==============================================================================
# CATASTROPHE 1 — Une seule tabulation (\t) cachée dans un fichier YAML !
# ==============================================================================
printf 'name: Test\non: [push]\njobs:\n\tbuild:\n\t\truns-on: ubuntu-latest\n' > /tmp/bad-pipeline.yml
yamllint -d "{extends: relaxed}" /tmp/bad-pipeline.yml || echo "[VU !] yamllint a bloqué la tabulation YAML AVANT le git push !"
rm -f /tmp/bad-pipeline.yml

# ==============================================================================
# CATASTROPHE 2 — Pourquoi "cd /tmp" dans un Step 1 NE PERSISTE PAS au Step 2 (Sous-Shells isolés) !
# ==============================================================================
# Chaque directive sh / run: lance un NOUVEAU processus bash indépendant :
bash -c 'cd /tmp && export MA_VAR="hello" && echo "Step 1 : pwd=$(pwd), MA_VAR=$MA_VAR"'
bash -c 'echo "Step 2 : pwd=$(pwd), MA_VAR=${MA_VAR:-VIDE !}"'

# ==============================================================================
# CATASTROPHE 3 — Pourquoi "echo $SECRET | base64" contourne le masquage des logs CI (***) !
# ==============================================================================
# Les orchestrateurs masquent la chaîne exacte du secret dans les logs, mais si un script le transforme en Base64,
# la chaîne encodée s'affiche en clair dans la console et n'importe qui la décode en 1 seconde :
FAKE_SECRET="SuperSecretBancaire2026"
LEAKED=$(printf "%s" "$FAKE_SECRET" | base64)
echo "Log CI non masqué (Base64) : $LEAKED"
echo "Décodé en 1 seconde par un attaquant : $(printf "%s" "$LEAKED" | base64 -d)"

# ==============================================================================
# CATASTROPHE 4 — Le port 18888 reste bloqué quand on oublie "post { always }" !
# ==============================================================================
docker rm -f ci-smoke-orphan 2>/dev/null || true
docker run -d --name ci-smoke-orphan -p 127.0.0.1:18888:8888 pulse-order-tornado:1.0.0
# Le build suivant tente d'utiliser le même port 18888 -> CRASH immédiat ("port is already allocated") :
docker run -d --name ci-smoke-next -p 127.0.0.1:18888:8888 pulse-order-tornado:1.0.0 || echo "[VU !] Port 18888 bloqué par le conteneur orphelin !"
# Nettoyage (ce que garantit automatiquement post { always { ... } } dans Jenkins / if: always() dans YAML) :
docker rm -f ci-smoke-orphan ci-smoke-next 2>/dev/null || true
```

**Résultat attendu :** Vous avez vu yamllint bloquer une tabulation, prouvé l’isolation des sous-shells, compris le piège Base64 sur les secrets, et vécu le blocage de port sans post { always } !

## Checklist de Validation de Fin de Journée

- [ ] Serveur Jenkins LTS démarré en local sur la VM Ubuntu (http://127.0.0.1:8090, 100 % Offline-First).
- [ ] Jenkinsfile déclaratif versionné dans Git et exécuté depuis votre dépôt local ~/serveur-git/pulse-order.git.
- [ ] Blocage Fail-Fast vérifié en direct dans Jenkins (erreur Ruff -> ROUGE, correction -> VERT).
- [ ] Coffre-fort HashiCorp Vault (:8200) démarré en local : rotation KV v2 (v1/v2), Policy moindre privilège (refus 403 prouvé), token 15m et lecture REST API.
- [ ] Équivalent YAML (.github/workflows/ci-pipeline.yml) créé et validé localement avec yamllint.
- [ ] Webhook 100 % local (hook Git post-receive -> Jenkins) et 4 catastrophes pipeline (tab YAML, sous-shells, Base64, port bloqué) pratiqués en direct.
