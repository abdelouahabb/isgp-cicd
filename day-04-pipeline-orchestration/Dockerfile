# 1. Image de base officielle épinglée (JAMAIS :latest) et légère (-slim = Debian minimal)
FROM python:3.12.8-slim

# 2. Variables Python indispensables en conteneur :
#    - PYTHONDONTWRITEBYTECODE=1 : évite les fichiers .pyc inutiles dans le conteneur
#    - PYTHONUNBUFFERED=1 : envoie les print()/logs immédiatement vers "docker logs"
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

# 5. Copier uniquement le code applicatif en donnant la propriété à appuser
COPY --chown=appuser:appgroup src/ ./src/

# Documentation du port interne écouté par Tornado
EXPOSE 8888

# Basculer définitivement sur l'utilisateur non-root avant le démarrage
USER appuser

# 6. Sonde de santé intégrée : Docker interroge /healthz toutes les 15s (healthy / unhealthy)
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz', timeout=2)" || exit 1

# Format tableau JSON (exec form) : Python devient PID 1 et reçoit proprement le signal d'arrêt SIGTERM
CMD ["python", "-m", "src.app"]
