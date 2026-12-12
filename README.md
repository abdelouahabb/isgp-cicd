# Bootcamp DevOps & CI/CD en 5 Jours — Approche Offline-First & Stack On-Premise Souveraine

Plateforme interactive de formation en français (**Mode Jour / Mode Nuit**, schémas vectoriels **Mermaid**, recherche plein texte instantanée **`Ctrl+K`**, tiroir **Glossaire Express `Alt+G`**, fiches de TP copiables orientées **`nano`**, **60 questions de certification (12/jour)**, **Cartographie des 24 Concepts & Simulateur SRE DORA / SLO**, **Auditeur Statique DevSecOps (28 règles)**, **6 Arbres de Décision Interactifs**, **Atelier OpenTofu (IaC) & Migrations SQL Zero-Downtime**, **War Room SRE de 12 incidents de production**, et **25 Scénarios d’Oral Senior & Guide Formateur 35h**) conçue pour **VMware Workstation + Ubuntu 24.04 LTS** autour du projet fil rouge **Python 3.12 + Tornado (`PulseOrder`)**.

## Démo Live (GitHub Pages)

La plateforme complète est accessible directement en ligne (mode double : portail statique GitHub Pages avec bundles JSON/archives `.tar.gz` pré-générés, ou serveur Express local avec sonde TCP/CLI en direct) :

- **Plateforme Interactive, Cours, TP, Explorateur de Fichiers & Archives `.tar.gz`** : [https://abdelouahabb.github.io/isgp-cicd/](https://abdelouahabb.github.io/isgp-cicd/)
- **Diaporama Théorique Plein Écran (60 Slides, Mode Jour/Nuit & Export PDF)** : [https://abdelouahabb.github.io/isgp-cicd/slides.html](https://abdelouahabb.github.io/isgp-cicd/slides.html)

## Philosophie : Offline-First & Souveraineté Entreprise

Pensé pour les environnements bancaires, industriels et réseaux privés où dépendre d'un cloud tiers est interdit :
- Toute la chaîne CI/CD fonctionne **100 % en local sur la VM Ubuntu** (serveur Git bare / **Gitea**, **Jenkins LTS**, **Registry Docker privé**, **Nexus** / bundles Python `--no-index`, **SonarQube** & **Trivy** `--offline-scan`, **Cosign** / signatures hors-ligne, **OpenTofu (IaC)** avec cache local de providers, **HashiCorp Vault**, **Nginx Blue/Green & Canary**, **Migrations SQL Expand & Contract**, **Ansible**, **Minikube / ArgoCD**, **Prometheus & Grafana**).
- Les outils SaaS comme **GitHub / GitHub Actions** et **GitLab CI** sont présentés comme équivalents déclaratifs prêts à l'emploi.

## Architecture du Dépôt

```text
.
├── day-01-git-and-version-control/    # Jour 1 : Git de A à Z, conflits, internals, Trunk-Based, Feature Flags & Gitea (:3000)
├── day-02-continuous-integration/     # Jour 2 : Python 3.12 + Tornado, Ruff, Pytest >= 80%, Contrats OpenAPI, Flaky Tests, SonarQube & Nexus
├── day-03-build-and-artifacts/        # Jour 3 : Docker Engine, Distroless, SHA-256, SBOM, Cosign, SLSA, Registry (:5000) & Trivy
├── day-04-pipeline-orchestration/     # Jour 4 : Jenkinsfile (Jenkins LTS), YAML CI, Promotion d'Artefact, GitOps Pull & HashiCorp Vault (:8200)
├── day-05-cd-release-and-rollback/    # Jour 5 : Nginx Blue/Green & Canary, Rollback < 1s, DORA, Golden Signals, Ansible, TLS & Prometheus/Grafana
├── addendum-companion-course/         # Addendum : Bash, Kubernetes (Minikube), Jenkins natif, 6 Ateliers On-Premise, OpenTofu/SQL & Glossaire
├── public/slides.html                 # Diaporama théorique plein écran autonome (Jour/Nuit, 60 slides, export PDF paysage)
├── scripts/prepare-golden-vm.sh       # Script Formateur : pré-chauffage Master VM Ubuntu 24.04 (outils, images OCI, wheels) & Sysprep OVA
├── scripts/sync-markdown-docs.mjs     # Synchronisation automatique des 15 supports .md depuis les modules JS canoniques
├── server.js                          # Serveur Express : API fichiers, export LAN .tar.gz & sonde live (/api/system-check)
└── src/                               # Application React 19 + Vite (code-splittée) + Tailwind v4 + Mermaid
```

## Fonctionnalités Clés de la Plateforme

- **Diaporama Théorique Plein Écran (`/slides.html`)** : **60 diapositives** grand format centrées sur les fondations IT, les définitions théoriques, les **Idées Reçues (`Vrai / Faux`)**, les stratégies modernes (Trunk-Based, Contrats API, Cosign/SLSA, GitOps Pull, OpenTofu IaC, Migrations SQL Expand & Contract, Canary/DORA), les acronymes DevOps et la synthèse finale **Du Code à la Production** (`←`/`→`/`Espace`, `F` plein écran, `T` Jour/Nuit, `G` plan visuel, `N` notes formateur, `P` export PDF paysage 60 pages).
- **Onglet Dédié « Du Code à la Prod » (4 Sous-Onglets d’Ingénierie & d’Architecture)** :
  - **1. Fil Rouge Tornado (10 Phases)** : parcours complet et exécutable d'un Ingénieur DevOps professionnel livrant **Python 3.12 + Tornado** de `git init` jusqu'au déploiement **Nginx Blue/Green Zero-Downtime** avec sondes `/livez` & `/readyz`, `/metrics` Prometheus, SBOM, Registry `:5000`, **HashiCorp Vault AppRole** et **Rollback `< 1s`**.
  - **2. Cartographie des Concepts & Calculateur DORA / Budget d’Erreur SLO** : matrice interactive filtrable reliant **24 concepts fondamentaux et avancés** (problème résolu, mécanisme sous le capot, anti-pattern à bannir, accès 1-clic au chapitre) + calculateur mathématique déterministe des **4 métriques DORA** et du **Budget d’Erreur SLO / Burn-Rate multi-fenêtres** sur 30 et 365 jours.
  - **3. Auditeur & Durcisseur Statique DevSecOps (28 Règles)** : analyseur statique ligne par ligne 100 % côté client pour **Dockerfile (8 règles)**, **Pipeline CI/CD Jenkinsfile & YAML (7 règles)**, **Nginx Blue/Green & Canary (6 règles)** et **Kubernetes Deployment (7 règles)**, avec présets vulnérables d'entraînement, modèles durcis `100/100` (`PulseOrder`), numérotation de lignes, score de sécurité en direct et copie `nano` en 1 clic.
  - **4. Arbres de Décision Interactifs (6 Choix Clés)** : diagnostics guidés pas à pas menant à un **Verdict d'Ingénieur** concret (commandes copiables, pièges évités et lien profond vers le cours) sur l'annulation/sauvetage Git, la stratégie de déploiement, les sondes HTTP Kubernetes (`Startup` / `Readiness` / `Liveness`), le stockage des secrets, les migrations SQL sans coupure et le choix d'outil (`OpenTofu` vs `Ansible` vs `CI Push` vs `GitOps ArgoCD`).
- **Atelier Compagnon OpenTofu (IaC) & Migrations SQL Zero-Downtime (`Addendum -> 6. OpenTofu & Migrations SQL`)** : **9 étapes de TP 100 % hors-ligne** sur Ubuntu (**5 étapes OpenTofu** avec provider Docker local, détection/auto-guérison de *Configuration Drift* et sécurité du `.tfstate` + **4 étapes Python 3.12 / `sqlite3`** exécutant le protocole **Expand -> Dual-Write & Backfill -> Cutover `< 1s` -> Contract** sans aucune perte de commande), intégrées au suivi de progression certifiant.
- **Glossaire Unifié (Source de Vérité Unique — 151 définitions A–Z)** : accessible partout sans perdre sa position de lecture via le tiroir latéral **Glossaire Express (`Alt+G`)**, dans l'en-tête repliable de chaque journée (`Jour 1`..`Jour 5`), et en pleine page dans `Addendum -> 7. Glossaire DevOps`.
- **85 Idées Reçues (`Vrai / Faux`) & 39 Erreurs Classiques de Débutant** : chapitres dédiés et tableaux `Vrai / Faux` sur les Jours 1 à 5 + sections dédiées dans l'Addendum (Bash, Kubernetes, Linux/Compose, On-Premise Air-Gap, OpenTofu IaC & Migrations SQL) pour déconstruire chaque fausse croyance technique sous le capot.
- **War Room SRE (12 Incidents), Oral Senior (25 Cas + Guide Formateur 35h) & Certification** : validation quotidienne exigeante (**60 questions scénarisées**, seuil `10/12`, soit `>= 80 %`), **12 enquêtes d'incidents de production réels** en 2 étapes, **25 mises en situation d'entretien technique / jury Senior** (avec drapeau rouge éliminatoire, réponse d'architecte sous le capot et relance jury), **Guide d'Animation Formateur 35h** (découpage horaire 5 jours, dépannage express VM étudiants et grille d'évaluation `/20`), et tableau de bord global avec **Attestation PDF imprimable hors-ligne**.
- **Aide-Mémoires enrichis & Dossier Noir des 8 Catastrophes Git** : **130 commandes CLI** sur les Jours 1 à 5 avec exemples concrets `PulseOrder`, sorties attendues et 21 scénarios terminaux + playbooks de sauvetage (`reflog`, `fsck --lost-found`, `filter-repo`, `--force-with-lease`).
- **Recherche Plein Texte Instantanée (`Ctrl+K` — 714 entrées ancrées)** : ouvre automatiquement les accordéons repliés et défile jusqu'à la ligne exacte (chapitre, commande, définition, diagnostic, quiz, synthèse fil rouge, simulateur DORA-SLO, auditeur DevSecOps, arbre de décision, TP OpenTofu/SQL, incident War Room ou scénario d'oral Senior).
- **Zéro Heredoc (`Copier <fichier> (nano)`) & Distribution LAN (`.tar.gz`)** : édition explicite via `nano` et récupération en 1 commande (`curl -fsSL http://<IP_FORMATEUR>:8080/api/days/day-02/bundle.tar.gz?flat=1 | tar -xz`).
- **Inspecteur `Stack Locale` en direct (`/api/system-check`)** : sonde **12 outils CLI** (`git`, `python3`, `ruff`, `pytest`, `bandit`, `docker`, `nginx`, `ansible`, `trivy`, `vault`, `minikube`, `kubectl`) et **10 services TCP locaux** (`:3000`, `:8081`, `:9000`, `:5000`, `:8090`, `:8200`, `:8881`, `:8882`, `:9090`, `:3001`).

## Démarrage Local

```bash
npm install
npm run build
npm start
```

Ouvrez ensuite **http://localhost:8080** dans votre navigateur.
