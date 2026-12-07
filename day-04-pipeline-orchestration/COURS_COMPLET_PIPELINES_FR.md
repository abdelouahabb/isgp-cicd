# Cours Complet Jour 4 — Orchestration Jenkins LTS, HashiCorp Vault & Option YAML

## Définitions, Fondations & Acronymes du Jour 4

| Terme / Acronyme | Analogie | Définition |
| :--- | :--- | :--- |
| **CaC (Configuration as Code)** | Réglages OS reproductibles par code | Gestion automatisée et versionnée dans Git de la configuration interne des systèmes et logiciels (ex : playbooks Ansible). |
| **CALMS** | Les 5 piliers humains et techniques DevOps | Culture, Automation (Automatisation), Lean, Measurement (Mesure) et Sharing (Partage) : cadre de référence d’une organisation DevOps mature. |
| **DAG (Directed Acyclic Graph)** | Plan de chantier sans boucle infinie | Graphe d’étapes ordonnées avec dépendances (needs:) garantissant l’ordre d’exécution d’un pipeline sans aucune boucle. |
| **DevSecOps** | Sécurité intégrée dès la chaîne de montage | Intégration native et automatisée de la sécurité à chaque étape du cycle DevOps (du premier commit jusqu’à la surveillance en production). |
| **DORA Metrics** | Tableau de bord scientifique DevOps | Les 4 indicateurs scientifiques de référence : fréquence de déploiement, délai commit-to-prod (Lead Time), taux d’échec (Change Failure Rate) et temps de restauration (MTTR). |
| **IaC (Infrastructure as Code)** | Plan d’architecte exécutable des serveurs | Provisionnement déclaratif des serveurs, réseaux, pare-feux et bases de données via des fichiers versionnés dans Git (ex : Terraform / OpenTofu). |
| **IAM (Identity & Access Management)** | Annuaire central des identités et accès | Système centralisant la gestion des identités humaines ou machines et leurs autorisations d’accès aux ressources. |
| **JSON vs YAML** | Format machines strict vs fiche structurée par espaces | JSON ({ "cle": "valeur" }) est le format universel des API web. YAML utilise strictement l’indentation par espaces (jamais de tabulation) pour les pipelines CI/CD, Ansible et Kubernetes. |
| **JWT (JSON Web Token)** | Visa cryptographique signé auto-porteur | Jeton compact signé cryptographiquement transportant des informations d’identité et de droits entre un client et une API sans session serveur. |
| **Matrice CI (strategy.matrix)** | Tester 4 combinaisons en parallèle | Mécanisme d’un pipeline permettant d’exécuter automatiquement un même job de test sur plusieurs versions (ex : Python 3.11 et 3.12) sans dupliquer le code du pipeline. |
| **OIDC (OpenID Connect)** | Badge visiteur éphémère de 5 minutes | Protocole moderne d’identité permettant à un utilisateur ou un Runner CI d’obtenir un jeton temporaire signé au lieu d’utiliser un mot de passe statique. |
| **OWASP Top 10** | Top 10 des failles web à bloquer | Open Worldwide Application Security Project : organisation de référence publiant les 10 vulnérabilités web les plus critiques. |
| **PaC (Policy as Code)** | Règlement sécurité vérifié par robot | Expression des règles de sécurité et conformité sous forme de code vérifié automatiquement dans les pipelines (ex : Open Policy Agent). |
| **Pipeline as Code** | Recette CI/CD versionnée dans Git | Écrire la définition complète de la chaîne CI/CD dans un fichier texte versionné dans Git (Jenkinsfile, .gitlab-ci.yml, ci.yml). |
| **Processus, PID & Démon (systemd)** | Programme vivant + numéro d’immatriculation | Un programme en cours d’exécution est un processus portant un numéro PID unique. Un démon (service géré par systemd comme Nginx ou Jenkins) tourne en arrière-plan et redémarre automatiquement. |
| **RBAC (Role-Based Access Control)** | Droits attachés au métier, pas au prénom | Contrôle d’accès basé sur les rôles : on accorde des permissions à un rôle métier (ex : lecteur, déployeur) plutôt qu’à des comptes isolés. |
| **Runner / Agent CI** | Un ordinateur Linux vierge prêté pour 2 minutes | Machine ouvrière neutre (agent Jenkins Linux/Docker ou runner auto-hébergé) qui clone le dépôt, installe les dépendances et exécute les tests sans aucun réglage caché. |
| **Smoke Test** | Coup de démarreur éclair | Vérification rapide (ex : curl /healthz) juste après le démarrage d’un conteneur ou d’un déploiement pour prouver que le service répond sans erreur. |
| **SSO (Single Sign-On)** | Passeport unique multi-outils | Authentification unique permettant à un ingénieur d’accéder à Gitea, Jenkins, Vault et Grafana avec une seule identité centrale sécurisée. |
| **stdout, stderr & Exit Code ($?)** | Réponse normale, canal d’erreur & feu vert/rouge | Tout programme Linux émet une sortie normale (stdout), une sortie d’erreur (stderr) et un code numérique final : 0 = SUCCÈS, 1..255 = ÉCHEC (c’est ce qui pilote tous les pipelines CI/CD). |
| **Variable d’Environnement & PATH** | Post-it de configuration en mémoire | Paire CLE=VALEUR lue par les programmes au démarrage (ex : PORT=8888, VAULT_ADDR=...). PATH liste les dossiers (/usr/bin, .venv/bin) où Linux cherche vos commandes. |
| **Webhook vs Polling** | Sonnette instantanée vs rondes inutiles | Un Webhook envoie une notification HTTP immédiate de Gitea vers Jenkins dès qu’un git push arrive ; le Polling interroge périodiquement le serveur même sans nouveauté. |
| **Zero Trust** | Vérifier le badge à chaque porte | Architecture de sécurité (« ne jamais faire confiance, toujours vérifier ») authentifiant et autorisant chaque requête même à l’intérieur du réseau privé. |

## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)

### 1. (On-Premise) Administrer Jenkins LTS Natif sur Ubuntu (systemd :8090)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `sudo systemctl status jenkins --no-pager` | Vérifie que le Controller Jenkins LTS tourne sur la VM Ubuntu et écoute sur le port 8090. | `sudo systemctl status jenkins --no-pager | head -n 5` → *Active: active (running) — listening on :8090* |
| `sudo cat /var/lib/jenkins/secrets/initialAdminPassword` | Lit le jeton d’initialisation unique demandé lors de l’ouverture initiale de http://127.0.0.1:8090. | `sudo cat /var/lib/jenkins/secrets/initialAdminPassword` → *9f4b2c8e1a704d3b8e110c92a4f5e6d7* |
| `sudo usermod -aG docker jenkins && sudo systemctl restart jenkins` | Autorise l’utilisateur système jenkins à construire et tester des conteneurs Docker lors des builds. | `id jenkins` → *uid=114(jenkins) groups=119(jenkins),998(docker)* |
| `sudo journalctl -u jenkins -n 30 --no-pager` | Inspecte les journaux du démon Jenkins en cas d’erreur de port ou de plugin. | `sudo journalctl -u jenkins -n 10 --no-pager` → *Jenkins is fully up and running* |

**Scénario concret — Vérifier que Jenkins LTS répond en HTTP local sur :8090 :**

```bash
sudo systemctl is-active jenkins               # -> active
curl -sI http://127.0.0.1:8090/login | head -n 1
# -> HTTP/1.1 200 OK
```

### 2. (On-Premise) Coffre-Fort de Secrets HashiCorp Vault (:8200)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `vault status` | Vérifie l’état de santé et de scellement (Sealed: false) du coffre-fort Vault local. | `VAULT_ADDR=http://127.0.0.1:8200 vault status` → *Initialized: true   Sealed: false* |
| `vault kv put secret/<app> <CLE>=<VALEUR>` | Chiffre et versionne (v1, v2...) un secret applicatif dans le moteur KV v2 de Vault. | `vault kv put secret/pulse-order API_KEY="sk_prod_99481" DB_PASS="P@ssInterne"` → *======= Metadata =======  version: 1   destroyed: false* |
| `vault kv get -field=<CLE> secret/<app>` | Récupère uniquement la valeur d’un champ secret en mémoire vive (pour l’injecter dans un stage CI). | `vault kv get -field=API_KEY secret/pulse-order` → *sk_prod_99481* |
| `vault kv rollback -version=1 secret/<app>` | Revient instantanément à la version précédente d’un secret après une rotation erronée. | `vault kv rollback -version=1 secret/pulse-order` → *Key version 3 restored from version 1* |

**Scénario concret — Injecter un secret Vault en mémoire vive dans un test sans jamais l’écrire sur disque :**

```bash
export VAULT_ADDR="http://127.0.0.1:8200"
vault kv put secret/pulse-order PAYMENT_TOKEN="tok_live_banque_42"
# Injection éphémère uniquement pour ce processus :
PAYMENT_TOKEN="$(vault kv get -field=PAYMENT_TOKEN secret/pulse-order)" pytest -q
```

### 3. Valider la Syntaxe YAML & Piloter l’Option Cloud / Hybride

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `yamllint .github/workflows/ci-pipeline.yml` | Valide hors-ligne l’indentation YAML (2 espaces stricts, zéro tabulation) avant tout commit. | `yamllint -d relaxed .github/workflows/ci-pipeline.yml` → *0 erreur de syntaxe ni d’indentation détectée* |
| `python3 -c "import yaml; yaml.safe_load(open('...'))"` | Vérifie avec Python que la structure du pipeline YAML se charge sans erreur. | `python3 -c "import yaml; print(list(yaml.safe_load(open('.github/workflows/ci-pipeline.yml'))['jobs']))"` → *['lint-and-security', 'unit-and-integration-tests', 'build-docker']* |
| `gh run list --limit 5 / gh run view --log-failed` | (Option GitHub Cloud) Liste les exécutions distantes et affiche directement les lignes d’erreur. | `gh run list --limit 3` → *completed  success  feat: promo codes  ci-pipeline.yml  38s* |
| `sudo ./svc.sh status` | (Option Runner Hybride) Vérifie le démon systemd d’un Self-Hosted Runner installé sur la VM Ubuntu. | `sudo ./svc.sh status` → *active (running) — Listening for Jobs* |

**Scénario concret — Contrôler localement un fichier pipeline YAML avant de le commiter :**

```bash
python3 -c "import yaml, sys; data = yaml.safe_load(open('.github/workflows/ci-pipeline.yml')); print('Jobs détectés :', list(data['jobs'].keys()))"
# -> Jobs détectés : ['lint-and-security', 'unit-and-integration-tests', 'build-docker']
```

## 1. Stratégie Offline-First (On-Premise) : De ci-gate.sh à Jenkins (Souverain), puis GitHub Actions / GitLab CI

Au Jour 2, nous avons écrit un script local (scripts/ci-gate.sh) exécuté manuellement sur notre VM Ubuntu. Pour supprimer le risque d'oubli humain, on confie l'exécution automatique à un orchestrateur CI/CD piloté par un fichier versionné dans Git (« Pipeline as Code »).

Philosophie de ce Bootcamp — Offline-First & Souveraineté Entreprise : Si vous travaillez dans une banque, un opérateur télécom ou une administration, il est souvent STRICTEMENT INTERDIT d'envoyer le code source vers un cloud tiers comme GitHub ! C'est exactement pourquoi nous travaillons sur une VM Ubuntu VMware capable de faire tourner toute la chaîne 100 % en local (on-premise) :

• 1. Voie Principale On-Premise / Souveraine — Jenkins (Jenkinsfile) : S'installe directement sur votre serveur Ubuntu interne, relié à votre dépôt Git local (git init --bare ou GitLab/Gitea interne), sans aucune dépendance Internet ni SaaS. (Voir aussi le tutoriel complet dédié dans l'onglet Addendum -> 3. Jenkins.)

• 2. Option Cloud / SaaS — GitHub Actions (.github/workflows/ci-pipeline.yml) & GitLab CI (.gitlab-ci.yml) : Si votre entreprise utilise GitHub ou un GitLab interne, la syntaxe YAML déclarative applique exactement les mêmes principes (déclencheurs, parallélisme, needs:, matrices, secrets) et exécute exactement les mêmes commandes (ruff, pytest, docker build) !

• 3. Au-delà de Git & Jenkins (Usine Logicielle Complète On-Premise) : Dans un réseau bancaire fermé, il faut aussi une forge Git interne (Gitea / GitLab CE), un proxy de dépendances PyPI/Docker (Nexus / Harbor), un scanner offline (SonarQube / Trivy), un coffre de secrets (HashiCorp Vault), le déploiement multi-serveurs (Ansible / ArgoCD) et la supervision (Prometheus + Grafana + Loki). Retrouvez l'architecture complète + un labo Docker Compose prêt à lancer dans Addendum -> 5. Stack On-Premise (Offline).

```mermaid
flowchart LR
  EVT["Événement Git
(push / Pull Request)"] --> J1["Job 1a : Linter
& Secrets"]
  EVT --> J1B["Job 1b : Audit
Dockerfile"]
  J1 -->|"needs (exit 0)"| J2["Job 2 : Tests Unitaires
& Intégration"]
  J1B -->|"needs (exit 0)"| J2
  J2 -->|"needs (exit 0)"| J3["Job 3 : Build Artefact
& Push Registry"]
```

| Réflexe à l’aveugle (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |
| :--- | :--- | :--- |
| `Cliquer 4 fois sur « Relancer le build »` | Espérer qu'un pipeline ROUGE devienne VERT par magie gaspille les agents CI et cache un test instable (flaky) ou une vraie panne réseau/dépendance. | `Ouvrir le 1er stage en échec, ; lire le log exact et reproduire en local` |
| `pytest || true (pour « forcer » le passage)` | Ajouter || true force le code de sortie à 0 même si 50 tests échouent : Jenkins croit que tout va bien et déploie une version cassée en production ! | `Ne JAMAIS masquer exit != 0 ; ; corriger le bug avant de livrer` |
| `Écrire un mot de passe dans Jenkinsfile / YAML` | Le secret reste gravé à jamais dans l'historique Git (.git/objects/) et s'affiche parfois en clair dans la console des builds. | `withCredentials(...) Jenkins ; ou HashiCorp Vault (vault kv get)` |
| `Créer ses pipelines à la souris dans l’UI web` | Un job « Freestyle » cliqué à la main n'a ni historique Git, ni revue par un pair, et disparaît si la VM Jenkins crashe sans sauvegarde. | `Pipeline-as-Code versionné : ; Jenkinsfile à la racine du dépôt` |

## 2. Voie Souveraine On-Premise : Jenkins LTS, Architecture Controller/Agent & Jenkinsfile Déclaratif

Dans les grandes entreprises (banques, télécoms, industrie, défense) où le code ne quitte jamais le réseau interne, Jenkins LTS reste l'orchestrateur CI/CD open-source de référence. Savoir lire et écrire un Jenkinsfile est l'une des compétences les plus recherchées sur le marché.

• Architecture Controller / Agent : Le Jenkins Controller (interface web sur le port 8090) gère les webhooks Git, le coffre-fort de secrets (Credentials), les plugins et l'affichage des logs, mais en production il délègue les builds lourds à des machines ouvrières appelées Agents (VMs Linux, conteneurs Docker ou Pods Kubernetes).

• Jenkinsfile Déclaratif vs Freestyle : Autrefois, on configurait Jenkins en cliquant dans des formulaires web (jobs « Freestyle ») — impossible à versionner dans Git ! Aujourd'hui, on écrit un fichier texte nommé « Jenkinsfile » (syntaxe Groovy déclarative : pipeline, agent, stages, steps, post) commité à la racine du dépôt aux côtés du code.

• Gestion des secrets (withCredentials) : Les tokens et clés SSH sont stockés chiffrés dans Manage Jenkins -> Credentials (ou HashiCorp Vault), puis injectés temporairement dans un bloc withCredentials(...) sans jamais apparaître en clair dans le Jenkinsfile ni dans la console.

```mermaid
flowchart LR
  GIT["Dépôt Git Interne
(Bare / Gitea + Jenkinsfile)"] -->|"Webhook HTTP"| CTRL["Jenkins Controller (:8090)
(UI Web · Credentials · Orchestrateur)"]
  CTRL -->|"Délègue les stages"| A1["Agent Linux 1
(Ruff + Pytest)"]
  CTRL -->|"Délègue le build"| A2["Agent Docker 2
(Build + Smoke Test)"]
  A1 -->|"Statut + Logs"| CTRL
  A2 -->|"Image Push Registry"| REG["Registry Privé
(localhost:5000 / Harbor)"]
```

```bash
// Jenkinsfile — Pipeline Déclaratif versionné à la racine du dépôt Git
pipeline {
    agent any   // Exécute sur un Agent Jenkins disponible (Linux / Docker)

    environment {
        APP_NAME = 'pulse-order-tornado'
        IMAGE_TAG = "${env.BUILD_NUMBER}"   // Numéro unique auto-incrémenté (#1, #2, #3...)
    }

    stages {
        stage('1. Lint Ruff & Audit Dockerfile') {
            steps {
                sh '''
                    set -euo pipefail
                    python3 -m venv .venv && . .venv/bin/activate
                    pip install --quiet -r requirements.txt
                    ruff check .
                    grep -qE '^USER appuser' Dockerfile
                '''
            }
        }

        stage('2. Tests Pytest + Couverture >= 80%') {
            steps {
                sh '.venv/bin/pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80'
            }
        }

        stage('3. Build Docker & Smoke Test') {
            when { branch 'main' }   // Jamais de build prod sur une simple Pull Request
            steps {
                sh '''
                    set -euo pipefail
                    docker build -t "${APP_NAME}:${IMAGE_TAG}" .
                    docker run -d --name "jk-smoke-${BUILD_NUMBER}" -p 127.0.0.1:8889:8888 "${APP_NAME}:${IMAGE_TAG}"
                    sleep 2 && curl -fsS http://127.0.0.1:8889/healthz
                '''
            }
        }
    }

    post {
        always {
            // Nettoyage garanti même si un stage échoue !
            sh 'docker rm -f "jk-smoke-${BUILD_NUMBER}" 2>/dev/null || true'
            cleanWs()
        }
    }
}
```

## 3. Sécurité & Déclenchement On-Premise : Coffre-Fort HashiCorp Vault & Webhooks Gitea -> Jenkins

Pour passer d'un Jenkins de laboratoire à une vraie chaîne CI/CD bancaire, deux briques complètent votre orchestrateur :

• Webhooks Gitea -> Jenkins : Au lieu de cliquer manuellement sur « Build Now », votre forge interne Gitea (découverte au Jour 1) envoie un HTTP POST à Jenkins dès qu'un commit ou une Pull Request arrive.

• HashiCorp Vault / OpenBao (Port 8200) : Remplace les fichiers .env en clair et les secrets cloud (AWS Secrets Manager / GitHub Secrets). Vault chiffre vos mots de passe DB et clés API en KV v2, authentifie Jenkins via AppRole (token éphémère 15 min + Policy moindre privilège), et sert même d'Autorité de Certification (PKI) pour vos certificats HTTPS Nginx du Jour 5 !

> **Pratique immédiate & Atelier Dédié (3h30)**
> Les Étapes 0 à 3 du TP Jour 4 déploient Jenkins LTS + HashiCorp Vault sur votre VM Ubuntu. Pour la session complète (AppRole, API REST, PKI HTTPS), consultez Addendum -> 5. Stack On-Premise -> 4. HashiCorp Vault.

## 4. Option Équivalent YAML (GitLab CI / GitHub Actions) : Comprendre YAML en 3 minutes

Si votre entreprise utilise GitLab CI (en interne ou SaaS) ou GitHub Actions, votre pipeline s'écrit en YAML plutôt qu'en Groovy. Beaucoup de débutants bloquent non pas sur la logique DevOps, mais sur une simple erreur d'espace ! YAML signifie « Yet Another Markup Language » — retenez seulement ces 4 règles :

### Règle 1 : Indentation stricte par 2 espaces (JAMAIS de touche Tab !)

En YAML, c'est le décalage vers la droite (2 espaces par niveau) qui indique ce qui appartient à quoi. Une seule tabulation cachée fait rejeter tout le fichier par le parseur.

### Règle 2 : Les paires « clé: valeur » (toujours un espace après les deux-points)

Écrivez python-version: '3.12' et jamais python-version:'3.12'. Les commentaires commencent par le symbole #.

### Règle 3 : Les listes commencent par un tiret suivi d’un espace (- )

Chaque étape sous steps: commence par - name: ... ou - run: ..., exactement comme une liste à puces.

### Règle 4 : Le symbole barre verticale (|) pour plusieurs commandes bash

Si une étape doit exécuter 3 commandes d'affilée, écrivez run: | puis passez à la ligne avec 2 espaces supplémentaires pour chaque commande.

```bash
# Ceci est un commentaire ignoré par le robot CI
name: Mon Premier Pipeline Python/Tornado

on: [push, pull_request]   # Liste courte sur une ligne

jobs:
  verification:            # Indenté de 2 espaces sous jobs
    runs-on: ubuntu-latest # Indenté de 4 espaces
    steps:
      - name: Vérifier Python, Ruff et Pytest
        run: |             # Bloc multi-lignes
          python3 --version
          ruff check .
          pytest -v
```

## 5. Anatomie d’un Pipeline YAML & Runners (Auto-Hébergé sur VM Ubuntu vs Cloud)

Comme pour les Agents Jenkins, un pipeline YAML s'exécute sur une machine Linux appelée un Runner. Il existe deux façons de fournir cette machine :

• Le Runner Auto-Hébergé (Self-Hosted Runner — ex : sur votre VM Ubuntu VMware) : Vous installez un agent sur votre serveur interne. Cet agent contacte GitLab interne ou GitHub en HTTPS sortant (port 443) pour demander « Y a-t-il un job pour moi ? » — zéro port entrant ouvert sur votre pare-feu !

• Le Runner Cloud (ex : runs-on: ubuntu-latest sur GitHub) : GitHub démarre une VM éphémère dans le cloud, exécute les commandes, puis la détruit. Aucune maintenance, mais inutilisable si votre politique sécurité interdit de sortir du réseau d'entreprise.

> **Relier le Pipeline du Jour 4 à la Protection de Branche du Jour 1 (Quality Gate obligatoire)**
> Dans Gitea, GitLab ou GitHub, activez « Require status checks to pass before merging » sur la branche main : désormais, même un administrateur ne pourra plus fusionner une Pull Request dont le build Jenkins ou YAML est ROUGE !

```mermaid
flowchart LR
  DEV["Développeur
(git push)"] --> GIT["GitLab Interne / GitHub
(Dépôt & File d'attente)"]
  RUNNER["Runner Auto-Hébergé
(Votre VM Ubuntu VMware)"] -->|"HTTPS sortant (443)
Récupère les jobs"| GIT
  RUNNER --> EXEC["Exécute Lint, Tests
& Docker Build localement"]
  EXEC -->|"Renvoie Logs
& Statut Vert/Rouge"| GIT
```

| Notion | Image simple | Rôle concret |
| :--- | :--- | :--- |
| **Déclencheurs (on: / rules:)** | L’interrupteur automatique | Indique quel événement Git lance le pipeline : un push sur main, une Pull Request, un tag v1.0.0 ou une tâche planifiée (cron). |
| **Jobs & needs: (DAG)** | Les postes de la chaîne | Permet de lancer des tâches en parallèle (vitesse) ou en séquence stricte grâce à needs: (Fail-Fast). |
| **Artefacts & Cache** | Le tapis roulant entre postes | Les artefacts (actions/upload-artifact@v4) transmettent un fichier construit (rapport de tests, archive) d’un job à l’autre ; cache: "pip" évite de retélécharger Tornado/Pytest à chaque run. |
| **Secrets (${{ secrets.TOKEN }})** | Le coffre-fort chiffré | Configurés dans Settings -> Secrets and variables (ou injectés depuis Vault). Masqués automatiquement (***) dans les logs. |

## 6. Parallélisme, Matrices (matrix), Conditions (if:) : GitLab CI vs GitHub Actions

Pour passer d'un pipeline basique à un pipeline d'entreprise rapide et sûr, trois mécanismes sont essentiels :

• Parallélisme : Deux jobs qui n'ont pas de lien needs: entre eux démarrent exactement en même temps. Si Ruff/Docker-Audit prend 20s et Pytest prend 25s, les lancer en parallèle divise l'attente par deux.

• Matrice (strategy.matrix) : Permet de tester automatiquement votre application Tornado sur Python 3.11 ET Python 3.12 sans copier-coller votre fichier YAML.

• Conditions (if: / rules:) : On veut que les tests tournent sur TOUTES les Pull Requests, mais on veut interdire le build/déploiement final depuis une PR ! Grâce à if: github.event_name == 'push' && github.ref == 'refs/heads/main', seule la branche principale déclenche le packaging final.

```bash
stages:
  - test
  - package

tests-tornado:
  stage: test
  image: python:3.12.8-slim
  script:
    - pip install -r requirements.txt
    - ruff check .
    - pytest -v --cov=src --cov-fail-under=80

package-release:
  stage: package
  needs: [tests-tornado]
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
  script:
    - docker build -t pulse-order-tornado:1.0.0 .
```

```bash
name: PulseOrder Tornado CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  tests-matrix:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ['3.11', '3.12']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python-version }}
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest -v --cov=src --cov-fail-under=80

  package-release:
    needs: [tests-matrix]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t pulse-order-tornado:1.0.0 .
```

## 7. Comparatif Jenkins vs GitLab CI vs GitHub Actions & Règles de Sécurité Supply Chain

Une fois les concepts compris, passer de Jenkins à GitLab CI ou GitHub Actions ne demande que quelques minutes d'adaptation :

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Jenkins LTS (On-Premise)** | Serveur open-source 100 % souverain piloté par un Jenkinsfile (Groovy) et son écosystème de plugins. | Choix N°1 dans les banques, télécoms, industries et réseaux fermés sans cloud externe. |
| **GitLab CI/CD (Self-Managed / SaaS)** | Un fichier .gitlab-ci.yml unique à la racine, nativement couplé à la forge GitLab et son Registry. | Très répandu dans les entreprises européennes voulant une plateforme auto-hébergée tout-en-un. |
| **GitHub Actions (Cloud)** | Fichiers YAML dans .github/workflows/ avec une vaste marketplace d’actions communautaires. | Pertinent lorsque le code est autorisé à résider sur GitHub.com (open-source, startups cloud). |

### Sécurité #1 : Toujours épingler les actions et images externes (@v4 ou hash SHA complet)

N'utilisez jamais uses: actions/checkout@main ni FROM python:latest. Si le dépôt externe change demain ou est compromis, votre pipeline exécutera du code inconnu sans prévenir.

### Sécurité #2 : Appliquer le moindre privilège (AppRole Vault / permissions: contents: read)

Un job de tests n'a besoin que de lire le code ; ne lui donnez jamais un token root ni les droits d'écriture en production.

### Sécurité #3 : Ne jamais imprimer un secret dans la console (et préférer les tokens éphémères)

Évitez tout echo $DEPLOY_TOKEN ou printenv dans un script CI : les logs de pipeline sont souvent lisibles par toute l'équipe. Utilisez HashiCorp Vault AppRole (on-premise) ou OIDC (cloud) pour générer des jetons éphémères de 5 à 15 minutes.

## Matrice de Diagnostic & Dépannage

| Symptôme / Erreur | Cause probable | Action corrective |
| :--- | :--- | :--- |
| `YAML Syntax Error / Mapping values are not allowed here` | Problème d'indentation dans le fichier YAML (tabulation utilisée au lieu d'espaces, ou niveau mal aligné). | Utilisez strictement 2 espaces par niveau (zéro Tab) et vérifiez les espaces après chaque « : ». |
| `Job 'package-release' depends on unknown job 'test'` | Faute de frappe dans needs: — le nom du job parent ne correspond pas à la clé déclarée sous jobs:. | Alignez exactement l’identifiant dans needs: avec le nom du job parent. |
| `Unpinned action @main detected` | Une action tierce pointe sur une branche mobile (@main ou @master) au lieu d’une version figée. | Remplacez par un tag de version précis (@v4) ou un SHA de commit. |
| `Job bloqué en attente « Waiting for a runner to pick up this job »` | Le Runner auto-hébergé sur la VM Ubuntu est arrêté ou son étiquette (tag) ne correspond pas à runs-on:. | Vérifiez le service du runner sur la VM Ubuntu (systemctl status) et les labels configurés. |
| `Secret vide ou 401 Unauthorized lors du push Registry` | Le secret référencé par ${{ secrets.REGISTRY_TOKEN }} n’a pas été configuré dans les paramètres du dépôt (ou est bloqué sur une PR externe). | Créez le secret dans Settings -> Secrets & Variables du dépôt GitHub/GitLab. |
