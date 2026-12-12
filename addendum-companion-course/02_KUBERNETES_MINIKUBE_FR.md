# Addendum 2 — Kubernetes Local avec Minikube (VM Ubuntu 24.04)

Docker sait faire tourner un conteneur sur une machine. Kubernetes (K8s) est le chef d'orchestre qui gère automatiquement des dizaines ou des milliers de conteneurs : il relance instantanément un Pod qui plante (Auto-guérison), adapte le nombre de copies à la charge (Scaling) et déploie de nouvelles versions sans coupure (Rolling Update & Rollback). Avec Minikube, vous exécutez un vrai cluster Kubernetes directement dans votre VM Ubuntu VMware.

```mermaid
flowchart LR
  USER["Utilisateur / curl
(Port NodePort :30080)"] --> SVC["Service Kubernetes
pulse-order-svc"]
  SVC --> P1["Pod 1
Tornado (:8888)"]
  SVC --> P2["Pod 2
Tornado (:8888)"]
  DEP["Deployment : pulse-order
(replicas: 2 · RollingUpdate)"] -.->|"Supervise & Auto-guérit"| P1
  DEP -.->|"Supervise & Auto-guérit"| P2
  CM["ConfigMap
pulse-order-config"] -.->|"Variables ENV"| P1
  CM -.->|"Variables ENV"| P2
```

> Architecture Kubernetes dans Minikube : un Service stable répartit le trafic vers les Pods gérés par le Deployment.

## 1. Objets Fondamentaux Kubernetes

| Objet Kubernetes | Analogie | Rôle |
| :--- | :--- | :--- |
| **Cluster & Node** | Le terrain et les serveurs | Un Node est une machine (ici votre VM Ubuntu via Minikube) qui héberge vos conteneurs. |
| **Pod** | La capsule contenant votre conteneur | Plus petite unité déployable dans K8s. Un Pod est jetable : s’il meurt, Kubernetes en crée un nouveau. |
| **Deployment** | Le chef d’équipe permanent | Garantit que N copies (replicas) tournent toujours, gère les Rolling Updates et conserve l’historique pour les Rollbacks. |
| **Service (ClusterIP / NodePort)** | Le standard téléphonique fixe | Donne une adresse stable devant des Pods dont les IP changent sans cesse, et répartit la charge entre eux. |
| **ConfigMap & Secret** | Les réglages externes (12-Factor) | Injectent configuration (APP_VERSION) et mots de passe dans les Pods sans reconstruire l’image Docker. |
| **Probes (readiness / liveness)** | Les sondes médicales /healthz | readinessProbe contrôle si le Pod peut recevoir du trafic ; livenessProbe redémarre un Pod bloqué. |

## 2. 3. Le Piège N°1 : Images Docker (VM Ubuntu) vs Images Minikube (Deux Mondes Séparés !)

C'est l'erreur que rencontrent 100 % des débutants lors de leur premier déploiement sur Minikube : vous venez de construire votre image avec docker build -t pulse-order-tornado:1.0.0 ., vous la voyez bien dans docker images, puis vous lancez kubectl apply -f k8s/… et votre Pod reste bloqué en rouge sur ErrImagePull ou ImagePullBackOff !

Pourquoi ? Parce que votre VM Ubuntu possède son propre moteur Docker hôte (Stockage A), tandis que Minikube tourne à l'intérieur d'un conteneur/nœud isolé qui possède son PROPRE moteur et son PROPRE stockage d'images (Stockage B). Les deux stockages ne communiquent pas automatiquement ! Quand Kubernetes démarre un Pod, il cherche uniquement dans le Stockage B ; ne trouvant rien, il tente de télécharger l'image sur Docker Hub Internet et échoue.

```mermaid
flowchart LR
  subgraph HOST["VM Ubuntu (Votre Terminal Normal)"]
    DB["docker build"] --> STORE_A[("Stockage A : Docker Hôte
(visible via: docker images)")]
  end

  subgraph MK["Nœud Minikube (Isolé)"]
    STORE_B[("Stockage B : Interne Minikube
(visible via: minikube image ls)")] --> POD["Pods Kubernetes
(Tornado :8888)"]
  end

  STORE_A -->|"Méthode 1 : minikube image load"| STORE_B
  DB -.->|"Méthode 2 : minikube image build
ou Méthode 3 : eval $(minikube docker-env)"| STORE_B
```

> Deux stockages d’images distincts : une image construite sur Ubuntu doit être chargée ou construite dans Minikube.

| Méthode | Commande | Explication |
| :--- | :--- | :--- |
| **1. Copier l’image (Recommandé)** | `minikube image load pulse-order-tornado:1.0.0` | Copie une image déjà construite sur votre Docker hôte Ubuntu vers le stockage interne de Minikube. Simple, explicite et sans effet de bord sur votre terminal. |
| **2. Construire dans Minikube** | `minikube image build -t pulse-order-tornado:1.0.0 .` | Demande directement à Minikube de lire le Dockerfile et de construire l’image dans son propre stockage interne (aucune copie nécessaire). |
| **3. Basculer le terminal sur Minikube** | `eval $(minikube docker-env)` | Redirige temporairement la commande docker de CE terminal vers le Docker interne de Minikube. Tapez eval $(minikube docker-env -u) pour revenir au Docker normal d’Ubuntu. |

> **Important** : Attention à imagePullPolicy dans k8s/deployment.yaml : si vous utilisez le tag :latest, Kubernetes force imagePullPolicy: Always (il essaie de télécharger depuis Internet et ignore votre image locale !). Utilisez TOUJOURS un tag de version précis (1.0.0) avec imagePullPolicy: Never (ou IfNotPresent).

## 3. TP Pratique Minikube sur VM Ubuntu 24.04 (Zéro Heredoc — édition nano)

### Étape 0 — Vérifier Docker Engine et installer kubectl & Minikube sur Ubuntu 24.04 LTS

**Objectif** : Garantir que Docker Engine (driver Minikube) et conntrack sont installés, puis installer les binaires officiels kubectl et Minikube et démarrer votre cluster Kubernetes local.

```bash
# 1. Installer les utilitaires requis + Docker Engine (si absent sur une VM neuve) :
sudo apt update && sudo apt install -y curl ca-certificates gnupg conntrack jq nano
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
fi

# 2. Télécharger et installer le client officiel kubectl :
K8S_ARCH="$(dpkg --print-architecture)"
curl -fsSLO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/${K8S_ARCH}/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
rm -f kubectl
kubectl version --client

# 3. Télécharger et installer Minikube :
curl -fsSLO "https://storage.googleapis.com/minikube/releases/latest/minikube-linux-${K8S_ARCH}"
sudo install "minikube-linux-${K8S_ARCH}" /usr/local/bin/minikube
rm -f "minikube-linux-${K8S_ARCH}"
minikube version

# 4. Démarrer le cluster Minikube sur le driver Docker :
minikube start --driver=docker
kubectl get nodes
```

**Résultat attendu** :

```text
kubectl, minikube et Docker installés, puis NAME: minikube · STATUS: Ready.
```

### Étape 1 — Charger vos images Docker Tornado locales dans Minikube

**Objectif** : S’assurer que les versions 1.0.0, 1.1.0 et 2.0.0 existent localement puis les charger dans le cluster Minikube sans passer par Docker Hub.

```bash
cd ~/bootcamp-cicd/pulse-order
# Créer/étiqueter les 3 versions locales si seules les sources ou la 1.0.0 sont présentes :
docker image inspect pulse-order-tornado:1.0.0 >/dev/null 2>&1 || docker build -t pulse-order-tornado:1.0.0 .
docker image inspect pulse-order-tornado:1.1.0 >/dev/null 2>&1 || docker tag pulse-order-tornado:1.0.0 pulse-order-tornado:1.1.0
docker image inspect pulse-order-tornado:2.0.0 >/dev/null 2>&1 || docker tag pulse-order-tornado:1.0.0 pulse-order-tornado:2.0.0

minikube image load pulse-order-tornado:1.0.0
minikube image load pulse-order-tornado:1.1.0
minikube image load pulse-order-tornado:2.0.0
minikube image ls | grep pulse-order
```

**Résultat attendu** :

```text
docker.io/library/pulse-order-tornado:1.0.0, 1.1.0 et 2.0.0 apparaissent dans la liste.
```

### Étape 2 — Créer les manifestes YAML (ConfigMap, Deployment & Service)

**Objectif** : Déclarer de manière idempotente 2 réplicas Tornado avec sondes /healthz, limites CPU/RAM et exposition NodePort.

```bash
mkdir -p k8s

# Ouvrir k8s/configmap.yaml avec nano :
nano k8s/configmap.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
apiVersion: v1
kind: ConfigMap
metadata:
  name: pulse-order-config
data:
  APP_VERSION: "1.0.0"
  CACHE_READY: "true"

# Ouvrir k8s/deployment.yaml avec nano :
nano k8s/deployment.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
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

# Ouvrir k8s/service.yaml avec nano :
nano k8s/service.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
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
```

**Résultat attendu** :

```text
3 fichiers YAML propres prêts dans k8s/.
```

### Étape 3 — Déployer sur Minikube et tester l’API Tornado en direct

**Objectif** : Appliquer les manifestes avec kubectl apply, vérifier que les 2 Pods sont Running (1/1 Ready) et appeler /healthz et /api/quote.

```bash
kubectl apply -f k8s/
kubectl rollout status deployment/pulse-order
kubectl get pods,svc

SERVICE_URL=$(minikube service pulse-order-svc --url)
echo "URL Minikube : ${SERVICE_URL}"
curl -s "${SERVICE_URL}/healthz" && echo ""
curl -s -X POST "${SERVICE_URL}/api/quote" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"K8s Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""
```

**Résultat attendu** :

```text
2 Pods READY 1/1 Running et réponse JSON Tornado avec total: 129.6.
```

### Étape 4 — Expériences Magiques : Auto-Guérison, Scaling & Rolling Update / Rollback

**Objectif** : Constater concrètement pourquoi les entreprises utilisent Kubernetes en production.

```bash
# 1. AUTO-GUÉRISON (Self-Healing) : supprimez un Pod et observez K8s en recréer un autre aussitôt !
POD_NAME=$(kubectl get pods -l app=pulse-order -o jsonpath='{.items[0].metadata.name}')
kubectl delete pod "${POD_NAME}"
kubectl get pods -l app=pulse-order

# 2. SCALING HORIZONTAL : passer de 2 à 4 Pods en une commande
kubectl scale deployment/pulse-order --replicas=4
kubectl get pods -l app=pulse-order

# 3. ROLLING UPDATE vers v1.1.0 puis ROLLBACK instantané !
kubectl set image deployment/pulse-order tornado-api=pulse-order-tornado:1.1.0
kubectl rollout status deployment/pulse-order
kubectl rollout history deployment/pulse-order
kubectl rollout undo deployment/pulse-order
kubectl rollout status deployment/pulse-order
```

**Résultat attendu** :

```text
Le Pod supprimé est recréé automatiquement, 4 Pods tournent après scale, et rollout undo revient proprement à v1.0.0.
```

### Étape 5 — Déploiement Blue/Green & Rollback en 1 seconde dans Kubernetes (Sélecteur de Service)

**Objectif** : Reproduire le pattern Blue/Green dans Minikube : 2 Deployments (pulse-blue v1.0.0 et pulse-green v2.0.0) tournent en parallèle, et le Service bascule 100 % du trafic instantanément en changeant son label selector (slot: blue <-> slot: green).

```bash
# 1. Créer les 2 Deployments Blue (v1.0.0) et Green (v2.0.0) + le Service pointant sur Blue
# Ouvrir k8s/blue-green.yaml avec nano :
nano k8s/blue-green.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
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

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
kubectl apply -f k8s/blue-green.yaml
kubectl rollout status deployment/pulse-blue
kubectl rollout status deployment/pulse-green

BG_URL=$(minikube service pulse-bg-svc --url)
curl -s "${BG_URL}/healthz" && echo ""    # -> "version": "1.0.0-blue"

# 2. BASCULE BLUE -> GREEN (zéro coupure : on change uniquement le selector du Service !)
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"green"}}}'
curl -s "${BG_URL}/healthz" && echo ""    # -> "version": "2.0.0-green"

# 3. ROLLBACK INSTANTANÉ GREEN -> BLUE (< 1 seconde, les Pods Blue sont toujours prêts !)
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"blue"}}}'
curl -s "${BG_URL}/healthz" && echo ""    # -> "version": "1.0.0-blue"
```

**Résultat attendu** :

```text
Le trafic passe instantanément de 1.0.0-blue à 2.0.0-green, puis revient à 1.0.0-blue en < 1 seconde via kubectl patch service (sans redémarrer aucun Pod).
```

## 4. Aide-Mémoire `kubectl`

| Commande | Description |
| :--- | :--- |
| `kubectl get pods,svc,deploy` | Lister l’état de tous les Pods, Services et Deployments actifs. |
| `kubectl describe pod <nom-pod>` | Diagnostic complet (Events) quand un Pod reste en Pending ou CrashLoopBackOff. |
| `kubectl logs -f <nom-pod>` | Afficher en temps réel les logs stdout/stderr du conteneur dans le Pod. |
| `kubectl exec -it <nom-pod> -- /bin/sh` | Ouvrir un shell interactif à l’intérieur d’un Pod en cours d’exécution. |
| `kubectl apply -f k8s/` | Appliquer ou mettre à jour de manière déclarative tous les YAML d’un dossier. |
| `kubectl scale deployment/pulse-order --replicas=3` | Ajuster instantanément le nombre de copies (Pods). |
| `kubectl rollout status deployment/pulse-order` | Suivre en direct la progression d’une mise à jour Rolling Update. |
| `kubectl rollout history deployment/pulse-order` | Afficher l’historique des révisions d’un Deployment avant un rollback. |
| `kubectl rollout history deployment/pulse-order --revision=2` | Inspecter le détail exact du manifeste d’une révision précise avant retour arrière. |
| `kubectl rollout undo deployment/pulse-order` | Rollback natif Kubernetes vers la révision immédiatement précédente. |
| `kubectl rollout undo deployment/pulse-order --to-revision=1` | Rollback ciblé vers un numéro de révision stable précis de l’historique. |
| `kubectl get pdb,hpa` | Vérifier les budgets d’interruption (PodDisruptionBudget) et l’autoscaling horizontal (HPA). |
| `kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"blue"}}}'` | Bascule ou Rollback Blue/Green instantané (< 1s) en changeant le sélecteur du Service. |
| `minikube dashboard` | Ouvrir l’interface web officielle de supervision Kubernetes. |
| `minikube stop` | Mettre en pause le cluster pour libérer la RAM sur votre VM Ubuntu. |

## 5. Diagnostic & Dépannage Kubernetes

| Symptôme | Cause racine | Action corrective |
| :--- | :--- | :--- |
| **ErrImagePull / ImagePullBackOff** | L’image locale existe sur Ubuntu mais pas dans le stockage interne de Minikube, ou imagePullPolicy vaut Always. | Exécutez minikube image load pulse-order-tornado:1.0.0 et vérifiez imagePullPolicy: IfNotPresent dans le YAML. |
| **CrashLoopBackOff** | Le conteneur démarre puis plante immédiatement (exception Python, module manquant ou port déjà occupé). | Lisez les logs du crash précédent : kubectl logs <nom-pod> --previous. |
| **Pod bloqué en Pending** | Le cluster Minikube n’a plus assez de CPU/RAM libre pour satisfaire resources.requests. | Inspectez la section Events en bas de : kubectl describe pod <nom-pod>. |
| **OOMKilled (Exit Code 137)** | Le noyau Linux (cgroup) a tué le conteneur car il a dépassé sa limite resources.limits.memory. | Augmentez limits.memory dans deployment.yaml (ex: 128Mi -> 256Mi) ou traquez une fuite mémoire. |
| **Service ne répond pas (Connection refused / Timeout)** | Le selector du Service ne correspond pas aux labels des Pods, ou la readinessProbe (/healthz) est rouge. | Vérifiez que des IP de Pods apparaissent bien dans : kubectl get endpoints pulse-order-svc. |

## 6. Idées Reçues & Fausses Croyances sur Kubernetes (Vrai / Faux)

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Un Pod Kubernetes est simplement le nouveau nom d’un Conteneur Docker »** | Un Pod est une enveloppe logique pouvant contenir 1 conteneur principal + des conteneurs auxiliaires (sidecars logs/mTLS) qui partagent exactement la même adresse IP (localhost) et les mêmes volumes. | Ne créez jamais un Pod nu en production : pilotez-le toujours via un Deployment qui gère réplicas, Rolling Update et auto-guérison. |
| **« Modifier un ConfigMap ou un Secret met immédiatement à jour les variables ENV des Pods actifs »** | Sous Linux, les variables d’environnement d’un processus sont figées à sa naissance ! Modifier un ConfigMap injecté via envFrom ne change rien dans les Pods déjà démarrés tant qu’un rollout restart n’a pas lieu. | Après modification d’un ConfigMap injecté en ENV, lancez : kubectl rollout restart deployment/pulse-order. |
| **« Dépasser limits.cpu tue le Pod tout comme dépasser limits.memory »** | Asymétrie fondamentale du noyau Linux : le CPU est une ressource compressible (le Pod est simplement ralenti / throttlé), tandis que la RAM est incompressible (dépasser limits.memory déclenche immédiatement OOMKilled Exit 137) ! | Dimensionnez toujours requests.memory = limits.memory avec une marge réaliste mesurée sous charge. |
| **« Un Secret Kubernetes (type: Opaque) chiffre mes mots de passe de manière sécurisée car il est en Base64 »** | Base64 n’est PAS un chiffrement, c’est un simple encodage réversible en 1 seconde sans clé (echo "..." \| base64 -d) ! Par défaut, etcd stocke les Secrets non chiffrés si EncryptionConfiguration n’est pas activé. | Ne commitez jamais un Secret YAML Base64 dans Git ; injectez depuis HashiCorp Vault (External Secrets / Agent) et restreignez le RBAC. |
| **« Une livenessProbe et une readinessProbe font le même travail : autant pointer les deux sur la même vérification »** | Piège de cascade catastrophique : si votre base SQL ralentit 5 secondes et que votre livenessProbe teste SQL, Kubernetes TUE et redémarre tous vos Pods en boucle au lieu de simplement couper le trafic entrant ! | livenessProbe = « mon processus Python est-il vivant ? » (léger) ; readinessProbe = « mes dépendances sont-elles prêtes à servir du trafic ? ». |
