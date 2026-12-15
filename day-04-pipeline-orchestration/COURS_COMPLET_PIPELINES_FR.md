# Cours Complet Jour 4 — Orchestration Jenkins LTS, HashiCorp Vault & Option YAML

## Définitions, Fondations & Acronymes du Jour 4

| Terme / Acronyme | Analogie | Définition |
| :--- | :--- | :--- |
| **Alembic / Flyway (Migrations SQL Versionnées)** | Journal comptable numéroté des évolutions de base de données | Outils de gestion de schéma SQL as Code (Alembic en Python, Flyway en Java/SQL) versionnant chaque évolution sous forme de script numéroté dans Git et enregistrant dans une table technique (alembic_version) quelles migrations ont déjà été appliquées. |
| **Backoff Exponentiel & Jitter** | Espacer ses rappels avec un léger décalage aléatoire | Stratégie de nouvelle tentative doublant le délai d’attente à chaque échec (1s, 2s, 4s, 8s) en y ajoutant une variation aléatoire (Jitter) pour éviter qu’une flotte de clients ne sature simultanément un service fragile (Retry Storm). |
| **Bandit (Scanner SAST Python)** | Inspecteur sécurité qui radiographie votre code Python avant exécution | Outil open-source d’analyse statique de sécurité (SAST, maintenu par la PyCQA) dédié à Python. Sans jamais exécuter votre programme, Bandit parcourt l’AST de votre code (bandit -r src/ -ll) pour bloquer les failles classiques (règles B1xx à B7xx : mot de passe en dur B105, eval() B307, injection SQL B608, subprocess shell=True B602, MD5 faible) en classant chaque alerte par Sévérité et Confiance. Contrairement à Ruff (qualité/syntaxe) et pip-audit (CVE des paquets tiers), Bandit audite uniquement la sécurité de VOTRE code. |
| **CaC (Configuration as Code)** | Réglages OS reproductibles par code | Gestion automatisée et versionnée dans Git de la configuration interne des systèmes et logiciels (ex : playbooks Ansible). |
| **CALMS** | Les 5 piliers humains et techniques DevOps | Culture, Automation (Automatisation), Lean, Measurement (Mesure) et Sharing (Partage) : cadre de référence d’une organisation DevOps mature. |
| **Correlation ID (X-Request-ID)** | Numéro de suivi unique traversant tous les entrepôts | Identifiant unique (UUID) généré dès l’entrée d’une requête HTTP (Nginx) et propagé dans les en-têtes et journaux JSON des services aval, permettant de reconstituer instantanément la trace complète d’une erreur client. |
| **Cosign (Signature Cryptographique OCI)** | Cachet cryptographique infalsifiable sur le digest d’une image | Outil standard CNCF / Sigstore permettant de signer cryptographiquement le digest SHA-256 d’une image de conteneur en sortie de CI (cosign sign) et d’en vérifier l’authenticité avant déploiement (cosign verify), même en réseau hors-ligne. |
| **DAG (Directed Acyclic Graph)** | Plan de chantier sans boucle infinie | Graphe d’étapes ordonnées avec dépendances (needs:) garantissant l’ordre d’exécution d’un pipeline sans aucune boucle. |
| **DevSecOps** | Sécurité intégrée dès la chaîne de montage | Intégration native et automatisée de la sécurité à chaque étape du cycle DevOps (du premier commit jusqu’à la surveillance en production). |
| **DORA Metrics** | Tableau de bord scientifique DevOps | Les 4 métriques scientifiques de performance DevOps : fréquence de déploiement, délai commit-to-prod (Lead Time), taux d’échec des changements (Change Failure Rate) et temps moyen de restauration (MTTR). |
| **gh (GitHub CLI) vs git (et glab / tea)** | Le moteur universel (git) vs la télécommande propre à une marque de téléviseur (gh) | git est l’outil universel de contrôle de version (commits, branches, push/pull, 100 % hors-ligne et compatible toutes forges). gh (GitHub CLI) est un binaire séparé (paquet gh) qui appelle l’API web spécifique de GitHub (Pull Requests, Issues, GitHub Actions) depuis le terminal — ses équivalents sont glab pour GitLab et tea pour Gitea (à ne pas confondre avec hg = Mercurial). |
| **HCL (HashiCorp Configuration Language)** | Langage déclaratif décrivant le plan cible de l’infrastructure | Langage déclaratif lisible par l’humain et analysable par machine (.tf) utilisé par OpenTofu, Terraform et HashiCorp Vault pour décrire des ressources, variables, politiques d’accès et dépendances. |
| **IaC (Infrastructure as Code)** | Plan d’architecte exécutable des serveurs | Provisionnement déclaratif des serveurs, réseaux, pare-feux et bases de données via des fichiers versionnés dans Git (ex : Terraform / OpenTofu). |
| **IAM (Identity & Access Management)** | Annuaire central des identités et accès | Système centralisant la gestion des identités humaines ou machines et leurs autorisations d’accès aux ressources. |
| **Internal Developer Platform (IDP)** | Guichet libre-service fournissant des rails homologués (Golden Paths) | Plateforme interne conçue par l’équipe Platform Engineering offrant aux développeurs des gabarits standardisés (dépôt Git, pipeline CI/CD, secrets Vault, monitoring Prometheus) en libre-service, alliant autonomie et conformité sécurité. |
| **JSON vs YAML** | Format machines strict vs fiche structurée par espaces | JSON ({ "cle": "valeur" }) est le format universel des API web. YAML utilise strictement l’indentation par espaces (jamais de tabulation) pour les pipelines CI/CD, Ansible et Kubernetes. |
| **JWT (JSON Web Token)** | Visa cryptographique signé auto-porteur | Jeton compact signé cryptographiquement transportant des informations d’identité et de droits entre un client et une API sans session serveur. |
| **Matrice CI (strategy.matrix)** | Tester 4 combinaisons en parallèle | Mécanisme d’un pipeline permettant d’exécuter automatiquement un même job de test sur plusieurs versions (ex : Python 3.11 et 3.12) sans dupliquer le code du pipeline. |
| **OIDC (OpenID Connect)** | Badge visiteur éphémère de 5 minutes | Protocole moderne d’identité permettant à un utilisateur ou un Runner CI d’obtenir un jeton temporaire signé au lieu d’utiliser un mot de passe statique. |
| **OpenTofu / Terraform** | Chef de chantier comparant le plan (.tf) au terrain réel (.tfstate) | Moteur d’Infrastructure as Code (OpenTofu est le fork open-source Linux Foundation / CNCF de Terraform) calculant un plan différentiel (plan) avant de créer, modifier ou détruire de façon déterministe réseaux, VMs, conteneurs et cloud. |
| **OWASP Top 10** | Top 10 des failles web à bloquer | Open Worldwide Application Security Project : organisation de référence publiant les 10 vulnérabilités web les plus critiques. |
| **PaC (Policy as Code)** | Règlement sécurité vérifié par robot | Expression des règles de sécurité et conformité sous forme de code vérifié automatiquement dans les pipelines (ex : Open Policy Agent). |
| **Pipeline as Code** | Recette CI/CD versionnée dans Git | Écrire la définition complète de la chaîne CI/CD dans un fichier texte versionné dans Git (Jenkinsfile, .gitlab-ci.yml, ci.yml). |
| **Processus, PID & Démon (systemd)** | Programme vivant + numéro d’immatriculation | Un programme en cours d’exécution est un processus portant un numéro PID unique. Un démon (service géré par systemd comme Nginx ou Jenkins) tourne en arrière-plan et redémarre automatiquement. |
| **Promotion d’Artefact Immuable** | Faire avancer exactement le même flacon scellé du labo à la pharmacie | Discipline consistant à construire l’image OCI une seule fois en CI et à promouvoir exactement le même digest SHA-256 signé à travers Dev, Staging puis Production — en interdisant tout docker build spécifique par environnement. |
| **Provider IaC (Plugin OpenTofu / Terraform)** | Traducteur officiel entre le fichier .tf et l’API cible (Docker, VMware, AWS, K8s) | Binaire plugin téléchargé lors de tofu init (ou chargé depuis un cache local hors-ligne TF_PLUGIN_CACHE_DIR) qui traduit les blocs déclaratifs HCL en appels API réels vers la plateforme cible. |
| **RBAC (Role-Based Access Control)** | Droits attachés au métier, pas au prénom | Contrôle d’accès basé sur les rôles : on accorde des permissions à un rôle métier (ex : lecteur, déployeur) plutôt qu’à des comptes isolés. |
| **Remote Backend & State Locking** | Coffre central chiffré avec jeton d’accès unique empêchant deux grues de se percuter | Stockage distant chiffré de l’état IaC (S3/MinIO, PostgreSQL, Consul) couplé à un verrou distribué (State Lock) interdisant à deux ingénieurs ou deux pipelines CI d’exécuter tofu apply simultanément. |
| **Ruff (Linter & Formateur Python en Rust)** | Correcteur grammatical + metteur en page supersonique en un seul outil | Linter statique et formateur Python ultra-rapide écrit en Rust (10 à 100 fois plus rapide que les outils historiques, remplaçant Flake8, isort, Black et pyupgrade en un unique binaire). Il offre deux commandes distinctes : ruff check . lit l’AST sans exécuter le code pour attraper variables inconnues (F821), imports morts (F401) et pièges Python (B006) ; ruff format --check . impose une mise en page uniforme à toute l’équipe. Il ne teste pas la logique métier (rôle de Pytest) ni les failles de sécurité (rôle de Bandit). |
| **Runner / Agent CI** | Un ordinateur Linux vierge prêté pour 2 minutes | Machine ouvrière neutre (agent Jenkins Linux/Docker ou runner auto-hébergé) qui clone le dépôt, installe les dépendances et exécute les tests sans aucun réglage caché. |
| **SLSA (Supply-chain Levels for Software Artifacts)** | Traçabilité certifiée AOC du code source jusqu’au conteneur déployé | Cadre de sécurité gradué (niveaux 1 à 3+) garantissant l’intégrité de la chaîne logistique logicielle : build automatisé sur runner éphémère isolé, attestation de provenance signée et vérification cryptographique avant mise en production. |
| **Smoke Test** | Coup de démarreur éclair | Vérification rapide (ex : curl /healthz) juste après le démarrage d’un conteneur ou d’un déploiement pour prouver que le service répond sans erreur. |
| **SSO (Single Sign-On)** | Passeport unique multi-outils | Authentification unique permettant à un ingénieur d’accéder à Gitea, Jenkins, Vault et Grafana avec une seule identité centrale sécurisée. |
| **State File (terraform.tfstate)** | Cadastre JSON reliant vos fichiers .tf aux identifiants réels créés (sensible !) | Fichier JSON maintenu par OpenTofu/Terraform cartographiant les ressources déclarées aux IDs réels et détectant le Configuration Drift. Contient souvent des secrets en clair : ne doit jamais être commité dans Git. |
| **stdout, stderr & Exit Code ($?)** | Réponse normale, canal d’erreur & feu vert/rouge | Tout programme Linux émet une sortie normale (stdout), une sortie d’erreur (stderr) et un code numérique final : 0 = SUCCÈS, 1..255 = ÉCHEC (c’est ce qui pilote tous les pipelines CI/CD). |
| **Toil (Travail Répétitif SRE)** | Corvée manuelle mécanique qui croît avec le trafic sans créer de valeur | Travail d’exploitation manuel, répétitif, automatisable et sans valeur durable (déploiements SSH manuels, purges de logs à la main). Le SRE plafonne le Toil sous 50 % du temps pour consacrer le reste à l’ingénierie d’automatisation. |
| **Variable d’Environnement & PATH** | Post-it de configuration en mémoire | Paire CLE=VALEUR lue par les programmes au démarrage (ex : PORT=8888, VAULT_ADDR=...). PATH liste les dossiers (/usr/bin, .venv/bin) où Linux cherche vos commandes. |
| **Webhook vs Polling** | Sonnette instantanée vs rondes inutiles | Un Webhook envoie une notification HTTP immédiate de Gitea vers Jenkins dès qu’un git push arrive ; le Polling interroge périodiquement le serveur même sans nouveauté. |
| **Zero Trust** | Vérifier le badge à chaque porte | Architecture de sécurité (« ne jamais faire confiance, toujours vérifier ») authentifiant et autorisant chaque requête même à l’intérieur du réseau privé. |

## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)

### 1. (On-Premise) Administrer Jenkins LTS Natif sur Ubuntu (systemd :8090)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `sudo systemctl status jenkins --no-pager` | Vérifie que le Controller Jenkins LTS tourne sur la VM Ubuntu et écoute sur le port 8090. | `sudo systemctl status jenkins --no-pager \| head -n 5` → *Active: active (running) — listening on :8090* |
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
| `gh run list --limit 5 / gh run view --log-failed` | (Option GitHub Cloud uniquement — paquet séparé gh = GitHub CLI, distinct de git !) Interroge l’API GitHub Actions depuis le terminal. | `gh run list --limit 3` → *completed  success  feat: promo codes  ci-pipeline.yml  38s* |
| `sudo ./svc.sh status` | (Option Runner Hybride) Vérifie le démon systemd d’un Self-Hosted Runner installé sur la VM Ubuntu. | `sudo ./svc.sh status` → *active (running) — Listening for Jobs* |
| `docker inspect --format "{{index .RepoDigests 0}}" <image>` | Extrait l’identifiant immuable complet (@sha256:...) de l’artefact unique afin de le promouvoir sans rebuild vers Staging et Prod. | `docker inspect --format "{{index .RepoDigests 0}}" 127.0.0.1:5000/pulse-order:1.2.0` → *127.0.0.1:5000/pulse-order@sha256:4e91c8b2a7d0f1e3...* |
| `argocd app diff <app> && argocd app sync <app>` | Détecte toute dérive manuelle (Configuration Drift) entre la production et Git, puis déclenche la réconciliation GitOps Pull. | `argocd app diff pulse-order-prod && argocd app sync pulse-order-prod` → *Phase: Succeeded -> Synced & Healthy sur le digest exact commité dans Git* |

**Scénario concret — Contrôler localement un fichier pipeline YAML avant de le commiter :**

```bash
python3 -c "import yaml, sys; data = yaml.safe_load(open('.github/workflows/ci-pipeline.yml')); print('Jobs détectés :', list(data['jobs'].keys()))"
# -> Jobs détectés : ['lint-and-security', 'unit-and-integration-tests', 'build-docker']
```

## 1. Pourquoi Jenkins si j’ai Déjà Mes Scripts Pytest (Jour 2) & Docker (Jour 3) ? — Les 5 Vrais « Pourquoi » & Définitions Profondes

Avant de toucher à la moindre ligne de Jenkinsfile, posons LA question légitime que tout ingénieur se pose au Jour 4 : « Au Jour 2 j'ai déjà écrit ./scripts/ci-gate.sh (Ruff + Bandit + Pytest), et au Jour 3 j'ai déjà lancé docker build + trivy + docker push sur ma VM Ubuntu — POURQUOI ajouter un serveur Jenkins en plus ? Pourquoi ne pas simplement demander aux développeurs de lancer leurs scripts en local ? »

Clarification capitale : Jenkins (ou GitLab CI / GitHub Actions) NE REMPLACE PAS pytest, ruff, trivy ni docker ! Il exécute EXACTEMENT les mêmes commandes que vous avez apprises aux Jours 1, 2 et 3 — mais il résout 5 failles critiques qu'un script local sur votre PC ne pourra JAMAIS résoudre :

• POURQUOI N°1 — Le Facteur Humain & le Juge Impartial : un script local repose sur la bonne volonté de chaque développeur. Un vendredi à 18h55 en urgence, quelqu'un pousse sans lancer pytest (ou tape git commit --no-verify pour contourner les hooks locaux !). Jenkins est un arbitre automatique côté serveur qu'AUCUN humain ne peut contourner.

• POURQUOI N°2 — L'Environnement Vierge (Tuer « Ça marche sur ma machine ») : sur votre PC, pytest peut réussir grâce à un paquet oublié installé il y a 6 mois ou un fichier .env local. Jenkins clone votre dépôt dans un Agent neuf et vide, recrée .venv depuis zéro, lance pytest, construit le conteneur Docker et le teste : si c'est VERT sur Jenkins, c'est prouvé reproductible !

• POURQUOI N°3 — La Séparation des Pouvoirs (Zéro Clé de Prod sur les PC des Développeurs !) : si les développeurs poussaient vers la prod depuis leurs laptops, il faudrait distribuer les mots de passe DB, les clés Cosign et les tokens Registry à 30 personnes (un laptop volé = toute la prod compromise !). Avec Jenkins + HashiCorp Vault, aucun humain ne détient les secrets de prod : seul le pipeline audité reçoit un jeton éphémère de 15 minutes après validation des tests.

• POURQUOI N°4 — La Traçabilité Médico-Légale & l'Audit : un script lancé dans un terminal personnel ne laisse aucune preuve. Jenkins archive avec date et heure pour chaque build (#42) : le SHA Git exact, l'auteur, les logs complets, le rapport JUnit, le SBOM CycloneDX et le digest Docker exact livré en prod.

• POURQUOI N°5 — L'Échelle & le Parallélisme (Git → Tests → Conteneur → Registry) : quand 20 développeurs poussent en même temps, un orchestrateur distribue les étapes en parallèle sur plusieurs Agents (Ruff + Bandit + Matrice Python 3.11/3.12 + Build Docker + Trivy) et verrouille automatiquement la Pull Request tant que tout n'est pas VERT.

• Stratégie Offline-First de ce Bootcamp : dans une banque ou un réseau privé fermé, on déploie Jenkins LTS en interne (relié au dépôt Git local ou Gitea) sans jamais envoyer le code sur Internet — et nous voyons aussi son équivalent YAML (GitHub Actions / GitLab CI) qui applique strictement les mêmes principes !

```mermaid
flowchart LR
  J1["Jour 1 : Git
(git push / PR)"] -->|"Webhook HTTP
(Automatique)"| CTRL["Jour 4 : Orchestrateur
Jenkins Controller (:8090)
(Juge impartial + Audit)"]
  CTRL -->|"Délègue à un
Agent vierge"| J2["Jour 2 : Qualité CI
Ruff + Bandit + Pytest
(Couverture >= 80%)"]
  J2 -->|"Exit 0 (VERT)"| J3["Jour 3 : Conteneur
docker build + Trivy
+ SBOM + Cosign"]
  VAULT["HashiCorp Vault
(Token éphémère 15m)"] -. "Injecte secrets
en RAM" .-> J3
  J3 -->|"Push vérifié"| REG["Registry Privé
(localhost:5000 / Harbor)"]
```

> *Le fil conducteur complet du Bootcamp : Jenkins ne remplace pas Git, Pytest ni Docker — il les enchaîne automatiquement dans un environnement vierge, audité et sécurisé.*

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **Définition 1 : Orchestrateur CI/CD** | Croire que Jenkins est un « compilateur » ou qu’il remplace pytest/docker. | `C’est le chef d’orchestre neutre qui enchaîne automatiquement vos outils (git -> ruff -> pytest -> docker -> trivy) dans un ordre strict.` |
| **Définition 2 : Pipeline-as-Code (Jenkinsfile / YAML)** | Configurer un job en cliquant dans une interface web (Freestyle) -> impossible à versionner ni restaurer si le serveur plante. | `Décrire toute la chaîne dans un fichier texte (Jenkinsfile) commité dans Git et relu en Pull Request comme du code.` |
| **Définition 3 : Trigger / Webhook** | Devoir cliquer manuellement sur « Build Now » après chaque commit. | `Signal HTTP automatique envoyé par la forge Git (ou hook post-receive) dès qu’un push arrive pour réveiller Jenkins.` |
| **Définition 4 : Controller vs Agent (Runner)** | Confondre le serveur web central (Controller) avec la machine ouvrière (Agent) qui exécute pytest et docker build. | `Le Controller gère l’UI, les webhooks et les droits ; l’Agent vierge exécute le code dans un Workspace isolé.` |
| **Définition 5 : Stage vs Step & Workspace vs Artefact** | Croire que les fichiers créés dans le Workspace survivent après le build. | `Un Stage regroupe des Steps (commandes) ; le Workspace est détruit après le build, seuls les Artefacts archivés (image Docker, JUnit, SBOM) sont conservés.` |

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Script local sur le PC (./scripts/ci-gate.sh)** | Lancé à la main par le développeur sur son propre environnement (avec son .env, ses paquets locaux et ses droits). | Excellent en boucle rapide AVANT de faire git push, mais impossible à utiliser comme garantie d’entreprise (contournable, non audité, non reproductible). |
| **Orchestrateur CI/CD (Jenkins / GitLab CI / GitHub Actions)** | Déclenché automatiquement par Git sur un Agent vierge, avec secrets Vault éphémères, logs archivés et blocage serveur de la PR. | Obligatoire dès qu’il y a une équipe ou une production : garantit 100 % que chaque image dans le Registry a passé tous les tests. |

## 2. Comprendre l’Anatomie d’un Jenkinsfile en 5 Blocs Simples (& Architecture Controller / Agent)

Au premier coup d'œil, les accolades imbriquées d'un Jenkinsfile impressionnent les débutants. En réalité, TOUT Jenkinsfile déclaratif suit toujours exactement le même plan en 5 boîtes simples (comme une recette de cuisine versionnée dans Git) :

• 1. pipeline { ... } et agent any (OÙ tourner ?) : le cadre principal du fichier ; « agent any » indique à Jenkins de confier le travail à n'importe quelle machine ouvrière (Agent) disponible, séparée du serveur web principal (Controller :8090).

• 2. options { ... } (LES GARDE-FOUS) : coupe automatiquement le build s'il bloque plus de 10 minutes (timeout), empêche deux builds de tourner en même temps sur le même port (disableConcurrentBuilds) et affiche l'heure sur chaque ligne (timestamps).

• 3. environment { ... } (LES VARIABLES COMMUNES) : définit une seule fois des noms réutilisés dans toutes les étapes (ex : APP_NAME, IMAGE_TAG) — jamais de secret en clair ici (pour les secrets, on utilise withCredentials ou Vault).

• 4. stages { stage(...) { steps { sh '...' } } } (LES ÉTAPES DANS L'ORDRE) : chaque « stage » est une colonne dans l'interface Jenkins (1. Qualité -> 2. Tests -> 3. Docker), et « steps » contient les commandes bash réelles. Si le stage 1 échoue, les stages 2 et 3 ne démarrent jamais (Fail-Fast) ; « when { branch 'main' } » restreint une étape à la seule branche main.

• 5. post { always { ... } } (LE MÉNAGE GARANTI À LA FIN) : s'exécute TOUJOURS à la fin du pipeline — même si un test a planté en plein milieu — pour supprimer le conteneur temporaire (docker rm -f) et libérer le disque (cleanWs).

```mermaid
flowchart TB
  subgraph P["pipeline { ... } — Le fichier Jenkinsfile complet"]
    A["1. agent any
OÙ exécuter ? (machine ouvrière isolée)"]
    O["2. options { ... }
Garde-fous : timeout 10 min · 1 build à la fois · date/heure"]
    E["3. environment { ... }
Variables partagées : APP_NAME · IMAGE_TAG"]
    subgraph S["4. stages { ... } — Les étapes exécutées dans l'ordre (Fail-Fast)"]
      S1["stage('1. Qualité')
steps { sh 'ruff + bandit' }"] -->|"Exit 0"| S2["stage('2. Tests')
steps { sh 'pytest >= 80%' }"]
      S2 -->|"Exit 0"| S3["stage('3. Docker')
when { branch 'main' }
steps { sh 'docker build + curl /healthz' }"]
    end
    POST["5. post { always { ... } }
Ménage GARANTI (VERT ou ROUGE) : docker rm -f + cleanWs()"]
  end
  A --> O --> E --> S --> POST
```

> *Anatomie visuelle d’un Jenkinsfile déclaratif : 5 blocs toujours dans le même ordre, du choix de la machine ouvrière jusqu’au nettoyage garanti.*

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **agent any / agent { docker ... }** | Oublier que le build tourne sur une machine ouvrière vierge (workspace différent de votre /home). | `Toujours installer ses outils dans .venv ou un conteneur Docker isolé au lieu de supposer qu’ils sont sur l’hôte` |
| **sh '''...''' (simples) vs sh """...""" (doubles)** | PIÈGE N°1 JENKINS : avec triples guillemets DOUBLES ("""), Groovy interprète ${SECRET} AVANT Bash et expose parfois le secret en clair ou casse les variables Bash ! | `Toujours utiliser sh '''...''' (triples guillemets simples) pour que Bash lise lui-même "$SECRET" de façon sûre` |
| **Chaque bloc sh / run: = un NOUVEAU sous-shell** | Écrire "cd subdir" ou "export FOO=1" dans un premier sh, puis croire qu’on est encore dans subdir au sh suivant : FAUX ! | `Chaîner dans un même bloc sh '''...''' ou déclarer les variables dans le bloc environment { ... }` |
| **post { always { ... } } (Nettoyage garanti)** | Si le test échoue au milieu, le conteneur ci-smoke reste actif et bloque le port 18888 pour TOUS les builds suivants ! | `Toujours mettre docker rm -f ... et cleanWs() dans post { always { ... } }` |

**Jenkinsfile complet et commenté pour PulseOrder (Python 3.12 + Tornado + Docker) :**

```groovy
// Jenkinsfile — Pipeline Déclaratif versionné à la racine du dépôt Git
pipeline {
    agent any   // Exécute sur un Agent Jenkins disponible (Linux / Docker)

    options {
        timeout(time: 10, unit: 'MINUTES')   // Coupe tout blocage interactif > 10 min
        disableConcurrentBuilds()            // Évite deux builds concurrents sur la même branche
    }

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

• HashiCorp Vault / OpenBao (Port 8200) : Remplace les fichiers .env en clair et les secrets cloud (AWS Secrets Manager / GitHub Secrets). Vault chiffre vos mots de passe DB et clés API en KV v2 (avec historique de versions : v1, v2, rollback instantané !), applique des Policies HCL de moindre privilège (un pipeline ne peut LIRE que son propre chemin, jamais celui d'une autre équipe), authentifie Jenkins via AppRole (token éphémère 15 min) et journalise chaque lecture pour l'audit bancaire.

> **Pratique immédiate & Atelier Dédié (3h30)**
> Les Étapes 0 à 3 du TP Jour 4 déploient Jenkins LTS + HashiCorp Vault sur votre VM Ubuntu. Pour la session complète (AppRole, API REST, PKI HTTPS), consultez Addendum -> 5. Stack On-Premise -> 4. HashiCorp Vault.

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **KV v2 (Key-Value Versionné)** | Stocke vos secrets chiffrés avec historique (v1, v2, v3) : si une rotation casse la prod, vous relisez v1 en 1 seconde. | Mots de passe DB, clés API externes, tokens Registry (vault kv put / vault kv get). |
| **Policy HCL (Moindre Privilège)** | Fichier de règles déclarant exactement quels chemins un token a le droit de lire (capabilities = ["read"]). | Obligatoire en entreprise : ne JAMAIS donner le root token à Jenkins ou à une application ! |
| **AppRole + Token Éphémère (TTL 15m)** | Jenkins s’authentifie avec role_id + secret_id pour recevoir un jeton jetable qui expire automatiquement après 15 min. | Authentification machine-à-machine sécurisée (remplace les mots de passe statiques éternels). |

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

**Mini-exemple YAML commenté :**

```python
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

> *Fonctionnement d’un Runner auto-hébergé sur VM Ubuntu : connexion sortante sécurisée sans ouvrir de pare-feu.*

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

**Exemple A — GitLab CI Auto-Hébergé ou SaaS (.gitlab-ci.yml) :**

```yaml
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

**Exemple B — Équivalent sur GitHub Actions (.github/workflows/ci-pipeline.yml) :**

```yaml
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

## 8. Idées Reçues & Erreurs Classiques de Débutant dans les Pipelines (Jenkins, YAML, Runners & Secrets)

Quand on passe d'un script local exécuté dans son terminal à un orchestrateur distribué (Jenkins, GitLab CI, GitHub Actions), les règles du jeu changent complètement : chaque étape lance un sous-shell éphémère, chaque job peut s'exécuter sur une machine différente, et le moindre accès à docker.sock ou à un secret mal protégé engage la sécurité de toute l'entreprise.

Déconstruisons les 8 idées reçues majeures sur l'orchestration CI/CD et les 8 erreurs classiques de débutant à éviter dans vos Jenkinsfile et pipelines YAML :

> **Les 3 Garde-Fous Obligatoires de tout Jenkinsfile de Production**
> Avant de valider un Jenkinsfile en revue de code, vérifiez systématiquement la présence : (1) d'un bloc options { timeout(time: 10, unit: 'MINUTES') ; disableConcurrentBuilds() }, (2) d'aucun secret hors de withCredentials / Vault, et (3) d'un bloc post { always { ... } } garantissant le nettoyage des conteneurs temporaires.

```mermaid
flowchart LR
  subgraph S1["Stage 1 (Agent A · Sous-shell Bash #1)"]
    E1["sh 'export TMP_VAR=ok'
Crée build/rapport.xml"] --> END1["Fin du bloc sh :
TMP_VAR disparaît !
Disque Agent A isolé"]
  end
  subgraph S2["Stage 2 (Agent B · Sous-shell Bash #2)"]
    START2["Espace vierge :
TMP_VAR est vide
rapport.xml absent !"]
  end
  END1 -.->|"Solution : environment {} + stash / artifacts / Registry"| START2
```

> *Pourquoi les variables locales (export) et les fichiers non archivés disparaissent d’une étape ou d’un agent CI à l’autre.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Le serveur Jenkins Controller (:8090) est fait pour compiler et exécuter tous les builds »** | Exécuter des jobs lourds directement sur le Controller sature sa mémoire JVM et — pire — permet à n’importe quel script de build d’accéder aux fichiers internes /var/lib/jenkins/secrets/ ! En production, le Controller orchestre uniquement (0 exécuteur local) et délègue tout aux Agents. | Configurez des Agents dédiés (VM Linux, conteneurs éphémères) avec des droits limités au strict nécessaire. |
| **« Les fichiers créés au Job 1 sont automatiquement présents sur le disque au Job 2 »** | Dans un pipeline moderne (GitLab CI, GitHub Actions ou Jenkins multi-agents), chaque Job démarre dans un espace de travail propre, souvent sur un autre conteneur ou un autre serveur ! Tout fichier non exporté est détruit à la fin du Job 1. | Transmettez explicitement les livrables entre jobs via stash/unstash (Jenkins), artifacts: (YAML) ou un Registry interne. |
| **« Faire export VERSION=1.2.0 dans un bloc sh / run: garde la variable pour l’étape suivante »** | Chaque bloc sh "..." (Jenkins) ou - run: (GitHub Actions) démarre un processus Bash tout neuf qui meurt dès la fin du bloc ! Toutes les variables exportées en mémoire dans ce sous-shell s’évaporent instantanément. | Déclarez les variables partagées dans le bloc environment {} du Jenkinsfile (ou écrivez dans $GITHUB_ENV en YAML). |
| **« Comme Jenkins / GitHub masque les secrets avec ***, aucun développeur ne peut les lire »** | Le masquage *** n’est qu’un filtre texte appliqué à l’affichage console ! Si une Pull Request non vérifiée a le droit d’exécuter echo "$SECRET" \| base64 sur un agent connecté aux secrets de prod, la valeur est exfiltrée trivialement. | Isoler les secrets de Production (Protected Branches / Environments + approbation humaine + tokens Vault à durée de vie 5 min). |
| **« En YAML, Tab et Espaces sont équivalents, et écrire NO ou on donne toujours du texte »** | La spécification YAML interdit formellement le caractère Tabulation (\t) pour l’indentation (erreur immédiate). De plus, en YAML 1.1, les mots non entourés de guillemets comme on, off, yes, no, NO sont convertis en booléens true/false ! | Réglez votre éditeur sur 2 espaces (zéro Tab), entourez les chaînes ambiguës de guillemets ("on":, "NO") et validez avec python3 -c "import yaml...". |
| **« Monter /var/run/docker.sock dans un Agent CI est un simple réglage sans conséquence sécurité »** | Parler à /var/run/docker.sock revient exactement à posséder les droits root complets sur la machine hôte (un simple docker run -v /:/host permet de lire et modifier tout le système hôte) ! | Réservez les agents Docker aux dépôts internes de confiance, nettoyez les conteneurs en post { always } ou utilisez BuildKit rootless / Kaniko. |
| **« Écrire uses: actions/outil@main (ou image: outil:latest) est idéal pour profiter des correctifs »** | C’est le vecteur N°1 des attaques Supply Chain : si le dépôt tiers @main est piraté cette nuit, votre pipeline exécutera demain matin le code malveillant de l’attaquant avec accès à votre code et vos jetons CI ! | Épinglez toujours un SHA de commit complet immuable (ou hébergez une copie auditée de l’outil dans votre Gitea / Nexus interne). |
| **« Plus un pipeline aligne d’étapes longues (45 min), plus la qualité est élevée »** | Au-delà de 10 minutes d’attente, les développeurs cessent de pousser de petits commits fréquents : ils accumulent 3 jours de code d’un bloc, ce qui multiplie les conflits et ralentit toute l’entreprise. | Parallélisez le DAG (Lint + SAST + Audit en simultané < 3 min) en Fail-Fast, et réservez les tests de charge lourds aux builds nocturnes. |

### Erreurs classiques de débutant en pratique

| Erreur de débutant (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |
| :--- | :--- | :--- |
| `Cliquer 4 fois sur ; « Relancer le build »` | Espérer qu'un pipeline ROUGE devienne VERT par hasard gaspille les agents CI et dissimule un test non déterministe (flaky) ou une vraie régression. | `Ouvrir le 1er stage rouge, ; lire la trace exacte et reproduire en local` |
| `pytest \|\| true ; ou continue-on-error: true` | Force le code de sortie à 0 même si 40 tests ou Trivy échouent : l'orchestrateur croit que tout est valide et pousse une image vulnérable ou cassée en production ! | `Ne JAMAIS étouffer exit != 0 ; ; réparer la cause ou faire git revert` |
| `Mot de passe ou token écrit ; en dur dans Jenkinsfile / YAML` | Le secret est répliqué sur le disque (.git/objects/) de chaque personne qui clone le dépôt et reste lisible dans l'historique même après suppression. | `withCredentials(...) Jenkins ; ou injection dynamique HashiCorp Vault` |
| `Créer ses jobs à la souris ; dans l’UI (« Freestyle »)` | Aucune trace de qui a changé quoi, aucune revue en Pull Request, et perte totale de la configuration si le serveur Jenkins crashe sans backup XML. | `100 % Pipeline-as-Code : ; Jenkinsfile versionné dans Git` |
| `Oublier le nettoyage ; post { always { ... } }` | Si le smoke-test plante à mi-chemin, le conteneur de test reste vivant sur le port 18888 : tous les builds suivants échouent avec « Bind: address already in use » et le disque sature ! | `Bloc post { always { sh "docker rm -f ..." } } ; exécuté même en cas de crash` |
| `Pipeline sans timeout global ; (commande interactive bloquée)` | Un script qui attend une confirmation clavier [y/N] (faute de -y / --quiet) gèle l'exécuteur Jenkins pendant toute la nuit et bloque toute la file d'attente de l'équipe. | `options { timeout(time: 10, unit: "MINUTES") } ; + drapeaux non-interactifs (-y)` |
| `Ignorer le Shallow Clone ; (fetch-depth: 1 par défaut)` | Les orchestrateurs ne clonent souvent que le dernier commit pour aller vite : SonarQube (blame), git describe ou les comparaisons git diff main...HEAD échouent alors mystérieusement. | `Configurer fetch-depth: 0 ; quand l’analyse d’historique est requise` |
| `Déclencher le stage Deploy ; sur toutes les branches push` | Un développeur pousse une branche brouillon feature/test-wip et écrase accidentellement l'environnement de Staging ou de Production avec du code non relu ! | `Verrouiller Deploy via when { branch "main" } ; ou rules: if $CI_COMMIT_TAG` |

**Squelette défensif anti-pièges pour Jenkinsfile & Validation syntaxique YAML avant commit :**

```groovy
# 1. Valider un fichier YAML localement en 0,1s AVANT tout git commit (détecte Tabs et erreurs d'indentation) :
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/ci-pipeline.yml')); print('YAML 100% valide')"

# 2. Vérifier qu'aucun secret ni '|| true' dangereux ne s'est glissé dans vos fichiers de pipeline :
grep -rnE "(\|\| true|continue-on-error:\s*true|PASSWORD\s*=)" Jenkinsfile .gitlab-ci.yml .github/ || echo "Aucun anti-pattern détecté"
```

## 9. Du Pipeline Push au GitOps Pull, Matrices Parallèles & Promotion d’Artefact Unique (Dev -> Staging -> Prod)

L'anti-pattern le plus répandu dans les pipelines d'entreprise consiste à relancer un nouveau docker build sur chaque branche d'environnement : un build pour dev, un deuxième build trois jours plus tard pour staging, puis un troisième build le vendredi pour prod. Pourquoi est-ce dangereux ? Parce qu'entre lundi et vendredi, un paquet système apt, une sous-dépendance transitive non figée ou une couche de base a pu changer : le binaire qui atterrit en production le vendredi n'est PLUS bit pour bit celui que votre équipe QA a certifié en Staging toute la semaine !

La règle d'architecture moderne est la Promotion d'Artefact Immuable Unique : le pipeline CI (après avoir exécuté ses Matrices Parallèles sur Python 3.11 / 3.12 et ses lots de tests découpés en shards) construit l'image OCI UNE SEULE FOIS, calcule son empreinte cryptographique immuable (pulse-order@sha256:4e91c8b2...), la signe avec Cosign, puis promeut exactement ce MÊME digest SHA-256 de Dev vers Staging puis vers Prod. Seules les variables d'environnement externes et les baux dynamiques HashiCorp Vault changent d'un environnement à l'autre.

Reste une question décisive de sécurité réseau : QUI applique ce nouveau digest sur les serveurs de production ? Dans le modèle historique CI Push, c'est l'agent Jenkins ou GitLab qui détient les clés SSH root ou le kubeconfig administrateur de la production et pousse la mise à jour de l'extérieur — ce qui signifie qu'une compromission de la CI compromet instantanément toute la production, et qu'une modification manuelle faite en SSH sur la prod (Configuration Drift) passe totalement inaperçue. Le modèle GitOps Pull (ArgoCD, Flux) inverse le flux : la CI n'a AUCUN accès réseau ni secret vers la production ; elle ouvre simplement un commit mettant à jour le digest @sha256 dans un dépôt Git d'infrastructure (pulse-order-gitops). À l'intérieur du cluster de production, l'agent GitOps tire (Pull) cet état désiré en boucle continue, l'applique, et annule automatiquement toute dérive manuelle non autorisée (Self-Heal) !

> **Séparer le dépôt Code Applicatif (pulse-order) et le dépôt État GitOps (pulse-order-gitops)**
> Ne commitez jamais la mise à jour du digest d'image dans le même dépôt Git que votre code Python : sinon, ce commit déclencherait un nouveau pipeline CI qui construirait un nouveau digest dans une boucle infinie ! Séparez toujours le dépôt applicatif (code source + tests + Dockerfile) et le dépôt déclaratif d'environnement (manifests Kubernetes / inventaires Ansible versionnant quel digest SHA-256 tourne en Staging et en Prod).

```mermaid
flowchart LR
  subgraph CI["1. Usine CI (Matrices Parallèles & Build Unique)"]
    MAT["Matrice Parallèle
(Py 3.11 + Py 3.12 + SAST)"] --> ONCE["Build OCI Unique
+ Signature Cosign"]
    ONCE --> REG["Registry Privé Interne
pulse-order@sha256:4e91c8..."]
  end
  subgraph PROMO["2. Promotion du Même Digest SHA-256 (Zéro Rebuild)"]
    REG --> STG["Env Staging
Même @sha256 + Config Staging"]
    STG -->|"Smoke & Contrat OK"| GITOPS["Dépôt GitOps (main)
Met à jour le digest Prod"]
  end
  subgraph PULL["3. Boucle de Réconciliation GitOps Pull (Prod Isolée)"]
    AGENT["Agent ArgoCD en Prod
(0 port entrant · 0 clé en CI)"] -->|"Pull Git + Pull Image"| GITOPS
    AGENT -->|"Corrige tout Drift manuel"| LIVE["Production Réconciliée
Exactement @sha256:4e91c8..."]
  end
```

> *Promotion d’un artefact unique par son digest SHA-256 et boucle de réconciliation GitOps Pull protégeant la production contre les accès externes et la dérive (Drift).*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Promouvoir le tag pulse-order:staging vers pulse-order:prod nécessite de reconstruire l’image avec ENV=prod »** | Graver ENV=prod dans le Dockerfile viole la règle 12-Factor ! Un simple retag (ou mieux, référencer le même digest @sha256:...) réutilise 100 % des couches existantes en 0,1 seconde ; ENV=prod est passé au démarrage du conteneur. | Construisez une image agnostique de l’environnement une seule fois, puis injectez APP_ENV et les secrets Vault au runtime. |
| **« Avec GitOps (ArgoCD), un ingénieur peut toujours dépanner vite en faisant kubectl edit en direct sur la prod »** | En mode Self-Heal actif, la boucle de réconciliation ArgoCD détecte en quelques secondes que le cluster a divergé de Git (OutOfSync) et écrase immédiatement la modification manuelle pour restaurer la vérité Git ! | En GitOps, Git est l’unique source de vérité : toute modification urgente passe par un commit / git revert dans le dépôt GitOps. |
| **« Une matrice CI de 4 versions Python x 3 OS ralentit le pipeline par 12 »** | Les 12 jobs d’une strategy.matrix sont indépendants dans le DAG : si votre ferme d’agents dispose d’exécuteurs suffisants, ils tournent en simultané et se terminent dans le temps d’un seul job ! | Utilisez les matrices pour valider les versions supportées en parallèle, tout en gardant fail-fast: true sur les Pull Requests. |

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Anti-Pattern : Rebuild par Env (docker build dev / stg / prod)** | Recompile une nouvelle image à chaque étape du cycle de livraison ; les couches et sous-dépendances dérivent dans le temps. | À bannir en production : brise la garantie « ce qui est déployé en Prod est exactement ce qui a été testé en Staging ». |
| **Promotion d’Artefact Unique (Digest @sha256 immuable)** | Un seul build signé traverse Dev -> Staging -> Prod par référence SHA-256 ; la configuration 12-Factor est injectée au runtime. | Règle universelle en entreprise (Docker, archives signées, wheels Python), que le déploiement soit piloté par Ansible ou Kubernetes. |
| **Déploiement CI Push (Jenkins -> SSH / kubectl apply)** | L’orchestrateur CI se connecte activement aux serveurs cibles pour exécuter le déploiement une seule fois au moment du pipeline. | Simple et efficace sur un parc de VMs Ubuntu via Ansible, mais exige de blinder les secrets CI et de relancer Ansible pour corriger un Drift. |
| **Déploiement GitOps Pull (ArgoCD / Flux en boucle)** | Un contrôleur interne à la production compare toutes les 3 minutes l’état réel à Git et répare automatiquement toute dérive (Drift). | Standard de sécurité souverain sur Kubernetes / k3s : zéro secret prod dans la CI, piste d’audit Git totale et rollback par simple git revert. |

**Pipeline Déclaratif (.gitlab-ci.yml) : Matrice Parallèle -> Build Unique -> Promotion du Digest SHA-256 vers GitOps :**

```yaml
stages:
  - test-matrix
  - build-once
  - promote-staging
  - promote-prod-gitops

pytest-matrix:
  stage: test-matrix
  parallel:
    matrix:
      - PYTHON_IMG: ["python:3.11-slim", "python:3.12.8-slim"]
  image: $PYTHON_IMG
  script:
    - pip install -r requirements.txt
    - ruff check .
    - pytest -v --cov=src --cov-fail-under=80

build-and-sign-once:
  stage: build-once
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
  script:
    - docker build -t 127.0.0.1:5000/pulse-order:$CI_COMMIT_SHORT_SHA .
    - docker push 127.0.0.1:5000/pulse-order:$CI_COMMIT_SHORT_SHA
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' 127.0.0.1:5000/pulse-order:$CI_COMMIT_SHORT_SHA)
    - COSIGN_PASSWORD="" cosign sign --key "$COSIGN_PRIVATE_KEY" "$DIGEST"
    - printf "IMAGE_DIGEST=%s\n" "$DIGEST" > build.env
  artifacts:
    reports:
      dotenv: build.env

deploy-staging-same-digest:
  stage: promote-staging
  needs: [build-and-sign-once]
  script:
    - cosign verify --key cosign.pub "$IMAGE_DIGEST"
    - ./scripts/deploy-staging.sh "$IMAGE_DIGEST"

promote-prod-via-gitops-pull:
  stage: promote-prod-gitops
  needs: [deploy-staging-same-digest]
  when: manual
  script:
    - echo "Promotion GitOps Pull sans aucun rebuild : mise à jour de k8s/prod/deployment.yaml vers $IMAGE_DIGEST"
```

## Matrice de Diagnostic & Dépannage

| Symptôme / Erreur | Cause probable | Action corrective |
| :--- | :--- | :--- |
| `YAML Syntax Error / Mapping values are not allowed here` | Problème d'indentation dans le fichier YAML (tabulation utilisée au lieu d'espaces, ou niveau mal aligné). | Utilisez strictement 2 espaces par niveau (zéro Tab) et vérifiez les espaces après chaque « : ». |
| `Job 'package-release' depends on unknown job 'test'` | Faute de frappe dans needs: — le nom du job parent ne correspond pas à la clé déclarée sous jobs:. | Alignez exactement l’identifiant dans needs: avec le nom du job parent. |
| `Unpinned action @main detected` | Une action tierce pointe sur une branche mobile (@main ou @master) au lieu d’une version figée. | Remplacez par un tag de version précis (@v4) ou un SHA de commit. |
| `Job bloqué en attente « Waiting for a runner to pick up this job »` | Le Runner auto-hébergé sur la VM Ubuntu est arrêté ou son étiquette (tag) ne correspond pas à runs-on:. | Vérifiez le service du runner sur la VM Ubuntu (systemctl status) et les labels configurés. |
| `Secret vide ou 401 Unauthorized lors du push Registry` | Le secret référencé par ${{ secrets.REGISTRY_TOKEN }} n’a pas été configuré dans les paramètres du dépôt (ou est bloqué sur une PR externe). | Créez le secret dans Settings -> Secrets & Variables du dépôt GitHub/GitLab. |
