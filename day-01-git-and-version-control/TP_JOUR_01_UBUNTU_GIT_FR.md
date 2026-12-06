# TP Jour 1 : De Zéro à Héros Git sur VM Ubuntu 24.04 LTS (VMware Workstation)

Ce guide contient **toutes les commandes réelles** à exécuter sur une machine virtuelle **Ubuntu 24.04 LTS** fraîchement installée dans **VMware Workstation**.

---

## Étape 0 : Préparation de la VM Ubuntu & Installation des Prérequis
Réglages conseillés dans VMware Workstation : **2 vCPU**, **4 Go RAM**, **30 Go de disque**, carte réseau en mode **NAT** (accès Internet automatique).

Ouvrez le terminal Ubuntu (`Ctrl + Alt + T`) et installez les paquets de base (dont `open-vm-tools-desktop` pour activer le copier-coller entre votre PC hôte et la VM) :

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl ca-certificates tree nano build-essential open-vm-tools-desktop
git --version
```

---

## Étape 1 : Configuration Globale Git & Authentification GitHub (SSH ou Token HTTPS)

```bash
git config --global user.name "Votre Prénom Nom"
git config --global user.email "votre.email@exemple.com"
git config --global init.defaultBranch main
git config --global core.editor "nano"
git config --global pull.rebase false
git config --global --list
```

Choisissez **l'une des deux méthodes officielles** pour vous authentifier sur GitHub :

### Méthode A — Clé SSH Ed25519 (Recommandée au quotidien)
```bash
ssh-keygen -t ed25519 -C "votre.email@exemple.com" -f ~/.ssh/id_ed25519 -N ""
chmod 600 ~/.ssh/id_ed25519
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub
```
Copiez la ligne `ssh-ed25519 ...` dans **GitHub -> Settings -> SSH and GPG keys -> New SSH key**, puis vérifiez :

```bash
ssh -T git@github.com
```

### Méthode B — HTTPS avec Secret Généré (Personal Access Token / PAT)
Sur GitHub : **Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens -> Generate new token** (sélectionnez `pulse-order`, droit **Contents : Read and write**, puis copiez le token `github_pat_...`).
Sur Ubuntu, activez le cache mémoire pour ne pas retaper le token à chaque `git push` :

```bash
git config --global credential.helper 'cache --timeout=3600'
```
*(Lors du premier `git push` en HTTPS, entrez votre pseudo GitHub puis collez votre token `github_pat_...` à la place du mot de passe.)*

---

## Étape 2 : Créer le Projet, Premiers Commits & Inspection des 4 Zones

```bash
mkdir -p ~/bootcamp-cicd/pulse-order/src
cd ~/bootcamp-cicd/pulse-order
git init
```

Créez les premiers fichiers :

```bash
cat << 'EOF' > README.md
# PulseOrder — Projet Bootcamp DevOps & CI/CD
Service de gestion de commandes construit du Jour 1 au Jour 5.
EOF

cat << 'EOF' > src/config.js
export const SERVICE_NAME = 'pulse-order';
export const REQUEST_TIMEOUT_MS = 5000;
export const DEFAULT_TAX_RATE = 0.08;
EOF
```

Observez les zones Git (`Working Directory` -> `Staging Area` -> `Local Repo`) :

```bash
git status
git add README.md src/config.js
git status
git diff --staged
git commit -m "chore: initialisation du projet PulseOrder"
git log --oneline --graph --decorate --all
```

---

## Étape 3 : Relier un Dépôt Distant (`origin`)

- **Option A (Avec GitHub)** — Créez un dépôt vide `pulse-order` sur GitHub, puis :
```bash
git remote add origin git@github.com:<VOTRE_UTILISATEUR>/pulse-order.git
git push -u origin main
```

- **Option B (100 % local sur la VM Ubuntu, sans Internet)** :
```bash
git init --bare ~/serveur-git/pulse-order.git
git remote add origin ~/serveur-git/pulse-order.git
git push -u origin main
git remote -v
```

---

## Étape 4 : Branches de Fonctionnalité, Fusion & Tags de Version

```bash
git switch -c feature/promo-codes
cat << 'EOF' >> src/config.js
export const PROMO_CODES = { BOOTCAMP10: 0.10, DEVOPS20: 0.20 };
EOF

git diff
git add src/config.js
git commit -m "feat(config): ajout des codes promo BOOTCAMP10 et DEVOPS20"
git push -u origin feature/promo-codes

git switch main
git merge --no-ff feature/promo-codes -m "Merge branch 'feature/promo-codes' into main"
git branch -d feature/promo-codes
git tag -a v0.1.0 -m "Première version avec codes promo"
git push origin main --tags
git log --oneline --graph --decorate --all
```

---

## Étape 5 : Provoquer et Résoudre un Vrai Conflit de Fusion

```bash
# 1. Branche feature qui modifie REQUEST_TIMEOUT_MS à 8000
git switch -c feature/timeout-long
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 8000/' src/config.js
git add src/config.js
git commit -m "feat(config): augmentation du timeout à 8000ms"

# 2. Modification concurrente sur main (même ligne !)
git switch main
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 2500/' src/config.js
git add src/config.js
git commit -m "perf(config): réduction du timeout à 2500ms"

# 3. Tentative de fusion -> CONFLIT !
git merge feature/timeout-long
```

Inspectez et résolvez le conflit :

```bash
git status
cat src/config.js
```

Ouvrez `nano src/config.js`, remplacez tout le bloc `<<<<<<< HEAD ... >>>>>>> feature/timeout-long` par `export const REQUEST_TIMEOUT_MS = 5000;`, enregistrez (`Ctrl+O`, `Entrée`, `Ctrl+X`), puis validez :

```bash
git add src/config.js
git commit -m "fix(config): résolution du conflit timeout à 5000ms"
git branch -d feature/timeout-long
git log --oneline --graph --decorate --all
```

---

## Étape 6 : Le Piège `.gitignore` & `.env` Déjà Commité (`git rm --cached`)

```bash
echo "DB_PASSWORD=super_secret_local" > .env
git add .env
git commit -m "wip: ajout accidentel de .env"

# Même en créant .gitignore, Git continue de suivre .env !
printf ".env\n*.log\nnode_modules/\n" > .gitignore
git ls-files .env

# Solution propre : retirer .env de Git SANS le supprimer du disque
git rm --cached .env
git add .gitignore
git commit -m "chore: retrait de .env du suivi Git et ajout .gitignore"

ls -la .env          # Toujours présent sur votre VM !
git ls-files .env    # Vide : Git ne le suit plus !
```

---

## Étape 7 : Stash, `HEAD` Détaché, `revert` & `reflog`

```bash
# Stash (mettre un brouillon de côté)
echo "// brouillon temporaire" >> README.md
git stash push -m "brouillon readme"
git status
git stash pop
git restore README.md

# Mode HEAD détaché puis retour sur main
FIRST_SHA=$(git rev-list --max-parents=0 HEAD)
git checkout "$FIRST_SHA"
git status
git switch main

# Boîte noire locale (reflog)
git reflog -n 10
```

---

## Étape 8 : Installer un Vrai Hook `.git/hooks/pre-commit`

```bash
cat << 'EOF' > .git/hooks/pre-commit
#!/usr/bin/env bash
set -euo pipefail
if grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src/ 2>/dev/null; then
  echo "[BLOQUÉ] Marqueurs de conflit détectés dans src/ !"
  exit 1
fi
if grep -rnE '(API_SECRET|DB_PASSWORD)\s*=' src/ 2>/dev/null; then
  echo "[BLOQUÉ] Secret codé en dur détecté dans src/ !"
  exit 1
fi
echo "[PRE-COMMIT OK] Aucun conflit ni secret détecté."
EOF

chmod +x .git/hooks/pre-commit

# Test : tenter de commiter un secret -> Git doit le bloquer !
echo 'API_SECRET = "sk_live_123456"' >> src/config.py
git add src/config.py
git commit -m "test: secret interdit" || echo "Parfait : le hook a bloqué le commit !"
git restore --staged src/config.py && git restore src/config.py
```

---

## Étape 9 : Scénario Complet 100 % Entreprise — Dépôt Partagé, Protection `main`, `Request Changes` & Approbation

Aucune étape n'est laissée au hasard : voici le déroulement exact clic par clic et commande par commande.

### A. Côté Chef de Projet / Formateur (une seule fois sur `github.com`)
> **Attention (zéro confusion)** : Même en mode **Public**, **`main` n'est PAS protégée automatiquement** ! Sur un compte GitHub Gratuit (Free), choisir **Public** sert uniquement à **débloquer le menu de protection** (sur un dépôt Privé gratuit, ce menu est grisé/payant) — vous devez ensuite activer la règle manuellement à l'étape 4.

1. **Créer le dépôt partagé** : `+` (en haut à droite) -> **New repository** -> nom `pulse-order-team` -> **Public** -> cocher **Add a README file** -> **Create repository**.
2. **Créer le fichier partagé `team-config.py` sur `main`** : **Add file -> Create new file** -> nom `team-config.py` -> coller :
   ```python
   REQUEST_TIMEOUT_MS = 5000
   MAX_RETRIES = 3
   ```
   -> **Commit changes...** -> **Commit directly to the `main` branch**.
3. **Inviter tous les participants** : **Settings -> Collaborators -> Add people** -> saisir le pseudo GitHub de chaque étudiant. Chaque étudiant clique sur sa cloche GitHub (ou son email) -> **Accept invitation**.
4. **Verrouiller `main`** (deux chemins possibles selon l'interface GitHub) :
   - **Option A (Moderne — Rulesets)** : **Settings -> Rules -> Rulesets -> New ruleset -> New branch ruleset** -> Enforcement : **Active** -> Target : **Default branch** -> cocher **Require a pull request before merging** (`Required approvals: 1`) -> **Create**.
   - **Option B (Classique)** : **Settings -> Branches -> Add classic branch protection rule** (`main`) -> cocher **Require a pull request before merging**, **Require approvals (`1`)** et **Do not allow bypassing the above settings** -> **Create**.

### B. Côté chaque Développeur / Étudiant (sur sa VM Ubuntu)

```bash
# 1. Cloner le dépôt partagé (JAMAIS git init sur un projet d'équipe !)
cd ~/bootcamp-cicd
git clone git@github.com:FORMATEUR/pulse-order-team.git
# (ou HTTPS+Token : git clone https://github.com/FORMATEUR/pulse-order-team.git)
cd pulse-order-team

# 2. Prouver que le push direct sur main est REFUSÉ :
echo "# essai interdit" >> README.md
git add README.md
git commit -m "test: push direct sur main"
git push origin main || echo "OK : GitHub rejette (protected branch hook declined) !"
git reset --hard origin/main

# 3. Créer VOTRE branche nominative et commiter votre fiche :
git switch -c feature/prenom-profil
mkdir -p contributions
echo "Nom : PRENOM" > contributions/prenom.txt
git add contributions/prenom.txt
git commit -m "feat(team): ajout de la fiche de prenom"

# 4. Pousser VOTRE branche vers le dépôt partagé :
git push -u origin feature/prenom-profil
```

### C. Ouverture PR -> `Request Changes` -> Correction -> `Approve` -> `Squash and merge`
1. **Étudiant (GitHub)** : Ouvrir `pulse-order-team` -> cliquer sur le bandeau jaune **Compare & pull request** -> vérifier `base: main <- compare: feature/prenom-profil` -> à droite dans **Reviewers**, sélectionner le Formateur -> **Create pull request**.
2. **Chef de Projet (GitHub)** : Ouvrir la PR -> onglet **Files changed** -> cliquer sur le **`+`** bleu de la ligne 1 -> écrire *« Ajoute ton rôle DevOps sur la ligne 2 STP »* -> **Start a review** -> **Finish your review** -> cocher **Request changes** -> **Submit review** *(le bouton Merge est bloqué !)*.
3. **Étudiant (VM Ubuntu)** — Corriger et pousser sur la **MÊME branche** *(ne jamais ouvrir une 2e PR !)* :

```bash
git branch --show-current   # doit afficher feature/prenom-profil
echo "Rôle : Ingénieur DevOps Junior" >> contributions/prenom.txt
git add contributions/prenom.txt
git commit -m "fix(team): ajout du rôle DevOps suite à la code review"
git push origin feature/prenom-profil
```

4. **Chef de Projet (GitHub)** : Recharger la PR -> onglet **Files changed** -> **Review changes** -> cocher **Approve** -> **Submit review** -> onglet **Conversation** -> **Squash and merge** -> **Confirm squash and merge** -> **Delete branch**.
5. **Tous les étudiants (VM Ubuntu)** — Synchroniser `main` :

```bash
git switch main
git pull --rebase origin main
git branch -d feature/prenom-profil
ls -la contributions/
git log --oneline --graph -n 10
```

---

## Étape 10 : Conflit Réel sur Pull Request — Pas-à-Pas Complet (Dev A, Dev B & Chef de Projet)

1. **Dev A** et **Dev B** synchronisent tous les deux `main` (`git switch main && git pull origin main`) et vérifient `cat team-config.py` (`REQUEST_TIMEOUT_MS = 5000`).
2. **En parallèle**, chacun crée sa branche et modifie **la ligne 1** différemment :

```bash
# Côté Dev A (VM Ubuntu 1) :
git switch -c feature/devA-timeout
cat << 'EOF' > team-config.py
REQUEST_TIMEOUT_MS = 2500
MAX_RETRIES = 3
EOF
git add team-config.py
git commit -m "perf(config): réduction du timeout à 2500ms (Dev A)"
git push -u origin feature/devA-timeout

# Côté Dev B (VM Ubuntu 2, en même temps) :
git switch -c feature/devB-timeout
cat << 'EOF' > team-config.py
REQUEST_TIMEOUT_MS = 8000
MAX_RETRIES = 3
EOF
git add team-config.py
git commit -m "feat(config): augmentation du timeout à 8000ms (Dev B)"
git push -u origin feature/devB-timeout
```

3. **Dev A** ouvre **PR #1** et **Dev B** ouvre **PR #2** sur GitHub (les deux sont vertes au départ).
4. **Le Chef de Projet** approuve et fusionne **PR #1 (Dev A)** en premier (**Approve -> Squash and merge**).
5. **Aussitôt, PR #2 (Dev B) passe au ROUGE sur GitHub** : *« This branch has conflicts that must be resolved — Conflicting files: `team-config.py` »*.
6. **Dev B résout le conflit ligne par ligne sur sa VM Ubuntu** :

```bash
# 1. Rapatrier origin/main dans la branche de Dev B -> déclenche le conflit localement :
git fetch origin
git switch feature/devB-timeout
git merge origin/main

# 2. Observer les 3 balises insérées par Git dans team-config.py :
git status -s
cat team-config.py
#   <<<<<<< HEAD
#   REQUEST_TIMEOUT_MS = 8000
#   =======
#   REQUEST_TIMEOUT_MS = 2500
#   >>>>>>> origin/main
#   MAX_RETRIES = 3

# 3. Trancher ensemble (valeur retenue : 5000ms) et supprimer toutes les balises :
cat << 'EOF' > team-config.py
REQUEST_TIMEOUT_MS = 5000
MAX_RETRIES = 3
EOF

# 4. Vérifier qu'il ne reste 0 balise, puis commiter et pousser :
grep -rnE '^(<<<<<<<|=======|>>>>>>>)' team-config.py || echo "PROPRE : 0 balise restante !"
git add team-config.py
git commit -m "fix(config): résolution du conflit timeout avec origin/main (5000ms)"
git push origin feature/devB-timeout
```

7. **Sur GitHub**, **PR #2 (Dev B)** repasse instantanément au **VERT** (*« This branch has no conflicts »*). Le Chef de Projet clique **Approve -> Squash and merge -> Delete branch**, puis toute l'équipe lance `git switch main && git pull --rebase origin main`.
