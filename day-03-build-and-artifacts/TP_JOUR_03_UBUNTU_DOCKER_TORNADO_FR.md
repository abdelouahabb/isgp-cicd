# TP Jour 3 : Docker Engine, Dockerfile Durci (Python/Tornado), SHA-256 & SBOM sur VM Ubuntu

> **Environnement :** Ubuntu 24.04 LTS · Docker Engine · Python 3.12 · Tornado · SHA-256

100 % autonome : installez Docker Engine sur Ubuntu 24.04, conteneurisez l’API Tornado en appliquant les 6 règles de sécurité de production, exportez un artefact signé en SHA-256 + SBOM, et poussez sur votre Registry privé local.

## Prérequis

- 100 % indépendant des Jours 1–2 : si vous attaquez directement au Jour 3, copiez en 1 clic la commande « Démarrage autonome » ci-dessus pour récupérer requirements.txt et src/ automatiquement !
- VM Ubuntu 24.04 LTS pour installer Docker Engine et tirer l’image de base python:3.12.8-slim.

## Étape 0 — Installer les outils système & Docker Engine officiel sur Ubuntu 24.04 LTS

**Objectif :** Installer les utilitaires requis (git, python3, curl, jq, gnupg), configurer le dépôt officiel Docker Engine (docker-ce + buildx + compose) et autoriser votre utilisateur Ubuntu à exécuter docker sans sudo.

```bash
# 1. Installer les prérequis système Ubuntu 24.04 (garantit l'autonomie complète même sur VM vierge) :
sudo apt update
sudo apt install -y ca-certificates curl wget gnupg git python3 python3-venv jq nano

# 2. Enregistrer la clé cryptographique GPG officielle de Docker :
#    (install -m 0755 -d crée le dossier avec droits rwxr-xr-x ; chmod a+r permet à APT de lire la clé publique)
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# 3. Ajouter le dépôt APT officiel Docker correspondant à votre version Ubuntu (noble = 24.04) :
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 4. Installer Docker Engine et l'activer (enable --now = lancer au démarrage Ubuntu ET démarrer tout de suite) :
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker

# 5. Ajouter votre utilisateur au groupe docker (-aG = Append Group : -a est VITAL pour ne pas perdre votre groupe sudo !) :
sudo usermod -aG docker "$USER"
newgrp docker

docker --version && docker compose version
# (--rm supprime automatiquement le petit conteneur de test hello-world dès qu'il a fini d'afficher son message)
docker run --rm hello-world
```

**Résultat attendu :** Docker Engine + Docker Compose v2 affichés et "Hello from Docker! This message shows that your installation appears to be working correctly."

## Étape 1 — Écrire .dockerignore et un Dockerfile de Production sécurisé

**Objectif :** Exclure .git/.env/.venv du contexte Docker, épingler python:3.12.8-slim, optimiser le cache par couches, créer USER appuser, ajouter HEALTHCHECK et CMD en tableau JSON.

```bash
mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order

# Autonomie totale Jour 3 : si vous démarrez directement au Jour 3, récupère automatiquement src/ et requirements.txt !
if [ ! -f requirements.txt ] || [ ! -f src/app.py ]; then
  curl -fsSL https://abdelouahabb.github.io/isgp-cicd/static-api/bundles/day-03-flat.tar.gz | tar -xz
fi

# Ouvrir .dockerignore avec nano :
nano .dockerignore
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
.git
.venv
.env
.env.*
__pycache__
*.pyc
.pytest_cache
.coverage
tests
dist
*.log

# Ouvrir Dockerfile avec nano :
nano Dockerfile
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# 1. Image de base officielle épinglée (JAMAIS :latest) et légère (-slim = Debian minimal)
FROM python:3.12.8-slim

# 2. Variables Python indispensables en conteneur :
#    - PYTHONDONTWRITEBYTECODE=1 : évite les fichiers .pyc inutiles
#    - PYTHONUNBUFFERED=1 : envoie les logs Tornado immédiatement vers "docker logs"
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8888

# Dossier de travail interne au conteneur
WORKDIR /app

# 3. Sécurité : créer un utilisateur système non-root dédié (évite de tourner en root !)
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser

# 4. Optimisation du Cache par Couches : copier requirements.txt AVANT src/
#    -> si seul src/ change, pip install reste en cache (rebuild en 1s !)
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copier uniquement le code applicatif avec droits appuser
COPY --chown=appuser:appgroup src/ ./src/

# Documentation du port interne écouté par Tornado
EXPOSE 8888

# Basculer définitivement sur l'utilisateur non-root avant le démarrage
USER appuser

# 6. Sonde de santé intégrée : Docker interroge /healthz toutes les 15s (healthy / unhealthy)
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz', timeout=2)" || exit 1

# Format tableau JSON (exec form) : Python devient PID 1 et reçoit proprement SIGTERM
CMD ["python", "-m", "src.app"]
```

> **Note :** Remarquez l’ordre stratégique des lignes du Dockerfile : ce qui change rarement (OS + requirements.txt) est en haut pour profiter du cache Docker ; ce qui change souvent (src/) est tout en bas !

**Résultat attendu :** Les fichiers .dockerignore et Dockerfile respectent les 6 règles d’or de sécurité.

## Étape 2 — Construire l’image Docker et observer le Cache par Couches

**Objectif :** Construire pulse-order-tornado:1.0.0, inspecter sa taille et ses couches, puis relancer le build pour constater la vitesse du cache.

```bash
# -t (--tag) donne un nom:version lisible à l'image ; le point final "." désigne le dossier courant (contexte de build)
docker build -t pulse-order-tornado:1.0.0 .
docker images pulse-order-tornado
docker history pulse-order-tornado:1.0.0

# Relancez immédiatement pour observer le mode CACHED (< 1 seconde) :
docker build -t pulse-order-tornado:1.0.0 .
```

**Résultat attendu :** Le second build affiche CACHED sur toutes les étapes et termine en moins de 1 seconde.

## Étape 3 — Lancer le conteneur Tornado et vérifier non-root, HEALTHCHECK & API

**Objectif :** Vérifier concrètement que le conteneur tourne sous appuser (et non root), que HEALTHCHECK passe à healthy et que l’API répond sur le port 8888.

```bash
# rm -f arrête et supprime un éventuel ancien conteneur du même nom ;
# run -d = détaché en arrière-plan | --name = nom lisible | -p 127.0.0.1:8888:8888 = lie le port local hôte au port conteneur
docker rm -f pulse-order-test 2>/dev/null || true
docker run -d --name pulse-order-test -p 127.0.0.1:8888:8888 pulse-order-tornado:1.0.0

# 1. Preuve d'isolation sécurité (exec lance une commande DANS le conteneur actif -> doit afficher appuser, JAMAIS root)
docker exec pulse-order-test whoami

# 2. Test HTTP en direct sur le conteneur Tornado
curl -s http://127.0.0.1:8888/healthz && echo ""
curl -s -X POST http://127.0.0.1:8888/api/quote \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Docker Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

# 3. Vérifier la sonde HEALTHCHECK intégrée
sleep 16
docker inspect --format='{{.State.Health.Status}}' pulse-order-test

# 4. Supprimer le conteneur de test
docker rm -f pulse-order-test
```

**Résultat attendu :** whoami retourne "appuser", /api/quote retourne total: 129.6, et Health.Status affiche "healthy".

## Étape 4 — Exporter l’Artefact .tar.gz, calculer SHA-256 et générer le SBOM

**Objectif :** Produire un artefact binaire transportable accompagné de son empreinte SHA-256 et de la liste exacte des paquets Python embarqués (sbom.json).

```bash
mkdir -p dist scripts
# docker save exporte toutes les couches de l'image en flux tar, compressé à la volée par gzip :
docker save pulse-order-tornado:1.0.0 | gzip > dist/pulse-order-tornado-1.0.0.tar.gz
sha256sum dist/pulse-order-tornado-1.0.0.tar.gz > dist/sha256sums.txt
cat dist/sha256sums.txt
# sha256sum -c (--check) recalcule le hash du fichier .tar.gz et vérifie qu'il correspond à sha256sums.txt :
sha256sum -c dist/sha256sums.txt

# Ouvrir scripts/generate_sbom.py avec nano :
nano scripts/generate_sbom.py
# Coller le script Python ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import datetime
import json
import subprocess  # nosec B404

deps = subprocess.check_output(  # nosec
    ["docker", "run", "--rm", "pulse-order-tornado:1.0.0", "pip", "freeze"],
    text=True,
).strip().splitlines()
sbom = {
    "service": "pulse-order-tornado",
    "version": "1.0.0",
    "generated_at": datetime.datetime.now(datetime.UTC).isoformat(),
    "packages": deps,
}
with open("dist/sbom.json", "w", encoding="utf-8") as f:
    json.dump(sbom, f, indent=2)
print("SBOM généré dans dist/sbom.json :", len(deps), "paquets recensés.")

# Exécuter le script puis afficher le SBOM généré :
python3 scripts/generate_sbom.py
cat dist/sbom.json
```

**Résultat attendu :** dist/pulse-order-tornado-1.0.0.tar.gz: OK et dist/sbom.json affiche la liste exacte des dépendances.

## Étape 5 — Expérience d’Intégrité : détecter 1 octet corrompu avec sha256sum

**Objectif :** Constater en direct qu’un seul octet modifié après le build invalide immédiatement la signature cryptographique.

```bash
cp dist/pulse-order-tornado-1.0.0.tar.gz dist/tampered.tar.gz
printf "X" >> dist/tampered.tar.gz
sed 's/pulse-order-tornado-1.0.0.tar.gz/tampered.tar.gz/' dist/sha256sums.txt > dist/tampered.sha256

sha256sum -c dist/tampered.sha256 || echo "Parfait : sha256sum a bloqué l'artefact altéré !"
rm -f dist/tampered.tar.gz dist/tampered.sha256
```

**Résultat attendu :** dist/tampered.tar.gz: FAILED — preuve concrète de la protection contre la corruption.

## Étape 6 — Ignorer dist/, commiter le Dockerfile et poser le Tag v1.0.0

**Objectif :** Ne jamais commiter les grosses archives binaires dans Git, mais versionner Dockerfile et .dockerignore.

```bash
# grep -qxF : vérifie silencieusement (-q) si la ligne exacte (-x) littérale (-F) "dist/" est déjà dans .gitignore
grep -qxF "dist/" .gitignore 2>/dev/null || echo "dist/" >> .gitignore
git add .gitignore .dockerignore Dockerfile
git diff --cached --quiet || git commit -m "feat(docker): ajout Dockerfile Python 3.12/Tornado durci et .dockerignore"
# -fa = -f (déplace le tag s'il existait déjà lors d'un rejeu) + -a (tag annoté complet) ; --force-with-lease protège origin
git tag -fa v1.0.0 -m "Première image Docker de production PulseOrder"
git push -u origin main --tags --force-with-lease
```

**Résultat attendu :** Commit propre poussé sur origin avec le tag v1.0.0.

## Étape 7 — (Cap On-Premise Souverain) Registry Docker Privé (:5000), Installation Trivy (CVE) & Cosign (Signature)

**Objectif :** Pousser votre image Tornado vers votre propre Registry interne (zéro Docker Hub / GHCR), installer Trivy pour auditer les failles CVE, et installer Cosign pour signer cryptographiquement l’artefact.

```bash
# 1. Démarrer votre Registry Docker privé interne sur le port 5000
#    (--restart unless-stopped = redémarre tout seul avec la VM | -v nom:/chemin = volume persistant Docker)
docker rm -f registry-local 2>/dev/null || true
docker run -d --name registry-local --restart unless-stopped \
  -p 5000:5000 -v registry_data:/var/lib/registry registry:2

# 2. Étiqueter et pousser pulse-order-tornado:1.0.0 dans votre Registry interne
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog

# 3. Installer le scanner CVE Trivy (wget -qO - télécharge en silence vers le tube | gpg --dearmor convertit la clé GPG) :
if ! command -v trivy >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y wget gnupg
  wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | gpg --dearmor | sudo tee /usr/share/keyrings/trivy.gpg > /dev/null
  echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list > /dev/null
  sudo apt update && sudo apt install -y trivy
fi
trivy --version
# (--severity HIGH,CRITICAL filtre les failles graves pour cibler ce qui doit bloquer une mise en production)
trivy image --severity HIGH,CRITICAL pulse-order-tornado:1.0.0

# 4. Installer Cosign (dpkg -i installe directement un paquet Debian .deb téléchargé localement) :
if ! command -v cosign >/dev/null 2>&1; then
  COSIGN_ARCH="$(dpkg --print-architecture)"
  curl -fsSL -o /tmp/cosign.deb "https://github.com/sigstore/cosign/releases/download/v2.4.1/cosign_2.4.1_${COSIGN_ARCH}.deb"
  sudo dpkg -i /tmp/cosign.deb && rm -f /tmp/cosign.deb
fi
cosign version
```

**Résultat attendu :** {"repositories":["pulse-order-tornado"]} sur localhost:5000, rapport CVE Trivy affiché et binaire cosign prêt.

## Checklist de Validation de Fin de Journée

- [ ] Docker Engine installé officiellement sur Ubuntu 24.04 et utilisable sans sudo.
- [ ] Dockerfile durci écrit (python:3.12.8-slim, USER appuser, HEALTHCHECK, CMD JSON, .dockerignore).
- [ ] Image pulse-order-tornado:1.0.0 construite et cache par couches observé.
- [ ] Conteneur vérifié en non-root (whoami = appuser) avec sonde healthy et API /api/quote OK.
- [ ] Artefact .tar.gz exporté avec sha256sums.txt, SBOM généré et test d’altération détecté.
- [ ] Dockerfile et .dockerignore commités et taggés v1.0.0 dans Git.
- [ ] (On-Premise) Image poussée sur le Registry privé local (localhost:5000).
