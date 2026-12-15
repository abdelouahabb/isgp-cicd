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

# 2. Ajouter le dépôt officiel de Docker (le dépôt Ubuntu standard propose souvent une version ancienne) :
#    - install -m 0755 -d : crée le dossier des clés APT avec droits lecture/exécution pour tous (rwxr-xr-x)
#    - curl -fsSL ... -o docker.asc : télécharge la clé publique cryptographique de Docker (prouve que les paquets ne sont pas falsifiés)
#    - chmod a+r : autorise APT (tous les utilisateurs "a") à lire cette clé publique
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# 3. Enregistrer l'adresse du dépôt APT Docker correspondant exactement à votre Ubuntu :
#    - $(. /etc/os-release && echo "$VERSION_CODENAME") lit le nom de code Ubuntu ("noble" pour 24.04)
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 4. Installer les 5 paquets officiels de Docker (rôle concret de chacun) :
#    - docker-ce             : le service principal (dockerd) qui tourne en arrière-plan et gère images, réseaux et conteneurs
#    - docker-ce-cli         : la commande "docker" que vous tapez dans le terminal pour parler au service dockerd
#    - containerd.io         : le moteur bas-niveau qui crée et isole concrètement les processus conteneurs sur le noyau Linux
#    - docker-buildx-plugin  : l'extension moderne de "docker build" (builds plus rapides + compatibilité PC Intel amd64 & serveurs ARM arm64)
#    - docker-compose-plugin : ajoute la commande "docker compose" pour lancer plusieurs conteneurs liés (ex: API + Redis) via compose.yaml
#    - systemctl enable --now docker : active le démarrage automatique au boot Ubuntu (enable) ET démarre le service tout de suite (--now)
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker

# 5. Autoriser votre utilisateur Ubuntu à lancer "docker" sans taper "sudo" à chaque commande :
#    - usermod -aG docker "$USER" : ajoute (-a = append, VITAL pour ne pas perdre vos autres groupes comme sudo !) votre compte au groupe docker
#    - newgrp docker : recharge vos groupes dans ce terminal immédiatement (sinon il faudrait fermer/rouvrir la session Ubuntu)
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

# 3. Sécurité : créer un compte technique non-root dédié (évite de tourner en administrateur root !)
#    - --system : compte de service sans mot de passe ni dossier /home  |  --gid appgroup : rattache appuser à appgroup
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser

# 4. Optimisation du Cache par Couches : copier requirements.txt AVANT src/
#    -> --no-cache-dir évite de garder les archives .whl dans l'image (-30 Mo) ; si seul src/ change, pip reste en cache !
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copier uniquement le code applicatif en donnant la propriété (--chown) à appuser:appgroup
COPY --chown=appuser:appgroup src/ ./src/

# Documentation du port interne écouté par Tornado (rappel : EXPOSE n'ouvre PAS le port sur l'hôte -> -p requis au run !)
EXPOSE 8888

# Basculer définitivement sur l'utilisateur non-root avant le démarrage
USER appuser

# 6. Sonde de santé intégrée (interroge /healthz toutes les 15s ; pourquoi Python au lieu de curl ?
#    Parce que python:3.12.8-slim n'a PAS curl installé : on utilise urllib déjà présent -> 0 paquet en plus !)
#    --interval=15s (fréquence) | --timeout=3s (délai max) | --start-period=5s (grâce au boot) | --retries=3 (3 échecs = unhealthy)
#    "|| exit 1" renvoie le code d'erreur 1 si /healthz échoue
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
# -t (--tag) donne un nom:version lisible à l'image ; le point final "." désigne le dossier courant envoyé à Docker
# docker images  : liste vos images locales et leur taille totale sur disque
# docker history : détaille chaque couche créée par chaque ligne du Dockerfile et son poids exact
docker build -t pulse-order-tornado:1.0.0 .
docker images pulse-order-tornado
docker history pulse-order-tornado:1.0.0

# Relancez immédiatement pour observer le mode CACHED (< 1 seconde) :
docker build -t pulse-order-tornado:1.0.0 .
```

**Résultat attendu :** Le second build affiche CACHED sur toutes les étapes et termine en moins de 1 seconde.

## Étape 3 — Lancer le conteneur Tornado (Quotas cgroups, PID 1, Logs, Stats, HEALTHCHECK) & Prouver Volumes vs Couche Éphémère

**Objectif :** Vérifier concrètement non-root (appuser), PID 1, limites RAM/CPU (--memory/--cpus), docker logs/stats, HEALTHCHECK healthy, et prouver en direct qu’un Volume Docker survit à docker rm contrairement à la couche éphémère.

```bash
# rm -f arrête et supprime un éventuel ancien conteneur du même nom ;
# -d = détaché en arrière-plan | --name = nom lisible | --memory=256m --cpus=0.5 = quotas Linux cgroups
# -p 127.0.0.1:8888:8888 = publie le port 8888 du conteneur UNIQUEMENT sur 127.0.0.1 de l'hôte (protégé d'Internet)
docker rm -f pulse-order-test 2>/dev/null || true
docker run -d --name pulse-order-test --memory=256m --cpus=0.5 \
  -p 127.0.0.1:8888:8888 pulse-order-tornado:1.0.0

# 1. Preuve d'isolation sécurité & PID 1 :
#    - docker exec lance une commande DANS le conteneur actif -> whoami doit afficher "appuser" (JAMAIS root !)
#    - Sous Linux, /proc/1/cmdline est le fichier virtuel du noyau donnant la commande exacte du processus n°1 (PID 1)
#      À L'INTÉRIEUR du conteneur (séparée par des octets nuls \x00 remplacés par des espaces -> affiche "python -m src.app") :
docker exec pulse-order-test whoami
docker exec pulse-order-test python -c "print(open('/proc/1/cmdline').read().replace('\x00', ' '))"

# 2. Test HTTP en direct sur le conteneur Tornado (-X POST = méthode HTTP, -H = en-tête JSON, -d = corps JSON) :
curl -s http://127.0.0.1:8888/healthz && echo ""
curl -s -X POST http://127.0.0.1:8888/api/quote \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Docker Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

# 3. Observer les logs stdout (grâce à PYTHONUNBUFFERED=1) et la conso CPU/RAM réelle (--no-stream = 1 cliché) :
docker logs --tail 20 pulse-order-test
docker stats --no-stream pulse-order-test

# 4. Vérifier la sonde HEALTHCHECK intégrée (--format='{{...}}' extrait un champ précis du JSON docker inspect) :
sleep 16
docker inspect --format='{{.State.Health.Status}}' pulse-order-test
docker rm -f pulse-order-test

# 5. PREUVE PERSISTANCE : Couche éphémère (PERDUE après docker rm) vs Volume nommé (-v pulse_demo_vol:/data) :
#    (alpine = mini image Linux de 7 Mo idéale pour un test rapide ; sh -c '...' exécute les commandes dans le conteneur)
docker volume create pulse_demo_vol
docker run --rm -v pulse_demo_vol:/data alpine sh -c 'echo "survit_au_rm" > /data/persistant.txt && echo "perdu" > /tmp/ephemere.txt'
docker run --rm -v pulse_demo_vol:/data alpine sh -c 'cat /data/persistant.txt && (cat /tmp/ephemere.txt 2>/dev/null || echo "[PROUVÉ] /tmp/ephemere.txt a disparu !")'
docker volume rm pulse_demo_vol
```

**Résultat attendu :** whoami retourne "appuser", Python est PID 1, /api/quote retourne total: 129.6, Health.Status vaut "healthy", et seul le fichier dans le Volume nommé survit après suppression du conteneur.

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
# 1. Copier l'archive (cp), injecter 1 seul caractère "X" à la fin (printf "X" >>) pour simuler une corruption/piratage,
#    et adapter le nom du fichier dans la copie de l'empreinte (sed 's/ANCIEN/NOUVEAU/') :
cp dist/pulse-order-tornado-1.0.0.tar.gz dist/tampered.tar.gz
printf "X" >> dist/tampered.tar.gz
sed 's/pulse-order-tornado-1.0.0.tar.gz/tampered.tar.gz/' dist/sha256sums.txt > dist/tampered.sha256

sha256sum -c dist/tampered.sha256 || echo "Parfait : sha256sum a bloqué l'artefact altéré !"
rm -f dist/tampered.tar.gz dist/tampered.sha256
```

**Résultat attendu :** dist/tampered.tar.gz: FAILED — preuve concrète de la protection contre la corruption.

## Étape 6 — Ignorer dist/, commiter le Dockerfile et poser le Tag v1.0.0

**Objectif :** Ne jamais commiter les grosses archives binaires dans Git, mais versionner Dockerfile et .dockerignore (100 % autonome même sans Jour 1).

```bash
# Autonomie : si vous avez démarré directement au Jour 3 sans faire le Jour 1, initialise Git localement :
if [ ! -d .git ]; then
  git init -b main
  git config user.name "Etudiant Bootcamp"
  git config user.email "etudiant@bootcamp.local"
fi

# grep -qxF : vérifie silencieusement (-q) si la ligne exacte (-x) littérale (-F) "dist/" est déjà dans .gitignore
grep -qxF "dist/" .gitignore 2>/dev/null || echo "dist/" >> .gitignore
git add .gitignore .dockerignore Dockerfile
git diff --cached --quiet || git commit -m "feat(docker): ajout Dockerfile Python 3.12/Tornado durci et .dockerignore"
# -fa = -f (déplace le tag s'il existait déjà lors d'un rejeu) + -a (tag annoté complet)
git tag -fa v1.0.0 -m "Première image Docker de production PulseOrder"
# Pousse vers origin uniquement si un serveur distant origin a été configuré (Jour 1) :
if git remote get-url origin >/dev/null 2>&1; then
  git push -u origin main --tags --force-with-lease
fi
```

**Résultat attendu :** Commit propre enregistré avec le tag annoté v1.0.0 (et poussé sur origin s’il est configuré).

## Étape 7 — (Cap On-Premise Souverain) Registry Docker Privé (:5000), Scan CVE Trivy & Signature Cryptographique Cosign en Direct

**Objectif :** Pousser votre image vers votre Registry interne (:5000), auditer le Dockerfile + l’image avec Trivy, puis SIGNER et VÉRIFIER cryptographiquement votre image hors-ligne avec Cosign !

```bash
# 1. Démarrer votre Registry Docker privé interne sur le port 5000 (mini Docker Hub local 100 % privé) :
#    - registry:2 = serveur Registry officiel léger  |  --restart unless-stopped = redémarre tout seul avec la VM
#    - -v registry_data:/var/lib/registry = volume Docker persistant qui conserve vos images poussées
docker rm -f registry-local 2>/dev/null || true
docker run -d --name registry-local --restart unless-stopped \
  -p 5000:5000 -v registry_data:/var/lib/registry registry:2

# 2. Étiqueter et pousser pulse-order-tornado:1.0.0 dans votre Registry interne
#    (/v2/_catalog est la route API standard d'un Registry Docker listant tous les dépôts stockés)
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog

# 3. Installer le scanner CVE Trivy (wget -qO - télécharge vers le pipe | gpg --dearmor convertit la clé GPG) :
if ! command -v trivy >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y wget gnupg
  wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | gpg --dearmor | sudo tee /usr/share/keyrings/trivy.gpg > /dev/null
  echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list > /dev/null
  sudo apt update && sudo apt install -y trivy
fi
# Scanner le Dockerfile (règles sécurité) PUIS l'image (--severity HIGH,CRITICAL cible les failles bloquantes) :
trivy config Dockerfile
trivy image --severity HIGH,CRITICAL pulse-order-tornado:1.0.0

# 3 bis. Générer un VRAI SBOM standard CycloneDX (OS Debian + Python + PURL) et le ré-auditer sans toucher à l'image !
#        (Observez : contrairement à requirements.txt qui n'a que 5 lignes, CycloneDX recense ~95 composants OS + Python !)
trivy image --format cyclonedx --output dist/sbom.cdx.json pulse-order-tornado:1.0.0
jq '.components | length' dist/sbom.cdx.json
jq -r '.components[] | .purl' dist/sbom.cdx.json | grep -E 'tornado|openssl' | head -n 5
# Scénario "Vendredi 22h" : ré-analyser le seul fichier SBOM JSON quand une nouvelle CVE sort 6 mois plus tard :
trivy sbom --severity HIGH,CRITICAL dist/sbom.cdx.json

# 4. Installer Cosign puis SIGNER et VÉRIFIER votre image 100 % HORS-LIGNE (paire cosign.key / cosign.pub) :
if ! command -v cosign >/dev/null 2>&1; then
  COSIGN_ARCH="$(dpkg --print-architecture)"
  curl -fsSL -o /tmp/cosign.deb "https://github.com/sigstore/cosign/releases/download/v2.4.1/cosign_2.4.1_${COSIGN_ARCH}.deb"
  sudo dpkg -i /tmp/cosign.deb && rm -f /tmp/cosign.deb
fi
# Génère une paire de clés asymétriques : cosign.key (privée -> coffre CI pour SIGNER, JAMAIS dans Git !)
# et cosign.pub (publique -> serveurs de prod pour VÉRIFIER). COSIGN_PASSWORD="" évite le prompt en TP (en prod : mot de passe Vault !).
COSIGN_PASSWORD="" cosign generate-key-pair
# --tlog-upload=false + --insecure-ignore-tlog = mode souverain 100 % offline (sans journal public Rekor sur Internet) :
COSIGN_PASSWORD="" cosign sign --key cosign.key --tlog-upload=false -y localhost:5000/pulse-order-tornado:1.0.0
cosign verify --key cosign.pub --insecure-ignore-tlog localhost:5000/pulse-order-tornado:1.0.0
# Protéger la clé privée en l'excluant immédiatement de Git :
grep -qxF "cosign.key" .gitignore 2>/dev/null || echo "cosign.key" >> .gitignore
```

**Résultat attendu :** {"repositories":["pulse-order-tornado"]} sur localhost:5000, rapport Trivy affiché, et "cosign verify" confirme cryptographiquement la signature de votre image !

## Étape 8 — Docker Compose Multi-Conteneurs : API Tornado + Cache Redis, DNS Interne & Volume Data Read-Only (:ro)

**Objectif :** Démarrer une stack multi-conteneurs déclarative (compose.yaml), vérifier la résolution DNS par nom de service (redis:6379, jamais localhost !) et monter un dossier de données/modèles en lecture seule (:ro).

```bash
# 1. Simuler un dossier de données/modèles ML externes (jamais copiés dans l'image Docker !) :
mkdir -p data
printf '{"model_version":"forecast-v1","mape_sla":0.05}
' > data/model_meta.json

# 2. Ouvrir compose.yaml avec nano :
nano compose.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
services:
  api:
    image: pulse-order-tornado:1.0.0
    ports:
      - "127.0.0.1:8888:8888"
    environment:
      - APP_VERSION=1.0.0-compose
      - REDIS_HOST=redis
    volumes:
      - ./data:/app/data:ro          # :ro = Read-Only (le conteneur peut lire les modèles/CSV mais JAMAIS les corrompre !)
    depends_on:
      - redis                        # Démarre le conteneur redis avant api
    restart: unless-stopped
  redis:
    image: redis:7-alpine            # Serveur de cache mémoire Redis officiel (version 7 légère)
    restart: unless-stopped

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 3. Démarrer toute la stack (-d = arrière-plan) et inspecter les services :
docker compose up -d
docker compose ps

# 4. Prouver le DNS interne Docker + lecture seule (:ro) :
#    - socket.create_connection(('redis', 6379), 2) ouvre une vraie connexion TCP vers le port 6379 de Redis (timeout 2s)
#      en utilisant le NOM DE SERVICE "redis" (sans aucune IP codée en dur !)
docker compose exec api python -c "import socket; s=socket.create_connection(('redis', 6379), 2); print('[OK] Connecté à redis:6379 via DNS interne Docker !'); s.close()"
docker compose exec api cat /app/data/model_meta.json
docker compose exec api sh -c 'touch /app/data/pirate.txt 2>&1 || echo "[OK] Écriture bloquée par :ro (Read-Only) !"'

# 5. Arrêter et nettoyer proprement les conteneurs + réseau virtuel (down) :
docker compose down
```

**Résultat attendu :** api joint redis:6379 par DNS interne, lit /app/data/model_meta.json, mais toute tentative d’écriture dans /app/data est bloquée par :ro (Read-Only).

## Étape 9 — Atelier Multi-Stage Build en Direct : Builder des Wheels puis Runtime Minimal (COPY --from=builder)

**Objectif :** Construire un vrai Dockerfile.multistage à 2 étapes (Stage 1 compile les wheels .whl, Stage 2 n’embarque QUE le runtime final), comparer les tailles et valider le démarrage en non-root.

```bash
# 1. Ouvrir Dockerfile.multistage avec nano :
nano Dockerfile.multistage
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# --- STAGE 1 : BUILDER ("AS builder" donne un surnom à cette 1re étape temporaire, jetée à la fin du build !) ---
FROM python:3.12.8-slim AS builder
WORKDIR /build
COPY requirements.txt ./
# pip wheel télécharge/compile tous les paquets Python en archives .whl prêtes à installer dans /wheels :
RUN pip wheel --no-cache-dir --wheel-dir /wheels -r requirements.txt

# --- STAGE 2 : RUNTIME FINAL (image propre, zéro outil de compilation, non-root) ---
FROM python:3.12.8-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8888
WORKDIR /app
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser
# COPY --from=builder récupère UNIQUEMENT le dossier /wheels depuis le Stage 1 :
COPY --from=builder /wheels /wheels
# --no-index interdit à pip d'accéder à Internet ; --find-links=/wheels installe uniquement depuis nos .whl locaux,
# puis "&& rm -rf /wheels" efface les archives dans le MÊME RUN pour ne pas alourdir la couche !
RUN pip install --no-cache-dir --no-index --find-links=/wheels /wheels/* && rm -rf /wheels
COPY --chown=appuser:appgroup src/ ./src/
EXPOSE 8888
USER appuser
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz', timeout=2)" || exit 1
CMD ["python", "-m", "src.app"]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 2. Construire avec -f (--file) pour cibler Dockerfile.multistage :
docker build -f Dockerfile.multistage -t pulse-order-tornado:1.0.0-multi .

# 3. Comparer la taille et vérifier l'utilisateur non-root + l'API :
docker images pulse-order-tornado
docker run --rm pulse-order-tornado:1.0.0-multi id
docker run -d --name pulse-multi-test -p 127.0.0.1:8889:8888 pulse-order-tornado:1.0.0-multi
sleep 2 && curl -fsS http://127.0.0.1:8889/healthz && echo ""
docker rm -f pulse-multi-test
```

**Résultat attendu :** Image pulse-order-tornado:1.0.0-multi construite en 2 étapes, exécutée sous appuser (jamais root) et répondant {"status":"ok"} sur /healthz.

## Étape 10 — Laboratoire des 5 Catastrophes Docker : Provoquer & Diagnostiquer (OOMKill 137, 127.0.0.1, Crash Exit 1, Fuite ENV & Air-Gap Load)

**Objectif :** Vivre et diagnostiquer en direct les 5 pannes Docker les plus fréquentes en production afin de reconnaître chaque code de sortie et chaque symptôme en 5 secondes.

```bash
# ==============================================================================
# CATASTROPHE 1 — OOMKilled (Exit Code 137) : le conteneur dépasse sa RAM cgroup !
# ==============================================================================
# - --memory=32m --memory-swap=32m : plafond strict 32 Mo RAM (0 Mo de swap disque)
# - bytearray(80 * 1024 * 1024) : demande 80 Mo d'un coup (1024*1024 octets = 1 Mo) -> le noyau Linux tue le conteneur !
# - Pourquoi 137 ? En Linux, 128 + 9 (signal SIGKILL n°9) = 137 -> signature universelle d'un manque de RAM (OOMKill) !
docker rm -f demo-oom 2>/dev/null || true
docker run --name demo-oom --memory=32m --memory-swap=32m python:3.12.8-slim \
  python -c "x = bytearray(80 * 1024 * 1024); print(len(x))" || echo "[VU !] Tué par le noyau Linux (OOMKill) !"
docker inspect --format='OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}' demo-oom
docker rm -f demo-oom

# ==============================================================================
# CATASTROPHE 2 — Le Piège 127.0.0.1 à l'intérieur du conteneur ("Empty reply from server") !
# ==============================================================================
# A) MAUVAIS : serveur écoutant sur 127.0.0.1 DANS le conteneur -> injoignable depuis l'hôte !
docker rm -f demo-net 2>/dev/null || true
docker run -d --name demo-net -p 127.0.0.1:18888:8888 python:3.12.8-slim \
  python -m http.server 8888 --bind 127.0.0.1
sleep 2
curl -fsS http://127.0.0.1:18888 || echo "[VU !] Empty reply / Reset car le serveur écoute sur 127.0.0.1 interne !"
docker rm -f demo-net

# B) BON : écouter sur 0.0.0.0 DANS le conteneur + restreindre à 127.0.0.1 sur l'hôte (-p 127.0.0.1:18888:8888) :
docker run -d --name demo-net -p 127.0.0.1:18888:8888 python:3.12.8-slim \
  python -m http.server 8888 --bind 0.0.0.0
sleep 2
curl -fsS -I http://127.0.0.1:18888 | head -n 3
docker rm -f demo-net

# ==============================================================================
# CATASTROPHE 3 — Crash immédiat au démarrage (Exit Code 1) -> réflexe "docker ps -a" + "docker logs" !
# ==============================================================================
docker rm -f demo-crash 2>/dev/null || true
docker run --name demo-crash -e PORT=pas_un_nombre pulse-order-tornado:1.0.0 || echo "[VU !] Conteneur crashé au boot !"
docker ps -a --filter "name=demo-crash" --format "table {{.Names}}\t{{.Status}}"
docker logs demo-crash | tail -n 10
docker rm -f demo-crash

# ==============================================================================
# CATASTROPHE 4 — Audit de couches (docker history --no-trunc) & Ports réels (ss -tulpn)
# ==============================================================================
docker history --no-trunc pulse-order-tornado:1.0.0 | head -n 8
# Vérifie quels ports sont réellement ouverts sur la VM Ubuntu (5000 = Registry local) :
ss -tulpn | grep -E ':(5000|8888)' || true

# ==============================================================================
# CATASTROPHE 5 — Restauration 100 % Air-Gap (sans réseau !) + Hygiène Disque Docker
# ==============================================================================
# - docker rmi : supprime l'image locale ; gunzip -c décompresse le .tar.gz vers la sortie standard (-c) sans effacer le fichier,
#   puis le pipe "|" envoie le flux directement dans "docker load" pour recharger l'image 100 % hors-ligne !
docker rmi pulse-order-tornado:1.0.0
gunzip -c dist/pulse-order-tornado-1.0.0.tar.gz | docker load
docker images pulse-order-tornado
# docker system df ("disk free") : affiche l'espace disque occupé par images, conteneurs, volumes et cache de build (évite "No space left on device") :
docker system df
```

**Résultat attendu :** Vous avez diagnostiqué OOMKilled=true (ExitCode=137), prouvé 127.0.0.1 vs 0.0.0.0, lu un crash Python dans docker logs, restauré une image 100 % hors-ligne via docker load et inspecté docker system df !

## Checklist de Validation de Fin de Journée

- [ ] Docker Engine installé officiellement sur Ubuntu 24.04 et utilisable sans sudo.
- [ ] Dockerfile durci écrit (python:3.12.8-slim, USER appuser, HEALTHCHECK, CMD JSON, .dockerignore).
- [ ] Image pulse-order-tornado:1.0.0 construite et cache par couches observé.
- [ ] Conteneur vérifié en non-root (whoami = appuser), PID 1, quotas cgroups (--memory/--cpus), sonde healthy et preuve Volume vs couche éphémère.
- [ ] Artefact .tar.gz exporté avec sha256sums.txt, SBOM généré et test d’altération détecté.
- [ ] Dockerfile et .dockerignore commités et taggés v1.0.0 dans Git.
- [ ] (On-Premise) Image poussée sur le Registry privé local (localhost:5000), scannée par Trivy et signée/vérifiée par Cosign hors-ligne.
- [ ] Stack Docker Compose (API Tornado + Redis) validée avec DNS interne (redis:6379) et volume données en lecture seule (:ro).
- [ ] Image Multi-Stage construite (Dockerfile.multistage) et 5 catastrophes Docker diagnostiquées en direct (OOMKill 137, 127.0.0.1 vs 0.0.0.0, crash Exit 1, history et Air-Gap docker load).
