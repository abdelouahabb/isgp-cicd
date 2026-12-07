# Bootcamp DevOps & CI/CD en 5 Jours — Approche Offline-First & Stack On-Premise Souveraine

Plateforme interactive de formation en français (**Mode Jour / Mode Nuit**, schémas vectoriels **Mermaid**, recherche plein texte instantanée **`Ctrl+K`**, tiroir **Glossaire Express `Alt+G`**, fiches de TP copiables orientées **`nano`**, **52 questions de certification**, et **War Room SRE de 10 incidents de production**) conçue pour **VMware Workstation + Ubuntu 24.04 LTS** autour du projet fil rouge **Python 3.12 + Tornado (`PulseOrder`)**.

## Philosophie : Offline-First & Souveraineté Entreprise

Pensé pour les environnements bancaires, industriels et réseaux privés où dépendre d'un cloud tiers est interdit :
- Toute la chaîne CI/CD fonctionne **100 % en local sur la VM Ubuntu** (serveur Git bare / **Gitea**, **Jenkins LTS**, **Registry Docker privé**, **Nexus** / bundles Python `--no-index`, **SonarQube** & **Trivy** `--offline-scan`, **HashiCorp Vault**, **Nginx Blue/Green**, **Ansible**, **Minikube / ArgoCD**, **Prometheus & Grafana**).
- Les outils SaaS comme **GitHub / GitHub Actions** et **GitLab CI** sont présentés comme équivalents déclaratifs prêts à l'emploi.

## Architecture du Dépôt

```text
.
├── day-01-git-and-version-control/    # Jour 1 : Git de A à Z, conflits, internals, .gitattributes, hooks & Gitea (:3000)
├── day-02-continuous-integration/     # Jour 2 : Python 3.12 + Tornado, Ruff, Pytest, couverture >= 80%, SonarQube & Nexus offline
├── day-03-build-and-artifacts/        # Jour 3 : Docker Engine, Dockerfile durci, SHA-256, SBOM, Registry (:5000) & Trivy
├── day-04-pipeline-orchestration/     # Jour 4 : Jenkinsfile (Jenkins LTS), .gitlab-ci.yml, GitHub Actions & HashiCorp Vault (:8200)
├── day-05-cd-release-and-rollback/    # Jour 5 : Nginx Blue/Green, Rollback < 1s, Ansible, PKI TLS & Prometheus/Grafana
├── addendum-companion-course/         # Addendum : Bash, Kubernetes (Minikube), Jenkins natif, 6 Ateliers On-Premise & Glossaire
├── public/slides.html                 # Diaporama théorique plein écran autonome (Jour/Nuit, 53 slides, export PDF paysage)
├── scripts/sync-markdown-docs.mjs     # Synchronisation automatique des 14 supports .md depuis les modules JS canoniques
├── server.js                          # Serveur Express : API fichiers, export LAN .tar.gz & sonde live (/api/system-check)
└── src/                               # Application React 19 + Vite (code-splittée) + Tailwind v4 + Mermaid
```

## Fonctionnalités Clés de la Plateforme

- **Diaporama Théorique Plein Écran (`/slides.html`)** : **53 diapositives** grand format centrées sur les fondations IT, les définitions théoriques, les **Idées Reçues (`Vrai / Faux`)**, les acronymes DevOps et la synthèse finale **Du Code à la Production** (`←`/`→`/`Espace`, `F` plein écran, `T` Jour/Nuit, `G` plan visuel, `N` notes formateur, `P` export PDF paysage 53 pages).
- **Onglet Dédié « Du Code à la Prod » (Synthèse Bout-en-Bout en 10 Phases)** : parcours complet et exécutable d'un Ingénieur DevOps professionnel livrant une application web **Python 3.12 + Tornado** de `git init` jusqu'au déploiement **Nginx Blue/Green Zero-Downtime** avec sondes `/livez` & `/readyz`, `/metrics` Prometheus, SBOM, Registry `:5000`, **HashiCorp Vault AppRole** et **Rollback `< 1s`**.
- **Glossaire Unifié (Source de Vérité Unique — 116 définitions A–Z)** : accessible partout sans perdre sa position de lecture via le tiroir latéral **Glossaire Express (`Alt+G`)**, dans l'en-tête repliable de chaque journée (`Jour 1`..`Jour 5`), et en pleine page dans `Addendum -> 6. Glossaire`.
- **60 Idées Reçues (`Vrai / Faux`) & 39 Erreurs Classiques de Débutant** : chapitres dédiés sur les Jours 1 à 5 + sections dédiées dans l'Addendum (Bash, Kubernetes, Linux/Compose, On-Premise Air-Gap) pour déconstruire chaque fausse croyance technique sous le capot.
- **War Room SRE & Bilan Certifiant 5 Jours** : **10 enquêtes d'incidents de production réels** en 2 étapes (diagnostic forensique sur logs + remédiation sûre + Post-Mortem sans blâme) et tableau de bord global avec **Attestation PDF imprimable hors-ligne**.
- **Aide-Mémoires enrichis & Dossier Noir des 8 Catastrophes Git** : **120 commandes** avec exemples concrets `PulseOrder`, sorties attendues et 21 scénarios terminaux + playbooks de sauvetage (`reflog`, `fsck --lost-found`, `filter-repo`, `--force-with-lease`).
- **Recherche Plein Texte Instantanée (`Ctrl+K` — 584 entrées ancrées)** : ouvre automatiquement les accordéons repliés et défile jusqu'à la ligne exacte (chapitre, commande, définition, diagnostic, quiz, synthèse fil rouge ou incident War Room).
- **Zéro Heredoc (`Copier <fichier> (nano)`) & Distribution LAN (`.tar.gz`)** : édition explicite via `nano` et récupération en 1 commande (`curl -fsSL http://<IP_FORMATEUR>:8080/api/days/day-02/bundle.tar.gz?flat=1 | tar -xz`).
- **Inspecteur `Stack Locale` en direct (`/api/system-check`)** : sonde **12 outils CLI** (`git`, `python3`, `ruff`, `pytest`, `bandit`, `docker`, `nginx`, `ansible`, `trivy`, `vault`, `minikube`, `kubectl`) et **10 services TCP locaux** (`:3000`, `:8081`, `:9000`, `:5000`, `:8090`, `:8200`, `:8881`, `:8882`, `:9090`, `:3001`).

## Démarrage Local

```bash
npm install
npm run build
npm start
```

Ouvrez ensuite **http://localhost:8080** dans votre navigateur.
