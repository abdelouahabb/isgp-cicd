# TP Jour 5 : Déploiement Continu Blue/Green sans Coupure avec Nginx, Docker Tornado & Auto-Rollback sur VM Ubuntu

Ce dernier TP transforme votre VM **Ubuntu 24.04 LTS (VMware Workstation)** en véritable serveur de production : **Nginx** sur le port `80` aiguille le trafic vers deux slots Docker Tornado (**Bleu `:8881`** et **Vert `:8882`**), protégés par des sondes `/healthz` et un retour arrière automatique.

---

## Étape 0 : Installer et Démarrer Nginx sur Ubuntu 24.04 LTS

```bash
sudo apt update
sudo apt install -y nginx curl
sudo systemctl enable --now nginx
sudo systemctl status nginx --no-pager
curl -I http://127.0.0.1
```

---

## Étape 1 : Exposer `APP_VERSION` et `CACHE_READY` dans `src/app.py` (Tornado)

Mettons à jour `src/app.py` afin que `/healthz` renvoie la version active et simule une sonde `HTTP 503` si `CACHE_READY=false` :

```bash
cd ~/bootcamp-cicd/pulse-order

cat << 'EOF' > src/app.py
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
        except (ValueError, json.JSONDecodeError) as exc:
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
    app.listen(port, address="0.0.0.0")
    print(f"Tornado {SERVICE_NAME} v{APP_VERSION} sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()
EOF

docker build -t pulse-order-tornado:1.0.0 .
docker build -t pulse-order-tornado:1.1.0 .
docker build -t pulse-order-tornado:2.0.0 .
```

---

## Étape 2 : Démarrer le Slot Bleu (`:8881`) et Configurer Nginx en Reverse Proxy

```bash
docker rm -f pulse-blue pulse-green 2>/dev/null || true
docker run -d --name pulse-blue --restart unless-stopped \
  -p 127.0.0.1:8881:8888 \
  -e APP_VERSION=1.0.0 \
  pulse-order-tornado:1.0.0

echo "proxy_pass http://127.0.0.1:8881;" | sudo tee /etc/nginx/conf.d/pulse-upstream.inc > /dev/null

sudo tee /etc/nginx/sites-available/pulse-order > /dev/null << 'EOF'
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
EOF

sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/pulse-order /etc/nginx/sites-enabled/pulse-order
sudo nginx -t
sudo systemctl reload nginx

curl -s http://127.0.0.1/healthz && echo ""
```

---

## Étape 3 : Écrire le Contrôleur Blue/Green + Sondes + Auto-Rollback (`scripts/deploy-blue-green.sh`)

```bash
cat << 'EOF' > scripts/deploy-blue-green.sh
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
  echo "[STANDBY] L'ancien slot ${ACTIVE_SLOT} (:${ACTIVE_PORT}) reste actif en veille pour un rollback en 1 seconde."
else
  echo ""
  echo "[ALERTE] La candidate v${VERSION} a échoué les sondes ! Auto-Rollback immédiat..."
  docker rm -f "pulse-${NEXT_SLOT}" 2>/dev/null || true
  echo "[ROLLBACK OK] Trafic 100% préservé sur ${ACTIVE_SLOT} (:${ACTIVE_PORT})."
  exit 1
fi
EOF

cat << 'EOF' > scripts/rollback-blue-green.sh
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
EOF

chmod +x scripts/deploy-blue-green.sh scripts/rollback-blue-green.sh
```

---

## Étape 4 : Tester les 2 Types de Rollback (Auto-Rollback avant bascule + Rollback Manuel en 1 seconde après bascule)

```bash
# 1. Déployer v1.1.0 saine (bascule Bleu -> Vert sans coupure ; Bleu v1.0.0 reste en standby)
./scripts/deploy-blue-green.sh 1.1.0 true
curl -s http://127.0.0.1/healthz && echo ""

# 2. SCÉNARIO A — Auto-Rollback AVANT bascule : v2.0.0 cassée (CACHE_READY=false -> HTTP 503)
./scripts/deploy-blue-green.sh 2.0.0 false || echo "Incident évité grâce à l'Auto-Rollback !"
curl -s http://127.0.0.1/healthz && echo ""

# 3. Promouvoir v2.0.0 saine (bascule Vert -> Bleu ; Vert v1.1.0 reste chaud en standby !)
./scripts/deploy-blue-green.sh 2.0.0 true
curl -s http://127.0.0.1/healthz && echo ""

# 4. SCÉNARIO B — Rollback Manuel INSTANTANÉ APRÈS bascule (bug métier découvert en prod sur v2.0.0)
./scripts/rollback-blue-green.sh
# Retour immédiat sur v1.1.0 (Vert) en < 1 seconde, sans reconstruire ni redémarrer !
```

---

## Étape 5 : Observabilité en Production & Hygiène Secrets sur Ubuntu

```bash
# 1. Logs applicatifs Tornado & journaux d'accès Nginx
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
docker logs --tail 20 "$(docker ps --filter 'name=pulse-' --format '{{.Names}}' | head -n 1)"
sudo tail -n 15 /var/log/nginx/access.log

# 2. Métriques CPU / RAM temps réel des conteneurs
docker stats --no-stream

# 3. Permissions strictes 12-Factor sur le fichier .env
chmod 600 .env
ls -la .env
```
