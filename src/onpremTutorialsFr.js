// Tutoriels dédiés 100 % On-Premise / Offline-First sur VM Ubuntu 24.04 LTS
// Chaque brique de l'Usine Logicielle Souveraine (au-delà de Git & Jenkins)

export const ONPREM_TUTORIALS_FR = [
  {
    id: 'gitea',
    tabLabel: 'Gitea (Forge Git)',
    title: 'Tutoriel Complet : Gitea — Votre GitHub 100 % Privé & Hors-Ligne sur VM Ubuntu',
    badge: 'Ubuntu 24.04 LTS · Forge Git Souveraine · Port 3000 · ~150 Mo RAM',
    intro:
      "Un dépôt local git init --bare suffit pour pousser du code, mais ne fournit ni interface web, ni Pull Requests, ni revues de code, ni protection de branche main. Gitea (ou son fork communautaire Forgejo) est une forge Git complète écrite en Go qui tient dans un seul conteneur de ~150 Mo de RAM : vous retrouvez 100 % des fonctionnalités de GitHub à l'intérieur de votre réseau privé, avec webhooks automatiques vers Jenkins !",
    mermaid: `flowchart LR
  DEV["Développeurs\n(git push / PR)"] -->|"HTTP :3000 ou SSH :2222"| GITEA["Gitea On-Premise\n(Dépôts, PR, Protection main)"]
  GITEA -->|"Webhook HTTP POST\n(à chaque push / PR)"| JENKINS["Jenkins LTS\n(http://127.0.0.1:8090)"]
  JENKINS -->|"Statut Vert / Rouge\n(Commit Status API)"| GITEA`,
    mermaidCaption: 'Boucle 100 % souveraine : Gitea remplace GitHub pour les PR, la protection de branche et les webhooks vers Jenkins.',
    vocabTable: [
      { terme: 'Gitea / Forgejo', role: 'Forge Git auto-hébergée ultra-légère (~150 Mo RAM) avec UI web, Pull Requests, Issues, Branch Protection et Package Registry.' },
      { terme: 'GitLab CE Self-Managed', role: 'Alternative entreprise tout-en-un plus lourde (~4–8 Go RAM) incluant Git, MR, GitLab CI, Container Registry et sécurité.' },
      { terme: 'Webhook', role: 'Requête HTTP POST envoyée automatiquement par Gitea vers Jenkins dès qu’un développeur fait git push ou ouvre une PR.' },
      { terme: 'Branch Protection', role: 'Règle Gitea interdisant le push direct sur main et exigeant une Pull Request approuvée + build Jenkins vert.' }
    ],
    steps: [
      {
        id: 'onprem-gitea-s1',
        title: 'Étape 1 — Démarrer Gitea en conteneur Docker persistant sur votre VM Ubuntu',
        goal: 'Lancer votre propre forge Git privée accessible sur http://127.0.0.1:3000 avec stockage persistant.',
        commands: `docker rm -f gitea 2>/dev/null || true
docker run -d --name gitea --restart unless-stopped \\
  -p 3000:3000 -p 2222:2222 \\
  -v gitea_data:/data \\
  gitea/gitea:1.22

# Vérifier que Gitea démarre proprement
docker ps --filter name=gitea
curl -fsS -I http://127.0.0.1:3000 | head -n 5`,
        note: 'Ouvrez http://127.0.0.1:3000 dans le navigateur de la VM : laissez SQLite3 par défaut, vérifiez que "Gitea Base URL" vaut http://127.0.0.1:3000/, cliquez sur "Install Gitea", puis créez votre compte administrateur local (ex : admin).',
        expected: 'HTTP/1.1 200 OK et tableau de bord Gitea prêt sur http://127.0.0.1:3000.'
      },
      {
        id: 'onprem-gitea-s2',
        title: 'Étape 2 — Créer le dépôt pulse-order dans Gitea et pousser votre code local',
        goal: 'Migrer votre projet ~/bootcamp-cicd/pulse-order vers votre forge interne Gitea (zéro GitHub requis).',
        commands: `cd ~/bootcamp-cicd/pulse-order

# Ajouter Gitea comme dépôt distant (ou remplacer origin)
git remote remove gitea 2>/dev/null || true
git remote add gitea http://127.0.0.1:3000/admin/pulse-order.git

# Pousser la branche main et les tags vers Gitea (saisir admin + mot de passe Gitea)
git push -u gitea main --tags
git remote -v`,
        note: 'Avant le push, créez un dépôt vide nommé "pulse-order" (sans README initial) dans Gitea via le bouton "+" -> New Repository.',
        expected: 'Votre code Python/Tornado, Dockerfile et Jenkinsfile apparaissent dans http://127.0.0.1:3000/admin/pulse-order.'
      },
      {
        id: 'onprem-gitea-s3',
        title: 'Étape 3 — Activer la Protection de Branche main (100 % hors-ligne, gratuit !)',
        goal: 'Verrouiller main exactement comme sur GitHub, sans aucune limitation de compte gratuit ou dépôt privé.',
        commands: `# Tester ensuite depuis votre terminal qu'un push direct sur main est REFUSÉ par Gitea :
cd ~/bootcamp-cicd/pulse-order
git switch main
echo "# test direct" >> README.md
git commit -am "test: tentative push direct sur main"
git push gitea main || echo "SUCCÈS : Gitea a bloqué le push direct sur main !"

# Annuler ce commit de test local :
git reset --hard HEAD~1`,
        note: 'Dans Gitea -> pulse-order -> Settings -> Branches -> "Add New Rule" : Branch Name Pattern = main -> cochez "Enable Push -> Disable Push" (ou "Enable Merge Whitelist") et "Required Approvals = 1" -> Save Rule.',
        expected: 'Gitea rejette le push direct (remote rejected: branch main is protected) même sur un dépôt 100 % privé !'
      },
      {
        id: 'onprem-gitea-s4',
        title: 'Étape 4 — Relier Gitea à Jenkins via Webhook automatique',
        goal: 'Déclencher automatiquement votre pipeline Jenkins dès qu’un commit ou une Pull Request arrive dans Gitea.',
        commands: `# Vérifier que Gitea et Jenkins tournent tous les deux sur votre VM Ubuntu :
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Dans Jenkinsfile / Job Jenkins, pointez le Repository URL sur :
# http://host.docker.internal:3000/admin/pulse-order.git (ou l'IP locale de votre VM Ubuntu)`,
        note: 'Dans Gitea -> pulse-order -> Settings -> Webhooks -> Add Webhook -> Gitea -> Target URL : http://IP_DE_VOTRE_VM:8090/generic-webhook-trigger/invoke (ou /github-webhook/) -> Trigger On : Push Events + Pull Request -> Add Webhook -> "Test Delivery".',
        expected: 'Gitea affiche une coche verte HTTP 200 sur le Webhook et Jenkins lance automatiquement un nouveau build !'
      }
    ],
    cheatsheet: [
      { cmd: 'docker logs -f gitea', desc: 'Affiche les journaux Gitea en direct (utile pour déboguer un webhook ou une authentification).' },
      { cmd: 'docker exec -u git gitea gitea dump -c /data/gitea/conf/app.ini', desc: 'Crée une sauvegarde complète (.zip) de tous les dépôts, PR et base SQLite Gitea.' },
      { cmd: 'git remote set-url origin http://127.0.0.1:3000/admin/pulse-order.git', desc: 'Bascule le dépôt distant par défaut (origin) vers votre forge interne Gitea.' }
    ],
    troubleshooting: [
      { symptome: 'Webhook Gitea échoue avec "dial tcp 127.0.0.1:8090: connection refused"', cause: 'Depuis l’intérieur du conteneur Gitea, 127.0.0.1 désigne Gitea lui-même, pas votre VM Ubuntu !', action: 'Utilisez l’adresse IP LAN de la VM (ip -4 addr show) ou --add-host=host.docker.internal:host-gateway.' },
      { symptome: 'Gitea bloque le webhook vers une IP privée ("allowed host list")', cause: 'Sécurité SSRF par défaut de Gitea contre les webhooks locaux.', action: 'Ajoutez ALLOWED_HOST_LIST = * dans [webhook] du fichier /data/gitea/conf/app.ini puis docker restart gitea.' }
    ]
  },

  {
    id: 'nexus-harbor',
    tabLabel: 'Nexus & Harbor',
    title: 'Tutoriel Complet : Nexus Repository & Registry Docker Privé (Harbor / registry:2)',
    badge: 'Ubuntu 24.04 LTS · Proxy PyPI / apt · Registry Docker Interne · Air-Gap',
    intro:
      "Dans une banque ou un réseau industriel sans accès Internet, votre premier blocage CI/CD arrive en 10 secondes : pip install -r requirements.txt et docker pull python:3.12.8-slim échouent tous les deux ! Sonatype Nexus (ou JFrog Artifactory) résout ce problème en servant de proxy/miroir interne pour PyPI, npm, Maven et apt, tandis qu'un Registry Docker privé (Harbor en entreprise, registry:2 en labo) héberge vos images Docker en interne.",
    mermaid: `flowchart LR
  CI["Jenkins / Dev Ubuntu\n(Réseau Privé Air-Gap)"] -->|"pip install\n(/etc/pip.conf)"| NEXUS["Sonatype Nexus OSS\n(Proxy PyPI :8081)"]
  CI -->|"docker push / pull"| REG["Registry Privé\nHarbor / registry:2 (:5000)"]
  NEXUS -.->|"Sync contrôlée\n(DMZ / Miroir)"| PYPI["PyPI / Miroir Interne"]
  REG -.->|"docker save / load\n(Mode Air-Gap)"| PROD["Serveurs Production\n(Zéro Internet)"]`,
    mermaidCaption: 'Architecture de proxy interne : aucun serveur de build ou de production ne contacte Internet directement.',
    vocabTable: [
      { terme: 'Proxy Repository (Nexus)', role: 'Cache interne : au 1er pip install, Nexus récupère le paquet (ou le sert depuis un miroir importé) et le conserve localement pour toute l’entreprise.' },
      { terme: 'Hosted Repository (Nexus)', role: 'Dépôt interne privé où votre entreprise publie ses propres bibliothèques Python (.whl) internes.' },
      { terme: 'Harbor (CNCF)', role: 'Registry Docker open-source de niveau entreprise (UI web, gestion d’utilisateurs RBAC, scan CVE Trivy automatique, réplication inter-sites).' },
      { terme: 'docker save / load', role: 'Export d’une image Docker en archive .tar unique pour transfert physique sur un réseau strictement air-gapped.' }
    ],
    steps: [
      {
        id: 'onprem-reg-s1',
        title: 'Étape 1 — Déployer votre Registry Docker Privé interne (localhost:5000)',
        goal: 'Héberger localement vos images pulse-order-tornado sans jamais pousser vers Docker Hub ni GHCR.',
        commands: `docker rm -f registry-local 2>/dev/null || true
docker run -d --name registry-local --restart unless-stopped \\
  -p 5000:5000 \\
  -v registry_data:/var/lib/registry \\
  registry:2

# Vérifier l'API v2 du Registry privé
curl -fsS http://127.0.0.1:5000/v2/_catalog`,
        expected: '{"repositories":[]} — votre Registry Docker privé est opérationnel sur le port 5000.'
      },
      {
        id: 'onprem-reg-s2',
        title: 'Étape 2 — Étiqueter, pousser et lister votre image Tornado dans le Registry interne',
        goal: 'Exécuter le vrai cycle tag -> push -> catalog -> pull en 100 % local.',
        commands: `# 1. Étiqueter (tag) l'image locale avec l'adresse du Registry privé
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0

# 2. Pousser vers le Registry interne
docker push localhost:5000/pulse-order-tornado:1.0.0

# 3. Vérifier le catalogue et les tags stockés dans le Registry
curl -fsS http://127.0.0.1:5000/v2/_catalog
curl -fsS http://127.0.0.1:5000/v2/pulse-order-tornado/tags/list`,
        expected: '{"name":"pulse-order-tornado","tags":["1.0.0"]}.'
      },
      {
        id: 'onprem-reg-s3',
        title: 'Étape 3 — Déployer Sonatype Nexus OSS (Proxy PyPI / Artefacts) sur Ubuntu',
        goal: 'Lancer Nexus Repository sur le port 8081 et configurer pip pour utiliser votre miroir interne.',
        commands: `# Démarrer Nexus Repository 3 (prévoir ~2 Go RAM sur la VM ; démarrage en ~60s)
docker rm -f nexus 2>/dev/null || true
docker run -d --name nexus --restart unless-stopped \\
  -p 8081:8081 \\
  -v nexus_data:/nexus-data \\
  sonatype/nexus3:3.70.4

# Après ~60 secondes, récupérer le mot de passe admin initial :
docker exec nexus cat /nexus-data/admin.password`,
        note: 'Ouvrez http://127.0.0.1:8081 -> Sign In (admin + mot de passe ci-dessus) -> Settings (roue crantée) -> Repositories -> Create repository -> "pypi (proxy)" nommé "pypi-proxy" (Remote storage : https://pypi.org).',
        expected: 'Nexus répond sur http://127.0.0.1:8081 et votre dépôt proxy PyPI est prêt.'
      },
      {
        id: 'onprem-reg-s4',
        title: 'Étape 4 — Configurer pip (/etc/pip.conf) et tester le transfert Air-Gap (docker save / load)',
        goal: 'Pointer pip sur votre Nexus interne et savoir transférer des paquets/images même sans aucun réseau.',
        commands: `# 1. Configurer pip pour utiliser Nexus interne par défaut (exemple) :
cat << 'EOF'
[global]
index-url = http://127.0.0.1:8081/repository/pypi-proxy/simple
trusted-host = 127.0.0.1
EOF

# 2. Mode Air-Gap total (pré-télécharger les roues .whl Python puis installer hors-ligne) :
mkdir -p ~/offline-wheels
pip download -r ~/bootcamp-cicd/pulse-order/requirements.txt -d ~/offline-wheels
# Installation 100 % sans Internet sur un serveur isolé :
pip install --no-index --find-links=~/offline-wheels -r ~/bootcamp-cicd/pulse-order/requirements.txt

# 3. Transfert Air-Gap d'une image Docker (export .tar + empreinte SHA-256 + import) :
docker save pulse-order-tornado:1.0.0 -o ~/pulse-order-1.0.0.tar
sha256sum ~/pulse-order-1.0.0.tar > ~/pulse-order-1.0.0.tar.sha256
sha256sum -c ~/pulse-order-1.0.0.tar.sha256
docker load -i ~/pulse-order-1.0.0.tar`,
        expected: 'sha256sum renvoie OK et docker load importe l’image sans aucun accès réseau.'
      }
    ],
    cheatsheet: [
      { cmd: 'curl -fsS http://127.0.0.1:5000/v2/_catalog', desc: 'Liste toutes les images hébergées dans votre Registry Docker privé interne.' },
      { cmd: 'pip download -r requirements.txt -d ./wheels', desc: 'Télécharge tous les paquets Python (.whl) pour créer un bundle d’installation 100 % hors-ligne.' },
      { cmd: 'pip install --no-index --find-links=./wheels -r requirements.txt', desc: 'Installe les dépendances Python sans aucune connexion Internet (mode air-gap).' },
      { cmd: 'docker save img:1.0.0 -o img.tar && docker load -i img.tar', desc: 'Exporte puis réimporte une image Docker en archive fichier pour un serveur isolé.' }
    ],
    troubleshooting: [
      { symptome: 'Error response from daemon: http: server gave HTTP response to HTTPS client', cause: 'Docker exige HTTPS pour tout Registry autre que localhost/127.0.0.1.', action: 'En production, activez TLS via Nginx/Harbor ; en labo interne uniquement, ajoutez "insecure-registries": ["IP_VM:5000"] dans /etc/docker/daemon.json.' },
      { symptome: 'Nexus s’arrête ou met plus de 3 minutes à démarrer', cause: 'Nexus JVM consomme ~1,5–2 Go de RAM.', action: 'Assurez-vous que la VM dispose d’au moins 4 Go de RAM ou limitez la JVM avec -e INSTALL4J_ADD_VM_PARAMS="-Xms512m -Xmx1024m".' }
    ]
  },

  {
    id: 'sonarqube-trivy',
    tabLabel: 'SonarQube & Trivy',
    title: 'Tutoriel Complet : SonarQube (Quality Gate) & Trivy (Scan CVE Offline)',
    badge: 'Ubuntu 24.04 LTS · SAST · Dette Technique · Scan Conteneur Hors-Ligne',
    intro:
      "Ruff et Bandit vérifient vite les règles de base, mais en entreprise il faut un tableau de bord centralisé qui suit la qualité sur la durée (dette technique, duplications, couverture de tests, failles OWASP) et bloque automatiquement les builds non conformes : c'est le rôle de SonarQube. En complément, Trivy inspecte chaque couche OS et chaque paquet Python de vos images Docker pour détecter les failles CVE — y compris 100 % hors-ligne !",
    mermaid: `flowchart LR
  CODE["Code Python + coverage.xml\n(Pytest)"] --> SCAN["SonarScanner\n(dans Jenkins)"]
  SCAN --> SQ["SonarQube On-Premise\n(http://127.0.0.1:9000)"]
  SQ -->|"Quality Gate\nPASS / FAIL"| J["Jenkins Pipeline"]
  IMG["Image Docker\npulse-order-tornado:1.0.0"] --> TRIVY["Trivy CLI\n(Base CVE locale)"]
  TRIVY -->|"Exit 1 si\nCRITICAL/HIGH"| J`,
    mermaidCaption: 'Double verrou sécurité on-premise : SonarQube analyse le code source, Trivy inspecte l’image Docker finale.',
    vocabTable: [
      { terme: 'Quality Gate (SonarQube)', role: 'Contrat qualité (ex : 0 faille critique, couverture >= 80 %, < 3 % duplication). Si une règle casse, Jenkins passe au ROUGE.' },
      { terme: 'Dette Technique', role: 'Temps estimé (en minutes/jours) pour corriger les mauvaises pratiques (« Code Smells ») accumulées dans le projet.' },
      { terme: 'Trivy (Aqua Security)', role: 'Scanner open-source ultra-rapide qui détecte les CVE dans les images Docker (OS Debian/Alpine + pip/npm), les Dockerfiles et les secrets.' },
      { terme: 'Scan Air-Gapped (--offline-scan)', role: 'Mode de Trivy utilisant une base CVE pré-téléchargée sur disque, sans aucune requête Internet.' }
    ],
    steps: [
      {
        id: 'onprem-sq-s1',
        title: 'Étape 1 — Installer Trivy sur Ubuntu 24.04 et scanner votre image Docker Tornado',
        goal: 'Détecter les failles CVE système (Debian slim) et Python (requirements.txt) dans pulse-order-tornado:1.0.0.',
        commands: `# 1. Installer Trivy via le dépôt officiel (ou binaire .deb transférable hors-ligne)
sudo apt update && sudo apt install -y wget gnupg lsb-release
wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | gpg --dearmor | sudo tee /usr/share/keyrings/trivy.gpg > /dev/null
echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list
sudo apt update && sudo apt install -y trivy

# 2. Scanner votre image Docker locale (tableau clair des CVE HIGH et CRITICAL)
trivy image --severity HIGH,CRITICAL pulse-order-tornado:1.0.0

# 3. Scanner aussi les erreurs de configuration dans votre Dockerfile :
trivy config ~/bootcamp-cicd/pulse-order/Dockerfile`,
        expected: 'Trivy affiche un rapport détaillé par couche OS et paquets Python, et valide les règles de votre Dockerfile.'
      },
      {
        id: 'onprem-sq-s2',
        title: 'Étape 2 — Utiliser Trivy en mode 100 % Hors-Ligne (Air-Gapped)',
        goal: 'Savoir exporter la base CVE Trivy une fois puis exécuter les scans sans aucune connexion Internet.',
        commands: `# 1. Télécharger uniquement la base CVE dans un dossier cache dédié (sur une machine passerelle) :
trivy image --download-db-only --cache-dir ~/trivy-cache

# 2. Copier ~/trivy-cache sur votre serveur isolé, puis scanner 100 % HORS-LIGNE :
trivy image --cache-dir ~/trivy-cache --skip-db-update --offline-scan \\
  --severity CRITICAL --exit-code 1 pulse-order-tornado:1.0.0`,
        expected: 'Trivy scanne l’image sans aucune requête réseau et renvoie code 0 (ou 1 si CVE CRITICAL détectée).'
      },
      {
        id: 'onprem-sq-s3',
        title: 'Étape 3 — Démarrer SonarQube Community sur votre VM Ubuntu (port 9000)',
        goal: 'Lancer votre serveur SonarQube interne pour auditer la qualité et la couverture Pytest de PulseOrder.',
        commands: `# Prérequis noyau Linux pour Elasticsearch embarqué dans SonarQube :
sudo sysctl -w vm.max_map_count=262144

# Démarrer SonarQube Community (prévoir ~2 Go RAM ; démarrage en ~45s)
docker rm -f sonarqube 2>/dev/null || true
docker run -d --name sonarqube --restart unless-stopped \\
  -p 9000:9000 \\
  -v sonarqube_data:/opt/sonarqube/data \\
  sonarqube:lts-community

# Vérifier quand l'API SonarQube est prête (status: UP) :
curl -fsS http://127.0.0.1:9000/api/system/status`,
        note: 'Ouvrez http://127.0.0.1:9000 -> connexion initiale : admin / admin -> changez le mot de passe -> créez un projet local "pulse-order" et générez un Project Token (sqp_...).',
        expected: '{"status":"UP"} et interface web SonarQube accessible sur http://127.0.0.1:9000.'
      },
      {
        id: 'onprem-sq-s4',
        title: 'Étape 4 — Lancer une analyse SonarScanner avec rapport de couverture Pytest XML',
        goal: 'Envoyer le code Python et le fichier coverage.xml généré par Pytest vers votre SonarQube local.',
        commands: `cd ~/bootcamp-cicd/pulse-order

# 1. Générer le rapport de couverture au format Cobertura XML pour SonarQube
.venv/bin/pytest --cov=src --cov-report=xml:coverage.xml

# 2. Lancer sonar-scanner via Docker (remplacez VOTRE_TOKEN_SQP par le token créé dans SonarQube)
docker run --rm --network host \\
  -e SONAR_HOST_URL="http://127.0.0.1:9000" \\
  -e SONAR_TOKEN="VOTRE_TOKEN_SQP" \\
  -v "$(pwd):/usr/src" \\
  sonarsource/sonar-scanner-cli \\
  -Dsonar.projectKey=pulse-order \\
  -Dsonar.sources=src \\
  -Dsonar.python.coverage.reportPaths=coverage.xml`,
        expected: 'SonarQube affiche votre couverture de code, 0 bugs, 0 vulnérabilités et un Quality Gate PASSED (VERT).'
      }
    ],
    cheatsheet: [
      { cmd: 'trivy image --severity HIGH,CRITICAL --exit-code 1 pulse-order-tornado:1.0.0', desc: 'Bloque le pipeline CI (exit 1) dès qu’une faille HIGH ou CRITICAL est présente dans l’image.' },
      { cmd: 'trivy fs --scanners vuln,secret .', desc: 'Scanne votre dépôt local à la fois contre les CVE (requirements.txt) et les secrets codés en dur.' },
      { cmd: 'sudo sysctl -w vm.max_map_count=262144', desc: 'Réglage noyau obligatoire sur Ubuntu pour démarrer SonarQube sans crash Elasticsearch.' }
    ],
    troubleshooting: [
      { symptome: 'SonarQube s’arrête immédiatement avec "max virtual memory areas vm.max_map_count [65530] is too low"', cause: 'Limite noyau Ubuntu par défaut insuffisante pour Elasticsearch.', action: 'Exécutez sudo sysctl -w vm.max_map_count=262144 (et ajoutez vm.max_map_count=262144 dans /etc/sysctl.conf pour le rendre permanent).' },
      { symptome: 'Trivy échoue en réseau isolé avec "failed to download vulnerability DB"', cause: 'Trivy essaie de rafraîchir sa base sur GitHub/GHCR.', action: 'Passez --skip-db-update --offline-scan --cache-dir /chemin/trivy-cache.' }
    ]
  },

  {
    id: 'vault',
    tabLabel: 'HashiCorp Vault',
    title: 'Tutoriel Complet : HashiCorp Vault / OpenBao — Secrets Chiffrés & PKI Interne',
    badge: 'Ubuntu 24.04 LTS · Coffre-Fort Secrets · PKI TLS Interne · Port 8200',
    intro:
      "Où stocker vos mots de passe de base de données, clés API et certificats TLS quand vous n'utilisez ni AWS Secrets Manager ni GitHub Secrets ? HashiCorp Vault (et son fork 100 % open-source OpenBao) est la référence bancaire on-premise : tous les secrets sont chiffrés au repos, chaque pipeline Jenkins reçoit une politique stricte (moindre privilège), et Vault peut même jouer le rôle d'Autorité de Certification (PKI) pour générer vos certificats HTTPS Nginx en interne !",
    mermaid: `flowchart LR
  ADMIN["Admin Sécurité\n(vault kv put)"] --> VAULT["HashiCorp Vault / OpenBao\n(http://127.0.0.1:8200)"]
  JENKINS["Jenkins Pipeline\n(Policy lecture seule)"] -->|"Authentification\nAppRole / Token"| VAULT
  VAULT -->|"Secret en mémoire\n(jamais sur disque)"| JENKINS
  VAULT -.->|"PKI Interne\nCertificat TLS"| NGINX["Nginx Production\n(HTTPS sans Let's Encrypt)"]`,
    mermaidCaption: 'Vault centralise les secrets applicatifs et la PKI TLS interne : zéro fichier .env en clair sur les serveurs.',
    vocabTable: [
      { terme: 'KV v2 (Key-Value Engine)', role: 'Coffre-fort versionné de secrets clé/valeur (ex : secret/pulse-order/prod) avec historique et rollback des secrets.' },
      { terme: 'Policy (HCL)', role: 'Règle fine de permissions (ex : autoriser Jenkins à lire uniquement secret/data/pulse-order/* et rien d’autre).' },
      { terme: 'Seal / Unseal', role: 'Au démarrage en production, Vault est scellé (chiffré en mémoire) : il faut les clés de déverrouillage (Shamir) pour l’ouvrir.' },
      { terme: 'PKI Secrets Engine', role: 'Autorité de Certification interne intégrée à Vault : émet des certificats HTTPS valides en interne sans accès Internet.' }
    ],
    steps: [
      {
        id: 'onprem-vault-s1',
        title: 'Étape 1 — Démarrer Vault en mode laboratoire local sur votre VM Ubuntu (port 8200)',
        goal: 'Lancer Vault avec son interface web et vérifier son état depuis la CLI.',
        commands: `# Démarrer Vault (mode dev pour le labo : déverrouillé automatiquement, token root = bootcamp-root)
docker rm -f vault 2>/dev/null || true
docker run -d --name vault --cap-add=IPC_LOCK \\
  -p 8200:8200 \\
  -e VAULT_DEV_ROOT_TOKEN_ID="bootcamp-root" \\
  -e VAULT_DEV_LISTEN_ADDRESS="0.0.0.0:8200" \\
  hashicorp/vault:1.18

# Vérifier le statut de Vault via son API REST (ou l'UI sur http://127.0.0.1:8200)
sleep 2
curl -fsS http://127.0.0.1:8200/v1/sys/health | jq .`,
        note: 'Ouvrez http://127.0.0.1:8200 dans le navigateur de la VM -> Token = bootcamp-root pour explorer l’interface graphique Vault.',
        expected: 'initialized: true, sealed: false et interface Vault accessible sur http://127.0.0.1:8200.'
      },
      {
        id: 'onprem-vault-s2',
        title: 'Étape 2 — Stocker et lire les secrets PulseOrder dans Vault (KV v2)',
        goal: 'Écrire des secrets versionnés dans secret/pulse-order/prod et les lire sans jamais les écrire dans Git.',
        commands: `# 1. Enregistrer les secrets PulseOrder dans Vault
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault kv put secret/pulse-order/prod \\
    DB_PASSWORD="SuperSecretBankPassword!2026" \\
    API_SIGNING_KEY="hmac-key-pulse-order-v1"

# 2. Relire tous les secrets enregistrés :
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault kv get secret/pulse-order/prod

# 3. Extraire uniquement un champ précis (prêt pour un script CI/CD) :
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault kv get -field=DB_PASSWORD secret/pulse-order/prod`,
        expected: 'Vault affiche les secrets versionnés (version 1) et retourne exactement le mot de passe demandé.'
      },
      {
        id: 'onprem-vault-s3',
        title: 'Étape 3 — Créer une Policy Moindre Privilège + Token dédié pour Jenkins',
        goal: 'Ne JAMAIS donner le token root à Jenkins : créer un jeton lecture seule limité uniquement à pulse-order.',
        commands: `# 1. Créer une policy HCL autorisant uniquement la lecture sur secret/data/pulse-order/*
docker exec -i -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault policy write jenkins-pulse-read - << 'EOF'
path "secret/data/pulse-order/*" {
  capabilities = ["read"]
}
EOF

# 2. Générer un token à durée de vie limitée (24h) attaché à cette policy :
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault token create -policy=jenkins-pulse-read -ttl=24h`,
        note: 'Testez ce token limité : il peut lire secret/pulse-order/prod, mais reçoit immédiatement "403 permission denied" s’il tente de modifier un secret ou lire un autre projet !',
        expected: 'Un token hvs.CAES... est généré avec uniquement la policy jenkins-pulse-read.'
      },
      {
        id: 'onprem-vault-s4',
        title: 'Étape 4 — Émettre un certificat HTTPS interne pour Nginx (PKI Vault, zéro Let’s Encrypt)',
        goal: 'Générer un vrai certificat TLS interne signé par votre propre Autorité de Certification Vault.',
        commands: `# 1. Activer le moteur PKI dans Vault et générer votre CA racine interne
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault sh -c '
  vault secrets enable pki
  vault write pki/root/generate/internal common_name="Bootcamp Bank Internal CA" ttl=8760h
  vault write pki/roles/pulse-internal allowed_domains="pulse.local" allow_subdomains=true max_ttl=720h
  vault write pki/issue/pulse-internal common_name="api.pulse.local" ttl=720h
'`,
        expected: 'Vault génère instantanément un certificat TLS (certificate), sa clé privée (private_key) et la chaîne CA pour api.pulse.local !'
      }
    ],
    cheatsheet: [
      { cmd: 'vault kv put secret/app/prod KEY=VALUE', desc: 'Crée ou met à jour (nouvelle version) un secret dans Vault KV v2.' },
      { cmd: 'vault kv get -field=KEY secret/app/prod', desc: 'Récupère la valeur brute d’un secret pour injection dans une variable d’environnement.' },
      { cmd: 'vault kv rollback -version=1 secret/app/prod', desc: 'Restaure instantanément la version précédente d’un secret modifié par erreur.' },
      { cmd: 'vault audit enable file file_path=/vault/logs/audit.log', desc: 'Active la journalisation d’audit : trace qui a lu quel secret et à quelle seconde.' }
    ],
    troubleshooting: [
      { symptome: '403 permission denied lors de vault kv get', cause: 'En KV v2, le chemin API interne contient /data/ (secret/data/pulse-order/*) même si la CLI utilise secret/pulse-order/*.', action: 'Vérifiez que votre policy HCL inclut bien le segment /data/ dans le path.' },
      { symptome: 'Warning: mode dev ne persiste pas les données', cause: 'Le mode -dev stocke tout en RAM pour le labo.', action: 'En production on-premise, utilisez un fichier /etc/vault.d/vault.hcl avec storage "raft" (persistant sur disque).' }
    ]
  },

  {
    id: 'ansible-argocd',
    tabLabel: 'Ansible & ArgoCD',
    title: 'Tutoriel Complet : Ansible (Déploiement SSH Flotte) & ArgoCD (GitOps Kubernetes)',
    badge: 'Ubuntu 24.04 LTS · Infrastructure as Code · Idempotence · GitOps',
    intro:
      "Votre script Bash deploy-blue-green.sh du Jour 5 est parfait pour 1 serveur, mais comment déployer de façon fiable sur 30 serveurs Ubuntu en banque sans installer d'agent sur chacun ? Avec Ansible (100 % via SSH, idempotent : relancer le playbook 10 fois aboutit toujours au même état propre). Et si votre production tourne sur Kubernetes / k3s on-premise, ArgoCD applique le modèle GitOps : Git devient l'unique source de vérité et ArgoCD synchronise automatiquement le cluster.",
    mermaid: `flowchart LR
  subgraph VM["Serveurs Ubuntu On-Premise"]
    ANS["Ansible Controller\n(Playbook YAML + Inventory)"] -->|"SSH (sans agent)\nIdempotent"| S1["Serveur Prod 1\n(Nginx + Docker)"]
    ANS -->|"SSH (sans agent)"| S2["Serveur Prod 2\n(Nginx + Docker)"]
  end
  subgraph K8S["Cluster Kubernetes / Minikube On-Premise"]
    GIT["Forge Git Interne\n(Gitea / GitLab)"] -.->|"Surveille les manifests"| ARGO["ArgoCD Controller\n(GitOps Auto-Sync)"]
    ARGO -->|"Réconcilie l'état"| PODS["Pods PulseOrder\n(Self-Healing)"]
  end`,
    mermaidCaption: 'Deux standards on-premise complémentaires : Ansible pour les serveurs Linux/VMware, ArgoCD pour Kubernetes.',
    vocabTable: [
      { terme: 'Inventory (inventory.ini)', role: 'Fichier listant vos serveurs cibles groupés par rôle ([web], [staging], [prod]).' },
      { terme: 'Playbook YAML', role: 'Recette déclarative Ansible listant les tâches à garantir (paquets installés, fichier Nginx à jour, conteneur démarré).' },
      { terme: 'Idempotence', role: 'Propriété clé d’Ansible : si Nginx est déjà installé et configuré, Ansible affiche "ok" (0 changement) au lieu de tout casser.' },
      { terme: 'GitOps (ArgoCD)', role: 'Au lieu que Jenkins pousse vers Kubernetes, ArgoCD tourne DANS Kubernetes, lit Git et corrige automatiquement toute dérive manuelle (Self-Heal).' }
    ],
    steps: [
      {
        id: 'onprem-ans-s1',
        title: 'Étape 1 — Installer Ansible sur votre VM Ubuntu 24.04 LTS',
        goal: 'Disposer d’Ansible localement pour automatiser votre VM Ubuntu (et n’importe quel parc de serveurs SSH).',
        commands: `sudo apt update
sudo apt install -y ansible
ansible --version`,
        expected: 'ansible [core 2.16.x] installé sur Ubuntu 24.04.'
      },
      {
        id: 'onprem-ans-s2',
        title: 'Étape 2 — Créer un Inventaire et un Playbook idempotent de déploiement PulseOrder',
        goal: 'Automatiser le déploiement du conteneur Tornado + vérification /healthz en YAML déclaratif.',
        commands: `mkdir -p ~/ansible-pulse && cd ~/ansible-pulse

# 1. Inventaire pointant sur votre VM locale (en entreprise : liste des IPs serveurs prod)
cat << 'EOF' > inventory.ini
[prod_servers]
localhost ansible_connection=local
EOF

# 2. Playbook déclaratif idempotent : vérifie Docker, lance Tornado et teste /healthz
cat << 'EOF' > deploy-pulse.yml
---
- name: Déploiement On-Premise PulseOrder Tornado
  hosts: prod_servers
  vars:
    app_version: "1.0.0"
    app_port: 18881

  tasks:
    - name: Vérifier que le service Docker est actif
      ansible.builtin.command: docker info
      changed_when: false

    - name: Déployer le conteneur PulseOrder Tornado v{{ app_version }}
      ansible.builtin.shell: |
        docker rm -f pulse-ansible 2>/dev/null || true
        docker run -d --name pulse-ansible --restart unless-stopped \
          -e APP_VERSION={{ app_version }} \
          -p 127.0.0.1:{{ app_port }}:8888 \
          pulse-order-tornado:{{ app_version }}

    - name: Vérifier la sonde /healthz (HTTP 200 attendu)
      ansible.builtin.uri:
        url: "http://127.0.0.1:{{ app_port }}/healthz"
        status_code: 200
      retries: 5
      delay: 2
EOF`,
        expected: 'Fichiers inventory.ini et deploy-pulse.yml créés dans ~/ansible-pulse.'
      },
      {
        id: 'onprem-ans-s3',
        title: 'Étape 3 — Exécuter le Playbook en Dry-Run (--check) puis en réel',
        goal: 'Valider la syntaxe, exécuter le déploiement automatisé et nettoyer le conteneur de test.',
        commands: `cd ~/ansible-pulse

# 1. Vérifier la syntaxe YAML du playbook avant toute exécution
ansible-playbook -i inventory.ini deploy-pulse.yml --syntax-check

# 2. Exécuter le playbook en réel
ansible-playbook -i inventory.ini deploy-pulse.yml

# 3. Vérifier l'API déployée par Ansible puis nettoyer :
curl -fsS http://127.0.0.1:18881/healthz
docker rm -f pulse-ansible`,
        expected: 'PLAY RECAP : ok=4 changed=1 failed=0 et HTTP 200 sur /healthz.'
      },
      {
        id: 'onprem-ans-s4',
        title: 'Étape 4 — (GitOps Kubernetes) Déployer ArgoCD sur votre Minikube local',
        goal: 'Découvrir comment ArgoCD synchronise automatiquement vos manifests k8s/ depuis Git (Gitea ou GitHub) vers Kubernetes.',
        commands: `# Prérequis : Minikube démarré (voir Addendum -> 2. Kubernetes)
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Attendre que le serveur ArgoCD soit prêt puis récupérer le mot de passe admin initial :
kubectl -n argocd rollout status deployment/argocd-server --timeout=180s
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo

# Exposer l'interface web ArgoCD en local sur https://127.0.0.1:8443 :
kubectl -n argocd port-forward svc/argocd-server 8443:443`,
        note: 'Ouvrez https://127.0.0.1:8443 (login : admin + mot de passe affiché ci-dessus) -> "+ New App" -> reliez le dossier k8s/ de votre dépôt Gitea/Git -> activez "Auto-Sync" + "Self-Heal" !',
        expected: 'L’interface ArgoCD affiche vos Deployments et Services Kubernetes en état "Synced" + "Healthy".'
      }
    ],
    cheatsheet: [
      { cmd: 'ansible all -i inventory.ini -m ping', desc: 'Teste la connectivité SSH et Python sur tous les serveurs de l’inventaire en 1 seconde.' },
      { cmd: 'ansible-playbook -i inventory.ini deploy.yml --check --diff', desc: 'Simule les changements (dry-run) et affiche le diff exact sans rien modifier en production.' },
      { cmd: 'ansible-vault encrypt secrets.yml', desc: 'Chiffre un fichier de variables Ansible pour pouvoir le versionner sans risque dans Git.' },
      { cmd: 'kubectl -n argocd get applications', desc: 'Liste toutes les applications GitOps gérées par ArgoCD et leur état de synchronisation.' }
    ],
    troubleshooting: [
      { symptome: 'UNREACHABLE! Failed to connect to the host via ssh', cause: 'Clé SSH non copiée sur le serveur distant ou mauvais utilisateur ansible_user.', action: 'Exécutez ssh-copy-id user@IP_SERVEUR et vérifiez ansible_user=ubuntu dans inventory.ini.' },
      { symptome: 'ArgoCD affiche "OutOfSync" en permanence', cause: 'Quelqu’un a modifié un objet à la main avec kubectl edit ou un champ par défaut diffère.', action: 'Activez "Self-Heal" dans ArgoCD pour que Git écrase automatiquement toute modification manuelle.' }
    ]
  },

  {
    id: 'observability',
    tabLabel: 'Prometheus & Grafana',
    title: 'Tutoriel Complet : Observabilité On-Premise (Prometheus + Grafana + Loki)',
    badge: 'Ubuntu 24.04 LTS · Métriques PromQL · Tableaux de Bord · Logs Centralisés',
    intro:
      "Une fois votre application Tornado déployée en Blue/Green derrière Nginx, comment savoir si la latence double à 3h du matin ou si le taux d'erreurs HTTP 5xx dépasse 1 % sans dépendre de Datadog ou CloudWatch ? Le trio open-source Prometheus (collecte de métriques), Grafana (tableaux de bord & alertes) et Loki (centralisation des logs) tourne 100 % en local sur votre infrastructure on-premise.",
    mermaid: `flowchart LR
  APP["PulseOrder Tornado\n+ Node Exporter (:9100)"] -->|"Scrape HTTP /metrics\n(toutes les 15s)"| PROM["Prometheus\n(http://127.0.0.1:9090)"]
  LOGS["Logs Docker & Nginx"] -->|"Collecte"| LOKI["Grafana Loki\n(Indexation Logs :3100)"]
  PROM -->|"Requêtes PromQL"| GRAF["Grafana OSS\n(http://127.0.0.1:3001)"]
  LOKI -->|"Requêtes LogQL"| GRAF
  PROM -.->|"Règles d'alerte"| ALERT["Alertmanager\n(Email / Mattermost / Pager)"]`,
    mermaidCaption: 'Stack d’observabilité souveraine : métriques temps réel (Prometheus), logs centralisés (Loki) et visualisation unifiée (Grafana).',
    vocabTable: [
      { terme: 'Scrape (Pull Model)', role: 'Contrairement aux outils qui poussent des données, Prometheus vient interroger (pull) l’URL /metrics de chaque serveur toutes les 15 secondes.' },
      { terme: 'PromQL', role: 'Langage de requête de Prometheus (ex : rate(http_requests_total[5m]) pour calculer le débit par seconde).' },
      { terme: 'Node Exporter', role: 'Petit agent Linux exposant sur :9100 toutes les métriques matérielles de votre VM Ubuntu (CPU, RAM, disque, réseau).' },
      { terme: 'Grafana Loki', role: 'Système de centralisation de logs conçu comme Prometheus (léger, indexe uniquement les labels comme container="pulse-blue" plutôt que tout le texte).' }
    ],
    steps: [
      {
        id: 'onprem-obs-s1',
        title: 'Étape 1 — Démarrer Node Exporter + Prometheus + Grafana en 1 seule commande Docker Compose',
        goal: 'Surveiller en temps réel le CPU, la RAM, le disque et les métriques de votre VM Ubuntu 100 % en local.',
        commands: `mkdir -p ~/onprem-obs && cd ~/onprem-obs

# 1. Configuration Prometheus : scrape Prometheus lui-même + Node Exporter (métriques Ubuntu)
cat << 'EOF' > prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['prometheus:9090']

  - job_name: 'ubuntu-vm'
    static_configs:
      - targets: ['node-exporter:9100']
EOF

# 2. Stack Docker Compose souveraine (Node Exporter + Prometheus + Grafana)
cat << 'EOF' > docker-compose.yml
services:
  node-exporter:
    image: prom/node-exporter:v1.8.2
    container_name: obs-node-exporter
    restart: unless-stopped
    ports:
      - "9100:9100"

  prometheus:
    image: prom/prometheus:v2.55.1
    container_name: obs-prometheus
    restart: unless-stopped
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro

  grafana:
    image: grafana/grafana-oss:11.3.0
    container_name: obs-grafana
    restart: unless-stopped
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_USER=admin
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_obs_data:/var/lib/grafana

volumes:
  grafana_obs_data:
EOF

docker compose up -d
docker compose ps`,
        expected: 'Les 3 conteneurs (obs-node-exporter, obs-prometheus, obs-grafana) sont Up.'
      },
      {
        id: 'onprem-obs-s2',
        title: 'Étape 2 — Explorer les métriques brutes et exécuter vos premières requêtes PromQL',
        goal: 'Vérifier que Prometheus collecte bien les métriques de la VM Ubuntu et interroger l’API PromQL.',
        commands: `# 1. Voir les métriques brutes exposées par Node Exporter :
curl -fsS http://127.0.0.1:9100/metrics | grep -E "^node_memory_MemAvailable_bytes|^node_load1"

# 2. Vérifier que les cibles (targets) Prometheus sont toutes "UP" :
curl -fsS http://127.0.0.1:9090/api/v1/targets | jq '.data.activeTargets[] | {job: .labels.job, health: .health}'

# 3. Exécuter une requête PromQL (mémoire disponible en Mo) :
curl -fsS "http://127.0.0.1:9090/api/v1/query?query=node_memory_MemAvailable_bytes/1024/1024" | jq '.data.result[0].value'`,
        note: 'Ouvrez aussi http://127.0.0.1:9090 -> Status -> Targets (tout doit être vert UP), puis testez la requête PromQL : 100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[1m])) * 100) dans l’onglet Graph.',
        expected: 'Toutes les cibles Prometheus sont "up" et la requête PromQL renvoie la RAM libre en Mo.'
      },
      {
        id: 'onprem-obs-s3',
        title: 'Étape 3 — Connecter Prometheus à Grafana et créer un tableau de bord',
        goal: 'Visualiser la charge CPU, la RAM et la disponibilité de votre serveur Ubuntu sur un vrai dashboard Grafana.',
        commands: `# Vérifier que Grafana répond sur le port 3001 :
curl -fsS http://127.0.0.1:3001/api/health`,
        note: 'Ouvrez http://127.0.0.1:3001 (login : admin / admin) : 1) Connections -> Data sources -> Add data source -> Prometheus -> URL : http://prometheus:9090 -> "Save & test" (vert). 2) Dashboards -> New -> New dashboard -> Add visualization -> sélectionnez Prometheus -> saisissez "node_load1" -> Run queries -> Save ! (En entreprise ou avec Internet, vous pouvez aussi importer le dashboard communautaire ID 1860 "Node Exporter Full".)',
        expected: 'Votre courbe temps réel de charge CPU/RAM s’affiche dans Grafana sur http://127.0.0.1:3001.'
      }
    ],
    cheatsheet: [
      { cmd: 'up', desc: 'Requête PromQL la plus utile : renvoie 1 si un service répond au scrape, 0 s’il est en panne.' },
      { cmd: 'rate(http_requests_total{status=~"5.."}[5m])', desc: 'Calcule le taux d’erreurs serveur HTTP 5xx par seconde sur les 5 dernières minutes.' },
      { cmd: '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[1m])) * 100)', desc: 'Pourcentage réel d’utilisation CPU de votre VM Ubuntu sur la dernière minute.' },
      { cmd: 'docker compose -f ~/onprem-obs/docker-compose.yml down', desc: 'Arrête proprement la stack d’observabilité locale sans supprimer les dashboards Grafana (volume persistant).' }
    ],
    troubleshooting: [
      { symptome: 'Grafana affiche "dial tcp 127.0.0.1:9090: connection refused" lors du Save & test', cause: 'Grafana tourne dans son propre conteneur : 127.0.0.1 ne pointe pas sur Prometheus.', action: 'Utilisez le nom du service Docker Compose : http://prometheus:9090.' },
      { symptome: 'Target Prometheus en état DOWN (context deadline exceeded)', cause: 'Pare-feu ufw ou mauvais port dans prometheus.yml.', action: 'Vérifiez avec curl http://cible:port/metrics et assurez-vous que les conteneurs partagent le même réseau Docker Compose.' }
    ]
  }
];
