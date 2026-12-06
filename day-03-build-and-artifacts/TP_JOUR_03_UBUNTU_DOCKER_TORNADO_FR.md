# TP Jour 3 : Docker Engine, Dockerfile Durci (Python/Tornado), Artefact SHA-256 & SBOM sur VM Ubuntu

Ce TP continue directement dans votre dépôt `~/bootcamp-cicd/pulse-order` sur votre VM **Ubuntu 24.04 LTS (VMware Workstation)**.

---

## Étape 0 : Installer Docker Engine Officiellement sur Ubuntu 24.04 LTS

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Autoriser votre utilisateur à lancer docker sans sudo
sudo usermod -aG docker "$USER"
newgrp docker

docker --version
docker run --rm hello-world
```

---

## Étape 1 : Écrire `.dockerignore` et le `Dockerfile` de Production (Python 3.12 + Tornado)

```bash
cd ~/bootcamp-cicd/pulse-order

cat << 'EOF' > .dockerignore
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
EOF

cat << 'EOF' > Dockerfile
FROM python:3.12.8-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8888

WORKDIR /app

# 1. Créer un utilisateur système non-root dédié
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser

# 2. Installer les dépendances avant de copier src/ (optimisation du cache)
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 3. Copier uniquement le code applicatif avec droits appuser
COPY --chown=appuser:appgroup src/ ./src/

EXPOSE 8888

USER appuser

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz', timeout=2)" || exit 1

CMD ["python", "-m", "src.app"]
EOF
```

---

## Étape 2 : Construire l'Image Docker & Observer le Cache par Couches

```bash
docker build -t pulse-order-tornado:1.0.0 .
docker images pulse-order-tornado
docker history pulse-order-tornado:1.0.0

# Relancez immédiatement le build pour observer l'effet CACHED (< 1 seconde) :
docker build -t pulse-order-tornado:1.0.0 .
```

---

## Étape 3 : Exécuter le Conteneur, Vérifier `USER appuser`, `HEALTHCHECK` & l'API Tornado

```bash
docker run -d --name pulse-order-test -p 8888:8888 pulse-order-tornado:1.0.0

# 1. Vérifier que le processus ne tourne PAS en root
docker exec pulse-order-test whoami

# 2. Tester l'API Tornado conteneurisée
curl -s http://127.0.0.1:8888/healthz && echo ""
curl -s -X POST http://127.0.0.1:8888/api/quote \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Docker Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

# 3. Attendre 16s puis vérifier l'état HEALTHCHECK Docker
sleep 16
docker inspect --format='{{.State.Health.Status}}' pulse-order-test

# 4. Nettoyage du conteneur de test
docker rm -f pulse-order-test
```

---

## Étape 4 : Exporter l'Artefact `.tar.gz`, Empreinte SHA-256 & SBOM

```bash
mkdir -p dist
docker save pulse-order-tornado:1.0.0 | gzip > dist/pulse-order-tornado-1.0.0.tar.gz
sha256sum dist/pulse-order-tornado-1.0.0.tar.gz > dist/sha256sums.txt
cat dist/sha256sums.txt
sha256sum -c dist/sha256sums.txt

# Générer un inventaire SBOM des paquets Python embarqués
python3 - << 'EOF'
import json, subprocess, datetime
deps = subprocess.check_output(["docker", "run", "--rm", "pulse-order-tornado:1.0.0", "pip", "freeze"], text=True).strip().splitlines()
sbom = {
    "service": "pulse-order-tornado",
    "version": "1.0.0",
    "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "packages": deps,
}
with open("dist/sbom.json", "w") as f:
    json.dump(sbom, f, indent=2)
print("SBOM écrit dans dist/sbom.json :", len(deps), "paquets recensés.")
EOF
cat dist/sbom.json
```

---

## Étape 5 : Expérience d'Intégrité — Détecter 1 Octet Corrompu

```bash
cp dist/pulse-order-tornado-1.0.0.tar.gz dist/tampered.tar.gz
printf "X" >> dist/tampered.tar.gz
sed 's/pulse-order-tornado-1.0.0.tar.gz/tampered.tar.gz/' dist/sha256sums.txt > dist/tampered.sha256
sha256sum -c dist/tampered.sha256 || echo "Intégrité protégée : sha256sum a détecté la modification de 1 octet !"
rm -f dist/tampered.tar.gz dist/tampered.sha256
```

---

## Étape 6 : Versionner `Dockerfile` et `.dockerignore` dans Git

```bash
grep -qxF "dist/" .gitignore || echo "dist/" >> .gitignore
git add .gitignore .dockerignore Dockerfile
git commit -m "feat(docker): ajout Dockerfile Python 3.12/Tornado durci et .dockerignore"
git tag -a v1.0.0 -m "Première image Docker de production PulseOrder"
git push origin main --tags
```
