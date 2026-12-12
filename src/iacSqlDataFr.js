// Atelier Compagnon 6 — Infrastructure as Code (OpenTofu / Terraform) & Migrations SQL Zero-Downtime
// 100 % Offline-First sur VM Ubuntu 24.04 LTS (Provider Docker local + Python 3.12 stdlib sqlite3, zéro heredoc EOF).

export const IAC_SQL_WORKSHOP_FR = {
  title:
    'Atelier 6 — Infrastructure as Code (OpenTofu / Terraform) & Migrations SQL Zero-Downtime (Expand & Contract)',
  subtitle:
    'Provisionner une infrastructure reproductible avec gestion du .tfstate et faire évoluer un schéma relationnel en production sans coupure ni perte au rollback.',
  intro:
    "Un pipeline CI/CD qui déploie des conteneurs immuables se heurte en production à deux réalités critiques : d'une part, les réseaux, volumes, pare-feux et instances sous-jacents ne doivent jamais être créés à la main (Infrastructure as Code déclarative à état avec OpenTofu / Terraform) ; d'autre part, une bascule Blue/Green en moins d'une seconde échoue violemment si la nouvelle version renomme ou supprime une colonne SQL encore lue par l'ancienne version active. Cet atelier pratique 100 % exécutable hors-ligne sur votre VM Ubuntu réunit ces deux compétences d'ingénieur Senior.",

  iacVsCacTable: [
    {
      critere: 'Périmètre principal',
      iac: 'Cycle de vie des ressources d’infrastructure : réseaux VPC/Docker, machines virtuelles, clusters Kubernetes, bases managées, DNS, règles firewall.',
      cac: 'Configuration interne des systèmes Linux existants : paquets apt, utilisateurs, fichiers /etc/nginx, unités systemd, durcissement OS.',
      complement:
        'Réconciliation continue des objets applicatifs Kubernetes (Deployments, Services, Ingress, ConfigMaps) à l’intérieur d’un cluster déjà provisionné.',
    },
    {
      critere: 'Modèle d’exécution & Langage',
      iac: 'Déclaratif en HCL (.tf) : calcule un graphe de dépendances (DAG) entre l’état désiré et l’état connu avant toute action (tofu plan).',
      cac: 'Procédural idempotent en YAML (Playbooks / Rôles) : exécute les tâches séquentiellement dans l’ordre écrit en vérifiant l’état cible sur l’hôte.',
      complement:
        'Déclaratif GitOps en YAML Kubernetes : boucle de contrôle (pull) comparant en permanence le cluster réel au dépôt Git de référence.',
    },
    {
      critere: 'Mémoire de l’état (State)',
      iac: 'Fichier d’état obligatoire (terraform.tfstate local ou Backend distant S3/Consul/PostgreSQL avec verrouillage State Locking).',
      cac: 'Sans fichier d’état (Stateless) : interroge directement les faits système (setup / facts) de chaque machine cible via SSH à chaque exécution.',
      complement:
        'État stocké nativement dans etcd par l’API Server Kubernetes et comparé en temps réel à la branche Git cible.',
    },
    {
      critere: 'Gestion des suppressions (Orphelins)',
      iac: 'Native : retirer un bloc resource de main.tf déclenche automatiquement sa destruction planifiée (- destroy) grâce à la mémoire du .tfstate.',
      cac: 'Explicite uniquement : supprimer une tâche d’un playbook ne désinstalle pas le paquet sur le serveur ; il faut déclarer state: absent.',
      complement:
        'Native avec Auto-Prune activé : supprimer un manifeste YAML du dépôt Git supprime automatiquement la ressource correspondante du cluster.',
    },
    {
      critere: 'Détection de dérive (Drift Detection)',
      iac: 'À la demande ou en CI planifiée via tofu plan -detailed-exitcode (code retour 2 = dérive détectée entre le réel et main.tf).',
      cac: 'Via ansible-playbook --check --diff en tâche planifiée pour auditer les fichiers ou services modifiés manuellement en SSH.',
      complement:
        'Continue (toutes les 3 minutes ou par webhook) : affiche immédiatement le statut OutOfSync et peut auto-réparer (Self-Heal).',
    },
    {
      critere: 'Place dans la chaîne PulseOrder',
      iac: 'Étape 1 : crée l’infrastructure d’accueil (réseaux isolés, nœuds VM, volumes, registres, slots réseau Blue/Green).',
      cac: 'Étape 2 : configure Nginx Reverse-Proxy, les certificats PKI internes, node_exporter et bascule l’upstream sur les hôtes Linux.',
      complement:
        'Étape 3 (variante Kubernetes) : déploie et maintient les Pods Tornado PulseOrder alignés sur le tag SHA-256 promu dans Git.',
    },
  ],

  iacMermaid: `flowchart LR
  HCL["Code HCL Versionne\n(variables.tf + main.tf)"] -->|"1. tofu validate & plan"| PLAN["Plan Differentiel Signe\n(artefact binaire tfplan)"]
  STATE[("Etat .tfstate Chiffre\n(Hors Git + State Lock)")] <-->|"Comparaison DAG\n& Lecture IDs"| PLAN
  PLAN -->|"2. tofu apply tfplan\n(unix:///var/run/docker.sock)"| NET["Reseau Docker Isole\n(pulse_iac_net)"]
  NET --> BLUE["Conteneur Blue v1.0.0\n(127.0.0.1:8891)"]
  NET --> GREEN["Conteneur Green v1.1.0\n(127.0.0.1:8892)"]
  DRIFT["Action Manuelle Hors IaC\n(docker rm / docker stop)"] -.->|"Configuration Drift"| GREEN
  GREEN -.->|"3. tofu plan detecte l ecart\n& recree la ressource"| PLAN`,
  iacMermaidCaption:
    'Boucle déclarative OpenTofu : le moteur compare le code HCL (main.tf), la mémoire .tfstate et le démon Docker réel pour planifier, appliquer ou réparer toute dérive.',

  tofuSteps: [
    {
      id: 'tofu-s1',
      title:
        'Étape 1 — Installer / vérifier OpenTofu et configurer le cache local de providers hors-ligne',
      goal: 'Disposer du binaire OpenTofu (fork open-source Linux Foundation 100 % compatible Terraform HCL) et activer TF_PLUGIN_CACHE_DIR pour éviter tout re-téléchargement de providers en salle de TP ou réseau souverain.',
      commands: `# 0. Vérifier les utilitaires Ubuntu 24.04 (curl, gpg, jq) et Docker Engine (utilisé par le provider IaC local) :
sudo apt-get update && sudo apt-get install -y curl gnupg ca-certificates jq python3 nano
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
  sudo apt-get update && sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
fi

mkdir -p ~/bootcamp-cicd/iac-sql-lab/tofu-docker ~/.terraform.d/plugin-cache
cd ~/bootcamp-cicd/iac-sql-lab/tofu-docker

# 1. Installer OpenTofu si absent sur la VM Ubuntu 24.04 (paquet officiel .deb) :
if ! command -v tofu >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://get.opentofu.org/opentofu.gpg | sudo tee /etc/apt/keyrings/opentofu.gpg >/dev/null
  curl -fsSL https://packages.opentofu.org/opentofu/tofu/gpgkey | sudo gpg --no-tty --batch --dearmor -o /etc/apt/keyrings/opentofu-repo.gpg >/dev/null
  sudo chmod a+r /etc/apt/keyrings/opentofu.gpg /etc/apt/keyrings/opentofu-repo.gpg
  echo "deb [signed-by=/etc/apt/keyrings/opentofu.gpg,/etc/apt/keyrings/opentofu-repo.gpg] https://packages.opentofu.org/opentofu/tofu/any/ any main" | sudo tee /etc/apt/sources.list.d/opentofu.list >/dev/null
  sudo apt-get update && sudo apt-get install -y tofu
fi

# Ouvrir ~/.tofurc avec nano pour désactiver les appels télémétrie externes (checkpoint) :
nano ~/.tofurc
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
disable_checkpoint = true

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Activer et créer le répertoire de cache local permanent des providers (HCL .tofurc n'expanse pas $HOME) :
export TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"
mkdir -p "$TF_PLUGIN_CACHE_DIR"
grep -qxF 'export TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"' ~/.bashrc || printf '%s\n' 'export TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"' >> ~/.bashrc
tofu version`,
      note: 'En environnement 100 % Air-Gapped coupé d’Internet dès le départ, on pré-remplit un dossier /opt/tofu-providers via tofu providers mirror /opt/tofu-providers puis on déclare un bloc provider_installation { filesystem_mirror { path = "/opt/tofu-providers" } } dans ~/.tofurc.',
      expected:
        'OpenTofu v1.8+ (ou supérieur) affiché et cache local ~/.terraform.d/plugin-cache prêt.',
    },
    {
      id: 'tofu-s2',
      title:
        'Étape 2 — Écrire déclarativement variables.tf, main.tf et .gitignore (Provider Docker local)',
      goal: 'Décrire en HCL un réseau Docker isolé pulse_iac_net et deux conteneurs Blue/Green PulseOrder liés strictement à 127.0.0.1:8891 et 127.0.0.1:8892, tout en interdisant dès la première seconde le suivi Git du .tfstate.',
      commands: `cd ~/bootcamp-cicd/iac-sql-lab/tofu-docker

# Garantir que l'image locale pulse-order-tornado:1.0.0 construite au Jour 3 est présente :
if ! docker image inspect pulse-order-tornado:1.0.0 >/dev/null 2>&1; then
  cd ~/bootcamp-cicd/pulse-order && docker build -t pulse-order-tornado:1.0.0 .
  cd ~/bootcamp-cicd/iac-sql-lab/tofu-docker
fi

# Ouvrir .gitignore avec nano :
nano .gitignore
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
.terraform/
*.tfstate
*.tfstate.*
tfplan
crash.log

# Ouvrir variables.tf avec nano :
nano variables.tf
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
variable "app_image" {
  description = "Image OCI locale construite au Jour 3"
  type        = string
  default     = "pulse-order-tornado:1.0.0"
}

variable "blue_port" {
  description = "Port loopback local du slot Blue"
  type        = number
  default     = 8891
}

variable "green_port" {
  description = "Port loopback local du slot Green"
  type        = number
  default     = 8892
}

# Ouvrir main.tf avec nano :
nano main.tf
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {
  host = "unix:///var/run/docker.sock"
}

resource "docker_network" "pulse_iac_net" {
  name   = "pulse_iac_net"
  driver = "bridge"
}

resource "docker_container" "pulse_blue" {
  name  = "pulse-iac-blue"
  image = var.app_image

  env = [
    "APP_VERSION=1.0.0-blue-iac",
    "PORT=8888"
  ]

  networks_advanced {
    name = docker_network.pulse_iac_net.name
  }

  ports {
    internal = 8888
    external = var.blue_port
    ip       = "127.0.0.1"
  }

  restart = "unless-stopped"
}

resource "docker_container" "pulse_green" {
  name  = "pulse-iac-green"
  image = var.app_image

  env = [
    "APP_VERSION=1.1.0-green-iac",
    "PORT=8888"
  ]

  networks_advanced {
    name = docker_network.pulse_iac_net.name
  }

  ports {
    internal = 8888
    external = var.green_port
    ip       = "127.0.0.1"
  }

  restart = "unless-stopped"
}

output "endpoints_loopback" {
  description = "Endpoints internes Blue/Green lies a 127.0.0.1"
  value = {
    blue  = "http://127.0.0.1:\${var.blue_port}/healthz"
    green = "http://127.0.0.1:\${var.green_port}/healthz"
  }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
ls -la`,
      note: 'Remarquez que nous utilisons directement var.app_image (nom de l’image déjà présente dans le démon Docker local) sans déclarer de ressource docker_image destructive, et que chaque port hôte impose ip = "127.0.0.1" (zéro exposition 0.0.0.0 sauvage).',
      expected:
        'Les trois fichiers .gitignore, variables.tf et main.tf sont présents dans ~/bootcamp-cicd/iac-sql-lab/tofu-docker.',
    },
    {
      id: 'tofu-s3',
      title:
        'Étape 3 — Exécuter tofu init, fmt, validate, plan -out=tfplan puis apply tfplan',
      goal: 'Respecter la discipline stricte d’un pipeline IaC professionnel : formater, valider statiquement, figer le plan différentiel dans un artefact binaire signé tfplan, le relire, puis appliquer exactement ce plan.',
      commands: `cd ~/bootcamp-cicd/iac-sql-lab/tofu-docker

# 1. Garantir que TF_PLUGIN_CACHE_DIR pointe vers un dossier existant, puis initialiser (.terraform.lock.hcl) :
export TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"
mkdir -p "$TF_PLUGIN_CACHE_DIR"
tofu init

# 2. Vérifier le formatage canonique et la validité syntaxique/sémantique HCL :
tofu fmt
tofu fmt -check
tofu validate

# 3. Générer et enregistrer le plan différentiel exact dans tfplan :
tofu plan -out=tfplan

# 4. Appliquer EXCLUSIVEMENT le plan vérifié (aucune surprise ni prompt interactif) :
tofu apply tfplan

# 5. Vérifier en HTTP réel les deux slots provisionnés par OpenTofu :
sleep 2
curl -fsS http://127.0.0.1:8891/healthz && echo ""
curl -fsS http://127.0.0.1:8892/healthz && echo ""`,
      note: 'Contrairement à .tfstate qui ne va JAMAIS dans Git, le fichier .terraform.lock.hcl généré par tofu init DOIT être commité dans Git : il garantit que tous les collègues et runners CI utilisent exactement le même binaire provider vérifié par empreinte cryptographique.',
      expected:
        'Apply complete! Resources: 3 added, 0 changed, 0 destroyed. Les deux endpoints 8891 et 8892 répondent HTTP 200 JSON (1.0.0-blue-iac et 1.1.0-green-iac).',
    },
    {
      id: 'tofu-s4',
      title:
        'Étape 4 — Simuler un Configuration Drift manuel, auto-réparer et auditer terraform.tfstate',
      goal: 'Prouver comment OpenTofu détecte une intervention humaine sauvage hors IaC (Configuration Drift) et comprendre concrètement pourquoi terraform.tfstate est un fichier hautement sensible.',
      commands: `cd ~/bootcamp-cicd/iac-sql-lab/tofu-docker

# 1. Simuler un administrateur qui supprime manuellement le conteneur Green en SSH hors IaC :
docker rm -f pulse-iac-green
docker ps --filter "name=pulse-iac"

# 2. Détecter la dérive avec -detailed-exitcode (0 = aligné, 1 = erreur, 2 = drift détecté !) :
tofu plan -detailed-exitcode || echo "CODE RETOUR $? -> Dérive détectée : pulse-iac-green a disparu !"

# 3. Réconcilier l'infrastructure réelle avec la vérité déclarée dans main.tf :
tofu plan -out=tfplan
tofu apply tfplan
curl -fsS http://127.0.0.1:8892/healthz && echo ""

# 4. Inspecter les ressources suivies et observer le contenu réel en clair de terraform.tfstate :
tofu state list
jq -r '.resources[] | "\\(.type).\\(.name) -> id=\\(.instances[0].attributes.id[0:12])"' terraform.tfstate
grep -n "APP_VERSION" terraform.tfstate`,
      note: 'Observez la sortie de grep sur terraform.tfstate : TOUTES les variables d’environnement et attributs résolus y apparaissent en texte clair JSON ! Si vous aviez injecté un mot de passe SQL ou un token API, il serait écrit en clair dans terraform.tfstate — d’où l’obligation absolue d’utiliser un Remote Backend chiffré (S3/MinIO + chiffrement KMS ou PostgreSQL TLS) avec verrouillage concurrent (State Locking).',
      expected:
        'tofu plan détecte 1 to add (code retour 2), recrée pulse-iac-green à l’identique, et jq/grep montrent la structure interne JSON de terraform.tfstate.',
    },
    {
      id: 'tofu-s5',
      title:
        'Étape 5 — Détruire proprement l’environnement éphémère (tofu destroy)',
      goal: 'Vérifier la symétrie complète du cycle de vie IaC : détruire dans l’ordre inverse du graphe DAG (conteneurs d’abord, réseau ensuite) sans laisser le moindre résidu sur la VM Ubuntu.',
      commands: `cd ~/bootcamp-cicd/iac-sql-lab/tofu-docker

# 1. Prévisualiser le plan de destruction avant d'agir :
tofu plan -destroy

# 2. Détruire proprement les 3 ressources gérées :
tofu destroy -auto-approve

# 3. Vérifier l'absence totale de conteneurs ou réseau orphelins (et la conservation de l'image locale) :
docker ps -a --filter "name=pulse-iac"
docker network ls --filter "name=pulse_iac_net"
docker images pulse-order-tornado:1.0.0`,
      note: 'En entreprise, cette capacité à créer puis détruire en 10 secondes un environnement complet (Review App / Ephemeral Environment par Pull Request) permet d’exécuter les tests E2E sur une copie fidèle puis de libérer 100 % de la RAM dès la fusion de la PR.',
      expected:
        'Destroy complete! Resources: 3 destroyed. Aucun conteneur pulse-iac ni réseau pulse_iac_net résiduel, et l’image pulse-order-tornado:1.0.0 est intacte.',
    },
  ],

  sqlIntro:
    "Lors d'un déploiement Blue/Green ou d'un Rolling Update Kubernetes, les conteneurs applicatifs sont dupliqués (Blue v1.0 et Green v2.0 tournent simultanément), mais ils pointent tous les deux vers LA MÊME base de données relationnelle (PostgreSQL, MySQL, SQLite). Si un script de migration attaché au déploiement de v2.0 exécute ALTER TABLE orders RENAME COLUMN total_eur TO total_cents, toutes les requêtes traitées par v1.0 échouent dans la milliseconde suivante avec une erreur SQL fatale, et tout rollback Nginx vers v1.0 est désormais cassé ! La solution d'ingénierie universelle est le protocole en 4 déploiements découplés : Expand -> Dual-Write & Backfill -> Cutover (Switch Read) -> Contract.",

  sqlMermaid: `flowchart LR
  subgraph BAD["Anti-Modele Destructif (Panne Immediate)"]
    B1["ALTER TABLE RENAME\ntotal_eur -> total_cents"] -->|"Casse Blue v1.0 actif\net interdit le Rollback"| B2["Erreur HTTP 500\nno such column: total_eur"]
  end

  subgraph GOOD["Protocole Zero-Downtime Expand, Migrate & Contract (4 Phases)"]
    P1["Phase 1 : EXPAND\nADD COLUMN total_cents\n(nullable, 0 verrou long)"] --> P2["Phase 2 : DUAL-WRITE & BACKFILL\nv1.1 ecrit eur + cents\nLot idempotent sur l historique"]
    P2 --> P3["Phase 3 : CUTOVER (v2.0)\nLit uniquement total_cents\nRollback vers v1.1 en moins de 1s"]
    P3 -->|"Apres fenetre SLO\n(0 instance v1.x)"| P4["Phase 4 : CONTRACT\nSuppression de total_eur\nContrainte NOT NULL finale"]
  end`,
  sqlMermaidCaption:
    'Pourquoi une migration destructive casse le Blue/Green et le Rollback, face au protocole en 4 phases compatibles de bout en bout.',

  sqlSteps: [
    {
      id: 'sql-s1',
      title:
        'Étape 1 — Initialiser orders.db (v1.0) et prouver en direct le crash d’un RENAME brutal en Blue/Green',
      goal: 'Créer une base de production SQLite en mode WAL utilisée par PulseOrder v1.0 (colonne flottante total_eur) et démontrer sur un clone pourquoi renommer directement la colonne provoque une panne immédiate de v1.0.',
      commands: `mkdir -p ~/bootcamp-cicd/iac-sql-lab/sql-zero-downtime
cd ~/bootcamp-cicd/iac-sql-lab/sql-zero-downtime
rm -f orders.db orders.db-wal orders.db-shm orders_broken_clone.db

# Ouvrir app_v1_0.py avec nano :
nano app_v1_0.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import shutil
import sqlite3
import sys
from pathlib import Path

DB_PATH = Path("orders.db")


def get_conn(path: Path) -> sqlite3.Connection:
    conn = sqlite3.connect(path)
    conn.execute("PRAGMA journal_mode=WAL;")
    return conn


def init_prod_v1() -> None:
    with get_conn(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer TEXT NOT NULL,
                total_eur REAL NOT NULL,
                created_by TEXT NOT NULL
            );
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM orders;").fetchone()[0]
        if count == 0:
            conn.executemany(
                "INSERT INTO orders (customer, total_eur, created_by) VALUES (?, ?, 'v1.0');",
                [("Alice", 19.99), ("Karim", 42.50), ("Sonia", 105.20)],
            )
    print("[v1.0] Base orders.db initialisee avec 3 commandes en production.")


def insert_v1(customer: str, amount_eur: float, db_path: Path = DB_PATH) -> None:
    with get_conn(db_path) as conn:
        conn.execute(
            "INSERT INTO orders (customer, total_eur, created_by) VALUES (?, ?, 'v1.0');",
            (customer, amount_eur),
        )
    print(f"[v1.0] Commande creee : client={customer}, total_eur={amount_eur:.2f}")


def list_v1(db_path: Path = DB_PATH) -> None:
    with get_conn(db_path) as conn:
        rows = conn.execute(
            "SELECT id, customer, total_eur, created_by FROM orders ORDER BY id;"
        ).fetchall()
    print(f"[v1.0] Lecture de {len(rows)} commandes via colonne total_eur :")
    for r in rows:
        print(f"  #{r[0]} | {r[1]:<24} | {r[2]:>7.2f} EUR | source={r[3]}")


def simulate_naive_rename() -> None:
    clone = Path("orders_broken_clone.db")
    shutil.copy2(DB_PATH, clone)
    with get_conn(clone) as conn:
        conn.execute("ALTER TABLE orders RENAME COLUMN total_eur TO total_cents;")
    print("[ANTI-MODELE] ALTER TABLE RENAME execute sur le clone pendant que Blue v1.0 sert encore du trafic...")
    try:
        list_v1(clone)
    except sqlite3.OperationalError as exc:
        print(f"[CRASH BLUE v1.0 ATTENDU] HTTP 500 -> sqlite3.OperationalError: {exc}")
    finally:
        clone.unlink(missing_ok=True)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "--list"
    if cmd == "--init":
        init_prod_v1()
        list_v1()
    elif cmd == "--insert":
        insert_v1(sys.argv[2], float(sys.argv[3]))
    elif cmd == "--simulate-naive-rename":
        simulate_naive_rename()
    else:
        list_v1()

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
python3 app_v1_0.py --init
python3 app_v1_0.py --simulate-naive-rename`,
      note: 'Pourquoi passer de total_eur (REAL flottant IEEE 754) à total_cents (INTEGER en centimes) ? En ingénierie financière et e-commerce, 19.99 + 0.01 en binaire flottant génère des erreurs d’arrondi ; stocker des centimes entiers exacts (1999) élimine définitivement ce bug.',
      expected:
        'orders.db contient les 3 commandes initiales, et la simulation sur le clone affiche [CRASH BLUE v1.0 ATTENDU] HTTP 500 -> sqlite3.OperationalError: no such column: total_eur.',
    },
    {
      id: 'sql-s2',
      title:
        'Étape 2 — Phase 1 (Expand) & Phase 2 (Dual-Write v1.1 + Backfill idempotent par lots)',
      goal: 'Ajouter la nouvelle colonne nullable total_cents sans casser v1.0, déployer la version transitoire v1.1 en double écriture (total_eur + total_cents), prouver que v1.0 et v1.1 cohabitent en parallèle, puis convertir l’historique par petits lots atomiques.',
      commands: `cd ~/bootcamp-cicd/iac-sql-lab/sql-zero-downtime

# Ouvrir migrate_p1_expand.py avec nano :
nano migrate_p1_expand.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import sqlite3

with sqlite3.connect("orders.db") as conn:
    cols = {row[1] for row in conn.execute("PRAGMA table_info(orders);").fetchall()}
    if "total_cents" not in cols:
        conn.execute("ALTER TABLE orders ADD COLUMN total_cents INTEGER;")
        print("[PHASE 1 - EXPAND] Colonne nullable total_cents ajoutee sans verrouiller ni casser v1.0.")
    else:
        print("[PHASE 1 - EXPAND] Idempotent : colonne total_cents deja presente.")

# Ouvrir app_v1_1_dual_write.py avec nano :
nano app_v1_1_dual_write.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import sqlite3
import sys


def insert_v1_1(customer: str, amount_eur: float) -> None:
    cents = round(amount_eur * 100)
    with sqlite3.connect("orders.db") as conn:
        conn.execute(
            "INSERT INTO orders (customer, total_eur, total_cents, created_by) VALUES (?, ?, ?, 'v1.1-dual');",
            (customer, round(amount_eur, 2), cents),
        )
    print(f"[v1.1 DUAL-WRITE] Ecriture simultanee : {customer} -> {amount_eur:.2f} EUR & {cents} cents")


def list_v1_1() -> None:
    with sqlite3.connect("orders.db") as conn:
        rows = conn.execute(
            "SELECT id, customer, total_eur, total_cents, created_by FROM orders ORDER BY id;"
        ).fetchall()
    print(f"[v1.1] Lecture compatible ({len(rows)} commandes, fallback automatique si total_cents est NULL) :")
    for order_id, customer, eur, cents, source in rows:
        effective_cents = cents if cents is not None else round(eur * 100)
        print(f"  #{order_id} | {customer:<24} | {effective_cents:>6} cents (raw_cents={cents}) | source={source}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "--list"
    if cmd == "--insert":
        insert_v1_1(sys.argv[2], float(sys.argv[3]))
    else:
        list_v1_1()

# Ouvrir backfill_cents.py avec nano :
nano backfill_cents.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import sqlite3

BATCH_SIZE = 2
total_updated = 0

with sqlite3.connect("orders.db") as conn:
    while True:
        batch = conn.execute(
            "SELECT id, total_eur FROM orders WHERE total_cents IS NULL ORDER BY id LIMIT ?;",
            (BATCH_SIZE,),
        ).fetchall()
        if not batch:
            break
        with conn:
            for order_id, eur in batch:
                conn.execute(
                    "UPDATE orders SET total_cents = ? WHERE id = ? AND total_cents IS NULL;",
                    (round(eur * 100), order_id),
                )
        total_updated += len(batch)
        print(f"[PHASE 2 - BACKFILL] Lot atomique valide : {len(batch)} ligne(s) convertie(s).")

    remaining = conn.execute("SELECT COUNT(*) FROM orders WHERE total_cents IS NULL;").fetchone()[0]
    print(f"[PHASE 2 - BILAN] Total converti={total_updated} | Lignes NULL restantes={remaining}")

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
python3 migrate_p1_expand.py
python3 app_v1_1_dual_write.py --insert "Nadia (via Green v1.1)" 59.90
python3 app_v1_0.py --insert "Yacine (via Blue v1.0)" 14.75
python3 backfill_cents.py
python3 backfill_cents.py`,
      note: 'Regardez la puissance de cette étape : pendant que Green v1.1 écrit dans les deux colonnes, Blue v1.0 continue d’insérer Yacine (avec total_cents = NULL) sans aucune erreur SQL ! Puis backfill_cents.py convertit l’historique par petits lots de 2 lignes (évitant tout verrou global sur des millions de lignes en production) et sa seconde exécution prouve son idempotence (Total converti=0 | Lignes NULL restantes=0).',
      expected:
        '4 lignes NULL (les 3 initiales + Yacine créé par v1.0) sont rattrapées en 2 lots atomiques ; la relance affiche Total converti=0 | Lignes NULL restantes=0.',
    },
    {
      id: 'sql-s3',
      title:
        'Étape 3 — Phase 3 (Cutover v2.0 sur total_cents) & Preuve de Rollback < 1s zéro perte',
      goal: 'Basculer la lecture applicative exclusivement sur total_cents dans v2.0 (tout en conservant la double écriture pendant la fenêtre de sécurité SLO) et prouver qu’un rollback d’urgence vers v1.1 ou v1.0 ne perd aucune commande.',
      commands: `cd ~/bootcamp-cicd/iac-sql-lab/sql-zero-downtime

# Ouvrir app_v2_0_cutover.py avec nano :
nano app_v2_0_cutover.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import sqlite3
import sys


def insert_v2_0(customer: str, total_cents: int) -> None:
    if total_cents < 0:
        raise ValueError("total_cents doit etre positif")
    legacy_eur = round(total_cents / 100.0, 2)
    with sqlite3.connect("orders.db") as conn:
        conn.execute(
            "INSERT INTO orders (customer, total_eur, total_cents, created_by) VALUES (?, ?, ?, 'v2.0-cutover');",
            (customer, legacy_eur, total_cents),
        )
    print(f"[v2.0 CUTOVER] Commande enregistree en centimes natifs : {customer} -> {total_cents} cents")


def list_v2_0() -> None:
    with sqlite3.connect("orders.db") as conn:
        rows = conn.execute(
            "SELECT id, customer, total_cents, created_by FROM orders ORDER BY id;"
        ).fetchall()
    print(f"[v2.0] Lecture EXCLUSIVE sur total_cents ({len(rows)} commandes) :")
    for order_id, customer, cents, source in rows:
        if cents is None:
            raise RuntimeError(f" Violation d integrite : commande #{order_id} a total_cents=NULL")
        print(f"  #{order_id} | {customer:<24} | {cents:>6} cents ({cents / 100:.2f} EUR) | source={source}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "--list"
    if cmd == "--insert":
        insert_v2_0(sys.argv[2], int(sys.argv[3]))
    else:
        list_v2_0()

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
python3 app_v2_0_cutover.py --insert "Mehdi (via Green v2.0)" 8995
python3 app_v2_0_cutover.py --list

# Simulation d'un Rollback Nginx instantané (< 1s) vers v1.1 puis v1.0 après écriture par v2.0 :
python3 app_v1_1_dual_write.py --list
python3 app_v1_0.py --list`,
      note: 'C’est le secret des équipes SRE d’élite : tant que la fenêtre d’observation de v2.0 n’est pas validée (ex : 24 h à 72 h sans régression métier), v2.0 continue d’alimenter l’ancienne colonne total_eur. Résultat : si un bug non lié au SQL oblige à rebasculer Nginx vers v1.1 en moins d’une seconde, la commande #6 de Mehdi passée sur v2.0 (89,95 EUR) reste 100 % lisible et cohérente !',
      expected:
        'Les 6 commandes (dont Mehdi créée en centimes par v2.0) sont lues sans aucune erreur par v2.0, par v1.1 ET par v1.0 : zéro erreur SQL, zéro perte de données au rollback.',
    },
    {
      id: 'sql-s4',
      title:
        'Étape 4 — Phase 4 (Contract) : Suppression contrôlée de total_eur & verrouillage NOT NULL final',
      goal: 'Une fois la fenêtre de rollback officiellement close et toute instance v1.x retirée, supprimer la colonne obsolète total_eur, imposer la contrainte stricte NOT NULL CHECK (total_cents >= 0) et vérifier la conservation mathématique des montants.',
      commands: `cd ~/bootcamp-cicd/iac-sql-lab/sql-zero-downtime

# Ouvrir migrate_p4_contract.py avec nano :
nano migrate_p4_contract.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import sqlite3

with sqlite3.connect("orders.db") as conn:
    null_count = conn.execute(
        "SELECT COUNT(*) FROM orders WHERE total_cents IS NULL OR total_cents < 0;"
    ).fetchone()[0]
    if null_count != 0:
        raise SystemExit(f"[GATE BLOQUANT] Contraction refusee : {null_count} ligne(s) invalide(s).")

    before_count, before_sum = conn.execute(
        "SELECT COUNT(*), COALESCE(SUM(total_cents), 0) FROM orders;"
    ).fetchone()

    cols = [r[1] for r in conn.execute("PRAGMA table_info(orders);").fetchall()]
    if "total_eur" in cols:
        conn.execute("BEGIN IMMEDIATE;")
        conn.execute(
            """
            CREATE TABLE orders_contracted (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer TEXT NOT NULL,
                total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
                created_by TEXT NOT NULL
            );
            """
        )
        conn.execute(
            """
            INSERT INTO orders_contracted (id, customer, total_cents, created_by)
            SELECT id, customer, total_cents, created_by FROM orders ORDER BY id;
            """
        )
        conn.execute("DROP TABLE orders;")
        conn.execute("ALTER TABLE orders_contracted RENAME TO orders;")
        conn.execute("COMMIT;")
        print("[PHASE 4 - CONTRACT] Colonne obsolete total_eur supprimee et contrainte NOT NULL activee.")
    else:
        print("[PHASE 4 - CONTRACT] Idempotent : schema final deja contracte.")

    after_count, after_sum = conn.execute(
        "SELECT COUNT(*), COALESCE(SUM(total_cents), 0) FROM orders;"
    ).fetchone()
    final_cols = [r[1] for r in conn.execute("PRAGMA table_info(orders);").fetchall()]

    assert (before_count, before_sum) == (after_count, after_sum), "Ecart de somme detecte !"
    print(f"[AUDIT INTEGRITE OK] Lignes={after_count} | Somme exacte={after_sum} cents | Colonnes={final_cols}")

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
python3 migrate_p4_contract.py
python3 migrate_p4_contract.py`,
      note: 'Sous PostgreSQL en production, la Phase 4 s’écrit de manière tout aussi non-bloquante : on pose d’abord une contrainte CHECK (total_cents IS NOT NULL) NOT VALID (instantanée), on exécute VALIDATE CONSTRAINT (qui ne bloque ni les lectures ni les écritures), puis ALTER TABLE orders DROP COLUMN total_eur;.',
      expected:
        '[AUDIT INTEGRITE OK] Lignes=6 | Somme exacte=33229 cents | Colonnes=[\'id\', \'customer\', \'total_cents\', \'created_by\']. La relance confirme l’idempotence.',
    },
  ],

  misconceptionsTable: [
    {
      croyance:
        '« Commiter terraform.tfstate dans un dépôt Git privé est sans danger si tous mes mots de passe viennent de variables ou de HashiCorp Vault. »',
      realite:
        'Faux critique. Même lorsqu’un secret est lu dynamiquement depuis Vault ou une variable marquée sensitive = true, OpenTofu / Terraform sérialise la valeur résolue EN TEXTE CLAIR dans le JSON de terraform.tfstate. De plus, stocker le state dans Git provoque des corruptions irréversibles dès que deux pipelines s’exécutent en parallèle faute de verrouillage atomique.',
      reflexe:
        'Bannir *.tfstate et *.tfstate.* dans .gitignore dès git init, et configurer un Remote Backend chiffré au repos (S3/MinIO KMS, Consul, PostgreSQL TLS) doté d’un State Locking natif.',
    },
    {
      croyance:
        '« En CI/CD, lancer directement tofu apply -auto-approve sur main est la manière standard d’automatiser l’infrastructure. »',
      realite:
        'Faux dangereux. Entre le moment où une Pull Request est relue et le moment où main s’exécute, l’état réel ou une variable a pu changer : un apply -auto-approve à l’aveugle peut détruire et recréer (ForceNew / must be replaced) une base de données ou un sous-réseau entier sans qu’aucun humain n’ait validé ce diff.',
      reflexe:
        'Séparer systématiquement tofu plan -out=tfplan (artefact signé inspecté en revue ou validé par OPA / Policy-as-Code) de l’étape finale tofu apply tfplan qui refuse de s’exécuter si l’état a dérivé entre-temps.',
    },
    {
      croyance:
        '« OpenTofu / Terraform et Ansible font le même travail : il suffit d’en choisir un seul et d’utiliser local-exec / remote-exec partout. »',
      realite:
        'Faux architectural. Les provisioners remote-exec dans Terraform sont des boîtes noires impératives non suivies par le graphe d’état (.tfstate), tandis qu’Ansible n’a pas de fichier d’état pour savoir quelles ressources cloud/réseau supprimées du code doivent être détruites.',
      reflexe:
        'Respecter la séparation des responsabilités : OpenTofu gère le cycle de vie déclaratif de l’infrastructure (VM, réseaux, disques, clusters), puis des images pré-construites ou Ansible (CaC) / ArgoCD (GitOps) gèrent la configuration OS et le déploiement applicatif.',
    },
    {
      croyance:
        '« Grâce au Blue/Green Nginx ou au kubectl rollout undo, un rollback en moins d’une seconde remet aussi la base de données dans son état précédent. »',
      realite:
        'Faux absolu. Un rollback applicatif ne bascule que des processus sans état (stateless). Si la version Green v2.0 a renommé une colonne, supprimé une table ou écrit des données dans un format illisible par Blue v1.0, le rollback applicatif provoque instantanément une pluie d’erreurs HTTP 500.',
      reflexe:
        'Garantir systématiquement la compatibilité ascendante N / N-1 du schéma SQL via le protocole Expand -> Dual-Write & Backfill -> Cutover -> Contract avant de fermer la fenêtre de rollback.',
    },
    {
      croyance:
        '« Ajouter une colonne ALTER TABLE orders ADD COLUMN status TEXT NOT NULL sur une table de 50 millions de lignes en production est anodin. »',
      realite:
        'Faux piégeux selon le moteur et l’expression par défaut. Ajouter une colonne NOT NULL sans défaut constant (ou avec une fonction volatile / réécriture de table, ou créer un index sans CONCURRENTLY) prend un verrou exclusif ACCESS EXCLUSIVE qui fige toutes les lectures et écritures et sature le pool de connexions de l’API en quelques secondes.',
      reflexe:
        'En Phase 1 (Expand), ajouter d’abord la colonne nullable sans contrainte bloquante (opération purement métadonnée en quelques millisecondes), rattraper les données par petits lots (Backfill), puis poser la contrainte NOT NULL VALIDATE sans verrou exclusif long.',
    },
    {
      croyance:
        '« Le plus simple est de lancer automatiquement alembic upgrade head (ou prisma migrate deploy) dans l’ENTRYPOINT Docker au démarrage de chaque conteneur. »',
      realite:
        'Faux redoutable à l’échelle. Lorsqu’un Deployment Kubernetes démarre replicas: 5 simultanément, les 5 Pods tentent d’acquérir les verrous DDL en concurrence (race conditions, deadlocks), un échec de migration place tous les Pods en CrashLoopBackOff, et chaque simple redémarrage ou autoscaling HPA dépend désormais d’un outil de migration.',
      reflexe:
        'Exécuter les migrations SQL (Phase Expand ou Phase Contract) comme une étape dédiée et unique du pipeline CI/CD ou un Kubernetes Job isolé AVANT (Expand) ou APRÈS (Contract) le déploiement des réplicas applicatifs.',
    },
  ],
};
