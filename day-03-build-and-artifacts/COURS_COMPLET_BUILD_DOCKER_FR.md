# Cours Complet Jour 3 — Docker, Registry Privé (:5000 / Harbor), Scan Trivy & SBOM

## Définitions, Fondations & Acronymes du Jour 3

| Terme / Acronyme | Analogie | Définition |
| :--- | :--- | :--- |
| **Adresse IP & Port Réseau** | Adresse d’immeuble + numéro d’appartement | L’adresse IP désigne une machine sur le réseau (ex : 192.168.1.40) ; le Port (0 à 65535) désigne le logiciel précis qui écoute dessus (80 = HTTP, 443 = HTTPS, 3000 = Gitea, 8090 = Jenkins). |
| **Air-Gapped (Réseau Isolé)** | Salle blanche coupée d’Internet | Environnement physique ou logique totalement coupé d’Internet public (banque, défense, industrie), imposant des dépôts miroirs internes (Nexus, Harbor, base CVE Trivy locale). |
| **Artefact** | Boîte scellée sortie d’usine | Paquet immuable et versionné produit par le build (.tar.gz, roue Python .whl ou image Docker), prêt à être déployé sans reconstruction. |
| **cgroups (Control Groups)** | Compteur électrique CPU / RAM | Mécanisme du noyau Linux utilisé par Docker et Kubernetes pour plafonner strictement le CPU et la mémoire RAM qu’un conteneur a le droit de consommer. |
| **CNCF (Cloud Native Computing Foundation)** | Organisme gardien des standards modernes | Fondation open-source fédérant les grands standards Cloud-Native modernes : Kubernetes, Prometheus, ArgoCD, Harbor, OpenTelemetry. |
| **Conteneur (Docker / OCI)** | Appartement isolé dans un même immeuble | Processus Linux isolé (Namespaces + cgroups) embarquant l’application et son runtime exact tout en partageant le noyau de l’hôte. |
| **Cosign (Signature Cryptographique OCI)** | Cachet cryptographique infalsifiable sur le digest d’une image | Outil standard CNCF / Sigstore permettant de signer cryptographiquement le digest SHA-256 d’une image de conteneur en sortie de CI (cosign sign) et d’en vérifier l’authenticité avant déploiement (cosign verify), même en réseau hors-ligne. |
| **CVE / CVSS** | Numéro de faille + note de gravité 0 à 10 | Identifiant mondial officiel d’une faille de sécurité publique (Common Vulnerabilities and Exposures) accompagné d’une note de gravité de 0 à 10 (CVSS). |
| **Dependency Confusion & Typosquatting** | Faux paquet piégé au nom quasi identique sur un dépôt public | Attaques Supply-Chain où un attaquant publie sur PyPI ou npm un paquet malveillant imitant une faute de frappe (typosquatting) ou portant le nom d’une bibliothèque interne avec un numéro de version supérieur (dependency confusion). |
| **Distroless (Image Minimale Sans Shell)** | Fourgon blindé sans poignée ni boîte à outils pour un intrus | Image de conteneur ultra-minimale ne contenant que l’exécutable et ses bibliothèques vitales — sans shell (/bin/sh), sans gestionnaire de paquets (apt/apk) ni utilitaires système — réduisant drastiquement les CVE et l’impact d’une intrusion. |
| **Dockerfile & Image en Couches** | La recette écrite & les calques figés en cache | Le Dockerfile est la recette texte versionnée dans Git (FROM, COPY, RUN, USER, CMD) ; l’Image Docker est le paquet immuable en couches lecture seule généré à partir de cette recette. |
| **Ephemeral Container (kubectl debug)** | Valise de diagnostic branchée temporairement sur un moteur scellé | Conteneur de débogage temporaire attaché à chaud par Kubernetes (kubectl debug -it) aux namespaces d’un Pod Distroless actif, permettant d’inspecter un incident sans jamais embarquer de shell dans l’image de production. |
| **FaaS / Serverless** | Taxi à la course sans posséder la voiture | Function as a Service : exécution de fonctions à la demande facturées à la durée réelle sans administrer de serveur sous-jacent. |
| **IaaS / PaaS / SaaS** | Louer une cuisine vs un restaurant | Les 3 niveaux de service Cloud : Infrastructure (VMs et réseau nus), Platform (runtime géré sans OS à administrer) et Software (logiciel clé en main). |
| **Immutable Infrastructure** | Remplacer l’ampoule plutôt que la réparer | Principe consistant à ne jamais modifier un serveur en place : à chaque mise à jour, on déploie une nouvelle image propre et on détruit l’ancienne. |
| **localhost (127.0.0.1) vs 0.0.0.0** | Parler dans son miroir vs ouvrir toutes les fenêtres | 127.0.0.1 (localhost) n’accepte que les connexions de la machine elle-même (100 % privé). 0.0.0.0 écoute sur toutes les interfaces réseau (indispensable à l’intérieur d’un conteneur Docker). |
| **Namespace Linux** | Cloisons invisibles entre conteneurs | Isolation du noyau Linux donnant à chaque conteneur sa propre vue privée des processus (PID), du réseau (NET) et des fichiers (MNT). |
| **OCI (Open Container Initiative)** | Norme ISO des conteneurs logiciels | Standard industriel ouvert définissant le format des images et runtimes de conteneurs, assurant leur portabilité entre Docker, Podman et Kubernetes. |
| **On-Premise (Sur Site)** | Serveurs dans vos propres locaux | Hébergement de l’infrastructure et des logiciels dans les propres serveurs privés de l’entreprise, offrant une souveraineté complète. |
| **OverlayFS** | Calques transparents superposés | Système de fichiers en couches utilisé par Docker : couches d’image en lecture seule + fine couche d’écriture éphémère par conteneur. |
| **Permissions Linux (chmod r/w/x)** | Lire, modifier ou exécuter un fichier | Chaque fichier définit Propriétaire / Groupe / Autres : r (4) = lecture, w (2) = écriture, x (1) = exécution. Exemple : chmod 600 .env (privé propriétaire) ; chmod +x script.sh (exécutable). |
| **Pets vs Cattle** | Animal unique vs troupeau standardisé | Métaphore DevOps : abandonner les serveurs artisanaux irremplaçables (Pets) au profit de serveurs standardisés et remplaçables en quelques secondes (Cattle). |
| **Processus, PID & Démon (systemd)** | Programme vivant + numéro d’immatriculation | Un programme en cours d’exécution est un processus portant un numéro PID unique. Un démon (service géré par systemd comme Nginx ou Jenkins) tourne en arrière-plan et redémarre automatiquement. |
| **Promotion d’Artefact Immuable** | Faire avancer exactement le même flacon scellé du labo à la pharmacie | Discipline consistant à construire l’image OCI une seule fois en CI et à promouvoir exactement le même digest SHA-256 signé à travers Dev, Staging puis Production — en interdisant tout docker build spécifique par environnement. |
| **SBOM (Software Bill of Materials)** | Liste des ingrédients sur un emballage | Inventaire complet et normalisé (CycloneDX / SPDX) de tous les paquets et versions embarqués dans un livrable logiciel. |
| **SHA-256 / SHA-1** | Empreinte digitale à sens unique | Empreinte cryptographique unique prouvant qu’un fichier, un commit ou une image n’a subi aucune altération même d’un seul octet. |
| **SLSA (Supply-chain Levels for Software Artifacts)** | Traçabilité certifiée AOC du code source jusqu’au conteneur déployé | Cadre de sécurité gradué (niveaux 1 à 3+) garantissant l’intégrité de la chaîne logistique logicielle : build automatisé sur runner éphémère isolé, attestation de provenance signée et vérification cryptographique avant mise en production. |
| **Utilisateur standard vs root & sudo** | Locataire vs passe-partout du gardien | Un compte utilisateur normal ne peut pas casser le système. root est le super-administrateur absolu ; sudo prête temporairement ses privilèges pour une commande précise. |
| **Variable d’Environnement & PATH** | Post-it de configuration en mémoire | Paire CLE=VALEUR lue par les programmes au démarrage (ex : PORT=8888, VAULT_ADDR=...). PATH liste les dossiers (/usr/bin, .venv/bin) où Linux cherche vos commandes. |
| **Volume Docker (-v)** | Un disque dur externe branché au conteneur | Espace de stockage monté depuis l’hôte Ubuntu permettant de conserver durablement les données (dépôts Gitea, base PostgreSQL, métriques Prometheus) quand un conteneur est remplacé. |

## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)

### 1. Construire & Inspecter des Images Docker Durcies

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `docker build -t <nom>:<version> .` | Construit une image immuable à partir du Dockerfile courant avec un tag sémantique explicite. | `docker build -t pulse-order-tornado:1.0.0 .` → *Successfully tagged pulse-order-tornado:1.0.0* |
| `docker build --no-cache -t <nom>:<version> .` | Force la reconstruction intégrale de toutes les couches sans utiliser le cache local. | `docker build --no-cache -t pulse-order-tornado:1.0.0 .` → *Reconstruit chaque étape RUN/COPY depuis zéro* |
| `docker images [filtre]` | Liste les images présentes sur la VM Ubuntu avec leur tag, ID unique et poids réel sur disque. | `docker images pulse-order-tornado` → *pulse-order-tornado   1.0.0   9c4a1f2e8b10   148MB* |
| `docker history <image>` | Inspecte chaque couche empilée de l’image, sa taille et la commande qui l’a produite. | `docker history pulse-order-tornado:1.0.0` → *Affiche l’empilement python:3.12.8-slim -> pip install -> COPY src/* |

**Scénario concret — Vérifier l’efficacité du cache par couches lors d’une modification de code :**

```bash
docker build -t pulse-order-tornado:1.0.0 .   # 1er build : télécharge + pip install (~12s)
# Modifiez une ligne dans src/app.py puis reconstruisez :
docker build -t pulse-order-tornado:1.0.1 .   # 2e build : CACHED sur pip install -> terminé en 0,6s !
```

### 2. Lancer, Surveiller & Déboguer un Conteneur Non-Root

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `docker run -d --name <nom> -p 127.0.0.1:<hôte>:<conteneur> <image>` | Démarre le conteneur en arrière-plan en n’exposant le port qu’en local sur la VM Ubuntu. | `docker run -d --name pulse-api -p 127.0.0.1:8888:8888 pulse-order-tornado:1.0.0` → *Démarre le conteneur et écoute sur http://127.0.0.1:8888* |
| `docker ps -a` | Liste les conteneurs actifs ou arrêtés ainsi que l’état temps réel de leur sonde HEALTHCHECK. | `docker ps -a --filter "name=pulse-api"` → *Up 24 seconds (healthy)   127.0.0.1:8888->8888/tcp* |
| `docker logs -f <conteneur>` | Suit en direct les journaux stdout/stderr émis par l’application Tornado. | `docker logs --tail 20 pulse-api` → *PulseOrder Tornado listening on 0.0.0.0:8888 (version=1.0.0)* |
| `docker exec <conteneur> <commande>` | Exécute une commande de diagnostic dans le conteneur (ex : prouver qu’il ne tourne pas en root !). | `docker exec pulse-api id` → *uid=10001(appuser) gid=10001(appuser) -> Zéro privilège root !* |
| `docker inspect --format "{{.State.Health.Status}}" <conteneur>` | Extrait proprement le statut exact de santé du conteneur pour un script d’automatisation. | `docker inspect --format "{{.State.Health.Status}}" pulse-api` → *healthy* |
| `docker stats --no-stream` | Mesure instantanément la consommation réelle RAM et CPU de vos conteneurs. | `docker stats --no-stream pulse-api` → *CPU %: 0.08%   MEM USAGE: 28.4MiB / 3.8GiB* |

**Scénario concret — Smoke Test complet d’une image fraîchement construite :**

```bash
docker run -d --name smoke-test -p 127.0.0.1:8888:8888 pulse-order-tornado:1.0.0
docker exec smoke-test whoami                  # -> appuser
curl -fsS http://127.0.0.1:8888/healthz        # -> {"status":"ok","service":"pulse-order"}
docker rm -f smoke-test
```

### 3. Registry Privé (:5000 / Harbor), Scan CVE Trivy Offline & SBOM SHA-256

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `trivy image --severity CRITICAL,HIGH --exit-code 1 <image>` | Bloque le pipeline (exit 1) si l’image embarque une vulnérabilité système ou Python critique. | `trivy image --severity CRITICAL --exit-code 1 pulse-order-tornado:1.0.0` → *Total: 0 (CRITICAL: 0) -> Image autorisée !* |
| `trivy image --offline-scan --skip-db-update <image>` | Exécute le scan CVE Trivy en réseau 100 % isolé (Air-Gapped) à partir de la base CVE locale. | `trivy image --offline-scan --skip-db-update --format cyclonedx -o sbom.json pulse-order-tornado:1.0.0` → *Génère l’inventaire réglementaire sbom.json hors-ligne* |
| `docker tag <src> localhost:5000/<img:tag> && docker push ...` | Publie l’image validée dans votre Registry Docker privé interne (:5000 ou Harbor) sans passer par Internet. | `docker tag pulse-order-tornado:1.0.0 127.0.0.1:5000/pulse-order:1.0.0 && docker push 127.0.0.1:5000/pulse-order:1.0.0` → *1.0.0: digest: sha256:4e91c8b2... size: 948* |
| `docker save <image> -o <archive.tar> && docker load -i <archive.tar>` | Exporte une image complète en fichier .tar scellé pour la transférer vers une zone haute sécurité. | `docker save pulse-order-tornado:1.0.0 -o dist/pulse-1.0.0.tar && sha256sum dist/pulse-1.0.0.tar` → *7f83b165...  dist/pulse-1.0.0.tar* |
| `docker rm -f <nom> && docker system prune -f` | Supprime un conteneur de test et nettoie les couches orphelines pour garder le disque propre. | `docker rm -f pulse-api && docker image prune -f` → *Total reclaimed space: 64.2MB* |
| `cosign generate-key-pair && cosign sign --key cosign.key <img@sha256>` | Génère une paire de clés hors-ligne et signe cryptographiquement le digest SHA-256 immuable dans votre Registry privé. | `COSIGN_PASSWORD="" cosign sign --key cosign.key 127.0.0.1:5000/pulse-order@sha256:4e91c8b2...` → *Pushing signature to: 127.0.0.1:5000/pulse-order:sha256-4e91c8b2.sig* |
| `cosign verify --key cosign.pub <img@sha256>` | Vérifie avec la clé publique que l’image correspond bit pour bit à l’artefact signé par la CI avant tout lancement en production. | `cosign verify --key cosign.pub 127.0.0.1:5000/pulse-order@sha256:4e91c8b2...` → *The cosign claims were validated -> Signature authentique (exit code 0)* |

**Scénario concret — Publier et vérifier son image sur le Registry Privé local (:5000) :**

```bash
docker run -d --name local-registry -p 127.0.0.1:5000:5000 registry:2
docker tag pulse-order-tornado:1.0.0 127.0.0.1:5000/pulse-order:1.0.0
docker push 127.0.0.1:5000/pulse-order:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog    # -> {"repositories":["pulse-order"]}
```

## 1. Pourquoi Docker si je peux juste copier mes fichiers .py sur le serveur et lancer pip install ? — Les 4 Vrais « Pourquoi »

Maintenant que votre code est versionné (Jour 1) et testé (Jour 2), posons la question que tout le monde a en tête au Jour 3 : « Pourquoi apprendre Docker au lieu de simplement copier mes fichiers src/*.py en SSH sur le serveur de production et taper pip install -r requirements.txt ? »

• POURQUOI N°1 — Tuer définitivement « Ça marche sur ma VM, pas sur le serveur ! » : le serveur de prod a souvent un autre Python (3.10 au lieu de 3.12), d'autres librairies C système (glibc, libssl) ou des conflits avec une autre appli déjà installée dessus. Un conteneur embarque votre code ET son environnement exact (Python 3.12.8 + Tornado 6.6.1) dans une boîte scellée.

• POURQUOI N°2 — « Build Once, Deploy Anywhere » (Zéro Reconstruction en Prod) : relancer pip install sur le serveur de prod peut planter si Internet coupe ou si une dépendance change entre-temps. Avec Docker, on fabrique UNE SEULE image immuable scellée en SHA-256 : les mêmes octets exacts passent de votre PC au Staging puis à la Production (seules les variables d'environnement changent).

• POURQUOI N°3 — Isolation & Densité (10x plus léger qu'une Machine Virtuelle) : faire cohabiter 15 services différents (Python 3.12, Redis, PostgreSQL, Nginx) sur un seul serveur avec des quotas CPU/RAM stricts (cgroups) et un démarrage en 0,3 seconde.

• POURQUOI N°4 — Sécurité & Chaîne Logistique Vérifiable : exécution non-root, scan CVE avant déploiement (Trivy), inventaire permanent des ~90 paquets OS + Python (SBOM CycloneDX) et signature cryptographique (Cosign).

```mermaid
flowchart LR
  SRC["Code validé (CI Verte)"] --> AUDIT["1. Audit Sécurité
Dockerfile (6 règles)"]
  AUDIT --> PKG["2. Build Image Immuable
pulse-order-tornado:1.0.0"]
  PKG --> SHA["3. Scellé SHA-256
+ SBOM (sbom.json)"]
  SHA --> STG["Pré-production
(ENV=staging)"]
  SHA --> PRD["Production
(ENV=production)"]
```

> *Principe Build Once, Deploy Anywhere : les mêmes octets vérifiés sont déployés partout.*

## 2. Sous le Capot de Docker : Conteneur vs VM, Namespaces, cgroups, OverlayFS & Volumes

Beaucoup de débutants pensent qu'un conteneur Docker est « une petite machine virtuelle ». C'est faux — et comprendre la vraie différence change tout pour le débogage sur Ubuntu ! Un conteneur est en réalité un simple processus Linux normal (ici python -m src.app) isolé par deux mécanismes du noyau Linux :

• Linux Namespaces (l'isolation) : donne au conteneur l'illusion d'avoir sa propre table de processus (PID 1), son propre réseau IP virtuel (NET) et son propre système de fichiers racine / (MNT) — il ne peut ni voir ni tuer les processus de votre VM Ubuntu.

• Linux cgroups (les limites matérielles) : empêche un conteneur buggé de consommer 100 % du CPU ou toute la RAM de la VM (ex : docker run --memory=256m --cpus=0.5 ...).

• OverlayFS & Persistance (Volumes vs Bind Mounts) : une Image Docker est un empilement de couches en lecture seule. Quand vous lancez un conteneur, Docker pose une fine couche d'écriture éphémère par-dessus — dès que vous faites docker rm, cette couche disparaît ! Pour conserver des données (base de données, uploads) ou partager un dossier local, utilisez un Volume géré par Docker (-v pgdata:/var/lib/postgresql/data) ou un Bind Mount (-v $(pwd):/app).

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Machine Virtuelle (VMware / Hyper-V)** | Émule du matériel complet et démarre un noyau OS invité entier (Ubuntu/Windows) par VM. | Isolation maximale (multi-OS, noyau différent), mais lourd (2–4 Go RAM, 30s de boot). |
| **Conteneur Docker (Namespaces + cgroups)** | Partage le noyau Linux de l’hôte ; isole uniquement processus, réseau et fichiers. | Microservices et CI/CD : démarre en < 0,5s, consomme ~30 Mo RAM, identique du laptop à la prod. |
| **Volume Docker (-v nom:/chemin)** | Stockage persistant géré par Docker dans /var/lib/docker/volumes/ (survit à docker rm). | Indispensable en production pour toute base de données (PostgreSQL, Redis, fichiers clients). |
| **Bind Mount (-v ./dossier:/app)** | Monte directement un dossier de votre VM Ubuntu à l’intérieur du conteneur en temps réel. | Uniquement en développement local (hot-reload) ou pour injecter un fichier de config / modèle ML en lecture seule (:ro). |
| **Docker Compose (compose.yaml)** | Déclare et démarre en 1 commande (docker compose up -d) plusieurs conteneurs (API + Redis/PostgreSQL) sur un réseau virtuel privé. | Indispensable dès que votre app parle à une base ou un cache : les services se joignent par leur NOM DNS (ex: redis:6379, jamais localhost !). |

## 3. Conteneurs Docker, Images, Réseau (-p), Multi-Stage & Cache par Couches

Avant les années 1950, charger un cargo prenait une semaine car les sacs de blé, les caisses en bois et les tonneaux avaient tous des tailles différentes. L'invention du conteneur maritime standardisé a révolutionné le commerce mondial : peu importe ce qu'il y a à l'intérieur, n'importe quel bateau, train ou camion sait le transporter.

Un Conteneur Docker applique exactement cette idée au logiciel : il enferme dans une boîte standardisée votre application + Python 3.12.8 exact + Tornado + ses dépendances système. Que vous lanciez ce conteneur sur votre VM Ubuntu, sur un serveur d'entreprise ou sur Kubernetes/Cloud Run, il se comporte au millimètre près de la même façon.

```mermaid
flowchart TB
  L1["Couche 1 (En cache) : FROM python:3.12.8-slim
Système léger + Python 3.12 figé"]
  L2["Couche 2 (En cache) : COPY requirements.txt + pip install
Dépendances Tornado en cache"]
  L3["Couche 3 (Reconstruite en 1s) : COPY src/ ./src/ + USER appuser
Votre code applicatif isolé"]
  L4["Couche 4 : HEALTHCHECK + CMD [python, -m, src.app]
Sonde santé et démarrage propre"]

  L1 --> L2 --> L3 --> L4
```

> *Empilement en couches Docker : on place ce qui change rarement en haut (en cache) et le code en bas.*

### Le piège réseau classique : 0.0.0.0 dans le conteneur vs -p 127.0.0.1:8888:8888 sur l’hôte

Dans un conteneur Docker, votre serveur Tornado DOIT écouter sur address='0.0.0.0' (toutes les interfaces du conteneur) — s'il écoute sur 127.0.0.1 à l'intérieur, aucun trafic venant de l'extérieur du conteneur ne pourra l'atteindre ! Côté hôte Ubuntu, -p 127.0.0.1:8881:8888 relie le port local 8881 de la VM (accessible uniquement à Nginx) au port 8888 du conteneur.

### Aller plus loin en production : le Multi-Stage Build (Build en 2 étapes)

Si votre projet Python ou Go/Rust a besoin de compilateurs lourds (gcc, build-essential, 400 Mo) uniquement pour compiler les paquets, utilisez un Multi-Stage Build : une étape 'FROM python:3.12.8 AS builder' compile les roues (.whl), puis l'image finale 'FROM python:3.12.8-slim' copie uniquement les paquets compilés sans aucun compilateur — image 3x plus petite et surface d'attaque minimale !

### Décoder les 3 paires de mots-clés qui piègent tous les débutants (COPY vs ADD, ARG vs ENV, CMD vs ENTRYPOINT)

• COPY vs ADD : utilisez TOUJOURS COPY ! ADD décompresse silencieusement les .tar.gz et télécharge des URLs externes (risque sécurité). • ARG vs ENV : ARG n'existe QUE pendant le 'docker build' (invisible au runtime) ; ENV persiste dans le conteneur vivant (et reste lisible dans 'docker history' -> jamais de secret !). • ENTRYPOINT vs CMD : ENTRYPOINT fixe l'exécutable principal (ex: ["python", "-m", "src.app"]) ; CMD fournit les arguments par défaut facilement remplaçables lors du 'docker run'.

### Spécial Ingénieurs Data & Forecast : Ne JAMAIS copier 2 Go de CSV/Modèles dans l’image !

Une image Docker doit contenir le CODE et les DÉPENDANCES (~150 Mo), jamais vos jeux de données historiques (CSV/Parquet) ni vos gros modèles entraînés (.onnx/.pkl). Montez-les en volume lecture seule (-v /data/models:/app/models:ro) au démarrage : votre image reste légère, le build prend 2 secondes et vous mettez à jour le modèle sans rebuilder l'image !

## 4. Les 6 Règles d’Or d’un Dockerfile de Production

Un Dockerfile mal écrit peut transformer une petite faille applicative en prise de contrôle totale du serveur ou faire fuiter vos mots de passe dans le Registry. Voici les 6 règles vérifiées en entreprise (et dans notre pipeline du Jour 4) :

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **1. Image épinglée (jamais :latest)** | FROM python:latest change silencieusement de version majeure et casse vos builds du jour au lendemain. | `FROM python:3.12.8-slim` |
| **2. Utilisateur non-root (USER)** | Par défaut, un conteneur tourne en super-administrateur root ! Si un attaquant compromet l'API, il a tous les droits. | `groupadd --system appgroup && useradd --system --gid appgroup appuser puis USER appuser` |
| **3. Sonde de santé (HEALTHCHECK)** | Si l'application gèle sans planter, Docker ou l'orchestrateur continue de lui envoyer des utilisateurs. | `HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz')" \|\| exit 1` |
| **4. CMD au format tableau JSON** | Écrire CMD python -m src.app passe par un shell /bin/sh qui avale le signal d’arrêt propre SIGTERM (arrêt brutal au bout de 10s). | `CMD ["python", "-m", "src.app"]` |
| **5. Fichier .dockerignore complet** | Sans .dockerignore, COPY . embarque votre fichier .env (secrets), .venv/ et tout votre dossier .git/ dans l’image ! | `Lister .git, .env, .venv et __pycache__ dans .dockerignore` |
| **6. Zéro secret dans ENV ou ARG** | Toute personne qui inspecte l’image (docker history) peut lire en clair les variables ENV gravées dans le Dockerfile. | `Injecter les secrets uniquement au démarrage (docker run -e ... ou --env-file)` |

## 5. Idées Reçues & Erreurs Classiques de Débutant sur Docker, Images, Réseau & Sécurité

Docker paraît magique au premier abord (« je lance docker run et ça marche ! »), ce qui engendre énormément de fausses croyances : confondre un conteneur avec une VM, croire que EXPOSE ouvre un port, penser que supprimer un secret à la ligne suivante du Dockerfile l'efface de l'image, ou ignorer que Docker contourne le pare-feu UFW d'Ubuntu !

Voici les 8 idées reçues fondamentales à déconstruire sur les conteneurs et les 8 erreurs classiques de débutant à éviter absolument avant la production :

> **Audit de sécurité en 10 secondes sur n’importe quelle image Docker**
> Avant de pousser une image vers votre Registry interne, prenez l'habitude d'inspecter ses couches réelles (docker history), son utilisateur effectif (whoami != root) et la table des ports réellement exposés sur l'hôte Ubuntu (ss -tulpn).

```mermaid
flowchart LR
  subgraph BAD["FAUX : 2 lignes RUN séparées (le fichier reste dans la Couche 1 !)"]
    L1["Couche 1 : RUN cp token.txt /tmp/
(+1 Ko gravé à vie en lecture seule)"] --> L2["Couche 2 : RUN rm /tmp/token.txt
(Masqué en surface, mais lisible dans Couche 1 !)"]
  end
  subgraph NET["PIÈGE RÉSEAU : Où écoute 127.0.0.1 vs 0.0.0.0 ?"]
    HOST["Hôte Ubuntu : -p 127.0.0.1:8881:8888
(Protégé : seul Nginx local peut entrer)"] -->|"Pont veth Docker"| CONT["Dans le conteneur : HOST=0.0.0.0:8888
(Accepte le trafic venant du pont Docker)"]
  end
```

> *Deux réalités sous le capot de Docker : l’immuabilité des couches OverlayFS et la double règle réseau hôte (127.0.0.1) vs conteneur (0.0.0.0).*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Un conteneur Docker est une petite Machine Virtuelle (VM) légère »** | Une VM démarre un noyau d’OS complet émulant du matériel (2 Go RAM, 30s de boot). Un conteneur Docker n’a AUCUN noyau : c’est un simple processus Linux ordinaire tournant sur le noyau de votre VM Ubuntu, isolé par namespaces (vue privée) et cgroups (quotas CPU/RAM). | Un conteneur démarre en 200 ms, mais attention : une image Linux ARM/x86 ne peut pas utiliser un noyau Windows natif sans VM Linux intermédiaire. |
| **« Le tag :latest télécharge et met à jour automatiquement mes conteneurs vers la dernière version »** | :latest n’a aucun pouvoir automatique : c’est juste une étiquette texte par défaut si vous omettez le tag ! Pire, elle est mutable : deux serveurs exécutant docker pull app:latest à 15 minutes d’écart peuvent récupérer deux versions différentes. | Bannissez :latest en production ; utilisez toujours un tag sémantique explicite (1.0.0) ou un digest immuable (@sha256:...). |
| **« Écrire EXPOSE 8888 dans le Dockerfile ouvre le port 8888 sur ma VM Ubuntu »** | EXPOSE 8888 n’ouvre strictement AUCUN port réseau ! C’est une simple métadonnée documentaire destinée aux humains lisant docker inspect. Sans l’option -p au lancement, le conteneur reste injoignable depuis l’hôte. | Publiez explicitement le port au runtime en le liant à localhost : docker run -p 127.0.0.1:8881:8888 ... |
| **« Faire RUN rm /tmp/cle_secrete (ou nettoyer le cache apt) à la ligne suivante allège et sécurise l’image »** | Chaque instruction RUN/COPY grave une couche OverlayFS immuable en lecture seule ! Un rm dans la couche N+1 ajoute seulement un marqueur de masquage (whiteout) : le fichier secret ou les 200 Mo de cache restent stockés et extractibles dans la couche N ! | Installez et nettoyez dans le MÊME RUN (apt-get install ... && rm -rf /var/lib/apt/lists/*), et n’écrivez jamais de secret lors du build. |
| **« Les images Alpine (python:alpine) sont toujours meilleures et plus rapides pour Python »** | Alpine utilise musl libc au lieu de la bibliothèque standard glibc. Or les paquets Python précompilés (wheels manylinux : cryptography, numpy, psycopg2) exigent glibc : sur Alpine, pip doit installer gcc et tout recompiler pendant 10 minutes ! | Pour Python en entreprise, préférez python:3.12.8-slim (Debian minimal avec glibc officielle, rapide, stable et ~45 Mo compressé). |
| **« Les données écrites dans un conteneur sont conservées tant qu’on ne désinstalle pas Docker »** | La fine couche d’écriture d’un conteneur est éphémère : dès que vous mettez à jour l’image (docker rm + nouveau docker run), 100 % des fichiers écrits dans le conteneur (SQLite, uploads clients, logs locaux) disparaissent définitivement. | Un conteneur applicatif doit être Stateless (sans état) ; montez toujours un Volume Docker (-v data:/var/lib/...) pour toute donnée persistante. |
| **« Tourner en root dans un conteneur est sans risque puisque le conteneur est isolé »** | Le conteneur partage le noyau Linux de l’hôte ! Sans User Namespaces rootless, uid=0 (root) dans le conteneur correspond au vrai uid=0 du noyau : en cas de faille noyau ou de volume mal monté, l’attaquant prend le contrôle total du serveur Ubuntu. | Créez systématiquement un compte dédié non-privilégié (useradd -u 10001 appuser && USER appuser) dans chaque Dockerfile. |
| **« Refaire docker build sur le serveur de Prod à partir du même commit Git donne la même image »** | Faux : refaire un build 4 jours plus tard ré-exécute apt-get ou télécharge des sous-dépendances qui ont pu changer entre-temps. Ce n’est plus l’artefact exact qui a passé vos tests de recette ! | Construisez l’image UNE SEULE FOIS en CI, poussez-la dans votre Registry privé, et déployez exactement ce digest SHA-256 partout. |

### Erreurs classiques de débutant en pratique

| Erreur de débutant (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |
| :--- | :--- | :--- |
| `COPY . . tout en haut ; + aucun .dockerignore` | Chaque caractère modifié dans src/app.py invalide le cache Docker et relance pip install au complet ! De plus, COPY . . embarque .git/, .venv/ et votre .env secret dans l'image. | `Créer .dockerignore (.git, .venv, .env) ; + COPY requirements.txt AVANT COPY src/` |
| `Écouter sur 127.0.0.1 ; à l’intérieur du conteneur` | Chaque conteneur a sa propre boucle locale 127.0.0.1 isolée : écouter dessus rejette toutes les requêtes venant du pont Docker de l'hôte (curl: (52) Empty reply from server). | `Écouter sur 0.0.0.0 dans l'app, ; mais restreindre sur l'hôte (-p 127.0.0.1:...)` |
| `docker run -p 8888:8888 ; en comptant sur le pare-feu UFW` | Piège réseau majeur sur Ubuntu : -p 8888:8888 écrit directement dans iptables NAT et CONTOURNE UFW ! Votre port interne devient ouvert à tout le réseau sur 0.0.0.0:8888. | `Toujours préfixer par 127.0.0.1 : ; -p 127.0.0.1:8881:8888 (derrière Nginx)` |
| `CMD "python -m src.app" ; (forme shell entre guillemets)` | Lance /bin/sh -c en PID 1 au lieu de Python : lors d'un docker stop, sh ne transmet pas le signal SIGTERM, les requêtes en cours ne se ferment pas proprement et Docker tue brutalement (SIGKILL) après 10s. | `Forme JSON exec obligatoire : ; CMD ["python", "-m", "src.app"]` |
| `ARG SECRET_KEY=... ; ou ENV DB_PASSWORD=...` | Les valeurs ARG et ENV du Dockerfile restent gravées en clair dans les métadonnées de l'image : n'importe qui ayant l'image les lit en 1 seconde avec docker history --no-trunc ! | `Zéro secret au build ; injecter au ; runtime (--env-file ou HashiCorp Vault)` |
| `RUN apt-get update ; RUN apt-get install -y curl` | Séparer update et install sur 2 lignes fige un index apt vieux de 3 mois dans le cache Docker (erreur 404 Not Found lors de l'ajout d'un paquet) et alourdit l'image de 40 Mo. | `Un seul RUN chaîné : ; apt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*` |
| `Oublier PYTHONUNBUFFERED=1 ; pour une app Python` | Sans terminal interactif, Python retient stdout en mémoire tampon (buffer) : quand le conteneur plante, docker logs reste désespérément vide ! | `ENV PYTHONDONTWRITEBYTECODE=1 \ ;     PYTHONUNBUFFERED=1` |
| `docker run sans limite RAM ; ni politique --restart` | En cas de fuite mémoire, un seul conteneur dévore 100 % de la RAM du serveur Ubuntu jusqu'au crash global ; et au redémarrage de la VM, le conteneur reste éteint. | `docker run -d --restart unless-stopped ; --memory=256m --cpus=1.0 ...` |

**Commandes d’audit pour démasquer les erreurs cachées d’une image ou d’un conteneur Docker :**

```bash
# 1. Inspecter chaque couche et vérifier qu'aucun secret ARG/ENV ni cache apt géant ne traîne :
docker history --no-trunc pulse-order-tornado:1.0.0

# 2. Prouver que le processus ne tourne PAS en root (doit afficher uid=10001(appuser), jamais uid=0) :
docker run --rm pulse-order-tornado:1.0.0 id

# 3. Vérifier sur la VM Ubuntu que le port est bien lié à 127.0.0.1 et NON exposé sur 0.0.0.0 :
ss -tulpn | grep 8881
```

## 6. Empreinte SHA-256, Deep Dive SBOM (CycloneDX / SPDX : Pourquoi requirements.txt Ne Suffit Pas !) & Cycle Registry

Comment prouver qu'une image téléchargée sur un serveur de production est bien exactement celle construite par votre pipeline CI 5 minutes plus tôt, ET savoir instantanément ce qu'elle contient quand une faille mondiale est annoncée un vendredi soir à 22h ?

• 1. L'Empreinte SHA-256 (sha256sums.txt / Docker Digest) : c'est une signature mathématique de 64 caractères calculée sur tous les octets de l'artefact. Si un seul bit change, l'empreinte change totalement et sha256sum -c bloque le déploiement.

• 2. La vraie question : « POURQUOI créer un SBOM si j'ai DÉJÀ scanné mon image avec Trivy au build ? » — Voici les 3 vraies raisons métier qui changent tout :

  (a) POURQUOI N°1 — LES FAILLES FUTURES (Zéro-Day 6 mois plus tard) : le 10 janvier, vous buildez pulse-order:1.0.0 et Trivy affiche 0 CVE (VERT) car aucune faille n'est encore connue dans openssl 3.0.15. Le 15 juin (5 mois plus tard !), une faille critique mondiale est découverte dans openssl 3.0.15 ! Personne ne rebuilde vos 150 services en production ce soir-là : sans SBOM archivé, personne ne sait quels conteneurs tournent avec cette vieille version ! Avec le SBOM (radiographie permanente), votre plateforme (Dependency-Track / Harbor) croise la nouvelle CVE avec tous vos SBOM en 2 secondes et vous donne la liste exacte des 7 services à patcher SANS toucher aux serveurs de prod.

  (b) POURQUOI N°2 — CONFORMITÉ LÉGALE & LICENCES (Banques, Santé, EU CRA) : avant d'accepter un logiciel en production, un client bancaire ou un régulateur (directive européenne Cyber Resilience Act, US EO 14028) exige la preuve vérifiable qu'aucune bibliothèque sous licence virale interdite (ex : AGPL/GPL dans un produit propriétaire) ni composant compromis n'a été embarqué par erreur.

  (c) POURQUOI N°3 — ÉCLAIRER LES BOÎTES NOIRES (90 paquets invisibles) : requirements.txt ne liste que vos 5 paquets Python directs, mais cache ~90 paquets système Debian (openssl, glibc, zlib, ca-certificates) et toutes les sous-dépendances transitives. Un SBOM standard CycloneDX / SPDX recense 100 % de cette matière invisible avec un identifiant universel PURL (pkg:pypi/tornado@6.6.1, pkg:deb/debian/openssl@3.0.15), et se ré-analyse hors-ligne des mois plus tard avec 'trivy sbom dist/sbom.cdx.json' !

```mermaid
flowchart LR
  IMG["Image Docker
pulse-order-tornado:1.0.0
(OS Debian + Python)"] --> GEN["1. Génération SBOM
trivy image --format cyclonedx
-> sbom.cdx.json"]
  GEN --> CAT["2. Inventaire Complet
~90 paquets OS (openssl, glibc)
+ Paquets Python + Licences + PURL"]
  CAT --> STORE["3. Archivage
Harbor / Dependency-Track"]
  CVE["4. Vendredi 22h :
Nouvelle CVE Mondiale !"] --> SCAN["trivy sbom sbom.cdx.json
(Sans rebuilder l'image !)"]
  STORE --> SCAN
  SCAN --> LIST["En 2s : liste exacte
des 7 services à patcher !"]
```

> *Cycle de vie d’un SBOM standardisé (CycloneDX) : de l’inventaire complet OS + Python au build jusqu’à la réponse en 2 secondes lors d’une alerte CVE.*

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **requirements.txt (Liste dev directe)** | Ne contient que les 5 paquets Python écrits à la main par le développeur. | Indispensable pour pip install, mais aveugle sur les 90 paquets OS Debian et les licences. |
| **SBOM Python artisanal (pip freeze -> JSON)** | Capture les dépendances Python directes + transitives à l’intérieur du conteneur. | Bon 1er exercice pédagogique (Étape 4 du TP), mais ne couvre pas les couches OS Debian/Alpine. |
| **SBOM Standard CycloneDX / SPDX (trivy image --format cyclonedx)** | Format ISO/OWASP recensant 100 % des paquets OS + Python + PURL + licences + empreintes. | Obligatoire en entreprise (banque, santé, réglementation EU CRA) et ré-analysable hors-ligne via trivy sbom. |

**Cycle Registry + Génération d’un vrai SBOM CycloneDX (OS + Python) & Ré-audit CVE instantané :**

```python
# === 1. GÉNÉRER UN VRAI SBOM STANDARD CYCLONEDX (paquets OS Debian + Python + PURL + Licences) ===
trivy image --format cyclonedx --output dist/sbom.cdx.json pulse-order-tornado:1.0.0
# Compter le nombre réel de composants recensés (~95 composants OS + Python !) :
jq '.components | length' dist/sbom.cdx.json
# Afficher quelques identifiants universels PURL (pkg:deb/... et pkg:pypi/...) :
jq -r '.components[] | .purl' dist/sbom.cdx.json | grep -E 'tornado|openssl'

# === 2. SCÉNARIO VENDREDI 22H : Ré-auditer le SBOM sans toucher au conteneur ===
trivy sbom --severity HIGH,CRITICAL dist/sbom.cdx.json

# === 3. CYCLE REGISTRY 100 % ON-PREMISE (localhost:5000 / Harbor) ===
docker run -d -p 5000:5000 --restart=always --name registry-local registry:2
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0
docker pull localhost:5000/pulse-order-tornado:1.0.0
```

## 7. Souveraineté des Conteneurs : Registry Privé (Harbor / :5000) & Scan CVE Trivy Offline

Construire une image Docker sécurisée ne suffit pas : avant de la déployer en production dans un réseau privé, deux verrous souverains sont indispensables :

• Registry Docker Privé (Harbor en entreprise, registry:2 sur localhost:5000 en labo) : Héberge vos images versionnées en interne sans jamais rien pousser sur Docker Hub ni GHCR. Harbor ajoute le contrôle d'accès RBAC et la signature des images.

• Trivy (Scan CVE OS & Python — mode Air-Gap inclus) : Inspecte chaque couche Debian/Alpine et chaque paquet Python de pulse-order-tornado:1.0.0 pour bloquer les failles CRITICAL/HIGH (exit 1). Sa base CVE peut être pré-téléchargée une fois puis utilisée 100 % hors-ligne (--skip-db-update --offline-scan).

> **Pratique immédiate & Ateliers Dédiés**
> L'Étape 7 du TP Jour 3 déploie votre Registry Docker privé (localhost:5000) et scanne votre image Tornado avec Trivy. Pour les sessions approfondies (Harbor, Nexus, SonarQube + Trivy dans Jenkins), ouvrez Addendum -> 5. Stack On-Premise.

## 8. Sécurité Supply-Chain Conteneurs : Images Distroless, Multi-Architecture, Signatures Cryptographiques (Cosign) & Niveaux SLSA

Depuis les grandes attaques mondiales sur la chaîne logistique logicielle (SolarWinds, Codecov, paquets piégés sur PyPI/npm), les attaquants ne cherchent plus seulement à pirater votre pare-feu de production : ils cherchent à empoisonner une brique en amont de votre build ! Trois menaces ciblent directement un pipeline Python/Docker : le Typosquatting (installer par faute de frappe un paquet malveillant reqeusts au lieu de requests), la Dependency Confusion (un attaquant publie sur PyPI public un paquet portant le même nom que votre librairie interne avec un numéro de version supérieur 99.0.0 pour tromper pip), et la Mutation de Tag Registry (remplacer silencieusement l'image pulse-order:1.2.0 dans un Registry mal protégé par une image piégée).

Pour réduire drastiquement la surface d'attaque à l'exécution, les architectures modernes vont encore plus loin que python:3.12.8-slim grâce aux images Minimales / Distroless (popularisées par Google Distroless et Chainguard Wolfi). Dans un Multi-Stage Build, l'étape 1 compile les dépendances, puis l'image finale Distroless n'embarque QUE l'interpréteur Python, vos fichiers src/ et les certificats TLS — sans gestionnaire de paquets apt/apk, sans curl/wget, et surtout SANS aucun shell (/bin/sh ni /bin/bash) ! Si un attaquant découvre une faille d'exécution de code à distance (RCE) dans une route web et tente de lancer un reverse-shell /bin/sh, l'appel système échoue instantanément (No such file or directory) et Trivy remonte quasi zéro CVE système.

Enfin, comment garantir mathématiquement au serveur de production que l'image qu'il s'apprête à démarrer a bien été construite par VOTRE pipeline officiel et n'a subi aucune modification d'un seul bit ? On associe l'adressage par Digest immuable (@sha256:...), la signature cryptographique asymétrique avec Sigstore Cosign (utilisable 100 % hors-ligne par paire de clés cosign.key / cosign.pub en réseau bancaire souverain), le build Multi-Architecture (docker buildx pour servir nativement linux/amd64 et linux/arm64 sous un même manifeste OCI) et le référentiel international SLSA (Supply-chain Levels for Software Artifacts, niveaux 1 à 3) qui normalise l'attestation de provenance infalsifiable de chaque artefact.

> **Comment déboguer un conteneur Distroless en production s’il n’a pas de /bin/sh ?**
> L'absence de /bin/sh est une protection voulue en production : on ne débogue jamais en bricolant dans un conteneur vivant ! En cas d'incident, appuyez-vous d'abord sur les logs JSON stdout (docker logs) et les métriques /metrics. Et si une inspection système bas niveau est indispensable en pré-production, attachez un conteneur éphémère de diagnostic partageant l'espace de processus (docker run --rm -it --pid=container:pulse-api --net=container:pulse-api busybox) ou kubectl debug sur Kubernetes !

```mermaid
flowchart LR
  SRC["Code Git Audité
+ Dépendances Nexus"] --> BLD["Build Multi-Stage Isolé
(SLSA Niveau 2 / 3)"]
  BLD --> IMG["Image Distroless Non-Root
(Zéro /bin/sh · Zéro apt)"]
  IMG --> DIG["Digest Immuable OCI
pulse-order@sha256:4e91c8..."]
  DIG --> SIGN["Signature Cosign + SBOM
(Clé privée CI cosign.key)"]
  SIGN --> VER{"Portail Admission Prod
cosign verify (cosign.pub)"}
  VER -->|"Signature & Digest Valides"| RUN["Déploiement Autorisé"]
  VER -->|"Tag muté ou non signé"| REJECT["REJET IMMÉDIAT (Alerte Sécurité)"]
```

> *Chaîne d’intégrité Supply-Chain de bout en bout : construction multi-stage Distroless, scellement par digest SHA-256, signature Cosign et vérification avant exécution.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Un scan Trivy à 0 CVE garantit que l’image vient bien de notre équipe et n’a pas de backdoor »** | Trivy compare les versions des bibliothèques connues contre la base publique des CVE : si un attaquant injecte son propre script malveillant inédit dans votre image et écrase le tag :1.2.0, Trivy affichera 0 CVE connue ! | Complétez toujours le scan CVE (Trivy) par la vérification de signature cryptographique (cosign verify) sur le digest @sha256. |
| **« Configurer --extra-index-url vers notre Nexus privé protège contre les paquets PyPI malveillants »** | Piège majeur de Dependency Confusion : avec --extra-index-url, pip interroge à la fois Nexus ET PyPI public, puis installe le numéro de version le plus élevé ! Un paquet pirate v99.0.0 sur PyPI public écrasera votre paquet interne v1.2.0. | En réseau d’entreprise, utilisez exclusivement --index-url pointant vers votre groupe proxy Nexus interne (ou --no-index en Air-Gap). |
| **« Construire une image Docker sur mon PC Intel/AMD64 garantit qu’elle tournera sur un serveur ARM64 »** | Les instructions machine compilées dans une image linux/amd64 ne s’exécutent pas nativement sur un processeur ARM64 (Graviton, Apple Silicon, Raspberry) : le conteneur échoue avec « exec format error ». | Publiez un manifeste multi-architecture propre avec docker buildx build --platform linux/amd64,linux/arm64. |

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Debian Standard (python:3.12.8)** | Image complète (~1 Go) embarquant compilateurs C, utilitaires réseau, shell bash, apt et des centaines de librairies système. | Uniquement comme étape temporaire de compilation (AS builder) ; à proscrire en image finale de production (trop lourde, trop de CVE). |
| **Alpine Linux (python:3.12.8-alpine)** | Très légère (~50 Mo) basée sur musl libc et BusyBox (/bin/sh inclus), mais incompatible avec les roues Python binaires manylinux (glibc). | Excellente pour des binaires statiques Go/Rust ou outils réseau, mais ralentit souvent les builds Python utilisant cryptography/numpy. |
| **Debian-Slim (python:3.12.8-slim)** | Debian épurée (~130 Mo décompressé) conservant la vraie glibc officielle pour les wheels Python tout en retirant les compilateurs lourds. | Standard polyvalent en entreprise pour Python 3.12 + Tornado (excellent compromis compatibilité, légèreté et simplicité). |
| **Distroless / Wolfi Minimal (Sans shell ni gestionnaire)** | Contient strictement le runtime applicatif, glibc, tzdata et certificats CA : aucun /bin/sh, aucun apt/apk, surface CVE minimale. | Environnements critiques haute sécurité (banque, santé, paiement, SLSA 3) exigeant une neutralisation maximale des attaques post-exploitation. |

### Comprendre les 3 premiers niveaux SLSA (Supply-chain Levels for Software Artifacts) sans jargon

SLSA est une échelle progressive de maturité sécurité : au Niveau 1, le build est 100 % scripté et génère automatiquement une fiche de provenance + SBOM (plus aucun build manuel sur le laptop d'un dev). Au Niveau 2, le build tourne sur un orchestrateur CI dédié qui signe cryptographiquement la provenance. Au Niveau 3, les agents de build sont éphémères, isolés entre chaque exécution, et la clé privée de signature est protégée hors de portée des scripts utilisateurs.

**Signature & Vérification Cryptographique 100 % Offline d’une Image par Digest avec Cosign :**

```bash
# 1. Générer une paire de clés cryptographiques locale (cosign.key privée en Vault CI / cosign.pub publique sur les serveurs Prod) :
COSIGN_PASSWORD="" cosign generate-key-pair

# 2. Pousser l'image dans le Registry privé local (:5000) et récupérer son Digest SHA-256 immuable :
docker push 127.0.0.1:5000/pulse-order:1.2.0
DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' 127.0.0.1:5000/pulse-order:1.2.0)
echo "Artefact scellé : $DIGEST"

# 3. Signer mathématiquement le Digest immuable (et JAMAIS un simple tag mutable !) :
COSIGN_PASSWORD="" cosign sign --key cosign.key "$DIGEST"

# 4. Côté Production : bloquer tout déploiement si la signature cryptographique est absente ou invalide (set -e) :
cosign verify --key cosign.pub "$DIGEST"
docker run -d --name pulse-verified -p 127.0.0.1:8881:8888 "$DIGEST"
```

## Matrice de Diagnostic & Dépannage

| Symptôme / Erreur | Cause probable | Action corrective |
| :--- | :--- | :--- |
| `ÉCHEC : Image de base non figée (FROM python:latest)` | Le tag :latest est un tag flottant non reproductible interdit en production. | Remplacez :latest par une version précise et légère, ex : FROM python:3.12.8-slim. |
| `ÉCHEC : Abandon des droits root via USER dédié` | Aucune instruction USER non-root détectée avant CMD (docker exec ... whoami renvoie root). | Créez appuser et ajoutez USER appuser avant CMD dans Dockerfile. |
| `curl: (56) Recv failure / Connection reset sur le conteneur` | Tornado écoute sur 127.0.0.1 à l'intérieur du conteneur au lieu de 0.0.0.0, ou le port exposé (-p) ne correspond pas à PORT=8888. | Vérifiez app.listen(port, address="0.0.0.0") dans src/app.py et le mapping -p 8888:8888. |
| `pulse-order-tornado-1.0.0.tar.gz: FAILED (sha256sum -c)` | L'archive a été modifiée ou corrompue après la génération de sha256sums.txt. | Ne déployez jamais un artefact corrompu ! Reconstruisez proprement à partir du commit Git validé. |
