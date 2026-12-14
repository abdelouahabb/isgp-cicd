// Modules de formation dédiés 100 % On-Premise / Offline-First sur VM Ubuntu 24.04 LTS
// Chaque module est conçu comme une vraie session autonome (demi-journée / atelier complet)
// couvrant théorie approfondie, TP 6 étapes intégré à PulseOrder/Jenkins, aide-mémoire et dépannage.

export const ONPREM_TUTORIALS_FR = [
  {
    id: 'gitea',
    tabLabel: 'Gitea (Forge Git)',
    title: 'Session Dédiée : Gitea — Forge Git Souveraine, PR, Protection main & Webhooks Jenkins',
    badge: 'Atelier 3h00 · Ubuntu 24.04 LTS · Port 3000 · ~150 Mo RAM',
    sessionMeta: {
      duration: '3h00 à 1 demi-journée',
      prerequisites: 'VM Ubuntu 24.04 LTS avec Docker Engine + dépôt ~/bootcamp-cicd/pulse-order + Jenkins LTS (:8090).',
      objectives: [
        'Déployer et administrer une forge Git interne 100 % hors-ligne remplaçant GitHub.com.',
        'Mettre en place le workflow complet d’entreprise (Protection main, Pull Request, Revue, Merge) sans Internet.',
        'Connecter Gitea à Jenkins via Webhook automatique + Token API (Personal Access Token).',
        'Sauvegarder et restaurer l’intégralité de la forge (dépôts, PR, base SQLite) via gitea dump.'
      ]
    },
    intro:
      "Un dépôt local git init --bare suffit pour pousser du code, mais ne fournit ni interface web, ni Pull Requests, ni revues de code, ni protection de branche main. Gitea (ou son fork communautaire Forgejo) est une forge Git complète écrite en Go qui tient dans un seul conteneur de ~150 Mo de RAM : vous retrouvez 100 % des fonctionnalités de GitHub à l'intérieur de votre réseau privé, avec webhooks automatiques vers Jenkins !",
    mermaid: `flowchart LR
  DEV["Développeurs\n(git push / PR)"] -->|"HTTP :3000 ou SSH :2222"| GITEA["Gitea On-Premise\n(Dépôts, PR, Protection main)"]
  GITEA -->|"Webhook HTTP POST\n(à chaque push / PR)"| JENKINS["Jenkins LTS\n(http://127.0.0.1:8090)"]
  JENKINS -->|"Statut Vert / Rouge\n(Commit Status API)"| GITEA`,
    mermaidCaption: 'Boucle 100 % souveraine : Gitea remplace GitHub pour les PR, la protection de branche et les webhooks vers Jenkins.',
    deepConcepts: [
      {
        subtitle: 'Gitea / Forgejo vs GitLab CE Self-Managed vs Bitbucket Data Center',
        text: "Gitea (et Forgejo, son fork communautaire) consomme ~150 Mo de RAM et démarre en 2 secondes : idéal pour les PME, équipes agiles et laboratoires VMware. GitLab CE Self-Managed demande 4 à 8 Go de RAM mais intègre nativement GitLab CI, un Registry Docker et des outils de sécurité dans une seule plateforme. Bitbucket Data Center est courant dans les grandes banques déjà équipées de Jira et Confluence."
      },
      {
        subtitle: 'Comment fonctionnent les Webhooks Gitea -> Jenkins en réseau privé',
        text: "Sans Webhook, Jenkins doit interroger Git toutes les minutes (SCM Polling), ce qui gaspille du CPU et ajoute du délai. Avec un Webhook, Gitea envoie une requête HTTP POST JSON à Jenkins dans la seconde qui suit un git push ou l'ouverture d'une Pull Request. En environnement Docker local, n'utilisez jamais 127.0.0.1 dans l'URL du webhook (qui désigne le conteneur Gitea lui-même), mais l'IP LAN de la VM Ubuntu ou le nom de service Docker Compose."
      },
      {
        subtitle: 'Sécurité des accès : Clés SSH, Tokens (PAT) et Organisations / Équipes',
        text: "En production, on ne crée jamais les dépôts dans un compte personnel : on crée une Organisation (ex : banque-core) et des Équipes (Developers en Write, TechLeads en Maintainer). Les développeurs utilisent une clé SSH Ed25519 (port 2222) ou un Token d'accès personnel (PAT), et Jenkins utilise un compte technique dédié (bot-ci) en lecture seule."
      }
    ],
    vocabTable: [
      { terme: 'Gitea / Forgejo', role: 'Forge Git auto-hébergée ultra-légère (~150 Mo RAM) avec UI web, Pull Requests, Issues, Branch Protection et Package Registry.' },
      { terme: 'GitLab CE Self-Managed', role: 'Alternative entreprise tout-en-un plus lourde (~4–8 Go RAM) incluant Git, MR, GitLab CI, Container Registry et sécurité.' },
      { terme: 'Webhook', role: 'Requête HTTP POST envoyée automatiquement par Gitea vers Jenkins dès qu’un développeur fait git push ou ouvre une PR.' },
      { terme: 'Branch Protection', role: 'Règle Gitea interdisant le push direct sur main et exigeant une Pull Request approuvée + build Jenkins vert.' }
    ],
    steps: [
      {
        id: 'onprem-gitea-s1',
        title: 'Étape 1 — Vérifier Docker & Démarrer Gitea en conteneur persistant sur Ubuntu 24.04 (:3000)',
        goal: 'S’assurer que git, curl, jq et Docker Engine sont installés, puis lancer votre propre forge Git privée accessible sur http://127.0.0.1:3000 avec stockage persistant.',
        commands: `# 0. Vérifier les utilitaires Ubuntu 24.04 et installer Docker Engine s'il est absent :
sudo apt update && sudo apt install -y git curl jq ca-certificates gnupg
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker && sudo usermod -aG docker "$USER"
fi

# 1. Démarrer Gitea en service conteneurisé persistant :
docker rm -f gitea 2>/dev/null || true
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
        title: 'Étape 2 — Créer une Organisation, le dépôt pulse-order et pousser votre code local',
        goal: 'Migrer votre projet ~/bootcamp-cicd/pulse-order vers votre forge interne Gitea (zéro GitHub requis).',
        commands: `cd ~/bootcamp-cicd/pulse-order

# Ajouter Gitea comme dépôt distant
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
        commands: `# Tester depuis votre terminal qu'un push direct sur main est REFUSÉ par Gitea :
cd ~/bootcamp-cicd/pulse-order
git switch main
echo "# test direct" >> README.md
git commit -am "test: tentative push direct sur main"
git push gitea main || echo "SUCCÈS : Gitea a bloqué le push direct sur main !"

# Annuler ce commit de test local :
git reset --hard HEAD~1`,
        note: 'Dans Gitea -> pulse-order -> Settings -> Branches -> "Add New Rule" : Branch Name Pattern = main -> cochez "Disable Push" (ou "Enable Merge Whitelist") et "Required Approvals = 1" -> Save Rule.',
        expected: 'Gitea rejette le push direct (remote rejected: branch main is protected) même sur un dépôt 100 % privé !'
      },
      {
        id: 'onprem-gitea-s4',
        title: 'Étape 4 — Pratiquer une vraie Pull Request + Revue + Squash Merge 100 % hors-ligne',
        goal: 'Reproduire tout le cycle collaboratif (branche feature -> PR -> Diff -> Merge) en local sans GitHub.',
        commands: `cd ~/bootcamp-cicd/pulse-order
git switch -c feature/gitea-offline-pr
echo "# Validé via Pull Request 100 % locale sur Gitea" >> README.md
git add README.md
git commit -m "docs: démonstration Pull Request offline sur Gitea"
git push -u gitea feature/gitea-offline-pr`,
        note: 'Dans Gitea -> pulse-order -> Pull Requests -> "New Pull Request" (base: main <- compare: feature/gitea-offline-pr) -> examinez l’onglet "Files Changed" -> cliquez sur "Squash and Merge" -> supprimez la branche -> puis synchronisez en local avec : git switch main && git pull gitea main.',
        expected: 'Le commit apparaît proprement sur main via Pull Request sans jamais toucher Internet.'
      },
      {
        id: 'onprem-gitea-s5',
        title: 'Étape 5 — Relier Gitea à Jenkins via Webhook automatique',
        goal: 'Déclencher automatiquement votre pipeline Jenkins dès qu’un commit ou une Pull Request arrive dans Gitea.',
        commands: `# 1. Autoriser les webhooks locaux dans la config Gitea (anti-SSRF interne)
docker exec gitea sh -c 'grep -q "ALLOWED_HOST_LIST" /data/gitea/conf/app.ini || printf "\\n[webhook]\\nALLOWED_HOST_LIST = *\\n" >> /data/gitea/conf/app.ini'
docker restart gitea

# 2. Afficher l'IP locale de votre VM Ubuntu pour l'URL du Webhook vers Jenkins (:8090) :
hostname -I | awk '{print "URL Webhook Jenkins -> http://" $1 ":8090/generic-webhook-trigger/invoke"}'`,
        note: 'Dans Gitea -> pulse-order -> Settings -> Webhooks -> Add Webhook -> Gitea -> Target URL : collez l’URL affichée ci-dessus -> Trigger On : Push Events + Pull Request -> Add Webhook -> cliquez sur "Test Delivery".',
        expected: 'Gitea affiche une coche verte HTTP 200 sur le Webhook et Jenkins déclenche automatiquement un nouveau build !'
      },
      {
        id: 'onprem-gitea-s6',
        title: 'Étape 6 — Sauvegarder toute votre forge Gitea (Plan de Reprise d’Activité)',
        goal: 'Créer une archive complète de sauvegarde (dépôts Git, PR, utilisateurs, base SQLite) avec gitea dump.',
        commands: `# Lancer un dump à chaud depuis l'intérieur du conteneur Gitea
docker exec -u git -w /tmp gitea gitea dump -c /data/gitea/conf/app.ini -f /tmp/gitea-backup.zip
docker cp gitea:/tmp/gitea-backup.zip ~/gitea-backup.zip
ls -lh ~/gitea-backup.zip`,
        expected: 'Archive ~/gitea-backup.zip créée et prête à être stockée sur un serveur de sauvegarde externe.'
      }
    ],
    cheatsheet: [
      { cmd: 'docker logs -f gitea', desc: 'Affiche les journaux Gitea en direct (utile pour déboguer un webhook ou une authentification).' },
      { cmd: 'docker exec -u git gitea gitea dump -c /data/gitea/conf/app.ini', desc: 'Crée une sauvegarde complète (.zip) de tous les dépôts, PR et base SQLite Gitea.' },
      { cmd: 'git remote set-url origin http://127.0.0.1:3000/admin/pulse-order.git', desc: 'Bascule le dépôt distant par défaut (origin) vers votre forge interne Gitea.' }
    ],
    troubleshooting: [
      { symptome: 'Webhook Gitea échoue avec "dial tcp 127.0.0.1:8090: connection refused"', cause: 'Depuis l’intérieur du conteneur Gitea, 127.0.0.1 désigne Gitea lui-même, pas votre VM Ubuntu !', action: 'Utilisez l’adresse IP LAN de la VM (hostname -I) ou le nom de service Docker Compose.' },
      { symptome: 'Gitea bloque le webhook vers une IP privée ("allowed host list")', cause: 'Sécurité SSRF par défaut de Gitea contre les webhooks locaux.', action: 'Ajoutez ALLOWED_HOST_LIST = * dans [webhook] de /data/gitea/conf/app.ini puis docker restart gitea.' }
    ],
    checklist: [
      'Forge Gitea opérationnelle sur http://127.0.0.1:3000 avec volume persistant.',
      'Dépôt pulse-order poussé et branche main verrouillée contre le push direct.',
      'Pull Request complète (branche -> diff -> Squash & Merge) exécutée 100 % hors-ligne.',
      'Webhook Gitea -> Jenkins configuré et sauvegarde gitea-backup.zip testée.'
    ]
  },

  {
    id: 'nexus-harbor',
    tabLabel: 'Nexus & Harbor',
    title: 'Session Dédiée : Sonatype Nexus (Proxy PyPI) & Registry Docker Privé (Harbor / registry:2)',
    badge: 'Atelier 3h30 · Ubuntu 24.04 LTS · Ports 5000 & 8081 · Air-Gap',
    sessionMeta: {
      duration: '3h30 à 1 demi-journée',
      prerequisites: 'VM Ubuntu 24.04 LTS (4 Go RAM recommandés pour Nexus) + image locale pulse-order-tornado:1.0.0.',
      objectives: [
        'Déployer un Registry Docker privé interne (localhost:5000) et comprendre l’architecture Harbor entreprise.',
        'Déployer Sonatype Nexus OSS et configurer un Proxy PyPI + un dépôt Hosted interne.',
        'Configurer pip (/etc/pip.conf) et construire un paquet wheel (.whl) interne publié dans Nexus.',
        'Maîtriser le transfert Air-Gap complet (pip download --no-index + docker save / sha256sum / docker load).'
      ]
    },
    intro:
      "Dans une banque ou un réseau industriel sans accès Internet, votre premier blocage CI/CD arrive en 10 secondes : pip install -r requirements.txt et docker pull python:3.12.8-slim échouent tous les deux ! Sonatype Nexus (ou JFrog Artifactory) résout ce problème en servant de proxy/miroir interne pour PyPI, npm, Maven et apt, tandis qu'un Registry Docker privé (Harbor en entreprise, registry:2 en labo) héberge vos images Docker en interne.",
    mermaid: `flowchart LR
  CI["Jenkins / Dev Ubuntu\n(Réseau Privé Air-Gap)"] -->|"pip install\n(/etc/pip.conf)"| NEXUS["Sonatype Nexus OSS\n(Proxy + Hosted PyPI :8081)"]
  CI -->|"docker push / pull"| REG["Registry Privé\nHarbor / registry:2 (:5000)"]
  NEXUS -.->|"Sync contrôlée\n(DMZ / Miroir)"| PYPI["PyPI / Miroir Interne"]
  REG -.->|"docker save / load\n(Mode Air-Gap)"| PROD["Serveurs Production\n(Zéro Internet)"]`,
    mermaidCaption: 'Architecture de proxy interne : aucun serveur de build ou de production ne contacte Internet directement.',
    deepConcepts: [
      {
        subtitle: 'Les 3 types de dépôts Nexus : Proxy, Hosted et Group',
        text: "Un dépôt Proxy met en cache un dépôt externe (ex : pypi.org) : seul Nexus a besoin d'un accès DMZ contrôlé, les développeurs et Jenkins restent 100 % isolés. Un dépôt Hosted héberge vos propres bibliothèques privées (ex : banque-auth-lib.whl). Un dépôt Group fusionne Proxy + Hosted derrière une seule URL unique dans /etc/pip.conf !"
      },
      {
        subtitle: 'Pourquoi les entreprises passent de registry:2 à Harbor en production',
        text: "L'image officielle registry:2 est parfaite pour démarrer en 5 secondes (15 Mo RAM), mais n'offre ni interface graphique, ni contrôle d'accès par projet (RBAC), ni scan de vulnérabilités. Harbor (projet CNCF) s'appuie dessus et ajoute une UI complète, l'authentification LDAP/OIDC, le scan Trivy automatique à chaque docker push et la réplication entre datacenters."
      },
      {
        subtitle: 'Immuabilité des artefacts & politiques de rétention (Cleanup Policies)',
        text: "Règle d'or DevOps : ne JAMAIS écraser un tag de version déjà publié (ex : 1.0.0) dans Nexus ou Harbor ! Activez la politique « Disable redeploy » pour garantir la traçabilité d'audit. Configurez en parallèle une Cleanup Policy pour purger les builds temporaires (ex : tags dev-* de plus de 30 jours) afin de ne pas saturer les disques."
      }
    ],
    vocabTable: [
      { terme: 'Proxy Repository (Nexus)', role: 'Cache interne : au 1er pip install, Nexus récupère le paquet (ou le sert depuis un miroir importé) et le conserve localement pour toute l’entreprise.' },
      { terme: 'Hosted Repository (Nexus)', role: 'Dépôt interne privé où votre entreprise publie ses propres bibliothèques Python (.whl) internes.' },
      { terme: 'Harbor (CNCF)', role: 'Registry Docker open-source de niveau entreprise (UI web, gestion d’utilisateurs RBAC, scan CVE Trivy automatique, réplication inter-sites).' },
      { terme: 'docker save / load', role: 'Export d’une image Docker en archive .tar unique pour transfert physique sur un réseau strictement air-gapped.' }
    ],
    steps: [
      {
        id: 'onprem-reg-s1',
        title: 'Étape 1 — Vérifier Docker & Déployer votre Registry Docker Privé interne (localhost:5000)',
        goal: 'Installer Docker Engine (si absent) et héberger localement vos images pulse-order-tornado sans jamais pousser vers Docker Hub ni GHCR.',
        commands: `# 0. Vérifier curl, jq et installer Docker Engine automatiquement s'il est absent :
sudo apt update && sudo apt install -y curl jq ca-certificates gnupg
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker && sudo usermod -aG docker "$USER"
fi

# 1. Démarrer le Registry OCI privé local :
docker rm -f registry-local 2>/dev/null || true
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
        title: 'Étape 2 — Étiqueter, pousser et inspecter le Digest SHA-256 dans le Registry interne',
        goal: 'Exécuter le vrai cycle tag -> push -> catalog -> vérification d’empreinte immuable en 100 % local.',
        commands: `# 1. Étiqueter (tag) l'image locale avec l'adresse du Registry privé
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0

# 2. Pousser vers le Registry interne
docker push localhost:5000/pulse-order-tornado:1.0.0

# 3. Vérifier le catalogue, les tags et le Digest SHA-256 immuable :
curl -fsS http://127.0.0.1:5000/v2/_catalog
curl -fsS http://127.0.0.1:5000/v2/pulse-order-tornado/tags/list
docker inspect --format='{{index .RepoDigests 0}}' localhost:5000/pulse-order-tornado:1.0.0`,
        expected: '{"name":"pulse-order-tornado","tags":["1.0.0"]} et un Digest sha256:... infalsifiable.'
      },
      {
        id: 'onprem-reg-s3',
        title: 'Étape 3 — Déployer Sonatype Nexus OSS (Proxy PyPI / Artefacts) sur Ubuntu',
        goal: 'Lancer Nexus Repository sur le port 8081 et créer un dépôt Proxy PyPI interne.',
        commands: `# Démarrer Nexus Repository 3 avec mémoire JVM plafonnée à 1 Go (adapté à une VM 4 Go RAM)
docker rm -f nexus 2>/dev/null || true
docker run -d --name nexus --restart unless-stopped \\
  -p 8081:8081 \\
  -e INSTALL4J_ADD_VM_PARAMS="-Xms512m -Xmx1024m" \\
  -v nexus_data:/nexus-data \\
  sonatype/nexus3:3.70.4

# Attendre ~60 secondes puis récupérer le mot de passe admin initial :
sleep 60
docker exec nexus cat /nexus-data/admin.password`,
        note: 'Ouvrez http://127.0.0.1:8081 -> Sign In (admin + mot de passe affiché) -> Settings (roue crantée) -> Repositories -> Create repository -> "pypi (proxy)" nommé "pypi-proxy" (Remote storage : https://pypi.org).',
        expected: 'Nexus répond sur http://127.0.0.1:8081 et votre dépôt proxy PyPI est actif.'
      },
      {
        id: 'onprem-reg-s4',
        title: 'Étape 4 — Configurer pip sur Ubuntu pour passer exclusivement par Nexus',
        goal: 'Tester un vrai pip install routé via votre proxy Nexus et observer les paquets mis en cache.',
        commands: `# 1. Configurer pip au niveau utilisateur (~/.config/pip/pip.conf) ou système (/etc/pip.conf) :
mkdir -p ~/.config/pip
# Ouvrir ~/.config/pip/pip.conf avec nano :
nano ~/.config/pip/pip.conf
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[global]
index-url = http://127.0.0.1:8081/repository/pypi-proxy/simple
trusted-host = 127.0.0.1

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 2. Tester l'installation de tornado dans un venv temporaire via votre Nexus local :
python3 -m venv /tmp/venv-nexus-test
/tmp/venv-nexus-test/bin/pip install --no-cache-dir tornado==6.6.1
rm -rf /tmp/venv-nexus-test

# 3. (Important) Si vous arrêtez le conteneur Nexus après cet atelier, retirez pip.conf pour ne pas bloquer pip :
# rm -f ~/.config/pip/pip.conf`,
        note: 'Retournez dans Nexus -> Browse -> pypi-proxy : le fichier tornado-6.6.1.whl est désormais mis en cache localement pour tous les postes de l’entreprise !',
        expected: 'pip affiche "Looking in indexes: http://127.0.0.1:8081/repository/pypi-proxy/simple" et installe tornado depuis Nexus.'
      },
      {
        id: 'onprem-reg-s5',
        title: 'Étape 5 — Mode Air-Gap Total : Bundle Python (.whl) & Transfert Docker (.tar + SHA-256)',
        goal: 'Savoir installer des dépendances Python et transférer une image Docker sur un serveur 100 % déconnecté.',
        commands: `# 1. Pré-télécharger toutes les roues .whl Python pour un serveur sans aucun réseau :
mkdir -p ~/offline-wheels
pip download -r ~/bootcamp-cicd/pulse-order/requirements.txt -d ~/offline-wheels
# Installation 100 % hors-ligne :
pip install --no-index --find-links=~/offline-wheels -r ~/bootcamp-cicd/pulse-order/requirements.txt

# 2. Transfert Air-Gap d'une image Docker (export .tar + empreinte SHA-256 + import) :
docker save pulse-order-tornado:1.0.0 -o ~/pulse-order-1.0.0.tar
sha256sum ~/pulse-order-1.0.0.tar > ~/pulse-order-1.0.0.tar.sha256
sha256sum -c ~/pulse-order-1.0.0.tar.sha256
docker load -i ~/pulse-order-1.0.0.tar`,
        expected: 'sha256sum renvoie OK et docker load importe l’image sans aucune connexion réseau.'
      },
      {
        id: 'onprem-reg-s6',
        title: 'Étape 6 — Intégrer le Push vers le Registry Privé dans votre Jenkinsfile',
        goal: 'Publier automatiquement chaque image validée par Jenkins dans localhost:5000 avec son numéro de build.',
        commands: `# Extrait de stage à ajouter dans votre Jenkinsfile (après le Smoke Test réussi) :
        stage('4. Publication Registry Privé On-Premise') {
            steps {
                sh """
                    docker tag pulse-order-tornado:\${BUILD_NUMBER} localhost:5000/pulse-order-tornado:\${BUILD_NUMBER}
                    docker push localhost:5000/pulse-order-tornado:\${BUILD_NUMBER}
                """
            }
        }`,
        expected: 'Chaque build vert de Jenkins publie une image versionnée immuable dans votre Registry privé interne.'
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
      { symptome: 'Nexus s’arrête ou met plus de 3 minutes à démarrer', cause: 'Nexus JVM consomme ~1,5–2 Go de RAM par défaut.', action: 'Passez -e INSTALL4J_ADD_VM_PARAMS="-Xms512m -Xmx1024m" et vérifiez free -h.' }
    ],
    checklist: [
      'Registry Docker privé (localhost:5000) actif et image pulse-order-tornado:1.0.0 poussée.',
      'Sonatype Nexus OSS actif sur :8081 avec dépôt pypi-proxy fonctionnel.',
      'pip.conf testé avec installation réelle depuis Nexus.',
      'Transfert air-gap (pip --no-index + docker save/load + sha256sum) maîtrisé.'
    ]
  },

  {
    id: 'sonarqube-trivy',
    tabLabel: 'SonarQube & Trivy',
    title: 'Session Dédiée : SonarQube (Quality Gate) & Trivy (Scan CVE Conteneurs Offline)',
    badge: 'Atelier 3h30 · Ubuntu 24.04 LTS · SAST & SCA · Port 9000',
    sessionMeta: {
      duration: '3h30 à 1 demi-journée',
      prerequisites: 'VM Ubuntu 24.04 LTS (4 Go RAM), dépôt PulseOrder avec Pytest + image pulse-order-tornado:1.0.0.',
      objectives: [
        'Scanner les images Docker et Dockerfiles avec Trivy en mode normal ET en mode Air-Gap (--offline-scan).',
        'Déployer SonarQube Community on-premise (:9000) et importer le rapport de couverture Pytest (coverage.xml).',
        'Provoquer volontairement un échec de Quality Gate (ROUGE), corriger le code et repasser au VERT.',
        'Intégrer SonarScanner + Trivy comme verrous bloquants dans un Jenkinsfile déclaratif.'
      ]
    },
    intro:
      "Ruff et Bandit vérifient vite les règles de base, mais en entreprise il faut un tableau de bord centralisé qui suit la qualité sur la durée (dette technique, duplications, couverture de tests, failles OWASP) et bloque automatiquement les builds non conformes : c'est le rôle de SonarQube. En complément, Trivy inspecte chaque couche OS et chaque paquet Python de vos images Docker pour détecter les failles CVE — y compris 100 % hors-ligne !",
    mermaid: `flowchart LR
  CODE["Code Python + coverage.xml\n(Pytest)"] --> SCAN["SonarScanner\n(dans Jenkins)"]
  SCAN --> SQ["SonarQube On-Premise\n(http://127.0.0.1:9000)"]
  SQ -->|"Quality Gate\nPASS / FAIL"| J["Jenkins Pipeline"]
  IMG["Image Docker\npulse-order-tornado:1.0.0"] --> TRIVY["Trivy CLI\n(Base CVE locale)"]
  TRIVY -->|"Exit 1 si\nCRITICAL/HIGH"| J`,
    mermaidCaption: 'Double verrou sécurité on-premise : SonarQube analyse le code source, Trivy inspecte l’image Docker finale.',
    deepConcepts: [
      {
        subtitle: 'Les 3 Piliers Qualité + Notes A–E + Complexité Cognitive',
        text: "SonarQube évalue chaque dépôt selon 3 axes notés de A (irréprochable) à E (critique) : (1) Reliability / Fiabilité (Bugs avérés : division par zéro, NoneType, ressource non fermée), (2) Security / Sécurité (Vulnérabilités OWASP + Security Hotspots à auditer humainement), et (3) Maintainability / Maintenabilité (Code Smells, dette technique chiffrée en minutes/heures, et Complexité Cognitive qui mesure à quel point une fonction imbriquée est difficile à lire pour un humain), auxquels s'ajoutent la Couverture de tests (coverage.xml) et le taux de Duplications."
      },
      {
        subtitle: 'Quality Profile vs Quality Gate (Ne jamais les confondre !)',
        text: "Le « Quality Profile » définit QUELLES RÈGLES sont analysées pour un langage (ex : profil Python « Sonar Way » activant ~250 règles statiques). Le « Quality Gate » est le CONTRAT PASS/FAIL qui décide si la build passe au VERT ou au ROUGE (ex : 0 nouveau Bug, 0 nouvelle Vulnérabilité, couverture >= 80 % et duplications <= 3 %)."
      },
      {
        subtitle: 'Clean as You Code (Période « New Code ») dans SonarQube',
        text: "Sur un projet bancaire vieux de 10 ans contenant 2 000 avertissements hérités, bloquer tout le monde du jour au lendemain est impossible. L'approche « Clean as You Code » de SonarQube applique le Quality Gate strictement sur le NOUVEAU code ajouté depuis la dernière release (0 nouveau bug, 0 nouvelle faille, >= 80 % couverture sur les nouvelles lignes) : la qualité s'améliore mécaniquement à chaque sprint."
      },
      {
        subtitle: 'Pourquoi -Dsonar.qualitygate.wait=true est OBLIGATOIRE en CI',
        text: "Par défaut, sonar-scanner envoie le rapport au serveur SonarQube puis quitte immédiatement avec le code 0 (SUCCÈS) AVANT que le Compute Engine ait fini de calculer le Quality Gate ! Sans l'option -Dsonar.qualitygate.wait=true (ou waitForQualityGate() dans Jenkins), votre pipeline reste VERT même quand SonarQube passe au ROUGE !"
      },
      {
        subtitle: 'SAST (SonarQube) vs SCA / Container Scanning (Trivy) & Base Air-Gap',
        text: "SonarQube analyse VOTRE code source (logique, complexité cognitive, injections SQL, secrets). Trivy analyse tout ce qui entoure votre code : les paquets Debian/Alpine dans l'image Docker (openssl, glibc, zlib), vos dépendances Python (requirements.txt) et les erreurs de sécurité dans Dockerfile / Kubernetes. En réseau air-gapped, une machine passerelle exécute trivy image --download-db-only, puis les agents Jenkins scannent hors-ligne avec --skip-db-update --offline-scan."
      }
    ],
    vocabTable: [
      { terme: 'Quality Profile', role: 'Catalogue des règles d’analyse actives pour un langage donné (ex : Sonar Way Python).' },
      { terme: 'Quality Gate (SonarQube)', role: 'Contrat PASS/FAIL (ex : 0 nouveau Bug/Faille, couverture >= 80 %, < 3 % duplication). Si une condition casse, la CI passe au ROUGE.' },
      { terme: 'Clean as You Code (New Code)', role: 'Stratégie appliquant le Quality Gate strictement sur les lignes ajoutées/modifiées récemment afin d’assainir progressivement un projet existant.' },
      { terme: 'Security Hotspot', role: 'Portion de code sensible (ex : chiffrement, subprocess, regex, eval) qu’un humain doit auditer et statuer (« Safe » ou « Fixed ») dans SonarQube.' },
      { terme: 'Compute Engine (CE)', role: 'Moteur asynchrone côté serveur SonarQube qui traite le rapport envoyé par SonarScanner, calcule les métriques A–E et rend le verdict du Quality Gate.' },
      { terme: 'Project Token (sqp_...)', role: 'Jeton d’API limité à un seul projet SonarQube (principe du moindre privilège : ne jamais utiliser le mot de passe admin dans Jenkins).' },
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
        goal: 'Exporter la base CVE Trivy une fois puis exécuter les scans sans aucune connexion Internet.',
        commands: `# 1. Télécharger uniquement la base CVE dans un dossier cache dédié (machine passerelle) :
trivy image --download-db-only --cache-dir ~/trivy-cache

# 2. Exécuter le scan 100 % HORS-LIGNE (bloque avec exit 1 si CVE CRITICAL détectée) :
trivy image --cache-dir ~/trivy-cache --skip-db-update --offline-scan \\
  --severity CRITICAL --exit-code 1 pulse-order-tornado:1.0.0`,
        expected: 'Trivy scanne l’image sans aucune requête réseau et renvoie un verdict déterministe.'
      },
      {
        id: 'onprem-sq-s3',
        title: 'Étape 3 — Démarrer SonarQube Community sur votre VM Ubuntu (port 9000 + volumes persistants)',
        goal: 'Configurer le paramètre noyau Elasticsearch (vm.max_map_count), démarrer SonarQube avec ses 3 volumes persistants et vérifier son API de santé.',
        commands: `# 1. Prérequis noyau Linux OBLIGATOIRE pour Elasticsearch embarqué dans SonarQube
#    (sans 262144, le conteneur s'arrête immédiatement avec "max virtual memory areas is too low") :
sudo sysctl -w vm.max_map_count=262144

# 2. Démarrer SonarQube Community avec 3 volumes nommés (données, plugins, logs persistants) :
docker rm -f sonarqube 2>/dev/null || true
docker run -d --name sonarqube --restart unless-stopped \\
  -p 9000:9000 \\
  -v sonarqube_data:/opt/sonarqube/data \\
  -v sonarqube_extensions:/opt/sonarqube/extensions \\
  -v sonarqube_logs:/opt/sonarqube/logs \\
  sonarqube:lts-community

# 3. Attendre ~45s puis vérifier que l'API SonarQube renvoie {"status":"UP"} :
sleep 45
curl -fsS http://127.0.0.1:9000/api/system/status | jq .`,
        note: 'Ouvrez http://127.0.0.1:9000 -> connexion initiale : admin / admin -> changez le mot de passe -> cliquez "Create a local project" (Project key : pulse-order, Main branch : main) -> "Locally" -> générez un Project Token (sqp_...) et copiez-le.',
        expected: '{"status":"UP"} et interface web SonarQube accessible sur http://127.0.0.1:9000.'
      },
      {
        id: 'onprem-sq-s4',
        title: 'Étape 4 — Créer sonar-project.properties, lancer un scan bloquant (-Dsonar.qualitygate.wait=true) & interroger l’API REST',
        goal: 'Standardiser la configuration SonarQube dans sonar-project.properties, envoyer le code Python + coverage.xml + junit-report.xml, puis lire les métriques A–E et le statut Quality Gate par API.',
        commands: `cd ~/bootcamp-cicd/pulse-order

# 1. Créer le fichier standard sonar-project.properties à la racine du projet :
printf 'sonar.projectKey=pulse-order\nsonar.projectName=PulseOrder API\nsonar.sources=src\nsonar.tests=tests\nsonar.python.version=3.12\nsonar.python.coverage.reportPaths=coverage.xml\nsonar.python.xunit.reportPath=junit-report.xml\nsonar.exclusions=**/.venv/**,**/__pycache__/**\n' > sonar-project.properties

# 2. Générer les rapports Pytest attendus par SonarQube (Cobertura XML + JUnit XML) :
.venv/bin/pytest --cov=src --cov-branch --cov-report=xml:coverage.xml --junitxml=junit-report.xml

# 3. Exporter votre Project Token généré à l'Étape 3 (remplacez par votre vrai sqp_...) :
export SONAR_TOKEN="VOTRE_TOKEN_SQP"

# 4. Lancer sonar-scanner via Docker en mode BLOQUANT (-Dsonar.qualitygate.wait=true) :
#    - --network host : permet au conteneur scanner d'atteindre 127.0.0.1:9000 sur votre VM
#    - -v "$(pwd):/usr/src" : monte votre dépôt courant dans le répertoire scanné par SonarScanner
#    - -Dsonar.qualitygate.wait=true : attend le verdict du Compute Engine et sort en erreur (!= 0) si ROUGE !
docker run --rm --network host \\
  -e SONAR_HOST_URL="http://127.0.0.1:9000" \\
  -e SONAR_TOKEN="$SONAR_TOKEN" \\
  -v "$(pwd):/usr/src" \\
  sonarsource/sonar-scanner-cli \\
  -Dsonar.qualitygate.wait=true

# 5. Interroger l'API REST officielle SonarQube (statut Quality Gate + métriques détaillées) :
curl -fsS -u "$SONAR_TOKEN:" \\
  "http://127.0.0.1:9000/api/qualitygates/project_status?projectKey=pulse-order" | jq '.projectStatus.status'
curl -fsS -u "$SONAR_TOKEN:" \\
  "http://127.0.0.1:9000/api/measures/component?component=pulse-order&metricKeys=bugs,vulnerabilities,code_smells,coverage,duplicated_lines_density" | jq '.component.measures'`,
        expected: 'SonarScanner termine avec "QUALITY GATE STATUS: PASSED" (exit 0), et l’API REST renvoie "OK" avec vos métriques exactes (bugs, vulnerabilities, coverage).'
      },
      {
        id: 'onprem-sq-s5',
        title: 'Étape 5 — Exercice Rouge -> Vert : Provoquer un VRAI Quality Gate ROUGE (exit != 0) puis réparer',
        goal: 'Vérifier en direct que -Dsonar.qualitygate.wait=true bloque réellement le terminal dès qu’une faille (eval + mot de passe en dur) est introduite dans src/pricing.py.',
        commands: `cd ~/bootcamp-cicd/pulse-order

# 1. Injecter temporairement une fonction vulnérable dans src/pricing.py (mot de passe en dur + eval) :
printf '\n\ndef insecure_debug_eval(expr):\n    password = "HardcodedBankPassword123!"\n    return eval(expr)\n' >> src/pricing.py

# 2. Relancer le scan bloquant -> OBSERVEZ le code de sortie NON-ZÉRO et "QUALITY GATE STATUS: FAILED" !
docker run --rm --network host \\
  -e SONAR_HOST_URL="http://127.0.0.1:9000" \\
  -e SONAR_TOKEN="$SONAR_TOKEN" \\
  -v "$(pwd):/usr/src" \\
  sonarsource/sonar-scanner-cli \\
  -Dsonar.qualitygate.wait=true || echo "[BLOQUÉ PAR SONARQUBE] Quality Gate ROUGE détecté !"

# 3. Inspecter l'alerte dans http://127.0.0.1:9000 (onglets Issues + Security Hotspots), puis nettoyer :
git restore src/pricing.py

# 4. Relancer le scan -> le Quality Gate repasse immédiatement au VERT (exit 0) :
docker run --rm --network host \\
  -e SONAR_HOST_URL="http://127.0.0.1:9000" \\
  -e SONAR_TOKEN="$SONAR_TOKEN" \\
  -v "$(pwd):/usr/src" \\
  sonarsource/sonar-scanner-cli \\
  -Dsonar.qualitygate.wait=true`,
        expected: 'Le 1er scan renvoie un code d’erreur non-zéro ("[BLOQUÉ PAR SONARQUBE]") avec la vulnérabilité visible dans l’UI, puis repasse au VERT (exit 0) après git restore.'
      },
      {
        id: 'onprem-sq-s6',
        title: 'Étape 6 — Brancher SonarQube + Trivy comme verrous bloquants dans le Jenkinsfile',
        goal: 'Garantir qu’aucune image vulnérable ni code non conforme ne puisse être déployé en production.',
        commands: `# Extrait de stages DevSecOps à ajouter dans votre Jenkinsfile :
        stage('Qualité SonarQube') {
            steps {
                sh '.venv/bin/pytest --cov=src --cov-report=xml:coverage.xml'
                withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
                    sh """
                        docker run --rm --network host -e SONAR_HOST_URL=http://127.0.0.1:9000 \\
                          -e SONAR_TOKEN=\$SONAR_TOKEN -v \$(pwd):/usr/src \\
                          sonarsource/sonar-scanner-cli -Dsonar.projectKey=pulse-order \\
                          -Dsonar.sources=src -Dsonar.python.coverage.reportPaths=coverage.xml \\
                          -Dsonar.qualitygate.wait=true
                    """
                }
            }
        }
        stage('Scan CVE Docker (Trivy Offline)') {
            steps {
                sh 'trivy image --cache-dir ~/trivy-cache --skip-db-update --offline-scan --severity CRITICAL --exit-code 1 pulse-order-tornado:\${BUILD_NUMBER}'
            }
        }`,
        expected: 'Avec -Dsonar.qualitygate.wait=true et --exit-code 1, Jenkins échoue automatiquement dès qu’un seuil sécurité est franchi.'
      }
    ],
    cheatsheet: [
      { cmd: 'sonar-scanner -Dsonar.qualitygate.wait=true', desc: 'Lit sonar-project.properties, envoie l’analyse et échoue (exit != 0) si le Quality Gate est ROUGE.' },
      { cmd: 'curl -fsS -u "$SONAR_TOKEN:" "http://127.0.0.1:9000/api/qualitygates/project_status?projectKey=pulse-order" | jq .', desc: 'Interroge le verdict officiel du Quality Gate via l’API REST SonarQube.' },
      { cmd: 'sudo sysctl -w vm.max_map_count=262144', desc: 'Réglage noyau obligatoire sur Ubuntu pour démarrer SonarQube sans crash Elasticsearch.' },
      { cmd: 'trivy image --severity HIGH,CRITICAL --exit-code 1 pulse-order-tornado:1.0.0', desc: 'Bloque le pipeline CI (exit 1) dès qu’une faille HIGH ou CRITICAL est présente dans l’image.' },
      { cmd: 'trivy fs --scanners vuln,secret .', desc: 'Scanne votre dépôt local à la fois contre les CVE (requirements.txt) et les secrets codés en dur.' }
    ],
    troubleshooting: [
      { symptome: 'SonarQube s’arrête immédiatement avec "max virtual memory areas vm.max_map_count [65530] is too low"', cause: 'Limite noyau Ubuntu par défaut insuffisante pour Elasticsearch.', action: 'Exécutez sudo sysctl -w vm.max_map_count=262144 (et ajoutez vm.max_map_count=262144 dans /etc/sysctl.conf pour la persistance).' },
      { symptome: 'Le Quality Gate est ROUGE dans l’UI SonarQube mais le pipeline CI reste VERT !', cause: 'SonarScanner renvoie exit 0 dès la fin de l’upload sans attendre le verdict du Compute Engine.', action: 'Ajoutez -Dsonar.qualitygate.wait=true à sonar-scanner (ou waitForQualityGate abortPipeline: true dans Jenkins).' },
      { symptome: 'Avertissement "Shallow clone detected during the analysis" / New Code vide', cause: 'Le Runner CI a cloné avec --depth 1 (fetch-depth: 1), empêchant git blame.', action: 'Configurez fetch-depth: 0 dans GitHub Actions / GitLab CI ou désactivez le shallow clone dans Jenkins.' },
      { symptome: 'SonarScanner échoue avec "Not authorized / 401"', cause: 'SONAR_TOKEN vide, expiré ou créé pour un autre projectKey.', action: 'Régénérez un Project Token (sqp_...) dans Project Settings -> Security et exportez SONAR_TOKEN.' },
      { symptome: 'Trivy échoue en réseau isolé avec "failed to download vulnerability DB"', cause: 'Trivy essaie de rafraîchir sa base sur GitHub/GHCR.', action: 'Passez --skip-db-update --offline-scan --cache-dir /chemin/trivy-cache.' }
    ],
    checklist: [
      'Image pulse-order-tornado scannée avec Trivy en mode en ligne ET hors-ligne (--offline-scan).',
      'SonarQube Community opérationnel sur http://127.0.0.1:9000 avec couverture Pytest XML importée.',
      'Faille injectée -> détectée par SonarQube -> corrigée et Quality Gate repassé au VERT.',
      'Verrous -Dsonar.qualitygate.wait=true et Trivy intégrés dans le Jenkinsfile.'
    ]
  },

  {
    id: 'vault',
    tabLabel: 'HashiCorp Vault',
    title: 'Session Dédiée : HashiCorp Vault / OpenBao — Secrets, AppRole Jenkins & PKI HTTPS Nginx',
    badge: 'Atelier 3h30 · Ubuntu 24.04 LTS · Zero-Trust Secrets · Port 8200',
    sessionMeta: {
      duration: '3h30 à 1 demi-journée',
      prerequisites: 'VM Ubuntu 24.04 LTS avec Docker + Nginx (Jour 5) + jq installé.',
      objectives: [
        'Stocker, versionner et auditer des secrets applicatifs dans Vault KV v2 (zéro fichier .env en clair).',
        'Écrire une Policy HCL de moindre privilège et configurer l’authentification AppRole pour Jenkins.',
        'Déployer une Autorité de Certification interne (PKI Vault) pour émettre des certificats HTTPS sans Let’s Encrypt.',
        'Configurer Nginx en HTTPS réel (port 443) avec le certificat signé par votre PKI Vault.'
      ]
    },
    intro:
      "Où stocker vos mots de passe de base de données, clés API et certificats TLS quand vous n'utilisez ni AWS Secrets Manager ni GitHub Secrets ? HashiCorp Vault (et son fork 100 % open-source OpenBao) est la référence bancaire on-premise : tous les secrets sont chiffrés au repos, chaque pipeline Jenkins reçoit une politique stricte (moindre privilège), et Vault peut même jouer le rôle d'Autorité de Certification (PKI) pour générer vos certificats HTTPS Nginx en interne !",
    mermaid: `flowchart LR
  ADMIN["Admin Sécurité\n(vault kv put)"] --> VAULT["HashiCorp Vault / OpenBao\n(http://127.0.0.1:8200)"]
  JENKINS["Jenkins Pipeline\n(AppRole + Policy lecture seule)"] -->|"RoleID + SecretID"| VAULT
  VAULT -->|"Jeton éphémère\n+ Secret en mémoire"| JENKINS
  VAULT -.->|"PKI Interne\nCertificat TLS"| NGINX["Nginx Production :443\n(HTTPS sans Let's Encrypt)"]`,
    mermaidCaption: 'Vault centralise les secrets applicatifs et la PKI TLS interne : zéro fichier .env en clair sur les serveurs.',
    deepConcepts: [
      {
        subtitle: 'Le mécanisme Seal / Unseal (Shamir Secret Sharing) en production',
        text: "Contrairement à une base de données classique, lorsque Vault démarre en production (hors mode -dev), il est scellé (sealed) : ses données sur disque sont chiffrées en AES-256 et même l'administrateur root Linux ne peut rien lire. Pour le déverrouiller, il faut réunir par exemple 3 clés sur 5 (Unseal Keys) détenues par différents responsables sécurité (ou un HSM / Auto-Unseal)."
      },
      {
        subtitle: 'Pourquoi AppRole remplace les tokens statiques pour Jenkins et les scripts CI',
        text: "Donner un token root à Jenkins est une faille critique. Avec la méthode d'authentification AppRole, Jenkins s'identifie avec un RoleID (identifiant du pipeline) et un SecretID (rotatif) pour obtenir un jeton éphémère valable 15 minutes et limité strictement aux chemins autorisés par sa Policy HCL."
      },
      {
        subtitle: 'Secrets Dynamiques (Database Engine) vs Secrets Statiques (KV v2)',
        text: "Le super-pouvoir de Vault en entreprise bancaire : au lieu de partager un mot de passe PostgreSQL permanent entre 20 conteneurs, Vault se connecte à PostgreSQL et crée à la volée un utilisateur temporaire unique valable 1 heure par déploiement, puis le révoque automatiquement à l'expiration !"
      }
    ],
    vocabTable: [
      { terme: 'KV v2 (Key-Value Engine)', role: 'Coffre-fort versionné de secrets clé/valeur (ex : secret/pulse-order/prod) avec historique et rollback des secrets.' },
      { terme: 'Policy (HCL)', role: 'Règle fine de permissions (ex : autoriser Jenkins à lire uniquement secret/data/pulse-order/* et rien d’autre).' },
      { terme: 'AppRole', role: 'Méthode d’authentification machine-à-machine (RoleID + SecretID) dédiée aux serveurs CI/CD comme Jenkins.' },
      { terme: 'PKI Secrets Engine', role: 'Autorité de Certification interne intégrée à Vault : émet des certificats HTTPS valides en interne sans accès Internet.' }
    ],
    steps: [
      {
        id: 'onprem-vault-s1',
        title: 'Étape 1 — Installer Vault CLI & Démarrer HashiCorp Vault sur Ubuntu 24.04 (port 8200)',
        goal: 'Installer jq, Docker (si absent) et le client officiel HashiCorp Vault CLI, puis lancer Vault avec son interface web et vérifier son état.',
        commands: `# 0. Installer curl, jq, gpg et le client officiel HashiCorp Vault CLI (si absent) :
sudo apt update && sudo apt install -y curl jq gpg wget lsb-release ca-certificates
if ! command -v vault >/dev/null 2>&1; then
  wget -qO - https://apt.releases.hashicorp.com/gpg | gpg --dearmor | sudo tee /usr/share/keyrings/hashicorp-archive-keyring.gpg > /dev/null
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list > /dev/null
  sudo apt update && sudo apt install -y vault
fi
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker && sudo usermod -aG docker "$USER"
fi

# 1. Démarrer Vault (mode dev pour le labo : déverrouillé automatiquement, token root = bootcamp-root)
docker rm -f vault 2>/dev/null || true
docker run -d --name vault --cap-add=IPC_LOCK \\
  -p 8200:8200 \\
  -e VAULT_DEV_ROOT_TOKEN_ID="bootcamp-root" \\
  -e VAULT_DEV_LISTEN_ADDRESS="0.0.0.0:8200" \\
  hashicorp/vault:1.18

# Vérifier le statut de Vault via son API REST (ou l'UI sur http://127.0.0.1:8200)
sleep 2
vault version
curl -fsS http://127.0.0.1:8200/v1/sys/health | jq .`,
        note: 'Ouvrez http://127.0.0.1:8200 dans le navigateur de la VM -> Token = bootcamp-root pour explorer l’interface graphique Vault.',
        expected: 'initialized: true, sealed: false et interface Vault accessible sur http://127.0.0.1:8200.'
      },
      {
        id: 'onprem-vault-s2',
        title: 'Étape 2 — Stocker, versionner et restaurer les secrets PulseOrder (KV v2)',
        goal: 'Écrire des secrets versionnés dans secret/pulse-order/prod et tester le rollback de version.',
        commands: `# 1. Enregistrer les secrets PulseOrder dans Vault (Version 1)
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault kv put secret/pulse-order/prod \\
    DB_PASSWORD="SuperSecretBankPassword!2026" \\
    API_SIGNING_KEY="hmac-key-pulse-order-v1"

# 2. Relire tous les secrets et extraire un seul champ (format CI/CD) :
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault kv get secret/pulse-order/prod
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault kv get -field=DB_PASSWORD secret/pulse-order/prod`,
        expected: 'Vault affiche les secrets versionnés (version 1) et retourne exactement le mot de passe demandé.'
      },
      {
        id: 'onprem-vault-s3',
        title: 'Étape 3 — Créer une Policy Moindre Privilège + Authentification AppRole pour Jenkins',
        goal: 'Configurer une authentification machine-à-machine sécurisée (RoleID + SecretID -> token éphémère 15 min).',
        commands: `# 1. Créer le fichier de policy HCL avec nano :
nano ~/jenkins-pulse-read.hcl
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
path "secret/data/pulse-order/*" {
  capabilities = ["read"]
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Charger la policy dans Vault :
docker cp ~/jenkins-pulse-read.hcl vault:/tmp/jenkins-pulse-read.hcl
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault policy write jenkins-pulse-read /tmp/jenkins-pulse-read.hcl

# 2. Activer AppRole (idempotent) et créer un rôle dédié à Jenkins (token TTL 15 minutes)
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault sh -c '
  vault auth enable approle 2>/dev/null || true
  vault write auth/approle/role/jenkins-pulse token_policies="jenkins-pulse-read" token_ttl=15m token_max_ttl=1h
  echo "ROLE_ID=$(vault read -field=role_id auth/approle/role/jenkins-pulse/role-id)"
  echo "SECRET_ID=$(vault write -f -field=secret_id auth/approle/role/jenkins-pulse/secret-id)"
'`,
        expected: 'Vault génère ROLE_ID et SECRET_ID prêts à être utilisés par Jenkins sans jamais exposer le token root.'
      },
      {
        id: 'onprem-vault-s4',
        title: 'Étape 4 — Simuler l’appel de Jenkins à Vault via API REST (curl + jq)',
        goal: 'Prouver qu’un pipeline CI peut récupérer ses secrets en mémoire via AppRole et se voir refuser l’accès à tout autre chemin.',
        commands: `# Remplacez ROLE_ID et SECRET_ID par les valeurs de l'Étape 3 :
ROLE_ID=$(docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault vault read -field=role_id auth/approle/role/jenkins-pulse/role-id)
SECRET_ID=$(docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault vault write -f -field=secret_id auth/approle/role/jenkins-pulse/secret-id)

# 1. Authentification AppRole -> obtention d'un jeton client éphémère (15 min)
CI_TOKEN=$(curl -fsS --request POST \\
  --data "{\\"role_id\\":\\"$ROLE_ID\\",\\"secret_id\\":\\"$SECRET_ID\\"}" \\
  http://127.0.0.1:8200/v1/auth/approle/login | jq -r '.auth.client_token')

# 2. Lire le secret autorisé :
curl -fsS -H "X-Vault-Token: $CI_TOKEN" http://127.0.0.1:8200/v1/secret/data/pulse-order/prod | jq '.data.data'

# 3. Prouver le Moindre Privilège (tenter de lire un autre projet -> HTTP 403) :
curl -s -o /dev/null -w "Code HTTP autre projet : %{http_code}\\n" -H "X-Vault-Token: $CI_TOKEN" http://127.0.0.1:8200/v1/secret/data/other-app/prod`,
        expected: 'Le secret pulse-order est lu avec succès, tandis que other-app renvoie strictement HTTP 403.'
      },
      {
        id: 'onprem-vault-s5',
        title: 'Étape 5 — Émettre un certificat HTTPS interne pour Nginx (PKI Vault, zéro Let’s Encrypt)',
        goal: 'Générer un vrai certificat TLS signé par votre Autorité de Certification Vault et l’extraire pour Nginx.',
        commands: `# 1. Activer la PKI interne dans Vault (idempotent) et générer le certificat pour api.pulse.local
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault sh -c '
  vault secrets enable pki 2>/dev/null || true
  vault write pki/root/generate/internal common_name="Bootcamp Bank Internal CA" ttl=8760h >/dev/null 2>&1 || true
  vault write pki/roles/pulse-internal allowed_domains="pulse.local" allow_subdomains=true max_ttl=720h
'

# 2. Extraire le certificat (.crt) et la clé privée (.key) dans ~/vault-pki/
mkdir -p ~/vault-pki
curl -fsS -H "X-Vault-Token: bootcamp-root" --request POST \\
  --data '{"common_name":"api.pulse.local","ttl":"720h"}' \\
  http://127.0.0.1:8200/v1/pki/issue/pulse-internal > ~/vault-pki/cert.json

jq -r '.data.certificate' ~/vault-pki/cert.json > ~/vault-pki/pulse.crt
jq -r '.data.private_key' ~/vault-pki/cert.json > ~/vault-pki/pulse.key
chmod 600 ~/vault-pki/pulse.key
openssl x509 -in ~/vault-pki/pulse.crt -noout -subject -issuer -dates`,
        expected: 'openssl confirme : Subject CN=api.pulse.local signé par Issuer CN=Bootcamp Bank Internal CA !'
      },
      {
        id: 'onprem-vault-s6',
        title: 'Étape 6 — Activer HTTPS dans Nginx avec votre certificat PKI Vault',
        goal: 'Vérifier les permissions strictes du certificat et la directive Nginx prête pour le port 443 interne.',
        commands: `# Copier le certificat et la clé dans /etc/nginx/ssl/ (droits stricts)
sudo mkdir -p /etc/nginx/ssl
sudo cp ~/vault-pki/pulse.crt /etc/nginx/ssl/pulse.crt
sudo cp ~/vault-pki/pulse.key /etc/nginx/ssl/pulse.key
sudo chmod 600 /etc/nginx/ssl/pulse.key
ls -la /etc/nginx/ssl/

# Directives à ajouter dans votre bloc server Nginx (/etc/nginx/sites-available/pulse-order) :
#   listen 443 ssl;
#   ssl_certificate     /etc/nginx/ssl/pulse.crt;
#   ssl_certificate_key /etc/nginx/ssl/pulse.key;`,
        expected: 'Certificat et clé privée installés proprement dans /etc/nginx/ssl/ avec permissions 600.'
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
      { symptome: 'Warning: mode dev ne persiste pas les données', cause: 'Le mode -dev stocke tout en RAM pour le labo.', action: 'En production on-premise, utilisez /etc/vault.d/vault.hcl avec storage "raft" (persistant sur disque).' }
    ],
    checklist: [
      'Vault opérationnel sur http://127.0.0.1:8200 et secrets PulseOrder stockés en KV v2.',
      'Policy moindre privilège + AppRole Jenkins configurés et HTTP 403 prouvé sur un autre chemin.',
      'Certificat TLS interne émis par la PKI Vault et vérifié avec openssl x509.',
      'Certificat et clé privée installés dans /etc/nginx/ssl/ avec droits 600.'
    ]
  },

  {
    id: 'ansible-argocd',
    tabLabel: 'Ansible & ArgoCD',
    title: 'Session Dédiée : Ansible (Playbooks, Templates, Vault) & ArgoCD (GitOps Kubernetes)',
    badge: 'Atelier 4h00 · Ubuntu 24.04 LTS · IaC Sans Agent · GitOps',
    sessionMeta: {
      duration: '4h00 (demi-journée complète)',
      prerequisites: 'VM Ubuntu 24.04 LTS avec Docker, Nginx (Jour 5) et Minikube (Addendum 2) pour la partie ArgoCD.',
      objectives: [
        'Écrire des Playbooks Ansible idempotents (modules, variables, templates Jinja2, handlers Nginx).',
        'Prouver l’idempotence réelle (2e exécution = changed=0) et chiffrer les variables avec ansible-vault.',
        'Remplacer les scripts manuels sur 1 serveur par un déploiement industrialisé multi-serveurs via SSH.',
        'Déployer ArgoCD sur Minikube et configurer une application GitOps (Auto-Sync + Self-Heal).'
      ]
    },
    intro:
      "Votre script Bash deploy-blue-green.sh du Jour 5 est parfait pour 1 serveur, mais comment déployer de façon fiable sur 30 serveurs Ubuntu en banque sans installer d'agent sur chacun ? Avec Ansible (100 % via SSH, idempotent : relancer le playbook 10 fois aboutit toujours au même état propre). Et si votre production tourne sur Kubernetes / k3s on-premise, ArgoCD applique le modèle GitOps : Git devient l'unique source de vérité et ArgoCD synchronise automatiquement le cluster.",
    mermaid: `flowchart LR
  subgraph VM["Serveurs Ubuntu On-Premise"]
    ANS["Ansible Controller\n(Playbook YAML + Templates Jinja2)"] -->|"SSH (sans agent)\nIdempotent"| S1["Serveur Prod 1\n(Nginx + Docker)"]
    ANS -->|"SSH (sans agent)"| S2["Serveur Prod 2\n(Nginx + Docker)"]
  end
  subgraph K8S["Cluster Kubernetes / Minikube On-Premise"]
    GIT["Forge Git Interne\n(Gitea / GitLab)"] -.->|"Surveille k8s/"| ARGO["ArgoCD Controller\n(GitOps Auto-Sync)"]
    ARGO -->|"Réconcilie l'état"| PODS["Pods PulseOrder\n(Self-Healing)"]
  end`,
    mermaidCaption: 'Deux standards on-premise complémentaires : Ansible pour les serveurs Linux/VMware, ArgoCD pour Kubernetes.',
    deepConcepts: [
      {
        subtitle: 'Pourquoi Ansible domine le parc Linux on-premise : Sans Agent & Idempotent',
        text: "Contrairement à Puppet ou Chef, Ansible n'installe aucun daemon sur vos serveurs cibles : il utilise uniquement SSH + Python (déjà présent sur Ubuntu). De plus, chaque module déclare un ÉTAT souhaité (ex : state: present), pas une action aveugle : relancer le playbook 10 fois ne casse jamais rien et ne recharge Nginx (via un Handler) QUE si le fichier de configuration a réellement changé !"
      },
      {
        subtitle: 'Templates Jinja2 (.j2) & Handlers : la vraie puissance d’Ansible',
        text: "Au lieu de maintenir 10 fichiers nginx.conf copiés-collés pour Dev, Staging et Prod, vous écrivez UN seul template nginx-upstream.conf.j2 contenant {{ active_port }}. Quand Ansible détecte une différence dans le fichier généré, il déclenche automatiquement le Handler « Reload Nginx » (nginx -t && systemctl reload nginx)."
      },
      {
        subtitle: 'Push-based (Jenkins -> kubectl apply) vs Pull-based GitOps (ArgoCD)',
        text: "En mode Push classique, Jenkins doit posséder les clés administrateur de votre cluster Kubernetes de production (risque sécurité majeur). En mode GitOps avec ArgoCD, Jenkins ne touche JAMAIS à la production : il pousse simplement le nouveau tag d'image dans le dépôt Git interne, et ArgoCD (qui tourne à l'intérieur de Kubernetes) détecte le changement et réconcilie le cluster automatiquement."
      }
    ],
    vocabTable: [
      { terme: 'Inventory (inventory.ini)', role: 'Fichier listant vos serveurs cibles groupés par rôle ([web], [staging], [prod]).' },
      { terme: 'Playbook YAML & Handlers', role: 'Recette déclarative Ansible ; un Handler (ex : Reload Nginx) ne s’exécute que si une tâche « notify » a réellement modifié un fichier.' },
      { terme: 'Template Jinja2 (.j2)', role: 'Modèle de fichier de configuration dynamique alimenté par les variables d’environnement Ansible.' },
      { terme: 'GitOps (ArgoCD)', role: 'ArgoCD tourne DANS Kubernetes, lit Git et corrige automatiquement toute dérive manuelle (Self-Heal).' }
    ],
    steps: [
      {
        id: 'onprem-ans-s1',
        title: 'Étape 1 — Installer Ansible & les utilitaires SSH/HTTP sur Ubuntu 24.04 LTS',
        goal: 'Installer Ansible, Nginx (cible du playbook), curl et jq localement pour automatiser votre VM Ubuntu et n’importe quel parc de serveurs Linux.',
        commands: `sudo apt update
sudo apt install -y ansible nginx curl jq git nano
sudo systemctl enable --now nginx
ansible --version`,
        expected: 'ansible [core 2.16.x] installé sur Ubuntu 24.04.'
      },
      {
        id: 'onprem-ans-s2',
        title: 'Étape 2 — Créer un Inventaire, un Template Jinja2 et un Playbook avec Handler',
        goal: 'Générer dynamiquement un fichier de configuration et ne déclencher le Handler que s’il y a changement.',
        commands: `mkdir -p ~/ansible-pulse/templates && cd ~/ansible-pulse

# 1. Inventaire pointant sur votre VM locale (en entreprise : liste des IPs serveurs prod)
# Ouvrir inventory.ini avec nano :
nano inventory.ini
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[prod_servers]
localhost ansible_connection=local

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 2. Template Jinja2 pour l'upstream Blue/Green
# Ouvrir templates/upstream.inc.j2 avec nano :
nano templates/upstream.inc.j2
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# Généré automatiquement par Ansible — ne pas éditer à la main !
upstream pulse_order_backend {
    server 127.0.0.1:{{ app_port }};
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 3. Playbook déclaratif idempotent avec Template + Handler + Sonde /healthz
# Ouvrir deploy-pulse.yml avec nano :
nano deploy-pulse.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
---
- name: Déploiement On-Premise PulseOrder Tornado
  hosts: prod_servers
  vars:
    app_version: "1.0.0"
    app_port: 18881

  tasks:
    - name: Générer la configuration upstream depuis le template Jinja2
      ansible.builtin.template:
        src: templates/upstream.inc.j2
        dest: /tmp/pulse-upstream.inc
        mode: "0644"
      notify: Afficher rechargement Nginx

    - name: Vérifier que le service Docker est actif
      ansible.builtin.command: docker info
      changed_when: false

    - name: Déployer le conteneur PulseOrder Tornado v{{ app_version }}
      ansible.builtin.shell: |
        docker rm -f pulse-ansible 2>/dev/null || true
        docker run -d --name pulse-ansible --restart unless-stopped \\
          -e APP_VERSION={{ app_version }} \\
          -p 127.0.0.1:{{ app_port }}:8888 \\
          pulse-order-tornado:{{ app_version }}

    - name: Vérifier la sonde /healthz (HTTP 200 attendu)
      ansible.builtin.uri:
        url: "http://127.0.0.1:{{ app_port }}/healthz"
        status_code: 200
      retries: 5
      delay: 2

  handlers:
    - name: Afficher rechargement Nginx
      ansible.builtin.debug:
        msg: "Configuration upstream modifiée -> sudo nginx -t && sudo systemctl reload nginx déclenché !"`,
        expected: 'Inventaire, template Jinja2 et playbook créés proprement dans ~/ansible-pulse.'
      },
      {
        id: 'onprem-ans-s3',
        title: 'Étape 3 — Exécuter le Playbook, tester l’idempotence et vérifier /healthz',
        goal: 'Observer le Handler se déclencher au 1er passage puis ne PAS se déclencher au 2e passage (idempotence).',
        commands: `cd ~/ansible-pulse

# 1. Validation syntaxique + Dry-Run (--check --diff)
ansible-playbook -i inventory.ini deploy-pulse.yml --syntax-check
ansible-playbook -i inventory.ini deploy-pulse.yml --check --diff --tags never || true

# 2. 1er passage réel (le template crée /tmp/pulse-upstream.inc -> Handler exécuté !)
ansible-playbook -i inventory.ini deploy-pulse.yml

# 3. 2e passage (le template est déjà identique -> ok, Handler ignoré !)
ansible-playbook -i inventory.ini deploy-pulse.yml

# 4. Vérifier /healthz puis nettoyer :
curl -fsS http://127.0.0.1:18881/healthz
docker rm -f pulse-ansible`,
        expected: '1er passage : template changed + Handler déclenché. 2e passage : template ok (0 changement) !'
      },
      {
        id: 'onprem-ans-s4',
        title: 'Étape 4 — Chiffrer les variables sensibles avec Ansible Vault',
        goal: 'Savoir stocker un fichier secrets.yml chiffré en AES-256 directement dans Git sans exposer de mots de passe.',
        commands: `cd ~/ansible-pulse
echo 'db_password: "BankProdPassword2026"' > secrets.yml

# Chiffrer le fichier avec un mot de passe temporaire de labo :
echo "bootcamp-vault-pass" > /tmp/vault-pass.txt
ansible-vault encrypt secrets.yml --vault-password-file /tmp/vault-pass.txt

# Constater que le fichier est illisible en clair (prêt pour Git !) :
head -n 5 secrets.yml

# Relire le contenu déchiffré en mémoire sans toucher au fichier sur disque :
ansible-vault view secrets.yml --vault-password-file /tmp/vault-pass.txt
rm -f /tmp/vault-pass.txt`,
        expected: 'secrets.yml commence par $ANSIBLE_VAULT;1.1;AES256 et est lisible uniquement avec la clé Vault.'
      },
      {
        id: 'onprem-ans-s5',
        title: 'Étape 5 — (GitOps Kubernetes) Déployer ArgoCD sur votre Minikube local',
        goal: 'Installer le contrôleur GitOps ArgoCD dans votre cluster Kubernetes local.',
        commands: `# Prérequis : Minikube démarré (voir Addendum -> 2. Kubernetes)
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Attendre que le serveur ArgoCD soit prêt puis récupérer le mot de passe admin initial :
kubectl -n argocd rollout status deployment/argocd-server --timeout=180s
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo

# Exposer l'interface web ArgoCD en local sur https://127.0.0.1:8443 :
kubectl -n argocd port-forward svc/argocd-server 8443:443`,
        note: 'Ouvrez https://127.0.0.1:8443 (login : admin + mot de passe affiché ci-dessus).',
        expected: 'L’interface web ArgoCD répond sur https://127.0.0.1:8443.'
      },
      {
        id: 'onprem-ans-s6',
        title: 'Étape 6 — Déclarer une Application GitOps ArgoCD (Auto-Sync + Self-Heal)',
        goal: 'Comprendre le manifest declaratif Application qui relie votre dépôt Gitea interne à Kubernetes.',
        commands: `# Manifest GitOps déclaratif reliant Gitea (:3000) à votre cluster Kubernetes :
# Ouvrir ~/ansible-pulse/argocd-pulse-app.yaml avec nano :
nano ~/ansible-pulse/argocd-pulse-app.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: pulse-order-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://IP_DE_VOTRE_VM:3000/admin/pulse-order.git
    targetRevision: main
    path: k8s
  destination:
    server: https://kubernetes.default.svc
    namespace: default
  syncPolicy:
    automated:
      prune: true      # Supprime les ressources retirées de Git
      selfHeal: true   # Annule automatiquement tout kubectl edit manuel !

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
cat ~/ansible-pulse/argocd-pulse-app.yaml`,
        expected: 'Manifest GitOps prêt : tout commit dans k8s/ sur Gitea met automatiquement le cluster à jour.'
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
      { symptome: 'ArgoCD affiche "OutOfSync" en permanence', cause: 'Quelqu’un a modifié un objet à la main avec kubectl edit ou un champ par défaut diffère.', action: 'Activez selfHeal: true dans syncPolicy pour que Git écrase automatiquement toute dérive manuelle.' }
    ],
    checklist: [
      'Playbook Ansible exécuté avec template Jinja2 + Handler + sonde /healthz.',
      'Idempotence vérifiée en direct sur le 2e passage.',
      'Fichier secrets.yml chiffré en AES-256 avec ansible-vault.',
      'ArgoCD déployé sur Minikube et manifest Application GitOps (prune + selfHeal) compris.'
    ]
  },

  {
    id: 'observability',
    tabLabel: 'Prometheus & Grafana',
    title: 'Session Dédiée : Observabilité On-Premise — Prometheus, PromQL, Alerting, Grafana & Loki',
    badge: 'Atelier 3h30 · Ubuntu 24.04 LTS · Ports 9090, 3001 & 9100',
    sessionMeta: {
      duration: '3h30 à 1 demi-journée',
      prerequisites: 'VM Ubuntu 24.04 LTS avec Docker Compose + jq + curl.',
      objectives: [
        'Déployer une stack d’observabilité complète 100 % locale (Node Exporter + Prometheus + Grafana).',
        'Écrire de vraies requêtes PromQL (disponibilité up, CPU %, RAM libre, taux d’erreur HTTP 5xx).',
        'Exposer un endpoint /metrics Prometheus depuis un service Python/Tornado.',
        'Créer une règle d’alerte Prometheus (alerts.yml) et observer un déclenchement réel (FIRING).'
      ]
    },
    intro:
      "Une fois votre application Tornado déployée en Blue/Green derrière Nginx, comment savoir si la latence double à 3h du matin ou si le taux d'erreurs HTTP 5xx dépasse 1 % sans dépendre de Datadog ou CloudWatch ? Le trio open-source Prometheus (collecte de métriques), Grafana (tableaux de bord & alertes) et Loki (centralisation des logs) tourne 100 % en local sur votre infrastructure on-premise.",
    mermaid: `flowchart LR
  APP["PulseOrder Tornado (/metrics)\n+ Node Exporter (:9100)"] -->|"Scrape HTTP /metrics\n(toutes les 15s)"| PROM["Prometheus\n(http://127.0.0.1:9090)"]
  LOGS["Logs Docker & Nginx"] -->|"Collecte"| LOKI["Grafana Loki\n(Indexation Logs :3100)"]
  PROM -->|"Requêtes PromQL"| GRAF["Grafana OSS\n(http://127.0.0.1:3001)"]
  LOKI -->|"Requêtes LogQL"| GRAF
  PROM -.->|"Règles alerts.yml"| ALERT["Alertmanager\n(Email / Mattermost / Pager)"]`,
    mermaidCaption: 'Stack d’observabilité souveraine : métriques temps réel (Prometheus), logs centralisés (Loki) et visualisation unifiée (Grafana).',
    deepConcepts: [
      {
        subtitle: 'Les 4 Golden Signals SRE à surveiller sur toute API de production',
        text: "En production, inutile de créer 200 graphiques illisibles. Concentrez-vous sur les 4 signaux d'or : 1) Latence (temps de réponse p95/p99), 2) Trafic (requêtes/seconde), 3) Erreurs (taux de HTTP 5xx), 4) Saturation (CPU, RAM, disque). Ces 4 métriques détectent 95 % des incidents avant les appels clients."
      },
      {
        subtitle: 'Les 3 types de métriques Prometheus : Counter, Gauge et Histogram',
        text: "Un Counter ne fait qu'augmenter (ex : pulse_orders_total) — on utilise rate(...[5m]) pour calculer sa vitesse par seconde. Une Gauge monte et descend (ex : node_memory_MemAvailable_bytes ou nombre de connexions actives). Un Histogram classe les latences par tranches (buckets) pour calculer les percentiles p95 et p99."
      },
      {
        subtitle: 'Loki vs Elastic (ELK) pour centraliser les logs on-premise',
        text: "Elasticsearch (ELK) indexe chaque mot de chaque ligne de log : très puissant pour la recherche plein texte, mais gourmand en RAM et disque. Grafana Loki adopte la philosophie de Prometheus : il n'indexe que les métadonnées (ex : {container=\"pulse-blue\", level=\"error\"}) et compresse le texte brut — 5 à 10 fois moins cher en ressources sur une infrastructure on-premise."
      }
    ],
    vocabTable: [
      { terme: 'Scrape (Pull Model)', role: 'Prometheus vient interroger (pull) l’URL /metrics de chaque serveur toutes les 15 secondes.' },
      { terme: 'PromQL', role: 'Langage de requête de Prometheus (ex : rate(http_requests_total[5m]) pour calculer le débit par seconde).' },
      { terme: 'Node Exporter', role: 'Petit agent Linux exposant sur :9100 toutes les métriques matérielles de votre VM Ubuntu (CPU, RAM, disque, réseau).' },
      { terme: 'Alerting Rule (alerts.yml)', role: 'Condition PromQL évaluée en continu (ex : up == 0 pendant 30s -> statut PENDING puis FIRING).' }
    ],
    steps: [
      {
        id: 'onprem-obs-s1',
        title: 'Étape 1 — Vérifier Docker Compose & Démarrer Node Exporter + Prometheus + Grafana',
        goal: 'Garantir que Docker Engine + le plugin Docker Compose v2 sont installés sur Ubuntu 24.04, puis déployer toute la stack d’observabilité locale avec une vraie règle d’alerte InstanceDown.',
        commands: `# 0. Vérifier curl, jq et installer Docker Engine + Docker Compose v2 s'ils sont absents :
sudo apt update && sudo apt install -y curl jq ca-certificates gnupg nano
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker && sudo usermod -aG docker "$USER"
fi
docker compose version

mkdir -p ~/onprem-obs && cd ~/onprem-obs

# 1. Règle d'alerte Prometheus : alerte dès qu'une cible tombe pendant plus de 15s
# Ouvrir alerts.yml avec nano :
nano alerts.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
groups:
  - name: pulse_order_alerts
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 15s
        labels:
          severity: critical
        annotations:
          summary: "Service hors-ligne ({{ $labels.instance }})"
          description: "La cible {{ $labels.job }} ne répond plus au scrape Prometheus depuis 15 secondes."

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 2. Configuration Prometheus : scrape Prometheus + Node Exporter + charge alerts.yml
# Ouvrir prometheus.yml avec nano :
nano prometheus.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
global:
  scrape_interval: 5s
  evaluation_interval: 5s

rule_files:
  - /etc/prometheus/alerts.yml

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['prometheus:9090']

  - job_name: 'ubuntu-vm'
    static_configs:
      - targets: ['node-exporter:9100']

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 3. Stack Docker Compose souveraine
# Ouvrir docker-compose.yml avec nano :
nano docker-compose.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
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
      - ./alerts.yml:/etc/prometheus/alerts.yml:ro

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

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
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
        note: 'Ouvrez aussi http://127.0.0.1:9090 -> Status -> Targets (tout vert UP), puis testez dans Graph : 100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[1m])) * 100).',
        expected: 'Toutes les cibles Prometheus sont "up" et la requête PromQL renvoie la RAM libre en Mo.'
      },
      {
        id: 'onprem-obs-s3',
        title: 'Étape 3 — Déclencher une vraie alerte FIRING en simulant une panne',
        goal: 'Arrêter obs-node-exporter et observer la règle InstanceDown passer de INACTIVE -> PENDING -> FIRING !',
        commands: `# 1. Simuler la panne du serveur surveillé :
docker stop obs-node-exporter

# 2. Attendre 20 secondes que Prometheus détecte la panne (for: 15s) puis vérifier l'alerte via l'API :
sleep 20
curl -fsS http://127.0.0.1:9090/api/v1/alerts | jq '.data.alerts[] | {alert: .labels.alertname, state: .state, summary: .annotations.summary}'

# 3. Rétablir le service et constater la résolution automatique :
docker start obs-node-exporter`,
        note: 'Vous pouvez aussi observer en direct dans http://127.0.0.1:9090/alerts le passage au ROUGE (FIRING) puis retour au VERT !',
        expected: 'Prometheus renvoie "state": "firing" avec summary "Service hors-ligne (node-exporter:9100)", puis résout l’alerte au redémarrage.'
      },
      {
        id: 'onprem-obs-s4',
        title: 'Étape 4 — Connecter Prometheus à Grafana et créer un tableau de bord',
        goal: 'Visualiser la charge CPU, la RAM et la disponibilité sur un vrai dashboard Grafana.',
        commands: `# Vérifier que Grafana répond sur le port 3001 :
curl -fsS http://127.0.0.1:3001/api/health`,
        note: 'Ouvrez http://127.0.0.1:3001 (login : admin / admin) : 1) Connections -> Data sources -> Add data source -> Prometheus -> URL : http://prometheus:9090 -> "Save & test" (vert). 2) Dashboards -> New -> New dashboard -> Add visualization -> Prometheus -> requête "node_load1" -> Run queries -> Save !',
        expected: 'Votre courbe temps réel de charge CPU/RAM s’affiche dans Grafana sur http://127.0.0.1:3001.'
      },
      {
        id: 'onprem-obs-s5',
        title: 'Étape 5 — Exposer de vraies métriques métier (/metrics) depuis votre API Python/Tornado',
        goal: 'Comprendre comment instrumenter PulseOrder pour compter les commandes réussies et erreurs HTTP 5xx.',
        commands: `# Exemple de handler /metrics au format Prometheus à ajouter dans src/app.py (zéro lib externe requise !) :
METRICS = {"quotes_total": 0, "errors_5xx_total": 0}

class MetricsHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "text/plain; version=0.0.4")
        self.write(
            "# HELP pulse_quotes_total Nombre total de devis calculés\\n"
            "# TYPE pulse_quotes_total counter\\n"
            f"pulse_quotes_total {METRICS['quotes_total']}\\n"
            "# HELP pulse_errors_5xx_total Nombre total d'erreurs serveur 5xx\\n"
            "# TYPE pulse_errors_5xx_total counter\\n"
            f"pulse_errors_5xx_total {METRICS['errors_5xx_total']}\\n"
        )`,
        expected: 'Prometheus peut désormais scraper directement votre API Tornado sur /metrics et alerter sur rate(pulse_errors_5xx_total[5m]) > 0 !'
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
    ],
    checklist: [
      'Stack Node Exporter + Prometheus + Grafana démarrée et cibles toutes UP.',
      'Requêtes PromQL (up, RAM libre, CPU %) exécutées via API et interface web.',
      'Panne simulée -> alerte InstanceDown observée en FIRING -> résolution confirmée.',
      'Dashboard Grafana connecté à Prometheus + format /metrics Tornado compris.'
    ]
  }
];
