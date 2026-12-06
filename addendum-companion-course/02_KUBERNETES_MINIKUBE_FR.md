# Addendum 2 : Kubernetes (K8s) avec Minikube sur VM Ubuntu 24.04 LTS

Docker permet de lancer un conteneur sur une machine. **Kubernetes** est l'orchestrateur qui gère des dizaines ou des milliers de conteneurs en production : il relance automatiquement un conteneur qui plante (*Self-Healing*), ajuste le nombre de copies selon la charge (*Scaling*), et met à jour votre application Tornado sans aucune coupure (*Rolling Update* & *Rollback*).

---

## 1. Les 6 Objets Kubernetes à Connaître
1. **Cluster & Node** : Le serveur (ou ensemble de serveurs) qui fait tourner Kubernetes. Avec **Minikube**, votre VM Ubuntu joue le rôle d'un cluster complet à 1 nœud.
2. **Pod** : La plus petite unité déployable (enveloppe réseau qui contient généralement 1 conteneur Docker Tornado). Un Pod est éphémère.
3. **Deployment** : Déclare l'état désiré (*« Je veux toujours 2 Pods de `pulse-order-tornado:1.0.0` en vie »*) et gère les mises à jour progressives.
4. **Service (`ClusterIP` / `NodePort`)** : Une adresse IP et un port stables qui répartissent automatiquement le trafic vers les Pods sains.
5. **ConfigMap & Secret** : Séparent la configuration (`APP_VERSION`) et les mots de passe de l'image Docker.
6. **Probes (`readinessProbe` / `livenessProbe`)** : Sondes HTTP `/healthz` intégrées directement dans le YAML Kubernetes.

---

## 2. TP Complet sur VM Ubuntu 24.04 : Déployer PulseOrder Tornado sur Minikube

### Étape 0 : Installer `kubectl` et `minikube` sur Ubuntu 24.04
```bash
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
rm -f kubectl
kubectl version --client

curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube
rm -f minikube-linux-amd64

minikube start --driver=docker
kubectl get nodes
```

### Étape 1 : Comprendre « Images Docker Hôte » vs « Images Minikube » (Le Piège N°1 !)

> **ATTENTION** : Sur votre VM Ubuntu, il existe **DEUX stockages d'images séparés** :
> 1. Le **Docker Engine de votre VM Ubuntu** (`docker images`), où `docker build` enregistre vos images.
> 2. Le **stockage interne isolé du nœud Minikube** (`minikube image ls`), où Kubernetes va réellement chercher les images pour démarrer vos Pods !
>
> Si vous lancez `kubectl apply` sans transférer l'image dans Minikube, Kubernetes essaie de la télécharger sur Docker Hub et échoue avec **`ErrImagePull` / `ImagePullBackOff`**.

**Les 3 méthodes pour rendre votre image visible dans Minikube :**
1. **Copier depuis le Docker hôte (la plus simple)** : `minikube image load pulse-order-tornado:1.0.0`
2. **Construire directement dans Minikube** : `minikube image build -t pulse-order-tornado:1.0.0 .`
3. **Basculer votre terminal sur le Docker interne de Minikube** : `eval $(minikube docker-env)` puis `docker build ...` *(et `eval $(minikube docker-env -u)` pour revenir au Docker d'Ubuntu)*.

**Règle YAML obligatoire** : Ajoutez toujours `imagePullPolicy: Never` (ou `IfNotPresent`) avec un tag précis (`1.0.0`, jamais `:latest` qui force `Always`).

```bash
cd ~/bootcamp-cicd/pulse-order
# Vérifier le stockage hôte Ubuntu vs stockage interne Minikube :
docker images | grep pulse-order
minikube image load pulse-order-tornado:1.0.0
minikube image load pulse-order-tornado:1.1.0
minikube image ls | grep pulse-order
```

### Étape 2 : Écrire les Manifestes Kubernetes (`k8s/configmap.yaml`, `deployment.yaml`, `service.yaml`)
```bash
mkdir -p k8s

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
EOF
```

### Étape 3 : Déployer, Tester, Auto-Guérir, Scaler & Rollback
```bash
kubectl apply -f k8s/
kubectl rollout status deployment/pulse-order
kubectl get pods,svc

# Tester l'API Tornado exposée par Minikube :
SERVICE_URL=$(minikube service pulse-order-svc --url)
curl -s "${SERVICE_URL}/healthz" && echo ""

# Auto-guérison (Self-Healing) : supprimez 1 Pod et regardez K8s le recréer !
POD_NAME=$(kubectl get pods -l app=pulse-order -o jsonpath='{.items[0].metadata.name}')
kubectl delete pod "${POD_NAME}"
kubectl get pods -l app=pulse-order

# Scaling horizontal (2 -> 4 Pods) :
kubectl scale deployment/pulse-order --replicas=4
kubectl get pods -l app=pulse-order

# Rolling Update vers v1.1.0 puis Rollback instantané :
kubectl set image deployment/pulse-order tornado-api=pulse-order-tornado:1.1.0
kubectl rollout status deployment/pulse-order
kubectl rollout history deployment/pulse-order
kubectl rollout undo deployment/pulse-order
```

---

## 5. Blue/Green & Rollback en 1 seconde dans Kubernetes (Sélecteur de `Service`)

En plus du **Rolling Update + `kubectl rollout undo`**, Kubernetes permet un vrai **Blue/Green** : deux Deployments (`pulse-blue` et `pulse-green`) tournent en parallèle et le `Service` bascule 100 % du trafic instantanément en changeant son `selector` (`slot: blue` <-> `slot: green`).

```bash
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
curl -s "${BG_URL}/healthz" && echo ""    # -> 1.0.0-blue

# Bascule instantanée Blue -> Green :
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"green"}}}'
curl -s "${BG_URL}/healthz" && echo ""    # -> 2.0.0-green

# Rollback instantané Green -> Blue (< 1 seconde, zéro redémarrage) :
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"blue"}}}'
curl -s "${BG_URL}/healthz" && echo ""    # -> 1.0.0-blue
```
