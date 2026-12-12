# TP Jour 1 : De Zéro à Héros Git sur VM Ubuntu 24.04 LTS (VMware Workstation)

> **Environnement :** Ubuntu 24.04 LTS · VMware Workstation · Git + Python

Exécutez les Étapes 0 à 11 dans l’ordre sur une machine virtuelle Ubuntu vierge. Stratégie Offline-First : les Étapes 0 à 8 et l’Étape 11 (forge souveraine Gitea :3000) fonctionnent 100 % en local sur votre VM Ubuntu sans dépendre de GitHub ; les Étapes 9–10 utilisent GitHub en option uniquement pour pratiquer les Pull Requests et conflits réels à plusieurs développeurs.

## Prérequis

- VMware Workstation avec une VM Ubuntu 24.04 LTS fraîchement installée (2 vCPU, 4 Go RAM, 30 Go disque).
- Carte réseau VMware réglée en mode NAT (pour apt lors de l’installation initiale et les Étapes 9–10 collaboratives).
- Offline-First (Étapes 0 à 8) : zéro compte cloud requis — vous créez votre propre serveur Git local (git init --bare).
- Pour les Étapes 9 et 10 uniquement (Pull Request & conflit à 2 développeurs) : un compte GitHub gratuit (équivalent en entreprise : GitLab CE / Gitea / Bitbucket Server interne).

## Étape 0 — Mettre à jour Ubuntu 24.04 LTS et installer les outils fondamentaux

**Objectif :** Installer et vérifier chaque binaire de base sur une VM Ubuntu vierge : Git, Python 3.12 (+ venv/pip), curl, wget, jq, gnupg, tree, nano et open-vm-tools-desktop (qui active le copier-coller entre votre PC hôte et la VM VMware).

```bash
# 1. Rafraîchir l'index des dépôts officiels Ubuntu 24.04 LTS et appliquer les correctifs sécurité :
sudo apt update && sudo apt upgrade -y

# 2. Installer la boîte à outils complète du Jour 1 :
#    - git                   : contrôle de version distribué
#    - python3 / venv / pip  : exécution Python 3.12 et environnements virtuels isolés
#    - curl / wget / ca-cert : requêtes HTTP/HTTPS et téléchargements vérifiés TLS
#    - jq / tree / nano      : lecture JSON, visualisation d'arborescence (.git/) et éditeur terminal
#    - open-vm-tools-desktop : presse-papiers partagé et redimensionnement écran VMware Workstation
sudo apt install -y git python3 python3-venv python3-pip curl wget jq gnupg ca-certificates tree nano open-vm-tools-desktop

# 3. Vérifier l'installation effective de chaque outil :
git --version && python3 --version && jq --version && curl --version | head -n 1
```

**Résultat attendu :** git version 2.43.x, Python 3.12.x et jq-1.7. Si le copier-coller VMware ne s’active pas tout de suite, redémarrez une fois la VM (sudo reboot).

## Étape 1 — Remplacer les valeurs par défaut piégeuses de Git (git config) & Option SSH/Token

**Objectif :** Configurer proprement ~/.gitconfig (--global) pour éviter les 6 pièges d’usine de Git (identité vide, branche master, éditeur vim, blocage git pull, branches fantômes, retours chariot CRLF), puis inspecter le résultat avec --list --show-origin.

```bash
# 1. Remplacer les valeurs par défaut d'usine de Git (--global écrit dans ~/.gitconfig) :
git config --global user.name "Votre Prénom Nom"            # Défaut vide -> sans lui, git commit échoue !
git config --global user.email "votre.email@exemple.com"    # Défaut vide -> identifie l'auteur de chaque commit
git config --global init.defaultBranch main                 # Défaut "master" -> aligne git init sur "main"
git config --global core.editor "nano"                      # Défaut vi/vim -> ouvre nano (Ctrl+O / Ctrl+X)
git config --global pull.rebase false                       # Défaut non défini -> évite le blocage au git pull
git config --global push.autoSetupRemote true               # Défaut false -> évite l'erreur "no upstream branch"
git config --global fetch.prune true                        # Défaut false -> nettoie les vieilles branches distantes
git config --global core.autocrlf input                     # Défaut false -> protège Linux contre les \r Windows
git config --global rerere.enabled true                     # Défaut false -> mémorise vos résolutions de conflits

# 2. Vérifier TOUTES les valeurs actives + le niveau (global/local) + le fichier exact sur disque :
git config --list --show-origin --show-scope
cat ~/.gitconfig

# --- OPTIONNEL (uniquement pour les Étapes 9–10 sur GitHub ou une forge GitLab/Gitea distante) ---
# MÉTHODE A : CLÉ SSH Ed25519 (recommandée, port 22)
ssh-keygen -t ed25519 -C "votre.email@exemple.com" -f ~/.ssh/id_ed25519 -N ""
chmod 600 ~/.ssh/id_ed25519
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub

# MÉTHODE B : HTTPS + Token PAT (port 443) -> cache en RAM 1h (JAMAIS "store" qui écrit en clair sur disque !)
git config --global credential.helper 'cache --timeout=3600'
```

> **Note :** Astuce Entreprise : à l’Étape 2, une fois dans un projet, vous pourrez taper git config --local user.email "prenom.nom@banque.interne" pour surcharger l’email uniquement dans ce dossier (.git/config écrase ~/.gitconfig), ou git config --local --unset user.email pour l’annuler !

**Résultat attendu :** git config --list --show-origin affiche chaque clé précédée de "global file:/home/.../.gitconfig".

## Étape 2 — Initialiser le dépôt Python PulseOrder, ouvrir .git/ et observer les 4 Zones

**Objectif :** Créer le projet PulseOrder (src/config.py), vérifier de vos propres yeux ce que git init crée dans .git/ (zéro magie !), inspecter le carton avant de sceller (git diff --staged), puis créer votre premier commit.

```bash
mkdir -p ~/bootcamp-cicd/pulse-order/src
cd ~/bootcamp-cicd/pulse-order
git init

# Regardez à l'intérieur de .git/ : aucune magie noire, juste des dossiers et fichiers texte !
ls -la .git/
cat .git/HEAD

# Ouvrir README.md avec nano :
nano README.md
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# PulseOrder — Projet Bootcamp DevOps & CI/CD (Python + Tornado)
Service web construit et déployé du Jour 1 au Jour 5.

# Ouvrir src/config.py avec nano :
nano src/config.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
SERVICE_NAME = "pulse-order"
REQUEST_TIMEOUT_MS = 5000
DEFAULT_TAX_RATE = 0.08

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git status
git add README.md src/config.py
git diff --staged
git commit -m "chore: initialisation du projet PulseOrder Python"
git log --oneline --graph --decorate --all
```

**Résultat attendu :** Un commit initial sur (HEAD -> main) et "nothing to commit, working tree clean".

## Étape 3 — Relier le dépôt distant (origin) : Serveur Git local Offline-First (recommandé) ou Forge distante

**Objectif :** Approche Offline-First : créer votre propre serveur Git bare 100 % local sur Ubuntu (zéro cloud, réutilisé par Jenkins au Jour 4), ou relier une forge distante (GitLab interne / GitHub) si souhaité.

```bash
# OPTION A (RECOMMANDÉE — Offline-First 100 % local sur votre VM Ubuntu, sans Internet) :
# Ce dépôt local servira aussi directement de source Git pour Jenkins LTS au Jour 4 !
mkdir -p ~/serveur-git
git init --bare ~/serveur-git/pulse-order.git
git remote add origin ~/serveur-git/pulse-order.git
git push -u origin main

# --- OPTIONS EN LIGNE / FORGE DISTANTE (facultatives) ---
# OPTION B — Forge distante (GitHub / GitLab interne) via SSH (URL git@...) :
# git remote add origin git@github.com:VOTRE_PSEUDO/pulse-order.git
# git push -u origin main

# OPTION C — Forge distante via HTTPS + Secret généré (PAT github_pat_...) :
# git remote add origin https://github.com/VOTRE_PSEUDO/pulse-order.git
# git push -u origin main

# Vérifier le lien distant (ou changer d'URL avec git remote set-url origin <url>) :
git remote -v
```

**Résultat attendu :** Branch 'main' set up to track 'origin/main'.

## Étape 4 — Créer une branche feature, fusionner (--no-ff) et poser un Tag v0.1.0

**Objectif :** Isoler les codes promo sur une branche dédiée, fusionner proprement dans main, nettoyer la branche et poser le tag v0.1.0.

```bash
git switch -c feature/promo-codes

# Ouvrir src/config.py avec nano :
nano src/config.py
# Ajouter les lignes ci-dessous à la fin du fichier, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git diff
git add src/config.py
git commit -m "feat(config): ajout des codes promo BOOTCAMP10 et DEVOPS20"
git push -u origin feature/promo-codes

# Retour sur main, fusion explicite et création du Tag v0.1.0
git switch main
git merge --no-ff feature/promo-codes -m "Merge branch 'feature/promo-codes' into main"
git branch -d feature/promo-codes
git tag -a v0.1.0 -m "Première version avec codes promo"
git push origin main --tags
git log --oneline --graph --decorate --all
```

**Résultat attendu :** Le graphe affiche la fourche de fusion (Merge branch) ainsi que le tag (tag: v0.1.0).

## Étape 5 — Provoquer et résoudre un VRAI Conflit de Fusion

**Objectif :** Modifier exactement la même ligne (REQUEST_TIMEOUT_MS) sur deux branches différentes, observer les balises <<<<<<< / ======= / >>>>>>>, éditer dans nano et finaliser la fusion.

```bash
# 1. Branche feature qui passe le timeout à 8000ms
git switch -c feature/timeout-long
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 8000/' src/config.py
git add src/config.py
git commit -m "feat(config): augmentation du timeout à 8000ms"

# 2. Modification concurrente sur main (2500ms sur la MÊME ligne)
git switch main
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 2500/' src/config.py
git add src/config.py
git commit -m "perf(config): réduction du timeout à 2500ms"

# 3. Fusion -> Git met la fusion en pause !
git merge feature/timeout-long

# 4. Observer le conflit :
git status
cat src/config.py
```

> **Note :** Ouvrez maintenant le fichier avec : nano src/config.py — Supprimez les lignes <<<<<<< HEAD, ======= et >>>>>>> feature/timeout-long pour ne garder que : REQUEST_TIMEOUT_MS = 5000 puis enregistrez (Ctrl+O, Entrée, Ctrl+X) et exécutez la suite :

```bash
git add src/config.py
git commit -m "fix(config): résolution du conflit timeout à 5000ms"
git branch -d feature/timeout-long
git log --oneline --graph --decorate --all
```

**Résultat attendu :** CONFLICT résolu proprement, plus aucune balise dans src/config.py, commit de fusion visible dans git log.

## Étape 6 — Maîtriser .gitignore (Python) et corriger une fuite de .env (git rm --cached)

**Objectif :** Vivre le piège n°1 des débutants : commiter .env par erreur, constater que .gitignore seul ne suffit pas, et le retirer de Git sans le supprimer du disque.

```bash
# Simulation de l'erreur classique
echo "DB_PASSWORD=super_secret_local" > .env
git add .env
git commit -m "wip: ajout accidentel de .env"

# Création d'un .gitignore Python propre (mais Git suit encore .env !)
# Ouvrir .gitignore avec nano :
nano .gitignore
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
.env
.venv/
__pycache__/
*.pyc
.pytest_cache/
.coverage
*.log

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git ls-files .env

# Réparation propre : retirer de l'Index Git sans supprimer le fichier physique
git rm --cached .env
git add .gitignore
git commit -m "chore: retrait de .env du suivi Git et ajout .gitignore Python"

# Double vérification :
ls -la .env
git ls-files .env
```

**Résultat attendu :** ls -la .env montre que le fichier existe toujours sur Ubuntu, mais git ls-files .env ne renvoie plus rien (ignoré par Git !).

## Étape 7 — Sauvetage Réel Anti-Panique : git stash, HEAD détaché & ressusciter un commit « effacé » avec git reflog

**Objectif :** Vivre le moment où l’on comprend vraiment Git : créer un commit, l’effacer brutalement avec git reset --hard HEAD~1 (constater qu’il a disparu de git log !), puis le ressusciter en 5 secondes grâce à la boîte noire git reflog.

```bash
# 1. Mettre un brouillon en cours de côté avec git stash
echo "# travail en cours" >> README.md
git stash push -m "brouillon readme"
git status
git stash pop
git restore README.md

# 2. Explorer le mode HEAD détaché sans paniquer, puis revenir sur main
FIRST_SHA=$(git rev-list --max-parents=0 HEAD)
git checkout "$FIRST_SHA"
git status
git switch main

# 3. TEST GRANDEUR NATURE : créer un commit, puis faire la fameuse erreur "git reset --hard" !
echo "VIP_DISCOUNT = 0.25" >> src/config.py
git add src/config.py
git commit -m "feat(vip): 4 heures de travail sur la remise VIP"
LOST_SHA=$(git rev-parse --short HEAD)

# OUPS ! Un mauvais copier-coller écrase le commit : il disparaît de git log !
git reset --hard HEAD~1
git log --oneline -n 3

# 4. SAUVETAGE MIRACLE : ouvrir la boîte noire reflog et ressusciter le commit "perdu" !
git reflog -n 5
git reset --hard "$LOST_SHA"
tail -n 2 src/config.py

# 5. Remettre proprement le dépôt dans son état initial pour l'Étape 8 :
git reset --hard HEAD~1
```

**Résultat attendu :** Vous voyez votre commit disparaître complètement de git log après reset --hard HEAD~1, puis réapparaître intact grâce à git reflog !

## Étape 8 — Installer un vrai Hook de sécurité .git/hooks/pre-commit

**Objectif :** Automatiser le blocage local des balises de conflit oubliées et des secrets écrits en dur avant même la création du commit.

```bash
# Ouvrir .git/hooks/pre-commit avec nano :
nano .git/hooks/pre-commit
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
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

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x .git/hooks/pre-commit

# Test réel : tenter de commiter un secret -> le hook doit refuser !
echo 'API_SECRET = "sk_live_123456"' >> src/config.py
git add src/config.py
git commit -m "test: secret interdit" || echo "Parfait : le hook a bloqué le commit !"

# Nettoyage du test
git restore --staged src/config.py
git restore src/config.py
```

**Résultat attendu :** [BLOQUÉ] Secret codé en dur détecté dans src/ ! — Git refuse d’enregistrer le commit.

## Étape 9 — (Collaboratif en ligne — GitHub requis ici) Dépôt Partagé, Protection main, Request Changes & Approbation

**Objectif :** Pourquoi GitHub ici ? Pour pratiquer de vraies Pull Requests, revues de code et conflits entre deux stagiaires sur deux machines différentes (en banque ou réseau privé, le même workflow tourne sur GitLab CE, Gitea ou Bitbucket Server auto-hébergé).

```bash
# ==============================================================================
# PARTIE A — CHEF DE PROJET / FORMATEUR (sur github.com, 1 seule fois)
# ==============================================================================
# IMPORTANT : Même en mode PUBLIC, main N'EST PAS protégée automatiquement par défaut !
# 1. Créer le dépôt partagé : "+" (haut droite) -> New repository
#    - Repository name : pulse-order-team
#    - Visibilité : PUBLIC (obligatoire sur un compte GitHub Gratuit uniquement pour DÉBLOQUER le menu
#      de protection ci-dessous — sur un dépôt Privé gratuit, ce menu est grisé/payant)
#    - Cocher : [x] Add a README file  -> Cliquer : Create repository
#
# 2. Ajouter le fichier de configuration partagé team-config.py sur main :
#    - Cliquer : Add file -> Create new file -> Nom : team-config.py
#    - Contenu :
#        REQUEST_TIMEOUT_MS = 5000
#        MAX_RETRIES = 3
#    - Cliquer : Commit changes... -> Commit directly to the main branch
#
# 3. Inviter chaque développeur / étudiant :
#    - Settings -> Collaborators -> Add people -> saisir son pseudo GitHub
#    - Chaque étudiant clique sur la cloche GitHub (ou son email) -> "Accept invitation"
#
# 4. Verrouiller la branche main (2 menus possibles selon votre interface GitHub) :
#    - Option A (Interface moderne recommandée) : Settings -> Rules -> Rulesets -> New ruleset
#      -> New branch ruleset -> Enforcement status : Active -> Target branches : Add default branch
#      -> [x] Require a pull request before merging (Required approvals : 1) -> Create
#    - Option B (Menu classique) : Settings -> Branches -> Add classic branch protection rule
#      -> Branch name pattern : main
#      -> [x] Require a pull request before merging -> [x] Require approvals (1)
#      -> [x] Do not allow bypassing the above settings -> Create

# ==============================================================================
# PARTIE B — CHAQUE DÉVELOPPEUR / ÉTUDIANT (sur sa VM Ubuntu)
# ==============================================================================
# 1. Cloner le dépôt partagé (remplacez FORMATEUR par le pseudo GitHub du formateur)
#    IMPORTANT : On fait git clone (JAMAIS git init sur un projet d'équipe !)
cd ~/bootcamp-cicd
git clone git@github.com:FORMATEUR/pulse-order-team.git
# (Si vous utilisez HTTPS + Token PAT : git clone https://github.com/FORMATEUR/pulse-order-team.git)
cd pulse-order-team
git status

# 2. Prouver que le push direct sur main est REFUSÉ par GitHub :
echo "# essai interdit" >> README.md
git add README.md
git commit -m "test: push direct sur main"
git push origin main || echo "OK : GitHub affiche 'protected branch hook declined' !"

# Annuler ce commit local de test pour remettre main propre :
git reset --hard origin/main

# 3. Créer VOTRE branche nominative (remplacez 'prenom' par votre vrai prénom) :
git switch -c feature/prenom-profil
mkdir -p contributions
echo "Nom : PRENOM" > contributions/prenom.txt
git add contributions/prenom.txt
git commit -m "feat(team): ajout de la fiche de prenom"

# 4. Pousser VOTRE branche vers le dépôt partagé (ça, c'est autorisé !) :
git push -u origin feature/prenom-profil
```

> **Note :** PARTIE C — OUVERTURE & RELECTURE DE LA PULL REQUEST (sur GitHub) : 1) L’étudiant ouvre le repo -> clique sur le bandeau jaune "Compare & pull request" -> vérifie "base: main <- compare: feature/prenom-profil" -> à droite dans "Reviewers", sélectionne le Formateur -> clique "Create pull request". 2) Le Formateur ouvre la PR -> onglet "Files changed" -> clique sur le "+" bleu de la ligne 1 -> écrit "Ajoute ton rôle DevOps sur la ligne 2 STP" -> "Start a review" -> "Finish your review" -> coche "Request changes" -> "Submit review" (le bouton Merge est BLOQUÉ en rouge !). 3) L’étudiant applique la correction ci-dessous sur sa VM Ubuntu (SANS recréer de 2e PR) :

```bash
# ==============================================================================
# PARTIE D — CORRECTION SUITE AU "REQUEST CHANGES" (Développeur sur VM Ubuntu)
# ==============================================================================
# Vérifier qu'on est bien toujours sur sa branche feature (PAS sur main !) :
git branch --show-current

# Ajouter la ligne demandée par le Chef de Projet, commiter et pousser sur la MÊME branche :
echo "Rôle : Ingénieur DevOps Junior" >> contributions/prenom.txt
git add contributions/prenom.txt
git commit -m "fix(team): ajout du rôle DevOps suite à la code review"
git push origin feature/prenom-profil

# ==============================================================================
# PARTIE E — APPROBATION PAR LE CHEF DE PROJET (sur GitHub)
# ==============================================================================
# 1. Le Formateur recharge la PR -> onglet "Files changed" -> vérifie la ligne 2.
# 2. Clique "Review changes" (bouton vert en haut à droite) -> coche "Approve" -> "Submit review".
# 3. Retourne sur l'onglet "Conversation" -> le bouton "Squash and merge" est maintenant VERT !
# 4. Clique "Squash and merge" -> "Confirm squash and merge" -> "Delete branch".

# ==============================================================================
# PARTIE F — SYNCHRONISATION LOCALE (Tous les développeurs sur VM Ubuntu)
# ==============================================================================
git switch main
git pull --rebase origin main
git branch -d feature/prenom-profil

# Vérifier que les fichiers de TOUTE la classe apparaissent maintenant sur votre VM :
ls -la contributions/
git log --oneline --graph -n 10
```

**Résultat attendu :** Le push direct sur main est rejeté, le cycle Request Changes -> Fix -> Approve -> Squash & Merge fonctionne sans accroc, et git pull rassemble les fichiers de toute l’équipe.

## Étape 10 — Conflit Réel sur Pull Request : Pas-à-Pas Complet entre Dev A, Dev B et le Chef de Projet

**Objectif :** Reproduire exactement un vrai conflit de production : Dev A et Dev B modifient la même ligne de team-config.py sur le dépôt partagé, le Chef de Projet fusionne Dev A en premier, la PR de Dev B passe en conflit sur GitHub, et Dev B résout le conflit ligne par ligne sans rien deviner.

```bash
# ==============================================================================
# PARTIE A — PRÉPARATION (Dev A et Dev B synchronisent leur main)
# ==============================================================================
cd ~/bootcamp-cicd/pulse-order-team
git switch main
git pull origin main
cat team-config.py
# Doit afficher :
# REQUEST_TIMEOUT_MS = 5000
# MAX_RETRIES = 3

# ==============================================================================
# PARTIE B — DEV A (sur VM Ubuntu 1) : modifie ligne 1 -> 2500 et ouvre PR #1
# ==============================================================================
git switch -c feature/devA-timeout
# Ouvrir team-config.py avec nano :
nano team-config.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
REQUEST_TIMEOUT_MS = 2500
MAX_RETRIES = 3
# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git diff team-config.py
git add team-config.py
git commit -m "perf(config): réduction du timeout à 2500ms (Dev A)"
git push -u origin feature/devA-timeout

# ==============================================================================
# PARTIE C — DEV B (en même temps sur VM Ubuntu 2) : modifie ligne 1 -> 8000 et ouvre PR #2
# ==============================================================================
git switch -c feature/devB-timeout
# Ouvrir team-config.py avec nano :
nano team-config.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
REQUEST_TIMEOUT_MS = 8000
MAX_RETRIES = 3
# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git diff team-config.py
git add team-config.py
git commit -m "feat(config): augmentation du timeout à 8000ms (Dev B)"
git push -u origin feature/devB-timeout
```

> **Note :** PARTIE D — DÉCLENCHEMENT DU CONFLIT SUR GITHUB : 1) Dev A ouvre sa PR #1 (feature/devA-timeout -> main) et Dev B ouvre sa PR #2 (feature/devB-timeout -> main). Les DEUX PR affichent d’abord "Able to merge" (vert). 2) Le Chef de Projet ouvre PR #1 (Dev A) -> "Files changed" -> "Approve" -> "Squash and merge". 3) Maintenant, rafraîchissez PR #2 (Dev B) : GitHub bloque le bouton Merge et affiche en rouge "This branch has conflicts that must be resolved — Conflicting files: team-config.py" ! Dev B lance alors la résolution exacte ci-dessous :

```bash
# ==============================================================================
# PARTIE E — RÉSOLUTION PAS-À-PAS PAR DEV B (sur VM Ubuntu 2)
# ==============================================================================
# 1. Récupérer l'état à jour de origin/main et tenter de le fusionner dans la branche de Dev B :
git fetch origin
git switch feature/devB-timeout
git merge origin/main
# SORTIE ATTENDUE :
#   Auto-merging team-config.py
#   CONFLICT (content): Merge conflict in team-config.py
#   Automatic merge failed; fix conflicts and then commit the result.

# 2. Inspecter les fichiers en conflit et voir les 3 balises insérées par Git :
git status -s
cat team-config.py
# VOUS VERREZ EXACTEMENT CECI :
#   <<<<<<< HEAD
#   REQUEST_TIMEOUT_MS = 8000
#   =======
#   REQUEST_TIMEOUT_MS = 2500
#   >>>>>>> origin/main
#   MAX_RETRIES = 3

# 3. Après discussion avec Dev A et le Chef de Projet, on décide de garder 5000ms.
#    Option 1 (éditeur nano) : nano team-config.py -> supprimer les 3 lignes <<<<<<<, =======, >>>>>>>
#    puis Ctrl+O (Enregistrer), Entrée, Ctrl+X (Quitter).
#    Option 2 (remplacement propre garanti sans aucune balise résiduelle) :
# Ouvrir team-config.py avec nano :
nano team-config.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
REQUEST_TIMEOUT_MS = 5000
MAX_RETRIES = 3

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 4. Vérifier qu'AUCUNE balise de conflit ne subsiste (la commande ne doit rien afficher !) :
grep -rnE '^(<<<<<<<|=======|>>>>>>>)' team-config.py || echo "PROPRE : 0 balise restante !"
cat team-config.py

# 5. Marquer le conflit comme résolu (git add), commiter et pousser sur la branche de la PR :
git add team-config.py
git status
git commit -m "fix(config): résolution du conflit timeout avec origin/main (valeur retenue : 5000ms)"
git push origin feature/devB-timeout

# ==============================================================================
# PARTIE F — VALIDATION FINALE SUR GITHUB & SYNCHRO DE TOUTE L'ÉQUIPE
# ==============================================================================
# 1. Sur GitHub, PR #2 (Dev B) repasse immédiatement au VERT ("This branch has no conflicts").
# 2. Le Chef de Projet relit le diff final (5000ms) -> "Approve" -> "Squash and merge" -> "Delete branch".
# 3. Dev A et Dev B synchronisent tous les deux leur VM Ubuntu :
git switch main
git pull --rebase origin main
cat team-config.py
```

**Résultat attendu :** PR #2 passe de "This branch has conflicts" (rouge) à "No conflicts" (vert) dès le git push, est approuvée puis fusionnée, et team-config.py vaut 5000ms chez tout le monde.

## Étape 11 — (Cap On-Premise Souverain) Lancer Gitea en binaire natif sur Ubuntu (:3000, zéro Docker requis !)

**Objectif :** Déployer votre propre forge Git privée (Pull Requests + Protection main 100 % hors-ligne, ~150 Mo RAM) avec un simple exécutable Linux, avant même de voir Docker au Jour 3 !

```bash
# 1. Télécharger l'exécutable unique Gitea pour Linux x86_64 et le rendre exécutable
mkdir -p ~/gitea && cd ~/gitea
curl -fsSL -o gitea https://dl.gitea.com/gitea/1.22.6/gitea-1.22.6-linux-amd64
chmod +x gitea

# 2. Démarrer Gitea en arrière-plan sur le port 3000 et vérifier qu'il répond :
nohup ./gitea web --port 3000 > ~/gitea/gitea.log 2>&1 &
sleep 3
curl -fsS -I http://127.0.0.1:3000 | head -n 5
```

> **Note :** Ouvrez http://127.0.0.1:3000 pour initialiser Gitea (SQLite3 par défaut, zéro base externe requise), créez le dépôt pulse-order et poussez avec git push http://127.0.0.1:3000/admin/pulse-order.git main ! (Une fois Docker maîtrisé au Jour 3, retrouvez l’atelier complet 3h00 avec Webhooks Jenkins dans Addendum -> 5. Stack On-Premise -> 1. Gitea.)

**Résultat attendu :** HTTP/1.1 200 OK : vous disposez dès le Jour 1 de votre propre GitHub 100 % privé sur votre VM Ubuntu, sans Docker !

## Checklist de Validation de Fin de Journée

- [ ] Git, Python 3 et open-vm-tools-desktop installés sur ma VM Ubuntu 24.04.
- [ ] Clé SSH Ed25519 ou Token HTTPS (PAT) configuré et identité Git définie.
- [ ] Dépôt Python pulse-order initialisé, commité et relié à origin (bare local ou forge).
- [ ] Branche feature créée, fusionnée (--no-ff) et taggée v0.1.0.
- [ ] Conflit réel provoqué sur src/config.py, nettoyé dans nano et résolu proprement.
- [ ] Fichier .env retiré de Git via git rm --cached tout en restant sur disque.
- [ ] Hook .git/hooks/pre-commit actif et testé contre une fuite de secret.
- [ ] Atelier collectif sur dépôt partagé réussi : git clone -> branche -> PR approuvée -> git pull.
- [ ] Conflit réel sur Pull Request entre 2 développeurs résolu via git fetch + git merge origin/main + git push.
- [ ] (On-Premise) Compréhension et lancement de Gitea comme alternative 100 % souveraine à GitHub.
