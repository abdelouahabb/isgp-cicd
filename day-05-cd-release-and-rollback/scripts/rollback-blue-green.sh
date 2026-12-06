#!/usr/bin/env bash
set -euo pipefail

UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"

if grep -q "8881" "${UPSTREAM_FILE}"; then
  ACTIVE_SLOT="blue";    ACTIVE_PORT="8881"
  STANDBY_SLOT="green";  STANDBY_PORT="8882"
else
  ACTIVE_SLOT="green";   ACTIVE_PORT="8882"
  STANDBY_SLOT="blue";   STANDBY_PORT="8881"
fi

echo "==> Production actuelle : ${ACTIVE_SLOT} (:${ACTIVE_PORT})"
echo "==> Vérification du slot de secours (standby) : ${STANDBY_SLOT} (:${STANDBY_PORT})..."

if ! curl -fsS "http://127.0.0.1:${STANDBY_PORT}/healthz" >/dev/null; then
  echo "[ERREUR] Le slot standby ${STANDBY_SLOT} (:${STANDBY_PORT}) ne répond pas sur /healthz. Rollback impossible !"
  exit 1
fi

echo "==> [ROLLBACK INSTANTANÉ] Bascule Nginx vers ${STANDBY_SLOT} (:${STANDBY_PORT})..."
echo "proxy_pass http://127.0.0.1:${STANDBY_PORT};" | sudo tee "${UPSTREAM_FILE}" >/dev/null
sudo nginx -t && sudo systemctl reload nginx

echo "==> Vérification de la production restaurée :"
curl -fsS http://127.0.0.1/healthz && echo ""
echo "[ROLLBACK TERMINÉ] Trafic restauré sur ${STANDBY_SLOT} en < 1 seconde (sans redémarrage)."
