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
| **CVE / CVSS** | Numéro de faille + note de gravité 0 à 10 | Identifiant mondial officiel d’une faille de sécurité publique (Common Vulnerabilities and Exposures) accompagné d’une note de gravité de 0 à 10 (CVSS). |
| **Dockerfile & Image en Couches** | La recette écrite & les calques figés en cache | Le Dockerfile est la recette texte versionnée dans Git (FROM, COPY, RUN, USER, CMD) ; l’Image Docker est le paquet immuable en couches lecture seule généré à partir de cette recette. |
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
| **SBOM (Software Bill of Materials)** | Liste des ingrédients sur un emballage | Inventaire complet et normalisé (CycloneDX / SPDX) de tous les paquets et versions embarqués dans un livrable logiciel. |
| **SHA-256 / SHA-1** | Empreinte digitale à sens unique | Empreinte cryptographique unique prouvant qu’un fichier, un commit ou une image n’a subi aucune altération même d’un seul octet. |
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

**Scénario concret — Publier et vérifier son image sur le Registry Privé local (:5000) :**

```bash
docker run -d --name local-registry -p 127.0.0.1:5000:5000 registry:2
docker tag pulse-order-tornado:1.0.0 127.0.0.1:5000/pulse-order:1.0.0
docker push 127.0.0.1:5000/pulse-order:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog    # -> {"repositories":["pulse-order"]}
```

## 1. Le principe « Build Once, Deploy Anywhere » (Construire une fois, déployer partout)

Maintenant que votre code est proprement versionné (Jour 1) et validé par des tests automatisés (Jour 2), une question cruciale se pose : comment transporter cette application jusqu'aux serveurs de pré-production puis de production sans mauvaise surprise ?

L'erreur classique consiste à copier les fichiers source bruts sur chaque serveur puis à relancer pip install sur place. Si un serveur a une version différente de Python (ex : 3.10 au lieu de 3.12), si un paquet PyPI a changé entre-temps ou si le réseau coupe à moitié, la production tombe en panne.

En DevOps, on fabrique un seul paquet scellé, numéroté et immuable appelé un Artefact (une Image de Conteneur Docker ou une archive .tar.gz scellée en SHA-256). Ce paquet exact traverse tous les environnements sans jamais être reconstruit : seules les variables d'environnement (URL de base de données, port, clés API) changent selon qu'il tourne en Staging ou en Production.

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

| Réflexe à l’aveugle (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |
| :--- | :--- | :--- |
| `FROM python:latest + COPY . . tout en haut` | :latest peut passer à Python 3.13 du jour au lendemain, invalide le cache pip à chaque virgule modifiée, et copie .git/ et .env à l'intérieur de l'image ! | `FROM python:3.12.8-slim ; + .dockerignore ; + COPY requirements.txt avant src/` |
| `Dockerfile sans USER (tourne en root uid=0)` | Par défaut, le processus dans Docker est root (uid=0). Si un pirate exploite une faille dans votre API, il dispose des droits administrateur dans le conteneur. | `useradd --uid 10001 appuser ; USER appuser` |
| `Écouter sur 127.0.0.1 dans le conteneur` | Un conteneur possède sa propre interface loopback isolée : écouter sur 127.0.0.1 à l'intérieur bloque 100 % du trafic venant de la VM hôte (Empty reply from server). | `0.0.0.0 dans l'app Python ; + -p 127.0.0.1:8881:8888 sur l'hôte` |
| `CMD "python -m src.app" (forme shell)` | Lance /bin/sh -c en PID 1 : lors d'un docker stop, le signal SIGTERM n'est jamais transmis à Python, qui finit tué brutalement (SIGKILL) après 10 secondes. | `CMD ["python", "-m", "src.app"] ; (forme exec directe en PID 1)` |

## 2. Conteneurs Docker, Images, Réseau (-p), Multi-Stage & Cache par Couches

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

### Le piège réseau classique : 0.0.0.0 dans le conteneur vs -p 127.0.0.1:8888:8888 sur l’hôte

Dans un conteneur Docker, votre serveur Tornado DOIT écouter sur address='0.0.0.0' (toutes les interfaces du conteneur) — s'il écoute sur 127.0.0.1 à l'intérieur, aucun trafic venant de l'extérieur du conteneur ne pourra l'atteindre ! Côté hôte Ubuntu, -p 127.0.0.1:8881:8888 relie le port local 8881 de la VM (accessible uniquement à Nginx) au port 8888 du conteneur.

### Aller plus loin en production : le Multi-Stage Build (Build en 2 étapes)

Si votre projet Python ou Go/Rust a besoin de compilateurs lourds (gcc, build-essential, 400 Mo) uniquement pour compiler les paquets, utilisez un Multi-Stage Build : une étape 'FROM python:3.12.8 AS builder' compile les roues (.whl), puis l'image finale 'FROM python:3.12.8-slim' copie uniquement les paquets compilés sans aucun compilateur — image 3x plus petite et surface d'attaque minimale !

## 3. Les 6 Règles d’Or d’un Dockerfile de Production

Un Dockerfile mal écrit peut transformer une petite faille applicative en prise de contrôle totale du serveur ou faire fuiter vos mots de passe dans le Registry. Voici les 6 règles vérifiées en entreprise (et dans notre pipeline du Jour 4) :

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **1. Image épinglée (jamais :latest)** | FROM python:latest change silencieusement de version majeure et casse vos builds du jour au lendemain. | `FROM python:3.12.8-slim` |
| **2. Utilisateur non-root (USER)** | Par défaut, un conteneur tourne en super-administrateur root ! Si un attaquant compromet l'API, il a tous les droits. | `groupadd --system appgroup && useradd --system --gid appgroup appuser puis USER appuser` |
| **3. Sonde de santé (HEALTHCHECK)** | Si l'application gèle sans planter, Docker ou l'orchestrateur continue de lui envoyer des utilisateurs. | `HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz')" || exit 1` |
| **4. CMD au format tableau JSON** | Écrire CMD python -m src.app passe par un shell /bin/sh qui avale le signal d’arrêt propre SIGTERM (arrêt brutal au bout de 10s). | `CMD ["python", "-m", "src.app"]` |
| **5. Fichier .dockerignore complet** | Sans .dockerignore, COPY . embarque votre fichier .env (secrets), .venv/ et tout votre dossier .git/ dans l’image ! | `Lister .git, .env, .venv et __pycache__ dans .dockerignore` |
| **6. Zéro secret dans ENV ou ARG** | Toute personne qui inspecte l’image (docker history) peut lire en clair les variables ENV gravées dans le Dockerfile. | `Injecter les secrets uniquement au démarrage (docker run -e ... ou --env-file)` |

## 4. Empreinte Cryptographique SHA-256, SBOM & Cycle Registry (tag / push / pull)

Comment prouver qu'une image ou archive téléchargée sur un serveur de production est bien exactement celle construite par votre pipeline CI 5 minutes plus tôt, sans aucune altération ?

• L'Empreinte SHA-256 (sha256sums.txt / Docker Digest) : C'est une signature mathématique de 64 caractères calculée sur tous les octets du fichier. Si un seul bit change, l'empreinte change totalement et sha256sum -c bloque le déploiement.

• Le SBOM (Software Bill of Materials — sbom.json) : Voyez-le comme la liste des ingrédients sur un paquet alimentaire. Il recense automatiquement la version exacte de Python et chaque paquet embarqué (tornado==6.4.2, etc.). Si une faille publique (CVE) est publiée demain, votre équipe sait en 2 secondes quels services mettre à jour.

```bash
# === VOIE 1 (OFFLINE-FIRST / ON-PREMISE) : Registry privé local sur votre VM Ubuntu ===
# 1. Démarrer un Registry Docker privé interne sur le port 5000 (zéro cloud, zéro GitHub) :
docker run -d -p 5000:5000 --restart=always --name registry-local registry:2

# 2. Étiqueter (tag) et pousser l'image vers votre Registry privé (en entreprise : harbor.interne.local) :
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0

# 3. Télécharger l'image depuis le Registry privé (ou transfert air-gapped sans réseau : docker save / docker load) :
docker pull localhost:5000/pulse-order-tornado:1.0.0
# Transfert 100 % hors-ligne (clé USB / réseau air-gapped) :
# docker save pulse-order-tornado:1.0.0 -o pulse-order-1.0.0.tar && docker load -i pulse-order-1.0.0.tar

# === VOIE 2 (OPTION CLOUD) : GitHub Container Registry (ghcr.io) ===
# echo "$GHCR_TOKEN" | docker login ghcr.io -u VOTRE_PSEUDO --password-stdin
# docker tag pulse-order-tornado:1.0.0 ghcr.io/VOTRE_PSEUDO/pulse-order-tornado:1.0.0
# docker push ghcr.io/VOTRE_PSEUDO/pulse-order-tornado:1.0.0
```

## 5. Sous le Capot de Docker : Conteneur vs VM, Namespaces, cgroups, OverlayFS & Volumes

Beaucoup de débutants pensent qu'un conteneur Docker est « une petite machine virtuelle ». C'est faux — et comprendre la vraie différence change tout pour le débogage sur Ubuntu ! Un conteneur est en réalité un simple processus Linux normal (ici python -m src.app) isolé par deux mécanismes du noyau Linux :

• Linux Namespaces (l'isolation) : donne au conteneur l'illusion d'avoir sa propre table de processus (PID 1), son propre réseau IP virtuel (NET) et son propre système de fichiers racine / (MNT) — il ne peut ni voir ni tuer les processus de votre VM Ubuntu.

• Linux cgroups (les limites matérielles) : empêche un conteneur buggé de consommer 100 % du CPU ou toute la RAM de la VM (ex : docker run --memory=256m --cpus=0.5 ...).

• OverlayFS & Persistance (Volumes vs Bind Mounts) : une Image Docker est un empilement de couches en lecture seule. Quand vous lancez un conteneur, Docker pose une fine couche d'écriture éphémère par-dessus — dès que vous faites docker rm, cette couche disparaît ! Pour conserver des données (base de données, uploads) ou partager un dossier local, utilisez un Volume géré par Docker (-v pgdata:/var/lib/postgresql/data) ou un Bind Mount (-v $(pwd):/app).

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Machine Virtuelle (VMware / Hyper-V)** | Émule du matériel complet et démarre un noyau OS invité entier (Ubuntu/Windows) par VM. | Isolation maximale (multi-OS, noyau différent), mais lourd (2–4 Go RAM, 30s de boot). |
| **Conteneur Docker (Namespaces + cgroups)** | Partage le noyau Linux de l’hôte ; isole uniquement processus, réseau et fichiers. | Microservices et CI/CD : démarre en < 0,5s, consomme ~30 Mo RAM, identique du laptop à la prod. |
| **Volume Docker (-v nom:/chemin)** | Stockage persistant géré par Docker dans /var/lib/docker/volumes/ (survit à docker rm). | Indispensable en production pour toute base de données (PostgreSQL, Redis, fichiers clients). |
| **Bind Mount (-v ./dossier:/app)** | Monte directement un dossier de votre VM Ubuntu à l’intérieur du conteneur en temps réel. | Uniquement en développement local (hot-reload) ou pour injecter un fichier de config en lecture seule (:ro). |

## 6. Souveraineté des Conteneurs : Registry Privé (Harbor / :5000) & Scan CVE Trivy Offline

Construire une image Docker sécurisée ne suffit pas : avant de la déployer en production dans un réseau privé, deux verrous souverains sont indispensables :

• Registry Docker Privé (Harbor en entreprise, registry:2 sur localhost:5000 en labo) : Héberge vos images versionnées en interne sans jamais rien pousser sur Docker Hub ni GHCR. Harbor ajoute le contrôle d'accès RBAC et la signature des images.

• Trivy (Scan CVE OS & Python — mode Air-Gap inclus) : Inspecte chaque couche Debian/Alpine et chaque paquet Python de pulse-order-tornado:1.0.0 pour bloquer les failles CRITICAL/HIGH (exit 1). Sa base CVE peut être pré-téléchargée une fois puis utilisée 100 % hors-ligne (--skip-db-update --offline-scan).

> **Pratique immédiate & Ateliers Dédiés**
> L'Étape 7 du TP Jour 3 déploie votre Registry Docker privé (localhost:5000) et scanne votre image Tornado avec Trivy. Pour les sessions approfondies (Harbor, Nexus, SonarQube + Trivy dans Jenkins), ouvrez Addendum -> 5. Stack On-Premise.

## Matrice de Diagnostic & Dépannage

| Symptôme / Erreur | Cause probable | Action corrective |
| :--- | :--- | :--- |
| `ÉCHEC : Image de base non figée (FROM python:latest)` | Le tag :latest est un tag flottant non reproductible interdit en production. | Remplacez :latest par une version précise et légère, ex : FROM python:3.12.8-slim. |
| `ÉCHEC : Abandon des droits root via USER dédié` | Aucune instruction USER non-root détectée avant CMD (docker exec ... whoami renvoie root). | Créez appuser et ajoutez USER appuser avant CMD dans Dockerfile. |
| `curl: (56) Recv failure / Connection reset sur le conteneur` | Tornado écoute sur 127.0.0.1 à l'intérieur du conteneur au lieu de 0.0.0.0, ou le port exposé (-p) ne correspond pas à PORT=8888. | Vérifiez app.listen(port, address="0.0.0.0") dans src/app.py et le mapping -p 8888:8888. |
| `pulse-order-tornado-1.0.0.tar.gz: FAILED (sha256sum -c)` | L'archive a été modifiée ou corrompue après la génération de sha256sums.txt. | Ne déployez jamais un artefact corrompu ! Reconstruisez proprement à partir du commit Git validé. |
