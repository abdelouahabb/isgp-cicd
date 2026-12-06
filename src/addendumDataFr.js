// Données complètes de l'Addendum (Cours Compagnon DevOps en français) :
// 1. Scripting Shell & Bash
// 2. Kubernetes avec Minikube (Ubuntu 24.04 + Tornado)
// 3. Linux, Réseau, systemd, SSH & Docker Compose
// 4. Glossaire DevOps A-Z

export const SHELL_COURSE_FR = {
  intro:
    "Le Shell Bash est la colle universelle du DevOps : les hooks Git, les scripts CI (ci-gate.sh), les étapes run: des pipelines YAML, les Dockerfiles et les scripts de déploiement Blue/Green sont tous écrits en Shell. Maîtriser ces fondamentaux vous rend autonome sur n'importe quel serveur Linux.",
  strictModeTable: [
    {
      option: '#!/usr/bin/env bash',
      role: 'Shebang (1ère ligne obligatoire)',
      why: 'Indique à Ubuntu quel interpréteur utiliser pour lancer le fichier lorsqu’on exécute ./script.sh.'
    },
    {
      option: 'set -e',
      role: 'Arrêt sur erreur (Fail-Fast)',
      why: 'Stoppe immédiatement le script dès qu’une commande renvoie un code différent de 0, évitant de continuer dans un état cassé.'
    },
    {
      option: 'set -u',
      role: 'Variables non définies interdites',
      why: 'Empêche une faute de frappe dans une variable (ex: rm -rf "${DIR}/" si DIR est vide) de faire des dégâts.'
    },
    {
      option: 'set -o pipefail',
      role: 'Erreurs dans les pipes (|)',
      why: 'Garantit que cmd1 | cmd2 échoue si cmd1 échoue (par défaut Bash ne regarde que le code de retour de la dernière commande).'
    }
  ],
  syntaxReference: [
    {
      concept: 'Variables & Guillemets',
      syntax: 'APP="pulse-order" ; echo "${APP}"',
      note: 'Jamais d’espace autour du signe =. Entourez toujours "${VAR}" de guillemets doubles.'
    },
    {
      concept: 'Arguments du script',
      syntax: '$1 (1er arg), $2, $# (nombre), "$@" (tous)',
      note: 'Valeur par défaut sûre : VERSION="${1:-1.0.0}" (utilise 1.0.0 si $1 est omis).'
    },
    {
      concept: 'Tests de fichiers & chaînes',
      syntax: '[ -f ".env" ] · [ -d "src" ] · [ -n "$VAR" ]',
      note: '-f = fichier existe, -d = dossier existe, -n = chaîne non vide, -z = chaîne vide.'
    },
    {
      concept: 'Codes de sortie & opérateurs',
      syntax: 'cmd1 && cmd2  |  cmd1 || echo "échec"',
      note: '&& exécute cmd2 seulement si cmd1 réussit (exit 0) ; || exécute le secours si cmd1 échoue.'
    },
    {
      concept: 'Redirections flux',
      syntax: '> out.log  ·  >> append.log  ·  2>&1  ·  >/dev/null',
      note: '1 = sortie standard (stdout), 2 = erreurs (stderr). 2>&1 fusionne erreurs et sortie.'
    },
    {
      concept: 'Permissions d’exécution',
      syntax: 'chmod +x script.sh && ./script.sh',
      note: 'Indispensable sous Linux avant d’exécuter un nouveau script.'
    }
  ],
  devopsToolsTable: [
    { tool: 'grep -rnE "motif" src/', use: 'Chercher un texte ou une regex dans des fichiers ou logs (ex: détecter des secrets).' },
    { tool: "sed -i 's/ancien/nouveau/g' fichier", use: 'Modifier automatiquement du texte dans un fichier sans ouvrir nano.' },
    { tool: "awk '{print $1, $9}' access.log", use: 'Extraire des colonnes précises (ex: IP client et code HTTP dans Nginx).' },
    { tool: "jq '.quote.total'", use: 'Lire et filtrer proprement des réponses JSON renvoyées par une API.' },
    { tool: 'curl -fsS http://127.0.0.1/healthz', use: 'Tester une route HTTP (-f échoue sur 4xx/5xx, -s silencieux, -S affiche les erreurs).' },
    { tool: 'crontab -e', use: 'Planifier l’exécution automatique d’un script (ex: 0 2 * * * chaque nuit à 2h00).' }
  ],
  practicalScripts: [
    {
      title: 'Script Pratique 1 — Sonde de supervision avec tentatives (healthcheck-retry.sh)',
      description: 'Attend qu’un serveur Tornado ou Docker soit prêt en réessayant jusqu’à 5 fois toutes les 2 secondes (très utilisé dans les pipelines CI/CD).',
      code: `#!/usr/bin/env bash
set -euo pipefail

URL="\${1:-http://127.0.0.1:8888/healthz}"
MAX_RETRIES=5

for i in $(seq 1 "\${MAX_RETRIES}"); do
  if curl -fsS --max-time 2 "\${URL}" >/dev/null; then
    echo "[OK] Service prêt sur \${URL} (tentative \${i}/\${MAX_RETRIES})"
    exit 0
  fi
  echo "[ATTENTE] Tentative \${i}/\${MAX_RETRIES} échouée, nouvelle vérification dans 2s..."
  sleep 2
done

echo "[ERREUR] Le service sur \${URL} n'a pas répondu après \${MAX_RETRIES} tentatives." >&2
exit 1`
    },
    {
      title: 'Script Pratique 2 — Sauvegarde horodatée avec rotation automatique (backup-rotate.sh)',
      description: 'Compresse un dossier en .tar.gz daté et ne conserve que les 5 sauvegardes les plus récentes (planifiable avec cron).',
      code: `#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="\${1:-$HOME/bootcamp-cicd/pulse-order/src}"
BACKUP_DIR="$HOME/backups"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
ARCHIVE="\${BACKUP_DIR}/pulse-order-\${TIMESTAMP}.tar.gz"

mkdir -p "\${BACKUP_DIR}"
tar -czf "\${ARCHIVE}" -C "$(dirname "\${SRC_DIR}")" "$(basename "\${SRC_DIR}")"
echo "[BACKUP OK] Archive créée : \${ARCHIVE}"

# Rotation : supprimer les sauvegardes au-delà des 5 plus récentes
ls -1t "\${BACKUP_DIR}"/pulse-order-*.tar.gz | tail -n +6 | xargs -r rm -f
echo "[ROTATION] Sauvegardes conservées :"
ls -lh "\${BACKUP_DIR}"/pulse-order-*.tar.gz`
    }
  ]
};

export const K8S_COURSE_FR = {
  intro:
    "Docker sait faire tourner un conteneur sur une machine. Kubernetes (K8s) est le chef d'orchestre qui gère automatiquement des dizaines ou des milliers de conteneurs : il relance instantanément un Pod qui plante (Auto-guérison), adapte le nombre de copies à la charge (Scaling) et déploie de nouvelles versions sans coupure (Rolling Update & Rollback). Avec Minikube, vous exécutez un vrai cluster Kubernetes directement dans votre VM Ubuntu VMware.",
  mermaidDiagram: `flowchart LR
  USER["Utilisateur / curl\n(Port NodePort :30080)"] --> SVC["Service Kubernetes\npulse-order-svc"]
  SVC --> P1["Pod 1\nTornado (:8888)"]
  SVC --> P2["Pod 2\nTornado (:8888)"]
  DEP["Deployment : pulse-order\n(replicas: 2 · RollingUpdate)"] -.->|"Supervise & Auto-guérit"| P1
  DEP -.->|"Supervise & Auto-guérit"| P2
  CM["ConfigMap\npulse-order-config"] -.->|"Variables ENV"| P1
  CM -.->|"Variables ENV"| P2`,
  mermaidCaption: 'Architecture Kubernetes dans Minikube : un Service stable répartit le trafic vers les Pods gérés par le Deployment.',
  objectsTable: [
    {
      obj: 'Cluster & Node',
      analogie: 'Le terrain et les serveurs',
      role: 'Un Node est une machine (ici votre VM Ubuntu via Minikube) qui héberge vos conteneurs.'
    },
    {
      obj: 'Pod',
      analogie: 'La capsule contenant votre conteneur',
      role: 'Plus petite unité déployable dans K8s. Un Pod est jetable : s’il meurt, Kubernetes en crée un nouveau.'
    },
    {
      obj: 'Deployment',
      analogie: 'Le chef d’équipe permanent',
      role: 'Garantit que N copies (replicas) tournent toujours, gère les Rolling Updates et conserve l’historique pour les Rollbacks.'
    },
    {
      obj: 'Service (ClusterIP / NodePort)',
      analogie: 'Le standard téléphonique fixe',
      role: 'Donne une adresse stable devant des Pods dont les IP changent sans cesse, et répartit la charge entre eux.'
    },
    {
      obj: 'ConfigMap & Secret',
      analogie: 'Les réglages externes (12-Factor)',
      role: 'Injectent configuration (APP_VERSION) et mots de passe dans les Pods sans reconstruire l’image Docker.'
    },
    {
      obj: 'Probes (readiness / liveness)',
      analogie: 'Les sondes médicales /healthz',
      role: 'readinessProbe contrôle si le Pod peut recevoir du trafic ; livenessProbe redémarre un Pod bloqué.'
    }
  ],
  imageIsolation: {
    title: '3. Le Piège N°1 : Images Docker (VM Ubuntu) vs Images Minikube (Deux Mondes Séparés !)',
    paragraphs: [
      "C'est l'erreur que rencontrent 100 % des débutants lors de leur premier déploiement sur Minikube : vous venez de construire votre image avec docker build -t pulse-order-tornado:1.0.0 ., vous la voyez bien dans docker images, puis vous lancez kubectl apply -f k8s/… et votre Pod reste bloqué en rouge sur ErrImagePull ou ImagePullBackOff !",
      "Pourquoi ? Parce que votre VM Ubuntu possède son propre moteur Docker hôte (Stockage A), tandis que Minikube tourne à l'intérieur d'un conteneur/nœud isolé qui possède son PROPRE moteur et son PROPRE stockage d'images (Stockage B). Les deux stockages ne communiquent pas automatiquement ! Quand Kubernetes démarre un Pod, il cherche uniquement dans le Stockage B ; ne trouvant rien, il tente de télécharger l'image sur Docker Hub Internet et échoue."
    ],
    mermaidDiagram: `flowchart LR
  subgraph HOST["VM Ubuntu (Votre Terminal Normal)"]
    DB["docker build"] --> STORE_A[("Stockage A : Docker Hôte\n(visible via: docker images)")]
  end

  subgraph MK["Nœud Minikube (Isolé)"]
    STORE_B[("Stockage B : Interne Minikube\n(visible via: minikube image ls)")] --> POD["Pods Kubernetes\n(Tornado :8888)"]
  end

  STORE_A -->|"Méthode 1 : minikube image load"| STORE_B
  DB -.->|"Méthode 2 : minikube image build\nou Méthode 3 : eval $(minikube docker-env)"| STORE_B`,
    mermaidCaption: 'Deux stockages d’images distincts : une image construite sur Ubuntu doit être chargée ou construite dans Minikube.',
    methodsTable: [
      {
        methode: '1. Copier l’image (Recommandé)',
        commande: 'minikube image load pulse-order-tornado:1.0.0',
        explication: 'Copie une image déjà construite sur votre Docker hôte Ubuntu vers le stockage interne de Minikube. Simple, explicite et sans effet de bord sur votre terminal.'
      },
      {
        methode: '2. Construire dans Minikube',
        commande: 'minikube image build -t pulse-order-tornado:1.0.0 .',
        explication: 'Demande directement à Minikube de lire le Dockerfile et de construire l’image dans son propre stockage interne (aucune copie nécessaire).'
      },
      {
        methode: '3. Basculer le terminal sur Minikube',
        commande: 'eval $(minikube docker-env)',
        explication: 'Redirige temporairement la commande docker de CE terminal vers le Docker interne de Minikube. Tapez eval $(minikube docker-env -u) pour revenir au Docker normal d’Ubuntu.'
      }
    ],
    pullPolicyNote:
      'Attention à imagePullPolicy dans k8s/deployment.yaml : si vous utilisez le tag :latest, Kubernetes force imagePullPolicy: Always (il essaie de télécharger depuis Internet et ignore votre image locale !). Utilisez TOUJOURS un tag de version précis (1.0.0) avec imagePullPolicy: Never (ou IfNotPresent).'
  },
  minikubeSteps: [
    {
      id: 'k8s-s0',
      title: 'Étape 0 — Installer kubectl et Minikube sur Ubuntu 24.04 LTS',
      goal: 'Installer le client officiel kubectl et démarrer votre cluster Kubernetes local Minikube en utilisant le Docker Engine déjà installé au Jour 3.',
      commands: `curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
rm -f kubectl
kubectl version --client

curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube
rm -f minikube-linux-amd64

# Démarrer le cluster Minikube sur Docker
minikube start --driver=docker
kubectl get nodes`,
      expected: 'NAME: minikube · STATUS: Ready.'
    },
    {
      id: 'k8s-s1',
      title: 'Étape 1 — Charger vos images Docker Tornado locales dans Minikube',
      goal: 'Rendre vos images locales pulse-order-tornado:1.0.0 et 1.1.0 visibles par le cluster Minikube sans passer par Docker Hub.',
      commands: `cd ~/bootcamp-cicd/pulse-order
minikube image load pulse-order-tornado:1.0.0
minikube image load pulse-order-tornado:1.1.0
minikube image ls | grep pulse-order`,
      expected: 'docker.io/library/pulse-order-tornado:1.0.0 et 1.1.0 apparaissent dans la liste.'
    },
    {
      id: 'k8s-s2',
      title: 'Étape 2 — Créer les manifestes YAML (ConfigMap, Deployment & Service)',
      goal: 'Déclarer de manière idempotente 2 réplicas Tornado avec sondes /healthz, limites CPU/RAM et exposition NodePort.',
      commands: `mkdir -p k8s

cat << 'EOF' > k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: pulse-order-config
data:
  APP_VERSION: "1.0.0"
  CACHE_READY: "true"
EOF

cat << 'EOF' > k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-order
spec:
  replicas: 2
  selector:
    matchLabels:
      app: pulse-order
  template:
    metadata:
      labels:
        app: pulse-order
    spec:
      containers:
        - name: tornado-api
          image: pulse-order-tornado:1.0.0
          imagePullPolicy: Never
          ports:
            - containerPort: 8888
          envFrom:
            - configMapRef:
                name: pulse-order-config
          readinessProbe:
            httpGet:
              path: /healthz
              port: 8888
            initialDelaySeconds: 3
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8888
            initialDelaySeconds: 10
            periodSeconds: 10
          resources:
            requests:
              cpu: "50m"
              memory: "64Mi"
            limits:
              cpu: "250m"
              memory: "128Mi"
EOF

cat << 'EOF' > k8s/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: pulse-order-svc
spec:
  type: NodePort
  selector:
    app: pulse-order
  ports:
    - port: 80
      targetPort: 8888
      nodePort: 30080
EOF`,
      expected: '3 fichiers YAML propres prêts dans k8s/.'
    },
    {
      id: 'k8s-s3',
      title: 'Étape 3 — Déployer sur Minikube et tester l’API Tornado en direct',
      goal: 'Appliquer les manifestes avec kubectl apply, vérifier que les 2 Pods sont Running (1/1 Ready) et appeler /healthz et /api/quote.',
      commands: `kubectl apply -f k8s/
kubectl rollout status deployment/pulse-order
kubectl get pods,svc

SERVICE_URL=$(minikube service pulse-order-svc --url)
echo "URL Minikube : \${SERVICE_URL}"
curl -s "\${SERVICE_URL}/healthz" && echo ""
curl -s -X POST "\${SERVICE_URL}/api/quote" \\
  -H "Content-Type: application/json" \\
  -d '{"items":[{"name":"K8s Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""`,
      expected: '2 Pods READY 1/1 Running et réponse JSON Tornado avec total: 129.6.'
    },
    {
      id: 'k8s-s4',
      title: 'Étape 4 — Expériences Magiques : Auto-Guérison, Scaling & Rolling Update / Rollback',
      goal: 'Constater concrètement pourquoi les entreprises utilisent Kubernetes en production.',
      commands: `# 1. AUTO-GUÉRISON (Self-Healing) : supprimez un Pod et observez K8s en recréer un autre aussitôt !
POD_NAME=$(kubectl get pods -l app=pulse-order -o jsonpath='{.items[0].metadata.name}')
kubectl delete pod "\${POD_NAME}"
kubectl get pods -l app=pulse-order

# 2. SCALING HORIZONTAL : passer de 2 à 4 Pods en une commande
kubectl scale deployment/pulse-order --replicas=4
kubectl get pods -l app=pulse-order

# 3. ROLLING UPDATE vers v1.1.0 puis ROLLBACK instantané !
kubectl set image deployment/pulse-order tornado-api=pulse-order-tornado:1.1.0
kubectl rollout status deployment/pulse-order
kubectl rollout history deployment/pulse-order
kubectl rollout undo deployment/pulse-order
kubectl rollout status deployment/pulse-order`,
      expected: 'Le Pod supprimé est recréé automatiquement, 4 Pods tournent après scale, et rollout undo revient proprement à v1.0.0.'
    },
    {
      id: 'k8s-s5',
      title: 'Étape 5 — Déploiement Blue/Green & Rollback en 1 seconde dans Kubernetes (Sélecteur de Service)',
      goal: 'Reproduire le pattern Blue/Green dans Minikube : 2 Deployments (pulse-blue v1.0.0 et pulse-green v2.0.0) tournent en parallèle, et le Service bascule 100 % du trafic instantanément en changeant son label selector (slot: blue <-> slot: green).',
      commands: `# 1. Créer les 2 Deployments Blue (v1.0.0) et Green (v2.0.0) + le Service pointant sur Blue
cat << 'EOF' > k8s/blue-green.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-blue
spec:
  replicas: 2
  selector:
    matchLabels: { app: pulse-bg, slot: blue }
  template:
    metadata:
      labels: { app: pulse-bg, slot: blue }
    spec:
      containers:
        - name: tornado-api
          image: pulse-order-tornado:1.0.0
          imagePullPolicy: IfNotPresent
          ports: [{ containerPort: 8888 }]
          env: [{ name: APP_VERSION, value: "1.0.0-blue" }]
          readinessProbe:
            httpGet: { path: /healthz, port: 8888 }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-green
spec:
  replicas: 2
  selector:
    matchLabels: { app: pulse-bg, slot: green }
  template:
    metadata:
      labels: { app: pulse-bg, slot: green }
    spec:
      containers:
        - name: tornado-api
          image: pulse-order-tornado:2.0.0
          imagePullPolicy: IfNotPresent
          ports: [{ containerPort: 8888 }]
          env: [{ name: APP_VERSION, value: "2.0.0-green" }]
          readinessProbe:
            httpGet: { path: /healthz, port: 8888 }
---
apiVersion: v1
kind: Service
metadata:
  name: pulse-bg-svc
spec:
  type: NodePort
  selector:
    app: pulse-bg
    slot: blue
  ports:
    - port: 80
      targetPort: 8888
      nodePort: 30081
EOF

kubectl apply -f k8s/blue-green.yaml
kubectl rollout status deployment/pulse-blue
kubectl rollout status deployment/pulse-green

BG_URL=$(minikube service pulse-bg-svc --url)
curl -s "\${BG_URL}/healthz" && echo ""    # -> "version": "1.0.0-blue"

# 2. BASCULE BLUE -> GREEN (zéro coupure : on change uniquement le selector du Service !)
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"green"}}}'
curl -s "\${BG_URL}/healthz" && echo ""    # -> "version": "2.0.0-green"

# 3. ROLLBACK INSTANTANÉ GREEN -> BLUE (< 1 seconde, les Pods Blue sont toujours prêts !)
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"blue"}}}'
curl -s "\${BG_URL}/healthz" && echo ""    # -> "version": "1.0.0-blue"`,
      expected: 'Le trafic passe instantanément de 1.0.0-blue à 2.0.0-green, puis revient à 1.0.0-blue en < 1 seconde via kubectl patch service (sans redémarrer aucun Pod).'
    }
  ],
  kubectlCheatsheet: [
    { cmd: 'kubectl get pods,svc,deploy', desc: 'Lister l’état de tous les Pods, Services et Deployments actifs.' },
    { cmd: 'kubectl describe pod <nom-pod>', desc: 'Diagnostic complet (Events) quand un Pod reste en Pending ou CrashLoopBackOff.' },
    { cmd: 'kubectl logs -f <nom-pod>', desc: 'Afficher en temps réel les logs stdout/stderr du conteneur dans le Pod.' },
    { cmd: 'kubectl exec -it <nom-pod> -- /bin/sh', desc: 'Ouvrir un shell interactif à l’intérieur d’un Pod en cours d’exécution.' },
    { cmd: 'kubectl apply -f k8s/', desc: 'Appliquer ou mettre à jour de manière déclarative tous les YAML d’un dossier.' },
    { cmd: 'kubectl scale deployment/pulse-order --replicas=3', desc: 'Ajuster instantanément le nombre de copies (Pods).' },
    { cmd: 'kubectl rollout status deployment/pulse-order', desc: 'Suivre en direct la progression d’une mise à jour Rolling Update.' },
    { cmd: 'kubectl rollout history deployment/pulse-order', desc: 'Afficher l’historique des révisions d’un Deployment avant un rollback.' },
    { cmd: 'kubectl rollout undo deployment/pulse-order', desc: 'Rollback natif Kubernetes vers la révision précédente (ou --to-revision=N).' },
    { cmd: "kubectl patch service pulse-bg-svc -p '{\"spec\":{\"selector\":{\"app\":\"pulse-bg\",\"slot\":\"blue\"}}}'", desc: 'Bascule ou Rollback Blue/Green instantané (< 1s) en changeant le sélecteur du Service.' },
    { cmd: 'minikube dashboard', desc: 'Ouvrir l’interface web officielle de supervision Kubernetes.' },
    { cmd: 'minikube stop', desc: 'Mettre en pause le cluster pour libérer la RAM sur votre VM Ubuntu.' }
  ]
};

export const LINUX_COMPANION_FR = {
  intro:
    "Pour être à l'aise sur une VM Ubuntu en entreprise, voici la boîte à outils système, réseau, SSH et Docker Compose qui accompagne les 5 jours du bootcamp.",
  sections: [
    {
      title: '1. Permissions Linux & Propriétaires (chmod / chown)',
      rows: [
        { cmd: 'chmod 600 .env', desc: 'Lecture/écriture UNIQUEMENT pour le propriétaire (obligatoire pour clés SSH ~/.ssh/id_ed25519 et fichiers .env).' },
        { cmd: 'chmod 644 fichier.txt', desc: 'Propriétaire en lecture/écriture, autres utilisateurs en lecture seule.' },
        { cmd: 'chmod 755 script.sh', desc: 'Script exécutable (équivalent courant de chmod +x).' },
        { cmd: 'sudo chown -R $USER:$USER dossier/', desc: 'Rendre la propriété d’un dossier entier à votre utilisateur.' }
      ]
    },
    {
      title: '2. Diagnostic Processus, Ports, Disque & Services systemd',
      rows: [
        { cmd: 'sudo ss -tulpn', desc: 'Affiche TOUS les ports TCP/UDP ouverts et quel programme écoute dessus (indispensable quand un port est déjà pris !).' },
        { cmd: 'ps aux | grep python', desc: 'Lister les processus Python/Tornado en cours d’exécution et leur PID.' },
        { cmd: 'df -h && free -h', desc: 'Vérifier l’espace disque disponible (df) et la mémoire RAM libre (free).' },
        { cmd: 'sudo systemctl status nginx', desc: 'Vérifier l’état d’un service Linux (ou start / stop / restart / reload / enable).' },
        { cmd: 'sudo journalctl -u nginx -n 50 --no-pager', desc: 'Lire les 50 dernières lignes de journaux système d’un service.' }
      ]
    },
    {
      title: '3. Réseau, Pare-feu UFW & Transferts SSH',
      rows: [
        { cmd: 'ip -brief address', desc: 'Afficher rapidement l’adresse IP de votre VM Ubuntu (ex: pour y accéder depuis Windows).' },
        { cmd: 'curl -iv http://127.0.0.1/healthz', desc: 'Inspecter les en-têtes HTTP complets, le code de statut et les redirections.' },
        { cmd: 'sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw enable', desc: 'Activer le pare-feu Ubuntu en n’autorisant que SSH (22) et HTTP (80).' },
        { cmd: 'scp dist/app.tar.gz user@IP_VM:/tmp/', desc: 'Copier un fichier de manière chiffrée vers un serveur distant via SSH.' }
      ]
    }
  ],
  dockerComposeExample: `# docker-compose.yml — Lancer Tornado + Nginx ensemble en une commande (docker compose up -d)
services:
  tornado-api:
    build: .
    image: pulse-order-tornado:1.0.0
    restart: unless-stopped
    environment:
      - APP_VERSION=1.0.0
      - CACHE_READY=true
    ports:
      - "127.0.0.1:8888:8888"

  reverse-proxy:
    image: nginx:1.27-alpine
    restart: unless-stopped
    depends_on:
      - tornado-api
    ports:
      - "8085:80"`
};

export const DEVOPS_GLOSSARY_FR = [
  { term: 'Artefact', def: 'Paquet immuable et versionné produit par le build (.tar.gz, roue Python .whl ou image Docker), prêt à être déployé sans reconstruction.' },
  { term: 'Blue / Green', def: 'Stratégie de déploiement avec deux environnements identiques permettant une bascule instantanée et un rollback en 1 seconde.' },
  { term: 'Canary Release', def: 'Envoi progressif d’une petite fraction du trafic réel (ex: 5 %) sur la nouvelle version avant généralisation.' },
  { term: 'CI (Intégration Continue)', def: 'Pratique consistant à lint, tester et vérifier automatiquement chaque changement Git dans un environnement neutre.' },
  { term: 'CD (Livraison / Déploiement Continu)', def: 'Automatisation de la mise en production sécurisée dès que les contrôles CI sont verts.' },
  { term: 'Conteneur (Docker)', def: 'Instance isolée d’une image embarquant le code et son runtime exact (Python 3.12 + Tornado).' },
  { term: 'DAG (Directed Acyclic Graph)', def: 'Graphe d’étapes ordonnées avec dépendances (needs:) garantissant l’ordre d’exécution sans boucle.' },
  { term: 'Fail-Fast', def: 'Arrêter immédiatement un pipeline dès la première erreur (code de sortie != 0) pour alerter vite et économiser des ressources.' },
  { term: 'Idempotence', def: 'Propriété d’une commande (ex: kubectl apply) pouvant être exécutée 1 fois ou 10 fois en produisant exactement le même état final.' },
  { term: 'Liveness / Readiness Probe', def: 'Sondes HTTP (/healthz) indiquant si un conteneur est vivant (Liveness) et prêt à recevoir du trafic utilisateur (Readiness).' },
  { term: 'Pipeline as Code', def: 'Écrire la définition complète de la chaîne CI/CD dans un fichier YAML versionné dans Git.' },
  { term: 'Pod (Kubernetes)', def: 'Plus petite unité déployable dans Kubernetes, encapsulant un conteneur et son réseau local.' },
  { term: 'Reverse Proxy (Nginx)', def: 'Serveur frontal recevant les requêtes HTTPS des clients et les relayant vers vos services applicatifs internes.' },
  { term: 'Rollback', def: 'Retour immédiat à la dernière version stable connue lorsqu’un déploiement échoue ou provoque des erreurs.' },
  { term: 'SBOM', def: 'Software Bill of Materials : liste complète des dépendances embarquées dans un artefact (comme les ingrédients sur un emballage).' },
  { term: 'SHA-256', def: 'Empreinte cryptographique unique permettant de prouver qu’un fichier n’a subi aucune altération même d’un seul octet.' },
  { term: 'SLI / SLO', def: 'Indicateur mesuré (SLI) et objectif cible de fiabilité (SLO, ex: 99,9 % de disponibilité) d’un service en production.' },
  { term: 'Zero-Downtime', def: 'Mise à jour en production réalisée sans aucune interruption perceptible pour les utilisateurs connectés.' }
];
