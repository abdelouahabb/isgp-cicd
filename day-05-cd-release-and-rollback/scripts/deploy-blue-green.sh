#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:?Usage: $0 <version> [cache_ready:true|false]}"
CACHE_READY="${2:-true}"
UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"

if grep -q "8881" "${UPSTREAM_FILE}" 2>/dev/null; then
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
  echo "[STANDBY] L'ancien slot ${ACTIVE_SLOT} (:${ACTIVE_PORT}) reste actif en veille pour un rollback en 1 seconde (./scripts/rollback-blue-green.sh)."
else
  echo ""
  echo "[ALERTE] La candidate v${VERSION} a échoué les sondes ! Auto-Rollback immédiat..."
  docker rm -f "pulse-${NEXT_SLOT}" 2>/dev/null || true
  echo "[ROLLBACK OK] Trafic 100% préservé sur ${ACTIVE_SLOT} (:${ACTIVE_PORT})."
  exit 1
fi
