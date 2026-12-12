import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Copy,
  Check,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  FileCode2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';

const CONFIG_AUDITOR_STORAGE_KEY = 'bootcamp_config_auditor_v1';

const VALID_ARTIFACT_TABS = ['dockerfile', 'pipeline', 'nginx', 'kubernetes'];

export const ARTIFACT_TABS_META = [
  {
    id: 'dockerfile',
    label: 'Dockerfile (8 règles)',
    shortLabel: 'Dockerfile',
    nanoTarget: 'nano Dockerfile',
    fileName: 'Dockerfile',
    ruleCount: 8,
    description:
      'Audit des couches OverlayFS, immuabilité SHA-256, exécution non-root, fuite de secrets ENV/ARG, cache pip/apt et sonde HEALTHCHECK.',
  },
  {
    id: 'pipeline',
    label: 'Pipeline CI/CD (7 règles)',
    shortLabel: 'Pipeline',
    nanoTarget: 'nano Jenkinsfile',
    fileName: 'Jenkinsfile',
    ruleCount: 7,
    description:
      'Audit Jenkinsfile / GitLab CI / GitHub Actions : timeout, isolation loopback 127.0.0.1, secrets Vault/credentials, mode strict Bash, bloc post/always et promotion immuable.',
  },
  {
    id: 'nginx',
    label: 'Nginx Blue/Green (6 règles)',
    shortLabel: 'Nginx',
    nanoTarget: 'sudo nano /etc/nginx/conf.d/pulse-order.conf',
    fileName: 'pulse-order.conf',
    ruleCount: 6,
    description:
      'Audit Reverse-Proxy Blue/Green & Canary : upstreams privés/loopback (:8881/:8882), timeouts proxy, résilience proxy_next_upstream, traçabilité X-Request-ID et durcissement TLS 1.2/1.3.',
  },
  {
    id: 'kubernetes',
    label: 'Kubernetes YAML (7 règles)',
    shortLabel: 'Kubernetes',
    nanoTarget: 'nano k8s/pulse-order-deployment.yaml',
    fileName: 'pulse-order-deployment.yaml',
    ruleCount: 7,
    description:
      'Audit Deployment Kubernetes : digests immuables, séparation stricte /livez vs /readyz, quotas cgroups requests/limits, securityContext non-root et haute disponibilité multi-réplicas.',
  },
];

export const AUDIT_PRESETS_FR = {
  dockerfile: {
    vulnerable: `# PulseOrder API (Tornado) — Configuration vulnérable à auditer
FROM python:latest

ENV PORT=8888
ENV PAYMENT_API_SECRET="DEMO_CLEARTEXT_SECRET_NEVER_IN_IMAGE"

WORKDIR /app

RUN apt-get update && apt-get install -y gcc curl git

ADD . /app
COPY requirements.txt /app/requirements.txt

RUN pip install -r requirements.txt

USER root
EXPOSE 8888
CMD ["python", "-m", "pulse_order.server"]`,
    hardened: `# PulseOrder API (Tornado) — Modèle Multi-Stage Durci Production (100/100)
FROM python:3.12.8-slim-bookworm@sha256:68332735f7276c2a8681f02b92284514114c4a269f55b6c5a373b00b8928b511 AS builder

WORKDIR /build

RUN apt-get update && \\
    apt-get install -y --no-install-recommends build-essential && \\
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt ./
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.12.8-slim-bookworm@sha256:68332735f7276c2a8681f02b92284514114c4a269f55b6c5a373b00b8928b511 AS runtime

RUN groupadd -g 10001 appgroup && \\
    useradd -u 10001 -g appgroup -s /usr/sbin/nologin -M appuser

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1 \\
    PORT=8888

COPY --from=builder /install /usr/local
COPY --chown=10001:10001 pulse_order/ ./pulse_order/

USER 10001:10001
EXPOSE 8888

HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \\
  CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/livez', timeout=2)"]

CMD ["python", "-m", "pulse_order.server"]`,
  },

  pipeline: {
    vulnerable: `// Jenkinsfile PulseOrder — Pipeline CI/CD vulnérable à auditer
pipeline {
  agent any

  environment {
    REGISTRY_HOST = "registry.internal:5000"
    VAULT_APPROLE_SECRET = "DEMO_CLEARTEXT_APPROLE_SECRET_LITERAL"
  }

  stages {
    stage('Smoke Container') {
      steps {
        sh '''
          docker run -d --name pulse-smoke -p 8888:8888 registry.internal:5000/pulse-order:dev
          curl -fsS http://127.0.0.1:8888/health
        '''
      }
    }

    stage('Deploy Production') {
      steps {
        sh '''
          docker build -t registry.internal:5000/pulse-order:prod .
          docker push registry.internal:5000/pulse-order:prod
        '''
      }
    }
  }
}`,
    hardened: `// Jenkinsfile PulseOrder — Pipeline Déclaratif Durci & Promotion Immuable (100/100)
pipeline {
  agent { label 'linux-docker-isolated' }

  options {
    timeout(time: 15, unit: 'MINUTES')
    timestamps()
    disableConcurrentBuilds()
  }

  environment {
    REGISTRY_HOST = "registry.internal:5000"
    IMAGE_TAG = "\${env.GIT_COMMIT}"
  }

  stages {
    stage('Quality & Shift-Left SAST') {
      steps {
        sh '''
          set -euo pipefail
          ruff check pulse_order/ tests/
          bandit -q -r pulse_order/
          pytest --cov=pulse_order --cov-branch --cov-fail-under=85
        '''
      }
    }

    stage('Build OCI & Scan Trivy') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'harbor-robot-ci', usernameVariable: 'REG_USER', passwordVariable: 'REG_PASS')]) {
          sh '''
            set -euo pipefail
            docker build -t "\${REGISTRY_HOST}/pulse-order:\${IMAGE_TAG}" .
            trivy image --offline-scan --exit-code 1 --severity HIGH,CRITICAL "\${REGISTRY_HOST}/pulse-order:\${IMAGE_TAG}"
            docker run -d --name "pulse-smoke-\${BUILD_NUMBER}" -p 127.0.0.1:18888:8888 "\${REGISTRY_HOST}/pulse-order:\${IMAGE_TAG}"
            curl -fsS --max-time 3 http://127.0.0.1:18888/readyz
            printf '%s' "\${REG_PASS}" | docker login "\${REGISTRY_HOST}" -u "\${REG_USER}" --password-stdin
            docker push "\${REGISTRY_HOST}/pulse-order:\${IMAGE_TAG}"
          '''
        }
      }
    }

    stage('Deploy Production (Immutable Digest)') {
      steps {
        withCredentials([string(credentialsId: 'vault-approle-token', variable: 'VAULT_TOKEN')]) {
          sh '''
            set -euo pipefail
            ./scripts/promote-bluegreen.sh "\${REGISTRY_HOST}/pulse-order:\${IMAGE_TAG}"
          '''
        }
      }
    }
  }

  post {
    always {
      sh '''
        set -euo pipefail
        docker rm -f "pulse-smoke-\${BUILD_NUMBER}" || true
        docker logout "\${REGISTRY_HOST}" || true
      '''
    }
  }
}`,
  },

  nginx: {
    vulnerable: `# /etc/nginx/conf.d/pulse-order.conf — Reverse-Proxy Blue/Green vulnérable
upstream pulse_order_backend {
    server 198.51.100.42:8881;
    server 198.51.100.43:8882 backup;
}

server {
    listen 443 ssl;
    server_name orders.pulse.internal;

    ssl_protocols SSLv3 TLSv1 TLSv1.1 TLSv1.2;
    ssl_certificate /etc/nginx/pki/orders.crt;
    ssl_certificate_key /etc/nginx/pki/orders.key;

    location / {
        proxy_set_header Host $host;
        proxy_pass http://pulse_order_backend;
    }
}`,
    hardened: `# /etc/nginx/conf.d/pulse-order.conf — Modèle Blue/Green Zero-Downtime Durci (100/100)
upstream pulse_order_active {
    server 127.0.0.1:8881 max_fails=2 fail_timeout=5s;
    server 127.0.0.1:8882 backup;
    keepalive 32;
}

server {
    listen 443 ssl http2;
    server_name orders.pulse.internal;

    server_tokens off;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_certificate /etc/nginx/pki/orders.crt;
    ssl_certificate_key /etc/nginx/pki/orders.key;

    location / {
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Request-ID $request_id;

        proxy_connect_timeout 2s;
        proxy_send_timeout 10s;
        proxy_read_timeout 10s;
        proxy_next_upstream error timeout http_502 http_503;
        proxy_next_upstream_tries 2;

        proxy_pass http://pulse_order_active;
    }
}`,
  },

  kubernetes: {
    vulnerable: `# k8s/pulse-order-deployment.yaml — Manifeste Kubernetes vulnérable à auditer
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-order
  namespace: production
spec:
  replicas: 1
  selector:
    matchLabels:
      app: pulse-order
  template:
    metadata:
      labels:
        app: pulse-order
    spec:
      containers:
        - name: pulse-order-api
          image: registry.internal:5000/pulse-order:latest
          ports:
            - containerPort: 8888
          livenessProbe:
            httpGet:
              path: /readyz
              port: 8888
          readinessProbe:
            httpGet:
              path: /readyz
              port: 8888
        - name: pulse-order-metrics
          image: registry.internal:5000/pulse-metrics:1.2.0
          ports:
            - containerPort: 9090`,
    hardened: `# k8s/pulse-order-deployment.yaml — Modèle Kubernetes Production Durci (100/100)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-order
  namespace: production
  labels:
    app.kubernetes.io/name: pulse-order
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  selector:
    matchLabels:
      app: pulse-order
  template:
    metadata:
      labels:
        app: pulse-order
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: pulse-order-api
          image: registry.internal:5000/pulse-order:1.8.4@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
          ports:
            - name: http
              containerPort: 8888
          securityContext:
            runAsNonRoot: true
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop:
                - ALL
          resources:
            requests:
              cpu: "150m"
              memory: "192Mi"
            limits:
              cpu: "500m"
              memory: "384Mi"
          livenessProbe:
            httpGet:
              path: /livez
              port: 8888
            initialDelaySeconds: 10
            periodSeconds: 15
            timeoutSeconds: 2
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /readyz
              port: 8888
            initialDelaySeconds: 5
            periodSeconds: 5
            timeoutSeconds: 2
            failureThreshold: 2`,
  },
};

export const AUDIT_RULES_CATALOG_FR = [
  // Dockerfile (8 rules)
  {
    code: 'DOCKER-001',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'HAUTE',
    title: 'Image de base FROM flottante (:latest ou sans tag/digest SHA-256)',
    whyItFails:
      'Un tag mutable (:latest ou absence de tag) résout un binaire différent à chaque reconstruction. Une mise à jour amont silencieuse ou un empoisonnement du Registry casse la reproductibilité entre Staging et Production.',
    fix: 'Épinglez une version explicite doublée de son condensat immuable : FROM python:3.12.8-slim-bookworm@sha256:...',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch4',
    courseLabel: 'Jour 3 · Immuabilité @sha256 & SBOM',
  },
  {
    code: 'DOCKER-002',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'CRITIQUE',
    title: 'Exécution du conteneur final en root (absence de USER non-root ou USER root/0)',
    whyItFails:
      'Par défaut, l’UID 0 dans un conteneur correspond à l’UID 0 (root) du noyau Linux hôte. En cas de faille RCE ou d’évasion de conteneur, l’attaquant obtient des privilèges administrateur immédiats sur le nœud.',
    fix: 'Créez un compte dédié sans shell (UID >= 10001) et basculez avec USER 10001:10001 avant CMD/ENTRYPOINT.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch3',
    courseLabel: 'Jour 3 · Multi-Stage & Utilisateur Non-Root',
  },
  {
    code: 'DOCKER-003',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'CRITIQUE',
    title: 'Secret en clair gravé dans une instruction ENV ou ARG',
    whyItFails:
      'Toute valeur passée à ENV ou ARG reste lisible en clair par toute personne exécutant docker inspect ou docker history sur l’image publiée dans le Registry.',
    fix: 'Supprimez le secret du Dockerfile ; injectez-le à l’exécution via HashiCorp Vault AppRole, un secret orchestrateur ou BuildKit --mount=type=secret.',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch3',
    courseLabel: 'Jour 4 · Secrets & HashiCorp Vault',
  },
  {
    code: 'DOCKER-004',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'MOYENNE',
    title: 'Instruction ADD utilisée à la place de COPY explicite',
    whyItFails:
      'ADD possède un comportement implicite (téléchargement d’URLs distantes non vérifiées par checksum et décompression automatique d’archives locales exposant aux attaques Zip Slip).',
    fix: 'Remplacez ADD par COPY pour toute copie de fichiers ou répertoires applicatifs.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch3',
    courseLabel: 'Jour 3 · Hygiène Dockerfile (COPY vs ADD)',
  },
  {
    code: 'DOCKER-005',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'MOYENNE',
    title: 'Invalidation du cache de couches : COPY . . placé avant requirements.txt / pyproject.toml',
    whyItFails:
      'Copier tout l’arbre source avant le manifeste de dépendances invalide le cache Docker à chaque modification d’une seule ligne de code Python, forçant une réinstallation complète de pip en CI.',
    fix: 'Copiez uniquement requirements.txt (ou pyproject.toml), exécutez pip install --no-cache-dir, puis copiez le code applicatif.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch3',
    courseLabel: 'Jour 3 · Ordre des Couches & Cache',
  },
  {
    code: 'DOCKER-006',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'MOYENNE',
    title: 'Absence de directive HEALTHCHECK (ou d’annotation explicite de sonde K8s)',
    whyItFails:
      'Sans sonde HTTP applicative, le moteur Docker considère un processus Python bloqué en deadlock comme « Up », empêchant la détection d’instance zombie hors Kubernetes.',
    fix: 'Ajoutez HEALTHCHECK --interval=15s --timeout=3s CMD ["python", "-c", "...urlopen(\'http://127.0.0.1:8888/livez\')"].',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch4',
    courseLabel: 'Jour 5 · Sondes /livez vs /readyz',
  },
  {
    code: 'DOCKER-007',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'MOYENNE',
    title: 'Exécution de pip install sans l’option --no-cache-dir',
    whyItFails:
      'Conserver le cache HTTP/wheels de pip dans ~/.cache/pip alourdit inutilement la couche OverlayFS de dizaines ou centaines de mégaoctets jamais réutilisés au runtime.',
    fix: 'Ajoutez systématiquement --no-cache-dir à vos commandes pip install (ou ENV PIP_NO_CACHE_DIR=1).',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch3',
    courseLabel: 'Jour 3 · Sobriété des Images OCI',
  },
  {
    code: 'DOCKER-008',
    artifact: 'dockerfile',
    artifactLabel: 'Dockerfile',
    severity: 'MOYENNE',
    title: 'apt-get install sans --no-install-recommends ou sans purge /var/lib/apt/lists/*',
    whyItFails:
      'APT installe par défaut des paquets suggérés élargissant la surface CVE Trivy, et laisser /var/lib/apt/lists/* fige définitivement 30 à 50 Mo d’index dans la couche.',
    fix: 'Chaînez dans le même RUN : apt-get update && apt-get install -y --no-install-recommends <pkg> && rm -rf /var/lib/apt/lists/*.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch3',
    courseLabel: 'Jour 3 · Surface d’Attaque & Couches APT',
  },

  // Pipeline CI/CD (7 rules)
  {
    code: 'PIPE-001',
    artifact: 'pipeline',
    artifactLabel: 'Pipeline CI/CD',
    severity: 'HAUTE',
    title: 'Absence de garde-fou temporel (timeout / timeout-minutes)',
    whyItFails:
      'Un appel réseau bloqué ou une invite interactive fige indéfiniment l’exécuteur CI, saturant le pool d’agents et bloquant toute la file de livraison.',
    fix: 'Déclarez options { timeout(time: 15, unit: \'MINUTES\') } (Jenkins), timeout-minutes: 15 (GitHub) ou timeout: 15m (GitLab).',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch2',
    courseLabel: 'Jour 4 · Garde-fous Jenkinsfile',
  },
  {
    code: 'PIPE-002',
    artifact: 'pipeline',
    artifactLabel: 'Pipeline CI/CD',
    severity: 'HAUTE',
    title: 'Publication de port docker run sur 0.0.0.0 (-p 8888:8888) sur l’agent CI',
    whyItFails:
      'Publier -p 8888:8888 ouvre un port écoute réseau sur toutes les interfaces de l’agent CI (contourne même UFW via iptables Docker) et provoque des collisions entre builds parallèles.',
    fix: 'Liez strictement le conteneur éphémère de test sur l’interface loopback : -p 127.0.0.1:18888:8888.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch5',
    courseLabel: 'Jour 3 · Isolation Réseau Loopback',
  },
  {
    code: 'PIPE-003',
    artifact: 'pipeline',
    artifactLabel: 'Pipeline CI/CD',
    severity: 'CRITIQUE',
    title: 'Secret, mot de passe ou jeton API codé en dur dans le pipeline',
    whyItFails:
      'Tout secret commité dans Jenkinsfile ou .yml reste gravé à vie dans l’historique Git (.git/objects) et s’expose à tous les lecteurs du dépôt et des journaux CI.',
    fix: 'Injectez un jeton éphémère via HashiCorp Vault AppRole, withCredentials([...]) ou secrets.* avec docker login --password-stdin.',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch3',
    courseLabel: 'Jour 4 · HashiCorp Vault AppRole',
  },
  {
    code: 'PIPE-004',
    artifact: 'pipeline',
    artifactLabel: 'Pipeline CI/CD',
    severity: 'MOYENNE',
    title: 'Bloc shell exécuté sans mode strict fail-fast (set -euo pipefail)',
    whyItFails:
      'Sans set -euo pipefail, une variable vide ou une commande en échec au milieu d’un pipe (cmd | tee) est ignorée et l’étape CI termine au vert (code 0 trompeur).',
    fix: 'Commencez chaque bloc shell multi-lignes par set -euo pipefail.',
    dayId: 'addendum',
    tab: 'add-shell',
    anchorId: 'add-shell-intro',
    courseLabel: 'Addendum Bash · Mode Strict POSIX/Bash',
  },
  {
    code: 'PIPE-005',
    artifact: 'pipeline',
    artifactLabel: 'Pipeline CI/CD',
    severity: 'MOYENNE',
    title: 'Absence de bloc de nettoyage garanti (post / always / if: always())',
    whyItFails:
      'Si un smoke test échoue, les conteneurs éphémères et sessions docker login restent actifs sur le runner CI, polluant les builds suivants et exposant les credentials.',
    fix: 'Ajoutez post { always { docker rm -f ... || true; docker logout ... || true } } (ou if: always()).',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch2',
    courseLabel: 'Jour 4 · Cycle de Vie & Bloc post/always',
  },
  {
    code: 'PIPE-006',
    artifact: 'pipeline',
    artifactLabel: 'Pipeline CI/CD',
    severity: 'HAUTE',
    title: 'Exécution de docker build dans une étape Deploy / Production',
    whyItFails:
      'Reconstruire une image au moment du déploiement viole le principe « Build Once, Promote Everywhere » : le binaire livré en production n’est plus celui validé par Pytest et Trivy.',
    fix: 'Construisez et signez l’artefact une seule fois en phase Build, puis promouvez exactement son digest immuable en Production.',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch7-gitops-promotion',
    courseLabel: 'Jour 4 · Promotion d’Artefact Immuable',
  },
  {
    code: 'PIPE-007',
    artifact: 'pipeline',
    artifactLabel: 'Pipeline CI/CD',
    severity: 'MOYENNE',
    title: 'Absence de porte qualité / sécurité automatisée (pytest, ruff, bandit ou trivy)',
    whyItFails:
      'Un pipeline qui empaquette et déploie sans analyse statique AST, SAST, tests automatisés ni scan CVE livre directement les régressions et vulnérabilités en production.',
    fix: 'Intégrez les portes bloquantes ruff check, bandit -r, pytest --cov-branch et trivy image --exit-code 1 avant publication.',
    dayId: 'day-02',
    tab: 'theory',
    anchorId: 'ci-ch6',
    courseLabel: 'Jour 2 · Portes Qualité & Sécurité Shift-Left',
  },

  // Nginx Reverse-Proxy (6 rules)
  {
    code: 'NGINX-001',
    artifact: 'nginx',
    artifactLabel: 'Nginx Blue/Green',
    severity: 'HAUTE',
    title: 'Serveur upstream pointant vers une IP publique externe au lieu du loopback / réseau privé',
    whyItFails:
      'Router un upstream Blue/Green vers une IP publique expose le trafic interne non chiffré hors de l’hôte/VLAN privé, ajoute de la latence WAN et contourne l’isolation périmétrique.',
    fix: 'Ciblez les piles locales 127.0.0.1:8881 (Blue) et 127.0.0.1:8882 (Green) ou un sous-réseau interne privé RFC1918.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch3',
    courseLabel: 'Jour 5 · Bascule Atomique Nginx (:8881/:8882)',
  },
  {
    code: 'NGINX-002',
    artifact: 'nginx',
    artifactLabel: 'Nginx Blue/Green',
    severity: 'HAUTE',
    title: 'Directive proxy_pass sans bornes proxy_connect_timeout et proxy_read_timeout',
    whyItFails:
      'Le timeout par défaut de Nginx (60s) retient les workers ouverts lorsqu’un backend Tornado se fige, provoquant un épuisement en cascade des descripteurs de fichiers (502/504 globaux).',
    fix: 'Définissez explicitement proxy_connect_timeout 2s; et proxy_read_timeout 10s; dans le bloc location.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch3',
    courseLabel: 'Jour 5 · Timeouts Reverse-Proxy',
  },
  {
    code: 'NGINX-003',
    artifact: 'nginx',
    artifactLabel: 'Nginx Blue/Green',
    severity: 'MOYENNE',
    title: 'Absence de directive de résilience proxy_next_upstream',
    whyItFails:
      'Sans politique explicite proxy_next_upstream, une erreur transitoire de connexion pendant un basculement Blue/Green remonte directement au client au lieu d’être réessayée sur l’instance saine.',
    fix: 'Ajoutez proxy_next_upstream error timeout http_502 http_503; avec proxy_next_upstream_tries 2;.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch3',
    courseLabel: 'Jour 5 · Résilience Upstream Zero-Downtime',
  },
  {
    code: 'NGINX-004',
    artifact: 'nginx',
    artifactLabel: 'Nginx Blue/Green',
    severity: 'MOYENNE',
    title: 'Absence de propagation des en-têtes X-Request-ID ou X-Forwarded-For',
    whyItFails:
      'Sans X-Forwarded-For et X-Request-ID, l’application Tornado ne voit que l’IP 127.0.0.1 du proxy et il devient impossible de corréler une erreur client entre les logs Nginx et Python.',
    fix: 'Propagez proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; et proxy_set_header X-Request-ID $request_id;.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch5',
    courseLabel: 'Jour 5 · Observabilité & Corrélation Logs',
  },
  {
    code: 'NGINX-005',
    artifact: 'nginx',
    artifactLabel: 'Nginx Blue/Green',
    severity: 'MOYENNE',
    title: 'Absence de directive server_tokens off;',
    whyItFails:
      'Nginx divulgue par défaut son numéro de version exact dans l’en-tête HTTP Server et sur les pages d’erreur 4xx/5xx, facilitant le ciblage automatisé de CVE connues.',
    fix: 'Ajoutez server_tokens off; dans le contexte http ou server.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch6',
    courseLabel: 'Jour 5 · Durcissement Serveur & TLS',
  },
  {
    code: 'NGINX-006',
    artifact: 'nginx',
    artifactLabel: 'Nginx Blue/Green',
    severity: 'HAUTE',
    title: 'Protocoles cryptographiques obsolètes activés (SSLv3, TLSv1 ou TLSv1.1)',
    whyItFails:
      'SSLv3 (POODLE) et TLS 1.0/1.1 (BEAST, suites CBC faibles) sont cassés cryptographiquement et entraînent un échec immédiat aux audits de conformité PCI-DSS / ANSSI.',
    fix: 'Restreignez strictement la négociation à : ssl_protocols TLSv1.2 TLSv1.3;',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch6',
    courseLabel: 'Jour 5 · PKI Interne & TLS 1.2 / 1.3',
  },

  // Kubernetes Deployment YAML (7 rules)
  {
    code: 'K8S-001',
    artifact: 'kubernetes',
    artifactLabel: 'Kubernetes YAML',
    severity: 'HAUTE',
    title: 'Champ image: utilisant :latest ou dépourvu de version/digest explicite',
    whyItFails:
      'Avec :latest, un redémarrage de Pod lors d’une éviction de nœud peut tirer une version différente de celle des autres réplicas du même Deployment, créant un cluster hétérogène imprévisible.',
    fix: 'Figez la version et le condensat SHA-256 : image: registry.internal:5000/pulse-order:1.8.4@sha256:...',
    dayId: 'addendum',
    tab: 'add-k8s',
    anchorId: 'add-k8s-intro',
    courseLabel: 'Addendum Kubernetes · Déploiements Déclaratifs',
  },
  {
    code: 'K8S-002',
    artifact: 'kubernetes',
    artifactLabel: 'Kubernetes YAML',
    severity: 'CRITIQUE',
    title: 'Absence de sonde readinessProbe sur un conteneur du Deployment',
    whyItFails:
      'Sans readinessProbe, kube-proxy injecte du trafic client réel vers le Pod dès la création du conteneur, avant même que Tornado ait ouvert son socket HTTP (rafale d’erreurs 502 au rollout).',
    fix: 'Déclarez une readinessProbe httpGet sur /readyz avec periodSeconds: 5 et failureThreshold: 2.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch4',
    courseLabel: 'Jour 5 · Sonde Readiness (/readyz)',
  },
  {
    code: 'K8S-003',
    artifact: 'kubernetes',
    artifactLabel: 'Kubernetes YAML',
    severity: 'MOYENNE',
    title: 'Absence de sonde livenessProbe sur un conteneur du Deployment',
    whyItFails:
      'Un processus bloqué en boucle d’événements figée (deadlock) sans quitter (PID vivant) ne sera jamais redémarré automatiquement par kubelet.',
    fix: 'Déclarez une livenessProbe httpGet dédiée sur /livez vérifiant uniquement la boucle interne du processus.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch4',
    courseLabel: 'Jour 5 · Sonde Liveness (/livez)',
  },
  {
    code: 'K8S-004',
    artifact: 'kubernetes',
    artifactLabel: 'Kubernetes YAML',
    severity: 'HAUTE',
    title: 'livenessProbe et readinessProbe couplées sur le même endpoint /readyz',
    whyItFails:
      'Si PostgreSQL ou Redis ralentit 5 secondes, /readyz renvoie 503 : au lieu de simplement sortir le Pod du Service, kubelet tue et redémarre tous les Pods en boucle (CrashLoopBackOff généralisé).',
    fix: 'Séparez strictement livenessProbe (path: /livez, léger sans DB) et readinessProbe (path: /readyz, testant les dépendances).',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch4',
    courseLabel: 'Jour 5 · Anti-CrashLoop (/livez vs /readyz)',
  },
  {
    code: 'K8S-005',
    artifact: 'kubernetes',
    artifactLabel: 'Kubernetes YAML',
    severity: 'HAUTE',
    title: 'Absence de quotas matériels resources (requests et limits CPU/Mémoire)',
    whyItFails:
      'Sans requests, le scheduler K8s place les Pods à l’aveugle ; sans limits mémoire, une fuite RAM d’un seul Pod déclenche l’OOM-Killer du noyau Linux sur tout le nœud.',
    fix: 'Définissez systématiquement resources.requests et resources.limits (cpu et memory) sur chaque conteneur.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch5',
    courseLabel: 'Jour 3 · Quotas Noyau cgroups v2 & OOM',
  },
  {
    code: 'K8S-006',
    artifact: 'kubernetes',
    artifactLabel: 'Kubernetes YAML',
    severity: 'CRITIQUE',
    title: 'Absence de securityContext durci (runAsNonRoot: true & allowPrivilegeEscalation: false)',
    whyItFails:
      'Sans securityContext explicite, un conteneur mal construit peut démarrer en root ou acquérir des privilèges supplémentaires via des binaires setuid sur le nœud Kubernetes.',
    fix: 'Imposez securityContext: { runAsNonRoot: true, allowPrivilegeEscalation: false, capabilities: { drop: ["ALL"] } }.',
    dayId: 'addendum',
    tab: 'add-k8s',
    anchorId: 'add-k8s-intro',
    courseLabel: 'Addendum Kubernetes · Durcissement Pod Security',
  },
  {
    code: 'K8S-007',
    artifact: 'kubernetes',
    artifactLabel: 'Kubernetes YAML',
    severity: 'MOYENNE',
    title: 'Déploiement à instance unique (replicas: 1 — Single Point of Failure)',
    whyItFails:
      'Avec un seul réplica, tout drainage de nœud (kubectl drain), mise à jour noyau ou crash imprévu coupe le trafic tant que le Pod de remplacement n’est pas Ready.',
    fix: 'Configurez au minimum replicas: 2 (ou 3 en production) avec RollingUpdate maxUnavailable: 0.',
    dayId: 'addendum',
    tab: 'add-k8s',
    anchorId: 'add-k8s-intro',
    courseLabel: 'Addendum Kubernetes · Haute Disponibilité & Rollout',
  },
];

const RULES_BY_CODE = Object.fromEntries(AUDIT_RULES_CATALOG_FR.map((r) => [r.code, r]));

const SEVERITY_WEIGHTS = {
  CRITIQUE: 20,
  HAUTE: 12,
  MOYENNE: 6,
};

const SEVERITY_ORDER = {
  CRITIQUE: 0,
  HAUTE: 1,
  MOYENNE: 2,
};

const SEVERITY_STYLE = {
  CRITIQUE: {
    badgeCls:
      'border-[var(--danger-fg)] bg-[var(--danger-subtle)] text-[var(--danger-fg)]',
    borderLeftCls: 'border-l-[var(--danger-fg)]',
    gutterCls: 'text-[var(--danger-fg)] font-bold',
  },
  HAUTE: {
    badgeCls:
      'border-[var(--danger-fg)] bg-[var(--bg-canvas)] text-[var(--danger-fg)]',
    borderLeftCls: 'border-l-[var(--danger-fg)]',
    gutterCls: 'text-[var(--danger-fg)] font-semibold',
  },
  MOYENNE: {
    badgeCls:
      'border-[var(--warn-fg)] bg-[var(--warn-subtle)] text-[var(--warn-fg)]',
    borderLeftCls: 'border-l-[var(--warn-fg)]',
    gutterCls: 'text-[var(--warn-fg)] font-semibold',
  },
};

function makeFinding(code, lineNumber, lines, detailNote = '') {
  const rule = RULES_BY_CODE[code];
  const safeLine = Math.max(1, Math.min(lines.length || 1, lineNumber || 1));
  const rawSnippet = (lines[safeLine - 1] || '').trim();
  return {
    ...rule,
    line: safeLine,
    snippet: rawSnippet,
    detailNote,
  };
}

function isUntaggedOrLatestImage(imageRef) {
  const cleaned = String(imageRef || '').trim().replace(/^['"]|['"]$/g, '');
  if (!cleaned) return true;
  if (cleaned.toLowerCase() === 'scratch') return false;
  // Variable interpolation like ${REGISTRY}/app:${TAG} counts as explicitly parameterized
  const hasDigest = /@sha256:[a-f0-9]{16,}/i.test(cleaned);
  const withoutDigest = cleaned.split('@')[0];
  const lastSlashIdx = withoutDigest.lastIndexOf('/');
  const lastSegment = lastSlashIdx >= 0 ? withoutDigest.slice(lastSlashIdx + 1) : withoutDigest;
  const colonIdx = lastSegment.indexOf(':');
  if (colonIdx === -1) {
    return !hasDigest;
  }
  const tag = lastSegment.slice(colonIdx + 1).trim();
  if (!tag) return !hasDigest;
  if (tag.toLowerCase() === 'latest' && !hasDigest) return true;
  return false;
}

const NON_SECRET_META_KEY_SUFFIX_RE =
  /(?:Variable|File|Path|Name|Id|Ref|Ttl|Timeout|Expiry|Seconds|Minutes|Count|Limit|Max|Min|Url|Uri|Addr|Host|Port|Endpoint|Header|Mount|Prefix|Policy|Role|Engine)s?$/i;

function stripUnquotedComment(line, { allowHash = true, allowDoubleSlash = false } = {}) {
  const s = String(line || '');
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const prev = i > 0 ? s[i - 1] : '';

    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      continue;
    }

    if (!inSingle && !inDouble) {
      if (allowHash && ch === '#' && (i === 0 || /\s/.test(prev))) {
        return s.slice(0, i);
      }
      if (allowDoubleSlash && ch === '/' && s[i + 1] === '/' && prev !== ':') {
        return s.slice(0, i);
      }
    }
  }

  return s;
}

function parseDockerfileInstructions(lines) {
  const instructions = [];
  let current = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNum = idx + 1;
    const raw = lines[idx];
    const trimmedRaw = raw.trim();

    if (!trimmedRaw) {
      if (current && !current.continues) {
        instructions.push(current);
        current = null;
      }
      continue;
    }

    if (trimmedRaw.startsWith('#')) {
      continue;
    }

    const trimmed = stripUnquotedComment(trimmedRaw, {
      allowHash: true,
      allowDoubleSlash: false,
    }).trim();

    if (!trimmed) {
      continue;
    }

    const withoutInlineContinuation = trimmed.replace(/\\\s*$/, '').trim();
    const continues = /\\\s*$/.test(trimmed);

    if (!current) {
      current = {
        startLine: lineNum,
        endLine: lineNum,
        text: withoutInlineContinuation,
        continues,
        physicalLines: [{ lineNum, text: trimmed }],
      };
    } else {
      current.endLine = lineNum;
      current.text = `${current.text} ${withoutInlineContinuation}`.trim();
      current.continues = continues;
      current.physicalLines.push({ lineNum, text: trimmed });
    }

    if (!current.continues) {
      instructions.push(current);
      current = null;
    }
  }

  if (current) {
    instructions.push(current);
  }

  return instructions;
}

function findPhysicalLineInInstruction(inst, regex) {
  for (const item of inst.physicalLines) {
    if (regex.test(item.text)) {
      return item.lineNum;
    }
  }
  return inst.startLine;
}

function analyzeDockerfile(text) {
  const lines = String(text || '').split('\n');
  const instructions = parseDockerfileInstructions(lines);
  const findingsByCode = new Map();

  const record = (code, lineNum, note = '') => {
    if (!findingsByCode.has(code)) {
      findingsByCode.set(code, makeFinding(code, lineNum, lines, note));
    }
  };

  if (instructions.length === 0) {
    return [];
  }

  const knownStages = new Set();
  const stages = [];
  let currentStage = null;
  let globalPipNoCacheEnv = false;
  let hasHealthcheck = false;
  let lastCmdOrEntrypointLine = lines.length;

  // Check explicit K8s probe comment note
  const hasK8sProbeComment = lines.some((l) =>
    /^\s*#.*\b(k8s|kubernetes)\b.*\b(probe|readiness|liveness)\b/i.test(l)
  );

  for (const inst of instructions) {
    const tokens = inst.text.split(/\s+/);
    const keyword = (tokens[0] || '').toUpperCase();

    if (keyword === 'FROM') {
      let idx = 1;
      while (idx < tokens.length && tokens[idx].startsWith('--')) {
        idx++;
      }
      const imageRef = tokens[idx] || '';
      const imageKey = imageRef.toLowerCase();

      if (!knownStages.has(imageKey) && isUntaggedOrLatestImage(imageRef)) {
        record('DOCKER-001', inst.startLine, `Image non verrouillée : ${imageRef || 'FROM vide'}`);
      }

      const asMatch = inst.text.match(/\bAS\s+([A-Za-z0-9._-]+)/i);
      const stageAlias = asMatch ? asMatch[1].toLowerCase() : null;
      if (stageAlias) {
        knownStages.add(stageAlias);
      }

      currentStage = {
        fromLine: inst.startLine,
        alias: stageAlias,
        instructions: [inst],
        users: [],
      };
      stages.push(currentStage);
      continue;
    }

    if (!currentStage) {
      currentStage = {
        fromLine: 1,
        alias: null,
        instructions: [],
        users: [],
      };
      stages.push(currentStage);
    }

    currentStage.instructions.push(inst);

    if (keyword === 'USER') {
      const userVal = (tokens[1] || '').trim();
      currentStage.users.push({ user: userVal, line: inst.startLine });
    }

    if (keyword === 'ENV' || keyword === 'ARG') {
      const body = inst.text.slice(keyword.length).trim();
      if (/PIP_NO_CACHE_DIR\s*(?:=|\s+)\s*['"]?(?:1|true|yes)['"]?/i.test(body)) {
        globalPipNoCacheEnv = true;
      }

      const secretAssignRegex =
        /\b([A-Za-z0-9_]*(?:PASSWORD|PASSWD|SECRET|TOKEN|API_KEY|APIKEY|PRIVATE_KEY)[A-Za-z0-9_]*)\s*(?:=|\s+)\s*(['"][^'"]+['"]|[^\s$][^\s]*)/i;
      const secretMatch = body.match(secretAssignRegex);
      if (secretMatch) {
        const keyName = secretMatch[1];
        const isMetaKeyName = NON_SECRET_META_KEY_SUFFIX_RE.test(keyName);
        const rawVal = secretMatch[2].replace(/^['"]|['"]$/g, '').trim();
        if (!isMetaKeyName && rawVal && !rawVal.startsWith('$')) {
          const hitLine = findPhysicalLineInInstruction(inst, new RegExp(keyName, 'i'));
          record('DOCKER-003', hitLine, `Clé sensible exposée dans l'image : ${keyName}`);
        }
      }
    }

    if (keyword === 'ADD') {
      const args = tokens.slice(1).filter((t) => !t.startsWith('--'));
      const sources = args.slice(0, Math.max(1, args.length - 1));
      const isLocalTarArchive =
        sources.length > 0 &&
        sources.every(
          (src) =>
            !/^https?:\/\//i.test(src) &&
            /\.(?:tar|tar\.gz|tgz|tar\.bz2|tbz2|tar\.xz|txz)$/i.test(src)
        );
      if (!isLocalTarArchive) {
        record('DOCKER-004', inst.startLine);
      }
    }

    if (keyword === 'HEALTHCHECK') {
      if (!/^HEALTHCHECK\s+NONE\b/i.test(inst.text)) {
        hasHealthcheck = true;
      }
    }

    if (keyword === 'CMD' || keyword === 'ENTRYPOINT') {
      lastCmdOrEntrypointLine = inst.startLine;
    }

    if (keyword === 'RUN') {
      if (/\bpip3?\s+install\b/.test(inst.text)) {
        if (!globalPipNoCacheEnv && !/--no-cache-dir\b/.test(inst.text)) {
          const pipLine = findPhysicalLineInInstruction(inst, /\bpip3?\s+install\b/);
          record('DOCKER-007', pipLine);
        }
      }

      if (/\bapt(?:-get)?\s+install\b/.test(inst.text)) {
        const hasNoRecommends = /--no-install-recommends\b/.test(inst.text);
        const hasListsCleanup = /\/var\/lib\/apt\/lists/.test(inst.text);
        if (!hasNoRecommends || !hasListsCleanup) {
          const aptLine = findPhysicalLineInInstruction(inst, /\bapt(?:-get)?\s+install\b/);
          record('DOCKER-008', aptLine);
        }
      }
    }
  }

  // DOCKER-002: Final stage must end with a non-root USER
  const finalStage = stages[stages.length - 1];
  if (finalStage) {
    if (finalStage.users.length === 0) {
      record(
        'DOCKER-002',
        finalStage.fromLine,
        'Aucune instruction USER non-root déclarée dans le stage final'
      );
    } else {
      const lastUser = finalStage.users[finalStage.users.length - 1];
      const primaryUser = lastUser.user.split(':')[0].trim().toLowerCase();
      if (!primaryUser || primaryUser === 'root' || primaryUser === '0') {
        record('DOCKER-002', lastUser.line, `Utilisateur privilégié actif : USER ${lastUser.user}`);
      }
    }
  }

  // DOCKER-005: COPY/ADD . . before dependency manifests / pip install within a stage
  for (const stage of stages) {
    let depManifestCopied = false;
    let broadCopyLine = null;

    for (const inst of stage.instructions) {
      const kw = (inst.text.split(/\s+/)[0] || '').toUpperCase();
      if (kw === 'COPY' || kw === 'ADD') {
        const isFromStage = /--from=/i.test(inst.text);
        if (isFromStage) continue;

        const isDepManifest =
          /\b(requirements[^\s]*\.txt|pyproject\.toml|poetry\.lock|uv\.lock|Pipfile(?:\.lock)?)\b/i.test(
            inst.text
          );
        const isBroadContext = /^(?:COPY|ADD)\s+(?:--[^\s]+\s+)*\.(?:\/)?\s+/i.test(inst.text);

        if (isBroadContext && !depManifestCopied && broadCopyLine === null) {
          broadCopyLine = inst.startLine;
        } else if (isDepManifest) {
          if (broadCopyLine !== null) {
            record('DOCKER-005', broadCopyLine);
          }
          depManifestCopied = true;
        }
      } else if (kw === 'RUN' && /\bpip3?\s+install\b/.test(inst.text)) {
        if (broadCopyLine !== null && !depManifestCopied) {
          record('DOCKER-005', broadCopyLine);
        }
      }
    }
  }

  // DOCKER-006: Missing HEALTHCHECK
  if (!hasHealthcheck && !hasK8sProbeComment) {
    record('DOCKER-006', lastCmdOrEntrypointLine);
  }

  return Array.from(findingsByCode.values());
}

function isPrivateOrLoopbackHost(host) {
  const h = String(host || '').trim().toLowerCase();
  if (!h) return true;
  if (h === 'localhost' || h.startsWith('unix:')) return true;

  // IPv6 loopback
  if (h === '[::1]' || h === '::1') return true;

  // Check IPv4
  const ipv4Match = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b, c, d] = ipv4Match.slice(1).map(Number);
    if ([a, b, c, d].some((n) => n > 255)) return false;
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 10) return true; // 10.0.0.0/8 private
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
    return false; // Public IPv4 or 0.0.0.0
  }

  // Internal service / docker / k8s DNS names allowed; flag obvious public internet domains
  if (/\.(?:com|net|org|io|cloud|dev|app|fr)$/i.test(h) && !/\.internal$/i.test(h)) {
    return false;
  }

  return true;
}

function analyzePipeline(text) {
  const lines = String(text || '').split('\n');
  const findingsByCode = new Map();

  const record = (code, lineNum, note = '') => {
    if (!findingsByCode.has(code)) {
      findingsByCode.set(code, makeFinding(code, lineNum, lines, note));
    }
  };

  const activeLines = [];
  let inBlockComment = false;
  for (let i = 0; i < lines.length; i++) {
    let working = lines[i];

    if (inBlockComment) {
      const endIdx = working.indexOf('*/');
      if (endIdx === -1) {
        continue;
      }
      working = working.slice(endIdx + 2);
      inBlockComment = false;
    }

    while (true) {
      const startIdx = working.indexOf('/*');
      if (startIdx === -1) break;
      const endIdx = working.indexOf('*/', startIdx + 2);
      if (endIdx === -1) {
        working = working.slice(0, startIdx);
        inBlockComment = true;
        break;
      }
      working = `${working.slice(0, startIdx)} ${working.slice(endIdx + 2)}`;
    }

    const stripped = stripUnquotedComment(working, {
      allowHash: true,
      allowDoubleSlash: true,
    });
    const trimmed = stripped.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) {
      continue;
    }
    activeLines.push({ lineNum: i + 1, text: stripped, trimmed });
  }

  if (activeLines.length === 0) {
    return [];
  }

  const firstActiveLine = activeLines[0].lineNum;
  let hasTimeout = false;
  let hasStrictBash = false;
  let firstShellLine = null;
  let hasCleanupBlock = false;
  let hasQualityOrSecurityGate = false;

  // Stage tracking for Groovy Jenkinsfile & YAML jobs
  let braceDepth = 0;
  let activeGroovyDeployDepth = null;
  let pendingGroovyDeployStage = false;
  let activeYamlJobIsDeploy = false;
  let activeYamlJobIndent = -1;

  for (const item of activeLines) {
    const { lineNum, text: rawLine, trimmed } = item;
    const indent = rawLine.match(/^\s*/)[0].length;

    // PIPE-001: timeout detection
    if (
      /\btimeout\s*\(/.test(trimmed) ||
      /\btimeout-minutes\s*:/.test(trimmed) ||
      /^\s*timeout\s*:\s*\S+/.test(trimmed)
    ) {
      hasTimeout = true;
    }

    // PIPE-004: shell usage & set -euo pipefail
    if (
      firstShellLine === null &&
      (/\bsh\s+['"(]/.test(trimmed) ||
        /^run\s*:/.test(trimmed) ||
        /^script\s*:/.test(trimmed) ||
        /^before_script\s*:/.test(trimmed))
    ) {
      firstShellLine = lineNum;
    }
    if (
      /\bset\s+(?:-[A-Za-z]*e[A-Za-z]*u[A-Za-z]*o\s+pipefail|-[A-Za-z]*e[A-Za-z]*\s+-[A-Za-z]*u[A-Za-z]*\s+-o\s+pipefail|-eu\s+-o\s+pipefail)\b/.test(
        trimmed
      ) ||
      /\bbash\s+-[A-Za-z]*e[A-Za-z]*u[A-Za-z]*o\s+pipefail\b/.test(trimmed)
    ) {
      hasStrictBash = true;
    }

    // PIPE-005: guaranteed cleanup
    if (
      /^\s*post\s*\{/.test(rawLine) ||
      /^\s*always\s*\{/.test(rawLine) ||
      /\bif\s*:\s*(?:\$\{\{\s*)?always\(\)/.test(trimmed) ||
      /^\s*after_script\s*:/.test(rawLine) ||
      /^\s*when\s*:\s*['"]?always['"]?\b/.test(trimmed) ||
      /\btrap\s+['"]?[^'"]+['"]?\s+EXIT\b/.test(trimmed)
    ) {
      hasCleanupBlock = true;
    }

    // PIPE-007: test/lint/security gate
    if (/\b(?:pytest|ruff|bandit|trivy)\b/.test(trimmed)) {
      hasQualityOrSecurityGate = true;
    }

    // PIPE-002: docker run publishing non-loopback port
    if (/\bdocker\s+run\b/.test(trimmed)) {
      const publishMatches = [
        ...trimmed.matchAll(/(?:^|\s)(?:-p|--publish)(?:=|\s+)['"]?([^'"\s]+)['"]?/g),
      ];
      for (const m of publishMatches) {
        const mapping = m[1];
        if (!mapping.startsWith('127.0.0.1:') && !mapping.startsWith('localhost:')) {
          record('PIPE-002', lineNum, `Port exposé sur toutes les interfaces : -p ${mapping}`);
        }
      }
    }

    // PIPE-003: hardcoded secret/token literal
    if (
      !/\b(?:withCredentials|credentials\s*\(|usernamePassword\s*\(|passwordVariable|usernameVariable|credentialsId|secretKeyRef|valueFrom)\b/.test(
        trimmed
      )
    ) {
      const secretMatch = trimmed.match(
        /\b([A-Za-z0-9_]*(?:PASSWORD|PASSWD|TOKEN|SECRET|API_KEY|APIKEY|PRIVATE_KEY)(?:_[A-Za-z0-9_]+)?)\s*[:=]\s*(['"][^'"]+['"]|[^\s,#]+)/i
      );
      if (secretMatch) {
        const keyName = secretMatch[1];
        const isMetaKeyName = NON_SECRET_META_KEY_SUFFIX_RE.test(keyName);
        const val = secretMatch[2].replace(/^['"]|['"]$/g, '').trim();
        const isDynamicRef =
          !val ||
          val.startsWith('$') ||
          val.includes('${') ||
          val.includes('${{') ||
          /^credentials\s*\(/i.test(val) ||
          /^secrets\./i.test(val) ||
          /^vault\b/i.test(val) ||
          /^env\./i.test(val);

        if (!isMetaKeyName && !isDynamicRef) {
          record('PIPE-003', lineNum, `Valeur littérale détectée pour ${keyName}`);
        }
      }
    }

    // Track Groovy stage('...')
    const groovyStageMatch = trimmed.match(/\bstage\s*\(\s*['"]([^'"]+)['"]\s*\)/);
    if (groovyStageMatch) {
      const stageName = groovyStageMatch[1];
      const isDeployStage = /\b(?:deploy|deployment|prod|production|livraison|release)\b/i.test(
        stageName
      );
      if (isDeployStage) {
        pendingGroovyDeployStage = true;
      }
    }

    const openBraces = (trimmed.match(/\{/g) || []).length;
    const closeBraces = (trimmed.match(/\}/g) || []).length;
    if (pendingGroovyDeployStage && openBraces > 0) {
      activeGroovyDeployDepth = braceDepth + 1;
      pendingGroovyDeployStage = false;
    }
    braceDepth += openBraces - closeBraces;
    if (activeGroovyDeployDepth !== null && braceDepth < activeGroovyDeployDepth) {
      activeGroovyDeployDepth = null;
    }

    // Track YAML job headers (GitLab CI / GitHub Actions)
    const yamlHeaderMatch = rawLine.match(/^(\s*)([A-Za-z0-9_-]+)\s*:\s*$/);
    if (yamlHeaderMatch && indent <= 4) {
      const headerKey = yamlHeaderMatch[2];
      const structuralKeys = new Set([
        'jobs',
        'steps',
        'stages',
        'variables',
        'env',
        'environment',
        'workflow',
        'on',
        'defaults',
      ]);
      if (!structuralKeys.has(headerKey)) {
        activeYamlJobIndent = indent;
        activeYamlJobIsDeploy = /(?:deploy|prod|production|livraison|release)/i.test(headerKey);
      }
    } else if (activeYamlJobIndent >= 0 && indent > activeYamlJobIndent) {
      if (
        /^stage\s*:\s*['"]?(?:deploy|prod|production|release)['"]?/i.test(trimmed) ||
        /^name\s*:\s*['"]?.*\b(?:deploy|production|livraison)\b/i.test(trimmed)
      ) {
        activeYamlJobIsDeploy = true;
      }
    } else if (activeYamlJobIndent >= 0 && indent <= activeYamlJobIndent && !trimmed.startsWith('-')) {
      activeYamlJobIsDeploy = false;
    }

    // PIPE-006: docker build inside deploy/production stage
    if (/\bdocker(?:\s+compose)?\s+build\b/.test(trimmed)) {
      if (activeGroovyDeployDepth !== null || activeYamlJobIsDeploy) {
        record('PIPE-006', lineNum);
      }
    }
  }

  if (!hasTimeout) {
    record('PIPE-001', firstActiveLine);
  }
  if (firstShellLine !== null && !hasStrictBash) {
    record('PIPE-004', firstShellLine);
  }
  if (!hasCleanupBlock) {
    record('PIPE-005', activeLines[activeLines.length - 1].lineNum);
  }
  if (!hasQualityOrSecurityGate) {
    record('PIPE-007', firstActiveLine);
  }

  return Array.from(findingsByCode.values());
}

function analyzeNginx(text) {
  const lines = String(text || '').split('\n');
  const findingsByCode = new Map();

  const record = (code, lineNum, note = '') => {
    if (!findingsByCode.has(code)) {
      findingsByCode.set(code, makeFinding(code, lineNum, lines, note));
    }
  };

  const activeLines = [];
  for (let i = 0; i < lines.length; i++) {
    const withoutComment = lines[i].replace(/#.*$/, '').trim();
    if (!withoutComment) continue;
    activeLines.push({ lineNum: i + 1, trimmed: withoutComment });
  }

  if (activeLines.length === 0) {
    return [];
  }

  let braceDepth = 0;
  let upstreamDepth = null;
  let serverBlockLine = activeLines[0].lineNum;
  let hasHttpOrServerBlock = false;
  let hasLocationBlock = false;
  let proxyPassLine = null;
  let hasConnectTimeout = false;
  let hasReadTimeout = false;
  let hasNextUpstream = false;
  let hasXRequestId = false;
  let hasXForwardedFor = false;
  let hasServerTokensOff = false;
  let explicitServerTokensOnLine = null;

  for (const { lineNum, trimmed } of activeLines) {
    if (/^upstream\s+[A-Za-z0-9_.-]+/.test(trimmed)) {
      upstreamDepth = braceDepth + 1;
    }
    if (/^http\s*\{/.test(trimmed)) {
      hasHttpOrServerBlock = true;
    }
    if (/^server\s*\{/.test(trimmed)) {
      hasHttpOrServerBlock = true;
      serverBlockLine = lineNum;
    }
    if (/^location\s+/.test(trimmed)) {
      hasLocationBlock = true;
    }

    const opens = (trimmed.match(/\{/g) || []).length;
    const closes = (trimmed.match(/\}/g) || []).length;
    braceDepth += opens - closes;

    if (upstreamDepth !== null && braceDepth >= upstreamDepth) {
      const srvMatch = trimmed.match(/^server\s+([^\s;]+)/);
      if (srvMatch) {
        const endpoint = srvMatch[1];
        const hostPart = endpoint.startsWith('[')
          ? endpoint.slice(0, endpoint.indexOf(']') + 1)
          : endpoint.split(':')[0];
        if (!isPrivateOrLoopbackHost(hostPart)) {
          record('NGINX-001', lineNum, `Cible upstream non privée : ${endpoint}`);
        }
      }
    }

    if (upstreamDepth !== null && braceDepth < upstreamDepth) {
      upstreamDepth = null;
    }

    const proxyPassMatch = trimmed.match(/\bproxy_pass\s+https?:\/\/([^/;\s]+)/i);
    if (proxyPassMatch) {
      if (proxyPassLine === null) proxyPassLine = lineNum;
      const target = proxyPassMatch[1];
      const hostPart = target.split(':')[0];
      if (/\d+\.\d+\.\d+\.\d+/.test(hostPart) && !isPrivateOrLoopbackHost(hostPart)) {
        record('NGINX-001', lineNum, `proxy_pass direct vers IP publique : ${target}`);
      }
    }

    if (/\bproxy_connect_timeout\s+\S+/.test(trimmed)) {
      hasConnectTimeout = true;
    }
    if (/\bproxy_read_timeout\s+\S+/.test(trimmed)) {
      hasReadTimeout = true;
    }
    if (/\bproxy_next_upstream\s+(?!off\b)\S+/.test(trimmed)) {
      hasNextUpstream = true;
    }
    if (/\bproxy_set_header\s+X-Request-ID\s+\S+/i.test(trimmed)) {
      hasXRequestId = true;
    }
    if (/\bproxy_set_header\s+X-Forwarded-For\s+\S+/i.test(trimmed)) {
      hasXForwardedFor = true;
    }
    if (/\bserver_tokens\s+off\s*;/.test(trimmed)) {
      hasServerTokensOff = true;
    }
    if (/\bserver_tokens\s+on\s*;/.test(trimmed)) {
      explicitServerTokensOnLine = lineNum;
    }

    if (/\bssl_protocols\b/.test(trimmed)) {
      if (/\b(?:SSLv2|SSLv3|TLSv1\.0|TLSv1\.1|TLSv1(?!\.[23]))\b/i.test(trimmed)) {
        record('NGINX-006', lineNum);
      }
    }
  }

  const refProxyLine = proxyPassLine || serverBlockLine;
  const isFullReverseProxyBlock = hasHttpOrServerBlock || hasLocationBlock;

  if (isFullReverseProxyBlock) {
    if (!hasConnectTimeout || !hasReadTimeout) {
      record('NGINX-002', refProxyLine);
    }
    if (!hasNextUpstream) {
      record('NGINX-003', refProxyLine);
    }
    if (!hasXRequestId || !hasXForwardedFor) {
      record('NGINX-004', refProxyLine);
    }
  }

  if (explicitServerTokensOnLine !== null) {
    record('NGINX-005', explicitServerTokensOnLine);
  } else if (hasHttpOrServerBlock && !hasServerTokensOff) {
    record('NGINX-005', serverBlockLine);
  }

  return Array.from(findingsByCode.values());
}

function extractProbeHttpPath(blockLines, probeKey) {
  let probeLine = null;
  let probeIndent = -1;
  let pathValue = null;
  let pathLine = null;

  for (const item of blockLines) {
    const match = item.raw.match(/^(\s*)([A-Za-z0-9_-]+)\s*:/);
    if (probeLine === null) {
      if (match && match[2] === probeKey) {
        probeLine = item.lineNum;
        probeIndent = match[1].length;
      }
      continue;
    }

    if (item.indent <= probeIndent) {
      break;
    }

    const pathMatch = item.trimmed.match(/^path\s*:\s*['"]?([^'"#\s]+)['"]?/);
    if (pathMatch) {
      pathValue = pathMatch[1].trim();
      pathLine = item.lineNum;
    }
  }

  return {
    exists: probeLine !== null,
    probeLine,
    path: pathValue,
    pathLine: pathLine || probeLine,
  };
}

function analyzeKubernetes(text) {
  const lines = String(text || '').split('\n');
  const findingsByCode = new Map();

  const record = (code, lineNum, note = '') => {
    if (!findingsByCode.has(code)) {
      findingsByCode.set(code, makeFinding(code, lineNum, lines, note));
    }
  };

  const activeLines = [];
  for (let i = 0; i < lines.length; i++) {
    const withoutComment = lines[i].replace(/#.*$/, '');
    const trimmed = withoutComment.trim();
    if (!trimmed) continue;
    const indent = withoutComment.match(/^\s*/)[0].length;
    activeLines.push({
      lineNum: i + 1,
      raw: withoutComment,
      trimmed,
      indent,
    });
  }

  if (activeLines.length === 0) {
    return [];
  }

  // Check replicas (K8S-007) and Pod-level runAsNonRoot
  let replicasOneLine = null;
  let hasReplicasField = false;
  let specLine = activeLines[0].lineNum;
  let podLevelRunAsNonRoot = false;

  // Locate containers: block(s)
  const containers = [];
  let inContainers = false;
  let containersIndent = -1;
  let containerItemIndent = -1;
  let currentContainer = null;

  for (let idx = 0; idx < activeLines.length; idx++) {
    const item = activeLines[idx];

    if (/^spec\s*:/.test(item.trimmed) && specLine === activeLines[0].lineNum) {
      specLine = item.lineNum;
    }

    const repMatch = item.trimmed.match(/^replicas\s*:\s*(\d+)\b/);
    if (repMatch) {
      hasReplicasField = true;
      if (Number(repMatch[1]) <= 1) {
        replicasOneLine = item.lineNum;
      }
    }

    // K8S-001: check every image: field anywhere in manifest
    const imgMatch = item.trimmed.match(/^(?:-\s*)?image\s*:\s*['"]?([^'"#\s]+)['"]?/);
    if (imgMatch) {
      const imgRef = imgMatch[1];
      if (isUntaggedOrLatestImage(imgRef)) {
        record('K8S-001', item.lineNum, `Image mutable détectée : ${imgRef}`);
      }
    }

    if (/^containers\s*:\s*$/.test(item.trimmed)) {
      if (currentContainer) {
        containers.push(currentContainer);
        currentContainer = null;
      }
      inContainers = true;
      containersIndent = item.indent;
      containerItemIndent = -1;
      continue;
    }

    if (!inContainers) {
      if (/^runAsNonRoot\s*:\s*true\b/.test(item.trimmed)) {
        podLevelRunAsNonRoot = true;
      }
      continue;
    }

    // Check if we exited containers: block
    if (
      item.indent < containersIndent ||
      (item.indent === containersIndent && !item.trimmed.startsWith('-'))
    ) {
      if (currentContainer) {
        containers.push(currentContainer);
        currentContainer = null;
      }
      inContainers = false;
      if (/^runAsNonRoot\s*:\s*true\b/.test(item.trimmed)) {
        podLevelRunAsNonRoot = true;
      }
      continue;
    }

    if (item.trimmed.startsWith('-')) {
      if (containerItemIndent === -1) {
        containerItemIndent = item.indent;
      }
      if (item.indent === containerItemIndent) {
        if (currentContainer) {
          containers.push(currentContainer);
        }
        const inlineName = item.trimmed.match(/^-\s*name\s*:\s*['"]?([^'"#\s]+)['"]?/);
        currentContainer = {
          startLine: item.lineNum,
          name: inlineName ? inlineName[1] : `container-${containers.length + 1}`,
          lines: [item],
        };
        continue;
      }
    }

    if (currentContainer) {
      if (!currentContainer.name || currentContainer.name.startsWith('container-')) {
        const nameMatch = item.trimmed.match(/^name\s*:\s*['"]?([^'"#\s]+)['"]?/);
        if (nameMatch) currentContainer.name = nameMatch[1];
      }
      currentContainer.lines.push(item);
    }
  }

  if (currentContainer) {
    containers.push(currentContainer);
  }

  // Evaluate container-level rules (or document fallback if snippet has no containers: block)
  const blocksToInspect =
    containers.length > 0
      ? containers
      : [
          {
            startLine: activeLines[0].lineNum,
            name: 'default',
            lines: activeLines,
          },
        ];

  for (const cBlock of blocksToInspect) {
    const readiness = extractProbeHttpPath(cBlock.lines, 'readinessProbe');
    const liveness = extractProbeHttpPath(cBlock.lines, 'livenessProbe');

    if (!readiness.exists) {
      record('K8S-002', cBlock.startLine, `Conteneur « ${cBlock.name} » sans readinessProbe`);
    }
    if (!liveness.exists) {
      record('K8S-003', cBlock.startLine, `Conteneur « ${cBlock.name} » sans livenessProbe`);
    }
    if (readiness.exists && liveness.exists) {
      if (
        (liveness.path &&
          readiness.path &&
          liveness.path === readiness.path &&
          /ready/i.test(liveness.path)) ||
        liveness.path === '/readyz'
      ) {
        record(
          'K8S-004',
          liveness.pathLine,
          `Conteneur « ${cBlock.name} » : livenessProbe et readinessProbe pointent sur ${liveness.path}`
        );
      }
    }

    // K8S-005: resources with requests & limits
    const resourcesEntry = cBlock.lines.find((l) => /^resources\s*:/.test(l.trimmed));
    const hasRequests = cBlock.lines.some((l) => /^requests\s*:/.test(l.trimmed));
    const hasLimits = cBlock.lines.some((l) => /^limits\s*:/.test(l.trimmed));
    if (!resourcesEntry || !hasRequests || !hasLimits) {
      record(
        'K8S-005',
        resourcesEntry ? resourcesEntry.lineNum : cBlock.startLine,
        `Conteneur « ${cBlock.name} » : requests/limits incomplets ou absents`
      );
    }

    // K8S-006: securityContext with runAsNonRoot: true and allowPrivilegeEscalation: false
    const secEntry = cBlock.lines.find((l) => /^securityContext\s*:/.test(l.trimmed));
    const containerRunAsNonRoot = cBlock.lines.some((l) =>
      /^runAsNonRoot\s*:\s*true\b/.test(l.trimmed)
    );
    const noPrivEsc = cBlock.lines.some((l) =>
      /^allowPrivilegeEscalation\s*:\s*false\b/.test(l.trimmed)
    );
    if (!(podLevelRunAsNonRoot || containerRunAsNonRoot) || !noPrivEsc) {
      record(
        'K8S-006',
        secEntry ? secEntry.lineNum : cBlock.startLine,
        `Conteneur « ${cBlock.name} » : runAsNonRoot: true et allowPrivilegeEscalation: false requis`
      );
    }
  }

  // K8S-007: replicas: 1 (or missing replicas on Deployment)
  if (replicasOneLine !== null) {
    record('K8S-007', replicasOneLine);
  } else if (
    !hasReplicasField &&
    activeLines.some((l) => /^kind\s*:\s*Deployment\b/.test(l.trimmed))
  ) {
    record('K8S-007', specLine, 'Champ replicas omis (valeur implicite Kubernetes = 1)');
  }

  return Array.from(findingsByCode.values());
}

export function auditConfiguration(artifactType, content) {
  let rawFindings = [];
  if (artifactType === 'dockerfile') {
    rawFindings = analyzeDockerfile(content);
  } else if (artifactType === 'pipeline') {
    rawFindings = analyzePipeline(content);
  } else if (artifactType === 'nginx') {
    rawFindings = analyzeNginx(content);
  } else if (artifactType === 'kubernetes') {
    rawFindings = analyzeKubernetes(content);
  }

  const findings = [...rawFindings].sort((a, b) => {
    const sevDiff = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
    if (sevDiff !== 0) return sevDiff;
    return a.line - b.line;
  });

  const counts = {
    CRITIQUE: 0,
    HAUTE: 0,
    MOYENNE: 0,
  };

  let penalty = 0;
  for (const f of findings) {
    counts[f.severity] = (counts[f.severity] || 0) + 1;
    penalty += SEVERITY_WEIGHTS[f.severity] || 0;
  }

  const isBlank = String(content || '').trim().length === 0;
  const score = isBlank ? 0 : Math.max(0, 100 - penalty);

  return {
    findings,
    counts,
    totalFindings: findings.length,
    score,
    isBlank,
  };
}

function buildDefaultBuffers() {
  return {
    dockerfile: AUDIT_PRESETS_FR.dockerfile.vulnerable,
    pipeline: AUDIT_PRESETS_FR.pipeline.vulnerable,
    nginx: AUDIT_PRESETS_FR.nginx.vulnerable,
    kubernetes: AUDIT_PRESETS_FR.kubernetes.vulnerable,
  };
}

function loadAuditorState() {
  const defaults = {
    activeTab: 'dockerfile',
    buffers: buildDefaultBuffers(),
  };

  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;
    const raw = window.localStorage.getItem(CONFIG_AUDITOR_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return defaults;
    }

    const activeTab = VALID_ARTIFACT_TABS.includes(parsed.activeTab)
      ? parsed.activeTab
      : defaults.activeTab;

    const rawBuffers =
      parsed.buffers && typeof parsed.buffers === 'object' && !Array.isArray(parsed.buffers)
        ? parsed.buffers
        : {};

    const buffers = { ...defaults.buffers };
    for (const tabId of VALID_ARTIFACT_TABS) {
      if (typeof rawBuffers[tabId] === 'string' && rawBuffers[tabId].length <= 200000) {
        buffers[tabId] = rawBuffers[tabId];
      }
    }

    return { activeTab, buffers };
  } catch {
    return defaults;
  }
}

export function ConfigAuditorView({ onNavigate }) {
  const [auditorState, setAuditorState] = useState(loadAuditorState);
  const [copiedNano, setCopiedNano] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState('all');
  const [catalogQuery, setCatalogQuery] = useState('');

  const editorRef = useRef(null);
  const gutterRef = useRef(null);

  const { activeTab, buffers } = auditorState;
  const currentText = buffers[activeTab] ?? '';
  const currentMeta =
    ARTIFACT_TABS_META.find((t) => t.id === activeTab) || ARTIFACT_TABS_META[0];

  useEffect(() => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const cleanPayload = {
        activeTab: VALID_ARTIFACT_TABS.includes(activeTab) ? activeTab : 'dockerfile',
        buffers: {
          dockerfile: String(buffers.dockerfile ?? ''),
          pipeline: String(buffers.pipeline ?? ''),
          nginx: String(buffers.nginx ?? ''),
          kubernetes: String(buffers.kubernetes ?? ''),
        },
      };
      window.localStorage.setItem(CONFIG_AUDITOR_STORAGE_KEY, JSON.stringify(cleanPayload));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTab, buffers]);

  useEffect(() => {
    const onOpenChapter = (e) => {
      if (e?.detail?.id === 'config-auditor-rules') {
        setCatalogOpen(true);
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenChapter);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenChapter);
  }, []);

  const auditResult = useMemo(
    () => auditConfiguration(activeTab, currentText),
    [activeTab, currentText]
  );

  const editorLines = useMemo(() => currentText.split('\n'), [currentText]);

  const lineSeverityMap = useMemo(() => {
    const map = new Map();
    for (const f of auditResult.findings) {
      const existing = map.get(f.line);
      if (!existing || SEVERITY_ORDER[f.severity] < SEVERITY_ORDER[existing]) {
        map.set(f.line, f.severity);
      }
    }
    return map;
  }, [auditResult.findings]);

  const selectArtifactTab = (tabId) => {
    if (!VALID_ARTIFACT_TABS.includes(tabId)) return;
    setAuditorState((prev) => ({ ...prev, activeTab: tabId }));
  };

  const updateCurrentBuffer = (nextText) => {
    setAuditorState((prev) => ({
      ...prev,
      buffers: {
        ...prev.buffers,
        [prev.activeTab]: nextText,
      },
    }));
  };

  const applyPreset = (presetKind) => {
    const presetText = AUDIT_PRESETS_FR[activeTab]?.[presetKind];
    if (typeof presetText === 'string') {
      updateCurrentBuffer(presetText);
    }
  };

  const handleCopyNano = async () => {
    try {
      await navigator.clipboard.writeText(currentText);
      setCopiedNano(true);
      setTimeout(() => setCopiedNano(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleSyncScroll = (e) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const focusEditorLine = useCallback(
    (targetLine) => {
      const textarea = editorRef.current;
      if (!textarea) return;
      const lines = currentText.split('\n');
      const clampedLine = Math.max(1, Math.min(lines.length, targetLine));
      let startPos = 0;
      for (let i = 0; i < clampedLine - 1; i++) {
        startPos += lines[i].length + 1;
      }
      const endPos = startPos + (lines[clampedLine - 1]?.length || 0);
      textarea.focus();
      textarea.setSelectionRange(startPos, endPos);
      const lineHeightPx = 24;
      const desiredScroll = Math.max(0, (clampedLine - 3) * lineHeightPx);
      textarea.scrollTop = desiredScroll;
      if (gutterRef.current) {
        gutterRef.current.scrollTop = desiredScroll;
      }
    },
    [currentText]
  );

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    return AUDIT_RULES_CATALOG_FR.filter((r) => {
      if (catalogFilter !== 'all' && r.artifact !== catalogFilter) return false;
      if (!q) return true;
      return (
        r.code.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.whyItFails.toLowerCase().includes(q) ||
        r.fix.toLowerCase().includes(q)
      );
    });
  }, [catalogFilter, catalogQuery]);

  const isVulnerableActive = currentText === AUDIT_PRESETS_FR[activeTab]?.vulnerable;
  const isHardenedActive = currentText === AUDIT_PRESETS_FR[activeTab]?.hardened;

  const gateVerdict = useMemo(() => {
    if (auditResult.isBlank) {
      return {
        label: 'VIDE — Saisissez ou chargez une configuration',
        toneCls: 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
        Icon: AlertTriangle,
      };
    }
    if (auditResult.totalFindings === 0) {
      return {
        label: 'PASS — Conforme Production (Quality Gate 100/100)',
        toneCls: 'border-[var(--success-fg)] bg-[var(--success-subtle)] text-[var(--success-fg)]',
        Icon: ShieldCheck,
      };
    }
    if (auditResult.counts.CRITIQUE > 0 || auditResult.counts.HAUTE > 0) {
      return {
        label: 'FAIL — Pipeline DevSecOps Bloqué (exit 1)',
        toneCls: 'border-[var(--danger-fg)] bg-[var(--danger-subtle)] text-[var(--danger-fg)]',
        Icon: XCircle,
      };
    }
    return {
      label: 'WARN — Durcissement Recommandé Avant Release',
      toneCls: 'border-[var(--warn-fg)] bg-[var(--warn-subtle)] text-[var(--warn-fg)]',
      Icon: AlertTriangle,
    };
  }, [auditResult]);

  const VerdictIcon = gateVerdict.Icon;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-10">
        {/* SECTION 1: Interactive DevSecOps Static Auditor Studio */}
        <section id="config-auditor-studio" className="space-y-6 scroll-mt-6">
          {/* Header Banner */}
          <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-3">
            <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>
                Analyseur Statique Déterministe Client-Side · 28 Règles de Production · Sauvegarde Locale (bootcamp_config_auditor_v1)
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Auditeur &amp; Durcisseur Statique DevSecOps (Dockerfile, Pipeline CI/CD, Nginx, Kubernetes)
            </h2>
            <p className="text-[15.5px] text-[var(--text-secondary)] leading-relaxed max-w-5xl">
              Inspectez ligne par ligne vos artefacts d’infrastructure avant commit. Chaque règle identifie le <strong>numéro de ligne exact</strong>, explique le <strong>mode de défaillance réel en production</strong>, fournit le <strong>correctif d’ingénierie</strong> et renvoie vers le chapitre correspondant du bootcamp. Modifiez directement le code dans l’éditeur pour faire grimper votre score jusqu’à <strong>100 / 100</strong>.
            </p>
          </div>

          {/* Top Selector Tabs + Preset & Copy Toolbar */}
          <div className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden">
            {/* 4 Artifact Selector Tabs */}
            <div
              role="tablist"
              aria-label="Type d'artefact DevSecOps à auditer"
              className="px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {ARTIFACT_TABS_META.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => selectArtifactTab(tab.id)}
                      className={`btn text-xs ${
                        active
                          ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <FileCode2 className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-xs text-[var(--text-secondary)]">
                Cible Linux : <code className="text-[var(--text-primary)]">{currentMeta.nanoTarget}</code>
              </span>
            </div>

            {/* Sub-bar: Artifact description + Preset buttons + 1-click Copy (nano) */}
            <div className="px-4 py-3 bg-[var(--bg-canvas)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl">
                {currentMeta.description}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset('vulnerable')}
                  className={`btn text-xs ${
                    isVulnerableActive
                      ? 'border-[var(--danger-fg)] bg-[var(--danger-subtle)] text-[var(--danger-fg)] font-semibold'
                      : ''
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Charger exemple vulnérable (exercice)</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('hardened')}
                  className={`btn text-xs ${
                    isHardenedActive
                      ? 'border-[var(--success-fg)] bg-[var(--success-subtle)] text-[var(--success-fg)] font-semibold'
                      : ''
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Charger modèle durci 100/100 (référence PulseOrder)</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyNano}
                  className="btn text-xs"
                  title={`Copier le contenu prêt à coller dans ${currentMeta.nanoTarget}`}
                >
                  {copiedNano ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                      <span>Copié ({currentMeta.fileName})</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier la configuration (nano)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Security Score & Severity Counters Strip */}
            <div className="px-4 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Score & Progress Bar */}
              <div className="lg:col-span-5 space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    Score de Durcissement Sécurité
                  </span>
                  <span
                    className={`font-mono text-lg font-bold ${
                      auditResult.score === 100
                        ? 'text-[var(--success-fg)]'
                        : auditResult.score >= 70
                        ? 'text-[var(--warn-fg)]'
                        : 'text-[var(--danger-fg)]'
                    }`}
                  >
                    {auditResult.score} / 100
                  </span>
                </div>
                <div className="w-full h-2 bg-[var(--bg-subtle)] rounded overflow-hidden border border-[var(--border-muted)]">
                  <div
                    className={`h-full transition-all duration-150 ${
                      auditResult.score === 100
                        ? 'bg-[var(--success-fg)]'
                        : auditResult.score >= 70
                        ? 'bg-[var(--warn-fg)]'
                        : 'bg-[var(--danger-fg)]'
                    }`}
                    style={{ width: `${Math.max(2, auditResult.score)}%` }}
                  />
                </div>
              </div>

              {/* Severity Counters */}
              <div className="lg:col-span-4 flex flex-wrap items-center gap-2 font-mono text-xs">
                <span
                  className={`px-2.5 py-1 rounded border font-semibold ${
                    auditResult.counts.CRITIQUE > 0
                      ? 'border-[var(--danger-fg)] bg-[var(--danger-subtle)] text-[var(--danger-fg)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  CRITIQUE : {auditResult.counts.CRITIQUE}
                </span>
                <span
                  className={`px-2.5 py-1 rounded border font-semibold ${
                    auditResult.counts.HAUTE > 0
                      ? 'border-[var(--danger-fg)] bg-[var(--bg-canvas)] text-[var(--danger-fg)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  HAUTE : {auditResult.counts.HAUTE}
                </span>
                <span
                  className={`px-2.5 py-1 rounded border font-semibold ${
                    auditResult.counts.MOYENNE > 0
                      ? 'border-[var(--warn-fg)] bg-[var(--warn-subtle)] text-[var(--warn-fg)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  MOYENNE : {auditResult.counts.MOYENNE}
                </span>
              </div>

              {/* Gate Verdict */}
              <div className="lg:col-span-3 flex lg:justify-end">
                <div
                  className={`px-3 py-1.5 rounded border text-xs font-mono font-semibold inline-flex items-center gap-1.5 ${gateVerdict.toneCls}`}
                >
                  <VerdictIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{gateVerdict.label}</span>
                </div>
              </div>
            </div>

            {/* Flat Structural 2-Pane Split: Left = Line-Numbered Editor, Right = Live Findings */}
            <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-[var(--border-default)]">
              {/* LEFT PANE: Editable Line-Numbered Configuration */}
              <div className="xl:col-span-6 flex flex-col bg-[var(--log-bg)]">
                <div className="px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)]">
                  <span>
                    Éditeur Live · <strong className="text-[var(--text-primary)]">{currentMeta.fileName}</strong> ({editorLines.length} lignes)
                  </span>
                  <span> Analyse temps réel à la frappe</span>
                </div>

                <div className="flex h-[540px] overflow-hidden bg-[var(--log-bg)]">
                  {/* Synchronized Line Gutter */}
                  <div
                    ref={gutterRef}
                    aria-hidden="true"
                    className="select-none overflow-hidden py-3.5 px-3 text-right font-mono text-[13.5px] leading-6 bg-[var(--bg-surface)] border-r border-[var(--border-default)] min-w-[3.25rem]"
                  >
                    {editorLines.map((_, idx) => {
                      const ln = idx + 1;
                      const sev = lineSeverityMap.get(ln);
                      const cls = sev
                        ? SEVERITY_STYLE[sev].gutterCls
                        : 'text-[var(--text-muted)]';
                      return (
                        <div key={ln} className={cls}>
                          {ln}
                        </div>
                      );
                    })}
                  </div>

                  {/* Live Editable Textarea */}
                  <textarea
                    ref={editorRef}
                    value={currentText}
                    onChange={(e) => updateCurrentBuffer(e.target.value)}
                    onScroll={handleSyncScroll}
                    spellCheck={false}
                    wrap="off"
                    aria-label={`Éditeur de configuration ${currentMeta.shortLabel}`}
                    placeholder="Collez ou saisissez votre configuration à auditer..."
                    className="code-editor flex-1 h-full py-3.5 px-4 font-mono text-[13.5px] leading-6 bg-[var(--log-bg)] text-[var(--log-fg)] resize-none focus:outline-none overflow-auto whitespace-pre"
                  />
                </div>
              </div>

              {/* RIGHT PANE: Real-Time Static Findings Report */}
              <div className="xl:col-span-6 flex flex-col bg-[var(--bg-canvas)]">
                <div className="px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)]">
                  <span>
                    Rapport d’Audit ·{' '}
                    <strong className="text-[var(--text-primary)]">
                      {auditResult.totalFindings} anomalie{auditResult.totalFindings > 1 ? 's' : ''} détectée{auditResult.totalFindings > 1 ? 's' : ''}
                    </strong>{' '}
                    sur {currentMeta.ruleCount} règles {currentMeta.shortLabel}
                  </span>
                  <span>Formule : 100 - (20×Crit + 12×Haute + 6×Moy)</span>
                </div>

                <div className="h-[540px] overflow-y-auto divide-y divide-[var(--border-muted)]">
                  {auditResult.isBlank ? (
                    <div className="p-8 text-center space-y-2 text-sm text-[var(--text-secondary)]">
                      <AlertTriangle className="w-5 h-5 text-[var(--warn-fg)] mx-auto" />
                      <div className="font-semibold text-[var(--text-primary)]">
                        Configuration vide
                      </div>
                      <p>
                        Cliquez sur <strong>Charger exemple vulnérable (exercice)</strong> ou collez votre propre fichier pour lancer l’analyse statique ligne par ligne.
                      </p>
                    </div>
                  ) : auditResult.findings.length === 0 ? (
                    <div className="p-8 space-y-4">
                      <div className="p-5 rounded-md border border-[var(--success-fg)] bg-[var(--success-subtle)] space-y-2">
                        <div className="flex items-center gap-2 font-bold text-base text-[var(--success-fg)]">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>
                            100 / 100 — Aucune vulnérabilité ni dette de résilience détectée ({currentMeta.ruleCount}/{currentMeta.ruleCount} règles validées)
                          </span>
                        </div>
                        <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                          Cet artefact respecte l’intégralité des contrôles de production PulseOrder ({currentMeta.shortLabel}). Vous pouvez le copier en un clic via <strong>Copier la configuration (nano)</strong> pour l’appliquer directement sur votre environnement Linux souverain (<code className="font-mono text-xs">{currentMeta.nanoTarget}</code>).
                        </p>
                      </div>
                    </div>
                  ) : (
                    auditResult.findings.map((finding) => {
                      const style = SEVERITY_STYLE[finding.severity];
                      return (
                        <div
                          key={finding.code}
                          className={`p-4 border-l-3 ${style.borderLeftCls} hover:bg-[var(--bg-surface)] space-y-2.5 text-sm`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`font-mono text-xs px-2 py-0.5 rounded border font-semibold ${style.badgeCls}`}
                              >
                                {finding.severity}
                              </span>
                              <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                                {finding.code}
                              </span>
                              <button
                                type="button"
                                onClick={() => focusEditorLine(finding.line)}
                                className="px-2 py-0.5 text-xs font-mono rounded border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[var(--accent-fg)] font-semibold cursor-pointer"
                                title="Pointer cette ligne dans l'éditeur"
                              >
                                Ligne {finding.line}
                              </button>
                            </div>

                            {onNavigate && (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate(
                                    finding.dayId,
                                    finding.tab,
                                    finding.subTab,
                                    finding.anchorId
                                  )
                                }
                                className="btn text-xs py-1 px-2.5"
                                title={`Ouvrir le cours : ${finding.courseLabel}`}
                              >
                                <span>{finding.courseLabel}</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="font-semibold text-[var(--text-primary)] text-[15px] leading-snug">
                            {finding.title}
                          </div>

                          {finding.snippet && (
                            <div className="px-3 py-1.5 rounded border border-[var(--border-muted)] bg-[var(--log-bg)] font-mono text-xs text-[var(--log-fg)] overflow-x-auto">
                              <span className="text-[var(--text-muted)] mr-2">L{finding.line}:</span>
                              <span>{finding.snippet}</span>
                            </div>
                          )}

                          {finding.detailNote && (
                            <div className="font-mono text-xs text-[var(--danger-fg)]">
                              Constat : {finding.detailNote}
                            </div>
                          )}

                          <div className="space-y-1 text-[13.5px] leading-relaxed">
                            <p className="text-[var(--text-secondary)]">
                              <strong className="text-[var(--text-primary)]">
                                Pourquoi cela casse en production :
                              </strong>{' '}
                              {finding.whyItFails}
                            </p>
                            <p className="text-[var(--text-primary)]">
                              <strong className="text-[var(--success-fg)]">
                                Correctif d’ingénierie :
                              </strong>{' '}
                              {finding.fix}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Collapsible Catalog of All 28 DevSecOps Production Rules */}
        <section id="config-auditor-rules" className="space-y-4 scroll-mt-6">
          <div className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden">
            <button
              type="button"
              onClick={() => setCatalogOpen((prev) => !prev)}
              aria-expanded={catalogOpen}
              className="w-full px-5 py-4 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                {catalogOpen ? (
                  <ChevronDown className="w-4 h-4 text-[var(--accent-fg)] shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--accent-fg)] shrink-0" />
                )}
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    Catalogue des 28 Règles DevSecOps de Production (Référentiel Complet)
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    8 règles Dockerfile · 7 règles Pipeline CI/CD · 6 règles Nginx Blue/Green · 7 règles Kubernetes YAML
                  </p>
                </div>
              </div>

              <span className="font-mono text-xs px-2.5 py-1 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-semibold">
                {catalogOpen ? 'Masquer le référentiel' : 'Afficher les 28 règles'}
              </span>
            </button>

            {catalogOpen && (
              <div className="border-t border-[var(--border-default)]">
                {/* Filter & Search Bar */}
                <div className="p-4 bg-[var(--bg-canvas)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'all', label: 'Toutes (28)' },
                      { id: 'dockerfile', label: 'Dockerfile (8)' },
                      { id: 'pipeline', label: 'Pipeline CI/CD (7)' },
                      { id: 'nginx', label: 'Nginx (6)' },
                      { id: 'kubernetes', label: 'Kubernetes (7)' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCatalogFilter(f.id)}
                        className={`btn text-xs ${
                          catalogFilter === f.id
                            ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-80">
                    <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={catalogQuery}
                      onChange={(e) => setCatalogQuery(e.target.value)}
                      placeholder="Filtrer par code (ex: K8S-004, TLS, root)..."
                      aria-label="Filtrer le catalogue des 28 règles DevSecOps"
                      className="w-full pl-8 pr-8 py-1.5 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                    />
                    {catalogQuery && (
                      <button
                        type="button"
                        onClick={() => setCatalogQuery('')}
                        aria-label="Effacer la recherche"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 28-Rule Reference Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[960px]">
                    <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[13.5px]">
                      <tr>
                        <th className="px-4 py-3 font-semibold w-40">Code &amp; Sévérité</th>
                        <th className="px-4 py-3 font-semibold w-64">Règle &amp; Artefact</th>
                        <th className="px-4 py-3 font-semibold">Impact réel en production</th>
                        <th className="px-4 py-3 font-semibold">Remédiation d’ingénierie</th>
                        <th className="px-4 py-3 font-semibold w-36 text-right">Chapitre</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-muted)] text-[14px] leading-relaxed">
                      {filteredCatalog.map((rule) => (
                        <tr key={rule.code} className="hover:bg-[var(--bg-surface)] align-top">
                          <td className="px-4 py-3.5 space-y-1">
                            <div className="font-mono text-xs font-bold text-[var(--text-primary)]">
                              {rule.code}
                            </div>
                            <span
                              className={`inline-block font-mono text-[11px] px-2 py-0.5 rounded border font-semibold ${
                                SEVERITY_STYLE[rule.severity].badgeCls
                              }`}
                            >
                              {rule.severity}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold">
                              {rule.artifactLabel}
                            </div>
                            <div className="font-semibold text-[var(--text-primary)] mt-0.5">
                              {rule.title}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                            {rule.whyItFails}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--text-primary)]">{rule.fix}</td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            {onNavigate && (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate(rule.dayId, rule.tab, rule.subTab, rule.anchorId)
                                }
                                className="btn text-xs py-1 px-2.5"
                                title={rule.courseLabel}
                              >
                                <span>Explorer</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
