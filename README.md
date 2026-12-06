# Bootcamp DevOps & CI/CD en 5 Jours (Théorie + TP Réels sur VM Ubuntu 24.04)

Plateforme web de formation en français (Mode Jour / Mode Nuit, schémas Mermaid vectoriels, fiches de TP copiables) conçue pour des débutants travaillant sur **VMware Workstation + Ubuntu 24.04 LTS** autour d'un projet fil rouge **Python 3.12 + Tornado**.

## Organisation des Dossiers par Jour

```text
.
├── day-01-git-and-version-control/    # Jour 1 : Cours Git, TP Ubuntu (SSH, conflits, .gitignore, hooks) & src/config.py
├── day-02-continuous-integration/     # Jour 2 : Cours CI, TP Ubuntu (Tornado, Ruff, Pytest, couverture 80%)
├── day-03-build-and-artifacts/        # Jour 3 : Cours Build/Docker, TP Ubuntu (docker-ce, Dockerfile durci, SHA-256, SBOM)
├── day-04-pipeline-orchestration/     # Jour 4 : Cours YAML/Runners, TP Ubuntu (GitHub Actions, yamllint, Self-Hosted Runner)
├── day-05-cd-release-and-rollback/    # Jour 5 : Cours CD/Observabilité, TP Ubuntu (Nginx Reverse Proxy, Blue/Green, Auto-Rollback)
├── addendum-companion-course/         # Addendum : Scripting Shell/Bash, Kubernetes Minikube, Linux/systemd & Glossaire
├── server.js                          # Serveur Express (lecture seule des dossiers par jour + frontend statique)
└── src/                               # Application React + Vite + Tailwind + Mermaid
```

## Démarrage Local

```bash
npm install
npm run build
npm start
```

Ouvrez ensuite **http://localhost:8080** dans votre navigateur.
