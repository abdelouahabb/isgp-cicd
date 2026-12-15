# TP Jour 5 : Déploiement Blue/Green Zero-Downtime avec Nginx, Docker Tornado & Auto-Rollback

> **Environnement :** Ubuntu 24.04 LTS · Nginx Reverse Proxy · Docker Blue/Green · Observabilité

Vous transformez votre VM Ubuntu en serveur de production : Nginx (port 80) route le trafic vers deux conteneurs Tornado (Bleu :8881 et Vert :8882), avec bascule sans coupure, sondes /healthz, rollback automatique et inspection des logs/métriques.

## Prérequis

- 100 % indépendant des Jours 1–4 : si vous démarrez directement au Jour 5, exécutez le bloc « Démarrage autonome » ci-dessus pour récupérer instantanément Dockerfile, requirements.txt, src/ et scripts/ sans naviguer dans les autres jours !
- Docker Engine installé et droits sudo sur la VM Ubuntu 24.04 pour gérer Nginx.

## Étape 0 — Installer Nginx, Ansible, jq, openssl & vérifier Docker Engine sur Ubuntu 24.04 LTS

**Objectif :** Installer tous les outils de mise en production du Jour 5 (Reverse Proxy Nginx, Ansible, jq, openssl, git) et installer automatiquement Docker Engine si vous démarrez sur une VM neuve au Jour 5.

```bash
# 1. Installer les outils de production Ubuntu (rôle exact de chaque paquet) :
#    - nginx           : serveur web Reverse Proxy frontal qui écoute le port 80 et redirige vers Bleu ou Vert
#    - ansible         : outil d'automatisation (Configuration as Code) pour piloter 1 à 100 serveurs via SSH
#    - curl            : client HTTP en ligne de commande pour tester nos sondes /healthz et /api/quote
#    - jq              : filtre JSON en ligne de commande pour lire proprement les réponses API
#    - openssl         : boîte à outils cryptographique pour générer/inspecter des certificats HTTPS (TLS)
#    - ca-certificates + gnupg : certificats racines HTTPS + vérification de la clé cryptographique Docker
sudo apt update
sudo apt install -y nginx ansible curl jq git openssl python3 ca-certificates gnupg nano

# 2. Installer Docker Engine automatiquement s'il n'est pas encore présent sur cette VM Ubuntu :
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
  echo "Docker vient d'être installé : lancez 'newgrp docker' (ou rouvrez un terminal) avant l'Étape 1."
fi

# 3. Activer Nginx au démarrage via systemd (--no-pager affiche le statut directement sans bloquer dans less) :
#    curl -I envoie une requête HEAD qui affiche uniquement les en-têtes HTTP (ex: HTTP/1.1 200 OK)
sudo systemctl enable --now nginx
sudo systemctl status nginx --no-pager
nginx -v && ansible --version | head -n 1 && docker --version && jq --version
curl -I http://127.0.0.1
```

**Résultat attendu :** Nginx Active: active (running) (HTTP/1.1 200 OK), Ansible, Docker Engine et jq installés.

## Étape 1 — Initialiser le projet autonome Jour 5 (Dockerfile + src/app.py avec APP_VERSION & CACHE_READY) et builder les images

**Objectif :** Garantir l’autonomie complète du Jour 5 (récupération automatique de Dockerfile, requirements.txt et src/ si absents), ajouter APP_VERSION + la sonde HTTP 503 dans src/app.py, puis construire les images 1.0.0, 1.1.0 et 2.0.0.

```bash
mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order

# Autonomie totale Jour 5 : si vous démarrez directement au Jour 5, récupère Dockerfile, requirements.txt et src/ !
if [ ! -f Dockerfile ] || [ ! -f requirements.txt ] || [ ! -f src/pricing.py ]; then
  curl -fsSL https://abdelouahabb.github.io/isgp-cicd/static-api/bundles/day-05-flat.tar.gz | tar -xz
fi
ls -la Dockerfile requirements.txt src/

# Ouvrir src/app.py avec nano :
nano src/app.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json
import os

import tornado.ioloop
import tornado.web

from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary

APP_VERSION = os.environ.get("APP_VERSION", "1.0.0")
CACHE_READY = os.environ.get("CACHE_READY", "true").lower() == "true"


class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
            self.set_status(503)
            self.write({
                "status": "unhealthy",
                "service": SERVICE_NAME,
                "version": APP_VERSION,
                "error": "Cache non initialisé (CACHE_READY=false)",
            })
            return
        self.set_status(200)
        self.write({"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION})


class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
            self.set_status(503)
            self.write({"ok": False, "error": "Service indisponible"})
            return
        try:
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"),
                payload.get("promo_code"),
                payload.get("tax_rate", 0.08),
            )
            self.set_status(200)
            self.write({"ok": True, "version": APP_VERSION, "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})


def make_app():
    return tornado.web.Application(
        [
            (r"/healthz", HealthHandler),
            (r"/api/quote", QuoteHandler),
        ]
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8888"))
    app = make_app()
    app.listen(port, address="0.0.0.0")  # nosec B104
    print(f"Tornado {SERVICE_NAME} v{APP_VERSION} sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
docker build -t pulse-order-tornado:1.0.0 .
docker build -t pulse-order-tornado:1.1.0 .
docker build -t pulse-order-tornado:2.0.0 .
```

> **Note :** Si vous attaquez directement le Jour 5 sans avoir fait le Jour 3 (Dockerfile manquant), ouvrez l’onglet "3. Fichiers Code" de ce Jour 5 : vous y trouverez le Dockerfile complet, requirements.txt et src/ (ou cliquez sur "Copier curl | tar -xz" pour récupérer tout le dossier autonome en 1 commande) !

**Résultat attendu :** Les trois images Docker (1.0.0, 1.1.0 et 2.0.0) sont prêtes sur votre VM Ubuntu.

## Étape 2 — Démarrer le Slot Bleu (:8881) et configurer Nginx Reverse Proxy

**Objectif :** Relier le port public 80 de Nginx au conteneur Tornado Bleu sur 127.0.0.1:8881 avec redémarrage automatique (--restart unless-stopped).

```bash
# 1. Nettoyer d'éventuels anciens slots (2>/dev/null || true = ne pas planter s'ils n'existent pas encore)
docker rm -f pulse-blue pulse-green 2>/dev/null || true

# 2. Démarrer le Slot Bleu en arrière-plan (-d) :
#    --restart unless-stopped = Docker redémarre automatiquement le conteneur s'il plante ou après un reboot VM
#    -p 127.0.0.1:8881:8888   = n'expose le port 8881 QU'EN LOCAL (seul Nginx peut lui parler, jamais Internet !)
docker run -d --name pulse-blue --restart unless-stopped \
  -p 127.0.0.1:8881:8888 \
  -e APP_VERSION=1.0.0 \
  pulse-order-tornado:1.0.0

# 3. Écrire le fichier d'aiguillage (1 seule ligne que le script Blue/Green modifiera pour basculer 8881 <-> 8882) :
echo "proxy_pass http://127.0.0.1:8881;" | sudo tee /etc/nginx/conf.d/pulse-upstream.inc > /dev/null

# 4. Déclarer le Virtual Host Nginx dans sites-available/ (les sites actifs sont des liens dans sites-enabled/) :
#    proxy_set_header transmet à Tornado le vrai nom de domaine et la vraie IP du client (pas 127.0.0.1)
sudo nano /etc/nginx/sites-available/pulse-order
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
server {
    listen 80 default_server;
    server_name _;

    location / {
        include /etc/nginx/conf.d/pulse-upstream.inc;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Activer le site (ln -sf crée/remplace un lien symbolique -s forcé -f), vérifier la syntaxe (nginx -t = test obligatoire !)
# puis recharger Nginx à chaud SANS couper une seule connexion client (reload != restart) :
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/pulse-order /etc/nginx/sites-enabled/pulse-order
sudo nginx -t
sudo systemctl reload nginx

curl -s http://127.0.0.1/healthz && echo ""
```

**Résultat attendu :** {"status": "ok", "service": "pulse-order", "version": "1.0.0"} servi directement par Nginx sur le port 80.

## Étape 3 — Écrire les Scripts Blue/Green (Déploiement Warm Standby + Rollback en 1 seconde)

**Objectif :** Automatiser la bascule Nginx zéro-coupure en gardant l’ancien slot chaud en veille (Warm Standby), et créer rollback-blue-green.sh pour revenir en arrière en < 1 seconde.

```bash
mkdir -p scripts
# Ouvrir scripts/deploy-blue-green.sh avec nano :
nano scripts/deploy-blue-green.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:?Usage: $0 <version> [cache_ready:true|false]}"
CACHE_READY="${2:-true}"
UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"

if grep -q "8881" "${UPSTREAM_FILE}"; then
  ACTIVE_SLOT="blue"; ACTIVE_PORT="8881"
  NEXT_SLOT="green";  NEXT_PORT="8882"
else
  ACTIVE_SLOT="green"; ACTIVE_PORT="8882"
  NEXT_SLOT="blue";    NEXT_PORT="8881"
fi

echo "==> Production active : ${ACTIVE_SLOT} (:${ACTIVE_PORT})"
echo "==> Déploiement candidate v${VERSION} sur slot ${NEXT_SLOT} (:${NEXT_PORT})..."

docker rm -f "pulse-${NEXT_SLOT}" 2>/dev/null || true
docker run -d --name "pulse-${NEXT_SLOT}" --restart unless-stopped \
  -p "127.0.0.1:${NEXT_PORT}:8888" \
  -e "APP_VERSION=${VERSION}" \
  -e "CACHE_READY=${CACHE_READY}" \
  "pulse-order-tornado:${VERSION}" >/dev/null

sleep 2

echo "==> Sondes /healthz et Smoke Test POST /api/quote sur :${NEXT_PORT}..."
if curl -fsS "http://127.0.0.1:${NEXT_PORT}/healthz" && \
   curl -fsS -X POST "http://127.0.0.1:${NEXT_PORT}/api/quote" \
     -H "Content-Type: application/json" \
     -d '{"items":[{"name":"SmokeTest","price":50,"quantity":2}]}' >/dev/null; then
  echo ""
  echo "[SONDES VERTES] Bascule zéro-coupure de Nginx vers ${NEXT_SLOT} (:${NEXT_PORT})..."
  echo "proxy_pass http://127.0.0.1:${NEXT_PORT};" | sudo tee "${UPSTREAM_FILE}" >/dev/null
  sudo nginx -t && sudo systemctl reload nginx
  echo "[SUCCÈS] Production désormais servie par v${VERSION} (${NEXT_SLOT} :${NEXT_PORT})."
  echo "[STANDBY] L'ancien slot ${ACTIVE_SLOT} (:${ACTIVE_PORT}) reste actif en veille pour un rollback en 1s."
else
  echo ""
  echo "[ALERTE] La candidate v${VERSION} a échoué les sondes ! Auto-Rollback immédiat..."
  docker rm -f "pulse-${NEXT_SLOT}" 2>/dev/null || true
  echo "[ROLLBACK OK] Trafic 100% préservé sur ${ACTIVE_SLOT} (:${ACTIVE_PORT})."
  exit 1
fi

# Ouvrir scripts/rollback-blue-green.sh avec nano :
nano scripts/rollback-blue-green.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail

UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"

if grep -q "8881" "${UPSTREAM_FILE}"; then
  ACTIVE_SLOT="blue";   ACTIVE_PORT="8881"
  STANDBY_SLOT="green"; STANDBY_PORT="8882"
else
  ACTIVE_SLOT="green";  ACTIVE_PORT="8882"
  STANDBY_SLOT="blue";  STANDBY_PORT="8881"
fi

echo "==> Vérification du slot standby ${STANDBY_SLOT} (:${STANDBY_PORT})..."
curl -fsS "http://127.0.0.1:${STANDBY_PORT}/healthz" >/dev/null

echo "==> [ROLLBACK INSTANTANÉ] Bascule Nginx vers ${STANDBY_SLOT} (:${STANDBY_PORT})..."
echo "proxy_pass http://127.0.0.1:${STANDBY_PORT};" | sudo tee "${UPSTREAM_FILE}" >/dev/null
sudo nginx -t && sudo systemctl reload nginx
curl -fsS http://127.0.0.1/healthz && echo ""

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x scripts/deploy-blue-green.sh scripts/rollback-blue-green.sh
```

**Résultat attendu :** Scripts deploy-blue-green.sh et rollback-blue-green.sh prêts et exécutables.

## Étape 4 — Pratiquer les 2 Rollbacks : Auto-Rollback avant bascule & Rollback Manuel en 1s après bascule

**Objectif :** Tester en conditions réelles les deux filets de sécurité Blue/Green : blocage automatique d’une v2.0.0 cassée, puis rollback instantané après mise en prod.

```bash
# 1. Promouvoir v1.1.0 (Bleu -> Vert sans coupure ; Bleu v1.0.0 reste chaud en standby)
./scripts/deploy-blue-green.sh 1.1.0 true
curl -s http://127.0.0.1/healthz && echo ""

# 2. SCÉNARIO A (Auto-Rollback AVANT bascule) : v2.0.0 cassée (HTTP 503)
./scripts/deploy-blue-green.sh 2.0.0 false || echo "Production protégée !"
curl -s http://127.0.0.1/healthz && echo ""

# 3. Corriger et déployer v2.0.0 saine (Vert -> Bleu ; Vert v1.1.0 reste en standby !)
./scripts/deploy-blue-green.sh 2.0.0 true
curl -s http://127.0.0.1/healthz && echo ""

# 4. SCÉNARIO B (Rollback Manuel INSTANTANÉ APRÈS bascule) : bug métier détecté sur v2.0.0 !
./scripts/rollback-blue-green.sh
```

**Résultat attendu :** Scénario A bloque v2.0.0 cassée (reste sur 1.1.0) ; Scénario B bascule instantanément de v2.0.0 vers v1.1.0 en < 1 seconde sans redémarrer de conteneur.

## Étape 5 — Observabilité en Production (Logs, Métriques Docker & Permissions .env)

**Objectif :** Savoir inspecter les journaux Tornado, les logs d’accès Nginx, la consommation CPU/RAM et verrouiller les permissions Linux du fichier .env.

```bash
# 1. Conteneur actif (--format personnalise les colonnes) + 20 dernières lignes de logs (--tail 20)
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
docker logs --tail 20 "$(docker ps --filter 'name=pulse-' --format '{{.Names}}' | head -n 1)"
sudo tail -n 15 /var/log/nginx/access.log

# 2. Métriques CPU / Mémoire (--no-stream prend une mesure instantanée au lieu de bloquer l'écran en continu)
docker stats --no-stream

# 3. Hygiène 12-Factor : protéger .env (lecture/écriture propriétaire uniquement)
[ -f .env ] || echo "APP_ENV=production" > .env
chmod 600 .env
ls -la .env
```

**Résultat attendu :** Logs HTTP visibles dans Nginx, métriques CPU/RAM affichées et .env protégé en -rw------- (600).

## Étape 6 — (Cap On-Premise Multi-Serveurs) Automatiser le déploiement avec Ansible

**Objectif :** Passer d’un script Bash local à un Playbook Ansible déclaratif capable de déployer PulseOrder sur 1 ou 50 serveurs Ubuntu via SSH.

```bash
sudo apt update && sudo apt install -y ansible
mkdir -p ~/ansible-pulse && cd ~/ansible-pulse

# Ouvrir inventory.ini avec nano :
nano inventory.ini
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[prod_servers]
localhost ansible_connection=local

# Ouvrir check-prod.yml avec nano :
nano check-prod.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
---
- name: Audit et vérification santé production PulseOrder
  hosts: prod_servers
  tasks:
    - name: Vérifier que Nginx est actif
      ansible.builtin.command: systemctl is-active nginx
      changed_when: false

    - name: Vérifier la sonde /healthz derrière Nginx (HTTP 200)
      ansible.builtin.uri:
        url: "http://127.0.0.1/healthz"
        status_code: 200

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# (-i inventory.ini indique à Ansible la liste des serveurs cibles à auditer/configurer)
ansible-playbook -i inventory.ini check-prod.yml
```

> **Note :** Pour l’atelier complet 4h00 (Templates Jinja2, Handlers Nginx, Ansible Vault et ArgoCD GitOps sur Minikube), ouvrez Addendum -> 5. Stack On-Premise -> 5. Ansible & ArgoCD.

**Résultat attendu :** PLAY RECAP : ok=3 changed=0 failed=0 — votre production répond HTTP 200 sous contrôle Ansible.

## Étape 7 — (Bouquet Final Observabilité) Prometheus (:9090) & Grafana (:3001) 100 % locaux

**Objectif :** Démarrer votre propre stack d’observabilité souveraine (Node Exporter + Prometheus + Grafana) pour surveiller CPU, RAM et disponibilité en direct.

```bash
mkdir -p ~/onprem-obs && cd ~/onprem-obs

# Ouvrir prometheus.yml avec nano :
nano prometheus.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
global:
  scrape_interval: 10s
scrape_configs:
  - job_name: 'ubuntu-vm'
    static_configs:
      - targets: ['node-exporter:9100']

# Ouvrir docker-compose.yml avec nano :
nano docker-compose.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
services:
  node-exporter:
    image: prom/node-exporter:v1.8.2
    ports: ["9100:9100"]
  prometheus:
    image: prom/prometheus:v2.55.1
    ports: ["9090:9090"]
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]
  grafana:
    image: grafana/grafana-oss:11.3.0
    ports: ["3001:3000"]
    environment: ["GF_SECURITY_ADMIN_USER=admin", "GF_SECURITY_ADMIN_PASSWORD=admin"]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# (compose up -d télécharge si besoin et démarre les 3 conteneurs en arrière-plan ; jq filtre proprement la réponse JSON)
docker compose up -d
sleep 5
curl -fsS http://127.0.0.1:9090/api/v1/targets | jq '.data.activeTargets[] | {job: .labels.job, health: .health}'
```

> **Note :** Ouvrez Prometheus (http://127.0.0.1:9090) et Grafana (http://127.0.0.1:3001, login admin/admin). Pour les règles d’alerte FIRING et l’instrumentation /metrics Tornado, ouvrez Addendum -> 5. Stack On-Premise -> 6. Prometheus & Grafana.

**Résultat attendu :** Target ubuntu-vm en état "up" dans Prometheus et Grafana accessible sur http://127.0.0.1:3001 !

## Étape 8 — Laboratoire des 4 Catastrophes Production : Syntaxe Nginx, 502 Bad Gateway, Certificat TLS & Audit Ports

**Objectif :** Provoquer et diagnostiquer en toute sécurité 4 incidents réels de production (erreur de config Nginx, conteneur arrêté -> HTTP 502, certificat TLS auto-signé OpenSSL et contrôle des ports ouverts ss -tlnp).

```bash
# === CATASTROPHE 1 : Erreur de syntaxe Nginx (pourquoi "sudo nginx -t" AVANT reload sauve la production) ===
# On simule un point-virgule oublié dans un fichier de test temporaire :
echo "proxy_pass http://127.0.0.1:8881" | sudo tee /etc/nginx/conf.d/zz-test-broken.conf >/dev/null
# nginx -t détecte immédiatement l'erreur SANS toucher au trafic client en cours !
sudo nginx -t || echo "-> [SAUVÉ] nginx -t a bloqué la faute AVANT reload : 0 seconde de coupure client !"
# Nettoyer le fichier cassé et vérifier que Nginx est de nouveau valide :
sudo rm -f /etc/nginx/conf.d/zz-test-broken.conf && sudo nginx -t

# === CATASTROPHE 2 : Crash du conteneur actif -> Observer le vrai HTTP 502 Bad Gateway dans Nginx ===
# Identifier quel slot (pulse-blue ou pulse-green) reçoit actuellement le trafic Nginx :
ACTIVE_PORT=$(grep -oE '888[12]' /etc/nginx/conf.d/pulse-upstream.inc)
ACTIVE_NAME=$([ "$ACTIVE_PORT" = "8881" ] && echo "pulse-blue" || echo "pulse-green")
echo "Arrêt volontaire du slot actif ($ACTIVE_NAME sur :$ACTIVE_PORT)..."
docker stop "$ACTIVE_NAME" >/dev/null
# Le client reçoit 502 Bad Gateway car Nginx tourne, mais le backend derrière lui est mort :
curl -s -o /dev/null -w "Code HTTP reçu par le client : %{http_code}\n" http://127.0.0.1/healthz
# Diagnostic réflexe d'astreinte : lire les 3 dernières lignes du journal d'erreur Nginx :
sudo tail -n 3 /var/log/nginx/error.log
# Réparation immédiate : redémarrer le conteneur (ou basculer via rollback-blue-green.sh) :
docker start "$ACTIVE_NAME" >/dev/null && sleep 2
curl -fsS http://127.0.0.1/healthz && echo ""

# === CATASTROPHE 3 : Générer et inspecter un certificat TLS HTTPS auto-signé (OpenSSL) ===
mkdir -p ~/tls-demo && cd ~/tls-demo
# -x509 = certificat auto-signé ; -newkey rsa:2048 = clé privée 2048 bits ; -nodes = sans mot de passe ; -days 30 = valable 30 jours
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout server.key -out server.crt -days 30 \
  -subj "/CN=pulse-order.local/O=BootcampCICD" 2>/dev/null
chmod 600 server.key
# Vérifier les dates d'expiration (réflexe anti-panne "certificat expiré en production" !) :
openssl x509 -in server.crt -noout -subject -dates

# === CATASTROPHE 4 : Vérifier la surface d'attaque réseau (ss -tlnp = sockets TCP en écoute) ===
# -t = TCP, -l = listening (en écoute), -n = ports numériques, -p = processus
# Vérifiez que 8881/8882 n'écoutent QUE sur 127.0.0.1 (privé) et que seul Nginx écoute sur 0.0.0.0:80 !
sudo ss -tlnp | grep -E ":80 |:8881 |:8882 " || true
```

> **Note :** Ces 4 réflexes (nginx -t avant reload, corréler un HTTP 502 avec /var/log/nginx/error.log, auditer la date d’expiration TLS avec openssl x509 -dates, et vérifier 127.0.0.1 vs 0.0.0.0 avec ss -tlnp) couvrent 80 % des incidents réels d’un serveur web Linux en production !

**Résultat attendu :** nginx -t bloque la faute, le 502 apparaît puis disparaît après docker start, le certificat affiche ses dates notBefore/notAfter et ss -tlnp confirme que 8881/8882 sont bien isolés sur 127.0.0.1.

## Checklist de Validation de Fin de Journée

- [ ] Nginx installé, activé via systemd et configuré en Reverse Proxy sur le port 80.
- [ ] Conteneur Tornado Bleu démarré avec --restart unless-stopped et servi par Nginx.
- [ ] Script Blue/Green avec Warm Standby + rollback-blue-green.sh écrits et testés.
- [ ] Auto-Rollback avant bascule (HTTP 503) et Rollback Manuel instantané (< 1s) vérifiés.
- [ ] Logs Tornado/Nginx, métriques docker stats et permissions chmod 600 .env maîtrisés.
- [ ] (On-Premise) Playbook Ansible + stack Prometheus (:9090) / Grafana (:3001) validés en local.
- [ ] Laboratoire des 4 Catastrophes Production réussi (nginx -t, 502 Bad Gateway, certificat TLS OpenSSL & ss -tlnp).
