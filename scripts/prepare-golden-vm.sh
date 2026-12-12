#!/usr/bin/env bash
# ==============================================================================
# prepare-golden-vm.sh — Script Formateur : Master VM Ubuntu 24.04 LTS (OVA)
# Bootcamp DevOps & CI/CD en 5 Jours (PulseOrder — Python 3.12 + Tornado)
#
# Objectif :
#   1. Mode par défaut (--prewarm) : installe tous les binaires CLI (Git, Python
#      3.12 venv, Docker Engine + Compose v2, Nginx, Ansible, Jenkins LTS arrêté
#      pour économiser la RAM aux Jours 1-3, Trivy + base CVE, Cosign, Vault CLI,
#      OpenTofu + cache plugins, kubectl, Minikube, GitHub CLI gh), pré-télécharge
#      toutes les images Docker (évite le quota Docker Hub 100 pulls/6h par IP
#      publique d'école !) et met en cache les roues Python dans ~/offline-wheels.
#   2. Mode scellement (--seal-for-ova) : à lancer JUSTE AVANT d'éteindre la VM
#      maître pour l'exporter en OVA / cloner pour les étudiants. Nettoie
#      ~/.gitconfig, l'historique shell, les caches temporaires et réinitialise
#      /etc/machine-id pour que chaque étudiant reçoive une adresse IP DHCP unique.
#
# Usage :
#   curl -fsSL https://abdelouahabb.github.io/isgp-cicd/prepare-golden-vm.sh -o prepare-golden-vm.sh
#   chmod +x prepare-golden-vm.sh
#   ./prepare-golden-vm.sh                 # Étape A : Pré-chauffage complet Master VM
#   ./prepare-golden-vm.sh --seal-for-ova  # Étape B : Sysprep juste avant export OVA
# ==============================================================================
set -euo pipefail

MODE="${1:---prewarm}"

usage() {
  printf '%s\n' \
    "Usage : $0 [--prewarm | --seal-for-ova | --help]" \
    "  --prewarm       (défaut) Installe les outils Ubuntu 24.04, pré-tire les images Docker et roues PyPI." \
    "  --seal-for-ova  Nettoie ~/.gitconfig, l'historique et /etc/machine-id avant export OVA / clonage."
}

if [[ "${MODE}" == "-h" || "${MODE}" == "--help" ]]; then
  usage
  exit 0
fi

if [[ "${EUID}" -eq 0 ]]; then
  echo "[ERREUR] Lancez ce script avec votre utilisateur normal Ubuntu (pas en root direct) : il appellera sudo quand nécessaire et configurera le groupe docker + ~/offline-wheels pour cet utilisateur." >&2
  exit 1
fi

if [[ "${MODE}" == "--seal-for-ova" ]]; then
  echo "==> [SYSPREP OVA 1/4] Suppression des configurations Git/Vault/Historique personnelles..."
  rm -f "${HOME}/.gitconfig" "${HOME}/.git-credentials" "${HOME}/.vault-token" "${HOME}/.bash_history"
  history -c 2>/dev/null || true

  if compgen -G "${HOME}/.ssh/id_*" >/dev/null; then
    echo "[ATTENTION] Des clés SSH privées existent dans ~/.ssh/id_* : supprimez-les manuellement si elles ne doivent pas être partagées avec les stagiaires." >&2
  fi

  echo "==> [SYSPREP OVA 2/4] Arrêt propre des conteneurs de test éventuels (conserve toutes les images en cache)..."
  if command -v docker >/dev/null 2>&1; then
    docker ps -aq | xargs -r docker rm -f >/dev/null || true
  fi

  echo "==> [SYSPREP OVA 3/4] Nettoyage du cache APT et des fichiers temporaires..."
  sudo apt-get clean
  sudo rm -rf /tmp/* /var/tmp/*

  echo "==> [SYSPREP OVA 4/4] Réinitialisation de /etc/machine-id (garantit une IP DHCP unique par clone VMware)..."
  sudo truncate -s 0 /etc/machine-id
  if [[ -f /var/lib/dbus/machine-id && ! -L /var/lib/dbus/machine-id ]]; then
    sudo rm -f /var/lib/dbus/machine-id
    sudo ln -s /etc/machine-id /var/lib/dbus/machine-id
  fi

  echo "[SYSPREP TERMINÉ] Éteignez immédiatement la VM (sudo poweroff) puis exportez l'image OVA / clonez dans VMware."
  exit 0
fi

if [[ "${MODE}" != "--prewarm" ]]; then
  echo "[ERREUR] Option inconnue : ${MODE}" >&2
  usage >&2
  exit 2
fi

ARCH="$(dpkg --print-architecture)"
CODENAME="$(. /etc/os-release && echo "${VERSION_CODENAME}")"

echo "==> [1/6] Mise à jour Ubuntu (${CODENAME}/${ARCH}) & installation des paquets fondamentaux..."
sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get upgrade -y
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y \
  git git-lfs git-filter-repo python3 python3-venv python3-pip \
  curl wget jq gnupg lsb-release ca-certificates \
  tree nano openssl yamllint shellcheck sqlite3 conntrack \
  fontconfig openjdk-21-jre nginx ansible \
  open-vm-tools-desktop

sudo systemctl enable --now nginx

echo "==> [2/6] Installation officielle de Docker Engine, Buildx & Docker Compose v2..."
sudo install -m 0755 -d /etc/apt/keyrings
if [[ ! -f /etc/apt/keyrings/docker.asc ]]; then
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
fi
echo "deb [arch=${ARCH} signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${CODENAME} stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y \
  docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker "${USER}"

echo "==> [3/6] Installation de Trivy, Cosign, Vault CLI, OpenTofu, Jenkins LTS (pré-installé au repos), kubectl, Minikube & gh..."
# Trivy (Aqua Security)
wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | gpg --dearmor | sudo tee /usr/share/keyrings/trivy.gpg >/dev/null
echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | \
  sudo tee /etc/apt/sources.list.d/trivy.list >/dev/null

# HashiCorp Vault CLI
wget -qO - https://apt.releases.hashicorp.com/gpg | gpg --dearmor | sudo tee /usr/share/keyrings/hashicorp-archive-keyring.gpg >/dev/null
echo "deb [arch=${ARCH} signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com ${CODENAME} main" | \
  sudo tee /etc/apt/sources.list.d/hashicorp.list >/dev/null

# OpenTofu
curl -fsSL https://get.opentofu.org/opentofu.gpg | sudo tee /etc/apt/keyrings/opentofu.gpg >/dev/null
curl -fsSL https://packages.opentofu.org/opentofu/tofu/gpgkey | gpg --dearmor | sudo tee /etc/apt/keyrings/opentofu-repo.gpg >/dev/null
sudo chmod a+r /etc/apt/keyrings/opentofu.gpg /etc/apt/keyrings/opentofu-repo.gpg
echo "deb [signed-by=/etc/apt/keyrings/opentofu.gpg,/etc/apt/keyrings/opentofu-repo.gpg] https://packages.opentofu.org/opentofu/tofu/any/ any main" | \
  sudo tee /etc/apt/sources.list.d/opentofu.list >/dev/null

# Jenkins LTS (pré-installé mais laissé arrêté jusqu'au Jour 4 pour économiser ~600 Mo de RAM aux Jours 1-3)
JENKINS_HOST="pkg.jenkins.io"
JENKINS_REPO="https://${JENKINS_HOST}/debian-stable"
sudo rm -f /usr/share/keyrings/jenkins-keyring.asc
sudo wget -qO /etc/apt/keyrings/jenkins-keyring.asc "${JENKINS_REPO}/jenkins.io-2026.key"
sudo chmod a+r /etc/apt/keyrings/jenkins-keyring.asc
echo "deb [signed-by=/etc/apt/keyrings/jenkins-keyring.asc] ${JENKINS_REPO} binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list >/dev/null


# GitHub CLI (gh — option Cloud)
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg >/dev/null
sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=${ARCH} signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | \
  sudo tee /etc/apt/sources.list.d/github-cli.list >/dev/null

sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y trivy vault tofu jenkins gh
sudo usermod -aG docker jenkins
sudo systemctl stop jenkins || true
sudo systemctl disable jenkins || true

# Cosign (CNCF / Sigstore)
if ! command -v cosign >/dev/null 2>&1; then
  curl -fsSL -o /tmp/cosign.deb "https://github.com/sigstore/cosign/releases/download/v2.4.1/cosign_2.4.1_${ARCH}.deb"
  sudo dpkg -i /tmp/cosign.deb && rm -f /tmp/cosign.deb
fi

# kubectl & Minikube
if ! command -v kubectl >/dev/null 2>&1; then
  K8S_VER="$(curl -fsSL https://dl.k8s.io/release/stable.txt)"
  curl -fsSL -o /tmp/kubectl "https://dl.k8s.io/release/${K8S_VER}/bin/linux/${ARCH}/kubectl"
  sudo install -o root -g root -m 0755 /tmp/kubectl /usr/local/bin/kubectl
  rm -f /tmp/kubectl
fi
if ! command -v minikube >/dev/null 2>&1; then
  curl -fsSL -o /tmp/minikube "https://storage.googleapis.com/minikube/releases/latest/minikube-linux-${ARCH}"
  sudo install -o root -g root -m 0755 /tmp/minikube /usr/local/bin/minikube
  rm -f /tmp/minikube
fi

# Pré-télécharger la base CVE Trivy + configurer le cache OpenTofu
trivy image --download-db-only || true
mkdir -p "${HOME}/.terraform.d/plugin-cache"
printf '%s\n' 'disable_checkpoint = true' > "${HOME}/.tofurc"
grep -qxF 'export TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"' "${HOME}/.bashrc" || \
  printf '%s\n' 'export TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"' >> "${HOME}/.bashrc"

echo "==> [4/6] Pré-téléchargement des images Docker du Bootcamp (anti rate-limit Docker Hub en salle)..."
DOCKER_IMAGES=(
  "hello-world:latest"
  "python:3.12.8-slim"
  "registry:2"
  "gitea/gitea:1.22"
  "hashicorp/vault:1.18"
  "prom/node-exporter:v1.8.2"
  "prom/prometheus:v2.55.1"
  "grafana/grafana-oss:11.3.0"
)
for img in "${DOCKER_IMAGES[@]}"; do
  echo "  -> docker pull ${img}"
  sudo docker pull "${img}"
done

echo "==> [5/6] Mise en cache hors-ligne des roues Python PyPI dans ~/offline-wheels..."
mkdir -p "${HOME}/offline-wheels"
TMP_VENV="$(mktemp -d)"
python3 -m venv "${TMP_VENV}"
"${TMP_VENV}/bin/pip" install --quiet --upgrade pip
"${TMP_VENV}/bin/pip" download --dest "${HOME}/offline-wheels" \
  tornado==6.4.2 ruff==0.9.6 bandit==1.8.3 pip-audit==2.7.3 pytest==8.3.4 pytest-cov==6.0.0
rm -rf "${TMP_VENV}"

echo "==> [6/6] Bilan de Santé de la Master VM Ubuntu 24.04 :"
printf '  - Git        : %s\n' "$(git --version)"
printf '  - Python     : %s\n' "$(python3 --version)"
printf '  - Docker     : %s\n' "$(sudo docker --version)"
printf '  - Compose    : %s\n' "$(sudo docker compose version)"
printf '  - Nginx      : %s\n' "$(nginx -v 2>&1)"
printf '  - Ansible    : %s\n' "$(ansible --version | head -n 1)"
printf '  - Trivy      : %s\n' "$(trivy --version | head -n 1)"
printf '  - Cosign     : %s\n' "$(cosign version 2>&1 | grep -i GitVersion || echo 'installé')"
printf '  - Vault CLI  : %s\n' "$(vault version)"
printf '  - OpenTofu   : %s\n' "$(tofu version | head -n 1)"
printf '  - kubectl    : %s\n' "$(kubectl version --client -o yaml | grep gitVersion | head -n 1 | xargs)"
printf '  - Minikube   : %s\n' "$(minikube version --short)"
printf '  - GitHub CLI : %s\n' "$(gh --version | head -n 1)"
printf '  - Images OCI : %s images en cache local\n' "$(sudo docker images -q | wc -l)"
printf '  - Wheels PyPI: %s paquets dans ~/offline-wheels\n' "$(ls -1 "${HOME}/offline-wheels" | wc -l)"
echo ""
echo "[PRÉ-CHAUFFAGE TERMINÉ] Avant d'exporter l'OVA pour vos étudiants, lancez : ./prepare-golden-vm.sh --seal-for-ova"
