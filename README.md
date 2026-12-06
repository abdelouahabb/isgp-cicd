# Bootcamp DevOps & CI/CD en 5 Jours — Approche Offline-First & Stack On-Premise Souveraine

Plateforme interactive de formation en français (**Mode Jour / Mode Nuit**, schémas vectoriels **Mermaid**, recherche plein texte instantanée **`Ctrl+K`**, fiches de TP copiables orientées **`nano`**, et **50 questions de certification**) conçue pour **VMware Workstation + Ubuntu 24.04 LTS** autour du projet fil rouge **Python 3.12 + Tornado (`PulseOrder`)**.

## Philosophie : Offline-First & Souveraineté Entreprise

Pensé pour les environnements bancaires, industriels et réseaux privés où dépendre d'un cloud tiers est interdit :
- Toute la chaîne CI/CD fonctionne **100 % en local sur la VM Ubuntu** (serveur Git bare / **Gitea**, **Jenkins LTS**, **Registry Docker privé**, **Nexus** / bundles Python `--no-index`, **SonarQube** & **Trivy** `--offline-scan`, **HashiCorp Vault**, **Nginx Blue/Green**, **Ansible**, **Minikube / ArgoCD**, **Prometheus & Grafana**).
- Les outils en ligne comme **GitHub / GitHub Actions** sont présentés comme équivalents optionnels (ou utilisés uniquement pour l'atelier de conflit multi-développeurs du Jour 1).

## Architecture du Dépôt

```text
.
├── day-01-git-and-version-control/    # Jour 1 : Git de A à Z, conflits, internals, .gitattributes, hooks & Gitea (:3000)
├── day-02-continuous-integration/     # Jour 2 : Python 3.12 + Tornado, Ruff, Pytest, couverture >= 80%, SonarQube & Nexus offline
├── day-03-build-and-artifacts/        # Jour 3 : Docker Engine, Dockerfile durci, SHA-256, SBOM, Registry (:5000) & Trivy
├── day-04-pipeline-orchestration/     # Jour 4 : Jenkins LTS + Jenkinsfile (On-Premise), HashiCorp Vault (:8200) & YAML
├── day-05-cd-release-and-rollback/    # Jour 5 : Nginx Blue/Green, Rollback < 1s, Ansible, PKI TLS & Prometheus/Grafana
├── addendum-companion-course/         # Addendum : Bash, Kubernetes (Minikube), Jenkins natif, 5 Ateliers On-Premise & Glossaire
├── server.js                          # Serveur Express : API fichiers, export LAN .tar.gz (/api/days/:id/bundle.tar.gz) & diagnostic live (/api/system-check)
└── src/                               # Application React + Vite + Tailwind v4 + Mermaid (lazy-loaded)
```

## Fonctionnalités Clés de la Plateforme

- **5 Jours progressifs + 6 Onglets d'Addendum** (incluant 5 ateliers autonomes demi-journée : Gitea, Nexus & Harbor, SonarQube & Trivy, HashiCorp Vault, Ansible & ArgoCD, Prometheus & Grafana).
- **Boutons intelligents `Copier <fichier> (nano)`** : copie uniquement le contenu pur du fichier prêt à coller dans `nano` sans `cat << 'EOF'`.
- **Quiz de Certification (50 QCM scénarisés)** : 10 cas réels de production par jour avec correction instantanée et explications détaillées.
- **Inspecteur `Stack Locale` en direct (`/api/system-check`)** : vérifie les versions CLI installées, sonde les ports locaux (`:3000`, `:5000`, `:8081`, `:8090`, `:8200`, `:9000`, `:9090`, `:3001`) et affiche l'IP LAN pour partager la plateforme en salle sans Internet.
- **Distribution de code LAN sans Internet (`/api/days/:dayId/bundle.tar.gz`)** : téléchargement `.tar.gz` en 1 clic ou via `curl -fsSL http://<IP_FORMATEUR>:8080/api/days/day-02/bundle.tar.gz | tar -xz`.

## Démarrage Local

```bash
npm install
npm run build
npm start
```

Ouvrez ensuite **http://localhost:8080** dans votre navigateur.
