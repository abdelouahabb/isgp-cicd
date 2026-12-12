# TP Jour 1 : De Zéro à Héros Git sur VM Ubuntu 24.04 LTS (100 % des Commandes en Pratique)

> **Environnement :** Ubuntu 24.04 LTS · VMware Workstation · Git + Git LFS + gh + Python

Exécutez les Étapes 0 à 14 dans l’ordre sur une machine virtuelle Ubuntu vierge pour pratiquer en vrai 100 % des commandes vues en cours (config 3 niveaux, entrailles .git/objects, rebase, cherry-pick, squash + Feature Flag, blame, bisect, revert, filter-repo, reflog, fsck, .gitattributes, Git LFS et distinction git vs gh). Stratégie Offline-First : les Étapes 0 à 11 et l’Étape 14 (Gitea :3000) tournent 100 % en local sans compte cloud ; les Étapes 12–13 utilisent GitHub (+ gh CLI) pour les Pull Requests et conflits réels à plusieurs développeurs.

## Prérequis

- VMware Workstation avec une VM Ubuntu 24.04 LTS fraîchement installée (2 vCPU, 4 Go RAM, 30 Go disque).
- Carte réseau VMware réglée en mode NAT (pour apt lors de l’installation initiale et les Étapes 12–13 collaboratives).
- Offline-First (Étapes 0 à 11 & 14) : zéro compte cloud requis — vous créez votre propre serveur Git local (git init --bare) et Gitea.
- Pour les Étapes 12 et 13 uniquement (Pull Request, gh CLI & conflit à 2 développeurs) : un compte GitHub gratuit (équivalent en entreprise : GitLab CE + glab ou Gitea + tea).

## Étape 0 — Mettre à jour Ubuntu 24.04 LTS et installer Git, Git LFS, git-filter-repo, gh (GitHub CLI) & Python 3

**Objectif :** Installer sur une VM Ubuntu vierge l’intégralité des binaires du Jour 1 : git (moteur universel), ses extensions professionnelles (git-lfs pour gros binaires, git-filter-repo pour purger un secret de l’historique), gh (client API spécifique à GitHub.com, distinct de git !), Python 3.12 et open-vm-tools-desktop.

```bash
# 1. Rafraîchir l'index APT officiel Ubuntu 24.04 LTS et appliquer les correctifs sécurité :
#    (-y = --yes : répond automatiquement "Oui" aux demandes de confirmation d'APT)
sudo apt update && sudo apt upgrade -y

# 2. Installer la boîte à outils complète du Jour 1 :
#    - git                   : moteur universel de contrôle de version distribué (100 % hors-ligne)
#    - git-lfs               : gestionnaire de gros fichiers binaires (pointeurs légers 130 octets)
#    - git-filter-repo       : réécriture médico-légale d'historique (purge d'un secret .env poussé)
#    - python3 / venv / pip  : exécution Python 3.12 (tests automatisés git bisect & Feature Flags)
#    - curl / wget / jq / tree / nano / open-vm-tools-desktop : utilitaires CLI & presse-papiers VMware
sudo apt install -y git git-lfs git-filter-repo python3 python3-venv python3-pip curl wget jq gnupg ca-certificates tree nano open-vm-tools-desktop

# 3. Installer gh (GitHub CLI officiel) — binaire SÉPARÉ de git (pilote uniquement l'API web de GitHub.com) :
#    - mkdir -p -m 755 : crée le dossier (-p = parents inclus, sans erreur s'il existe) avec permissions rwxr-xr-x (-m 755)
#    - curl -fsSL      : -f (échoue si erreur HTTP 404/500), -sS (silencieux sauf erreur), -L (suit les redirections HTTPS)
#    - dpkg --print-architecture : détecte automatiquement l'architecture CPU (amd64 ou arm64)
if ! command -v gh >/dev/null 2>&1; then
  sudo mkdir -p -m 755 /etc/apt/keyrings
  curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg >/dev/null
  sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list >/dev/null
  sudo apt update && sudo apt install -y gh
fi

# 4. Vérifier chaque binaire installé (head -n 1 affiche uniquement la 1re ligne ; notez bien : "git" != "gh", et "hg" = Mercurial !) :
git --version && git lfs version && git filter-repo --version && gh --version | head -n 1 && python3 --version
```

> **Note :** 3 réflexes vitaux de survie terminal pour tout le TP : (1) Si une commande Git affiche ":" ou "(END)" tout en bas de l’écran (liseuse less), le terminal n’est PAS bloqué : appuyez simplement sur la touche q pour quitter ! (2) Dans l’éditeur nano : Ctrl+O puis Entrée pour enregistrer, Ctrl+X pour quitter. (3) Ne tapez jamais les chevrons < > autour d’un exemple (<branche> devient feature/promo).

**Résultat attendu :** git version 2.43.x, git-lfs/3.x, git-filter-repo, gh version 2.x et Python 3.12.x. Si le copier-coller VMware ne s’active pas immédiatement, redémarrez une fois la VM (sudo reboot).

## Étape 1 — Configurer Git de A à Z (git config : 9 valeurs par défaut, inspection --show-origin/--show-scope & SSH/PAT)

**Objectif :** Remplacer les valeurs d’usine piégeuses de Git dans ~/.gitconfig (--global), inspecter la hiérarchie de configuration (--list --show-origin --show-scope, --get) et préparer une clé SSH Ed25519 ou le cache mémoire HTTPS.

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
git config --global core.longpaths true                     # Utile en équipe mixte Windows/NTFS (> 260 caractères)

# 2. Inspecter TOUTES les clés actives + leur portée (system/global/local) + le fichier exact sur disque :
git config --list --show-origin --show-scope
git config --get user.name
git config --get init.defaultBranch
cat ~/.gitconfig
# (Astuce : "git config --global --edit" ouvre directement ~/.gitconfig dans nano)

# --- OPTIONNEL (pour les Étapes 12–13 sur GitHub ou une forge GitLab/Gitea distante) ---
# MÉTHODE A : CLÉ SSH Ed25519 (recommandée, port 22)
#   -t ed25519 : algorithme moderne Ed25519  |  -C "..." : commentaire au bout de la clé .pub
#   -f <chemin>: fichier clé à créer         |  -N ""    : passphrase vide en TP (mettre une phrase en prod !)
#   chmod 600  : lecture/écriture propriétaire seul (rw-------), exigé par OpenSSH
#   ssh-agent -s : génère les variables shell de l'agent mémoire évaluées par eval
ssh-keygen -t ed25519 -C "votre.email@exemple.com" -f ~/.ssh/id_ed25519 -N ""
chmod 600 ~/.ssh/id_ed25519
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub

# MÉTHODE B : HTTPS + Token PAT (port 443) -> cache en RAM 1h (JAMAIS "store" qui écrit en clair sur disque !)
git config --global credential.helper 'cache --timeout=3600'
```

**Résultat attendu :** git config --list --show-origin --show-scope affiche chaque clé précédée de "global file:/home/.../.gitconfig".

## Étape 2 — Initialiser PulseOrder (git init -b main), tester --local/--unset, pratiquer add -p / mv / --amend et ouvrir .git/objects/

**Objectif :** Prouver la priorité --local > --global, manipuler les 4 Zones en mode ingénieur conscient (status -s, diff, add -p, diff --staged, mv, commit --amend, show) et inspecter les vrais objets internes Commit -> Tree -> Blob + Packfiles (cat-file, count-objects, gc).

```bash
# 1. Initialiser le dépôt explicitement sur la branche "main" :
#    - mkdir -p       : crée toute l'arborescence de dossiers parents d'un coup
#    - git init -b    : -b (--initial-branch) nomme immédiatement la branche initiale "main"
mkdir -p ~/bootcamp-cicd/pulse-order/src
cd ~/bootcamp-cicd/pulse-order
git init -b main

# 2. TEST EN DIRECT DES 3 NIVEAUX DE PRIORITÉ (--local écrase --global dans ce seul dossier !) :
git config --local user.email "prenom.nom@banque-interne.local"
git config --show-origin --show-scope user.email
# -> Affiche : local   file:.git/config   user.email=prenom.nom@banque-interne.local
git config --get user.email
# Supprimer la surcharge locale (--unset) pour revenir proprement à l'email --global :
git config --local --unset user.email
git config --show-origin --show-scope user.email

# 3. Créer README.md et un fichier mal nommé src/Config.py (avec C majuscule) :
#    (Note Linux : printf '...\n' > fichier crée directement un fichier propre de plusieurs lignes sans ouvrir nano)
printf '# PulseOrder — Projet Bootcamp DevOps & CI/CD (Python + Tornado)
Service web construit et déployé du Jour 1 au Jour 5.
' > README.md
printf 'SERVICE_NAME = "pulse-order"
REQUEST_TIMEOUT_MS = 5000
DEFAULT_TAX_RATE = 0.08
' > src/Config.py

# git status -s (-s = --short) affiche ?? pour "Untracked" (fichier neuf non suivi par Git) :
git status -s
git add README.md src/Config.py
git diff --staged
git commit -m "chore: initialisation brute de PulseOrder"

# 4. Renommer proprement dans Git avec "git mv" (vital en environnement Linux ext4 / Windows NTFS) :
git mv src/Config.py src/config.py
git status -s

# 5. Ajouter une constante, tester la revue avant commit (diff / add -p) et corriger le dernier commit (--amend) :
echo "MAX_RETRIES = 3" >> src/config.py
git diff src/config.py
# En interactif, "git add -p src/config.py" permet de choisir bloc par bloc (y = oui, n = non).
# Préparons la modification et intégrons-la au commit précédent SANS créer un 2e commit "oups" :
#   --amend : remplace le dernier commit local  |  -m : nouveau message  |  --stat : résumé fichiers/lignes modifiés
git add src/config.py
git commit --amend -m "chore: initialisation propre du projet PulseOrder Python"
git show --stat HEAD

# 6. OUVRIR LE CAPOT DE .git/ : observer la chaîne HEAD -> Branche (41 octets) -> Commit -> Tree -> Blob !
#    - ls -la      : -l (liste détaillée permissions/tailles) + -a (affiche les fichiers cachés commençant par ".")
#    - cat-file -t : affiche le TYPE de l'objet  |  cat-file -p : "pretty-print" (décompresse zlib et affiche le texte)
ls -la .git/
cat .git/HEAD                        # -> ref: refs/heads/main
cat .git/refs/heads/main             # -> le hash SHA de 40 caractères (+ retour ligne = 41 octets !)
git cat-file -t HEAD                 # -> commit
git cat-file -p HEAD                 # -> contenu brut de l'objet Commit (tree, author, message)
git cat-file -p HEAD^{tree}          # -> HEAD^{tree} cible l'objet Tree racine (permissions 100644 + Blobs)
git cat-file -p HEAD:src/config.py   # -> HEAD:chemin lit directement le Blob src/config.py dans le commit HEAD !

# 7. Comparer les objets libres ("loose objects") avant et après compression en Packfile (git gc) :
#    - count-objects -vH : -v (--verbose, détail loose vs pack) + -H (tailles lisibles KiB / MiB)
#    - gc --aggressive   : recalcule les deltas binaires optimaux pour compacter au maximum .git/objects/pack/
git count-objects -vH
git gc --aggressive
git count-objects -vH
ls -la .git/objects/pack/
```

**Résultat attendu :** Vous voyez --local primer sur --global, git mv + commit --amend produire un seul commit propre, git cat-file décompresser Commit/Tree/Blob, et git gc créer le fichier .pack.

## Étape 3 — Serveur Git origin Offline-First (init --bare), Verrouillage serveur, fetch --prune, set-url & Shallow Clone CI (--depth 1)

**Objectif :** Créer votre propre serveur Git bare local sur Ubuntu, tester la mise à jour d’URL (remote set-url), le rituel conscient fetch --prune, le clone superficiel ultra-rapide des pipelines CI (clone --depth 1) et le verrou serveur anti-force-push.

```bash
# 1. Créer le serveur Git "--bare" (« nu ») 100 % local :
#    POURQUOI --bare ? Un serveur central n'a pas de dossier src/ modifiable (seulement la base Git pure),
#    car Git interdit par sécurité de faire "git push" vers un dossier où quelqu'un édite des fichiers !
mkdir -p ~/serveur-git
git init --bare ~/serveur-git/pulse-order.git
ls -la ~/serveur-git/pulse-order.git   # Observez : HEAD, config, objects, refs directement à la racine (pas de src/) !

# Relier notre projet au serveur sous le surnom "origin" et pousser main (-u = --set-upstream : mémorise le lien) :
git remote add origin ~/serveur-git/pulse-order.git
git push -u origin main
git remote -v

# 2. Savoir modifier l'URL du serveur distant sans jamais recloner (git remote set-url) :
git remote set-url origin "$HOME/serveur-git/pulse-order.git"
git remote -v

# 3. Le rituel conscient de synchronisation (notez : "origin" sans slash pour fetch réseau, "origin/main" avec slash pour le signet local !) :
git fetch origin --prune
git log HEAD..origin/main --oneline

# 4. Tester la protection serveur d'un dépôt bare contre les réécritures sauvages (receive.denyNonFastForwards) :
#    (--git-dir cible directement la base Git du serveur bare sans avoir besoin de faire "cd" dedans)
git --git-dir="$HOME/serveur-git/pulse-order.git" config receive.denyNonFastForwards true
git --git-dir="$HOME/serveur-git/pulse-order.git" config --get receive.denyNonFastForwards
# (Nous remettons false temporairement uniquement sur ce bac à sable local pour pratiquer --force-with-lease à l'Étape 5)
git --git-dir="$HOME/serveur-git/pulse-order.git" config receive.denyNonFastForwards false

# 5. Comparer un clone complet vs un "Shallow Clone" CI/CD :
#    - --depth 1 : télécharge UNIQUEMENT le dernier commit (sans les années d'historique -> 10x plus rapide en CI)
#    - git -C <dossier> : -C (majuscule) exécute Git dans <dossier> sans quitter votre répertoire courant !
#    - rm -rf : supprime récursivement (-r) et sans confirmation (-f) ce dossier temporaire de test
git clone --depth 1 "$HOME/serveur-git/pulse-order.git" /tmp/pulse-shallow-ci
git -C /tmp/pulse-shallow-ci log --oneline
rm -rf /tmp/pulse-shallow-ci
```

**Résultat attendu :** origin est relié et suivi (origin/main), git fetch --prune réussit, et le clone --depth 1 ne télécharge qu’un seul snapshot.

## Étape 4 — Branches, Comparaison (branch -a, diff A..B), Fusion (--no-ff), Tag annoté v0.1.0 (git show) & Purge distante

**Objectif :** Créer une branche isolée, inspecter les différences inter-branches avant fusion, fusionner avec trace explicite (--no-ff), sceller le tag annoté v0.1.0, l’inspecter avec git show et nettoyer la branche locale ET distante.

```bash
# 1. Créer et basculer sur la branche feature/promo-codes (-c = --create : crée ET bascule en 1 commande) :
git switch -c feature/promo-codes
echo 'PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}' >> src/config.py

git diff
git add src/config.py
git commit -m "feat(config): ajout des codes promo BOOTCAMP10 et DEVOPS20"
git push -u origin feature/promo-codes

# 2. Lister toutes les branches locales + distantes (-a = --all) et comparer :
#    - 2 points (main..feature)  = diff brut entre les deux sommets
#    - 3 points (main...feature) = diff EXACT d'une Pull Request (depuis l'ancêtre commun merge-base !)
git branch -a
git diff main..feature/promo-codes
git diff main...feature/promo-codes

# 3. Retour sur main, fusion explicite (--no-ff = interdit le Fast-Forward pour garder l'arc de fusion visible)
#    et création du Tag annoté immuable v0.1.0 (-a = --annotated objet complet ; --tags = pousse aussi les tags) :
git switch main
git merge --no-ff feature/promo-codes -m "Merge branch 'feature/promo-codes' into main"
git tag -a v0.1.0 -m "Première version validée avec codes promo"
git show v0.1.0
git push origin main --tags

# 4. Vérifier les branches déjà intégrées (--merged), supprimer en local (-d = suppression sûre si fusionnée)
#    ET sur le serveur distant (--delete), puis visualiser l'arbre complet :
#    (--oneline = 1 ligne/commit | --graph = rails ASCII | --decorate = badges branches/tags | --all = toutes branches)
git branch --merged main
git branch -d feature/promo-codes
git push origin --delete feature/promo-codes
git log --oneline --graph --decorate --all
```

**Résultat attendu :** git show v0.1.0 affiche les métadonnées du tag annoté + le diff, et la branche terminée est nettoyée localement et sur origin.

## Étape 5 — Stratégies Avancées : git rebase + --force-with-lease, git cherry-pick d’urgence & Trunk-Based (merge --squash + Feature Flag)

**Objectif :** Pratiquer les 3 techniques quotidiennes d’une équipe DevOps Senior : réaligner une branche personnelle avec git rebase + --force-with-lease, extraire chirurgicalement un seul correctif avec git cherry-pick, et livrer en Trunk-Based avec git merge --squash sous Feature Flag Python.

```bash
# ==============================================================================
# 1. REBASE D'UNE BRANCHE SOLO + PUSH SÉCURISÉ (--force-with-lease)
# ==============================================================================
git switch -c feature/vip-solo
echo "VIP_MIN_CART_EUR = 200" >> src/config.py
git add src/config.py
git commit -m "feat(vip): seuil panier VIP à 200 EUR"
git push -u origin feature/vip-solo

# Pendant ce temps, main avance d'un commit sur README.md :
git switch main
echo "Version courante : v0.1.0" >> README.md
git add README.md
git commit -m "docs: mention de la version v0.1.0 dans README"
git push origin main

# Réaligner notre branche PERSONNELLE tout au bout du nouveau main (historique linéaire !) :
git switch feature/vip-solo
git rebase main
# Comme le SHA de notre branche solo a changé après rebase, on pousse avec le filet de sécurité :
git push --force-with-lease origin feature/vip-solo

# Intégrer dans main (Fast-Forward propre) et nettoyer :
git switch main
git merge feature/vip-solo
git branch -d feature/vip-solo
git push origin --delete feature/vip-solo

# ==============================================================================
# 2. URGENCE EN PROD : EXTRAIRE UN SEUL COMMIT AVEC "git cherry-pick"
# ==============================================================================
git switch -c feature/chantier-v2
# Commit 1 : un correctif urgent et prêt pour la prod
echo "MAX_TAX_RATE = 0.25" >> src/config.py
git add src/config.py
git commit -m "fix(tax): plafond légal MAX_TAX_RATE à 25%"
# rev-parse --short HEAD extrait le code SHA court (7 caractères) de ce commit précis :
HOTFIX_SHA=$(git rev-parse --short HEAD)

# Commit 2 : un chantier expérimental PAS DU TOUT prêt à livrer
echo "EXPERIMENTAL_CHECKOUT_V2 = True" >> src/config.py
git add src/config.py
git commit -m "wip: chantier v2 instable (ne pas livrer !)"

# Revenir sur main et picorer UNIQUEMENT le commit du correctif ($HOTFIX_SHA) !
# (tail -n 3 affiche les 3 dernières lignes ; branch -D majuscule force la suppression de la branche non fusionnée)
git switch main
git cherry-pick "$HOTFIX_SHA"
tail -n 3 src/config.py
# -> MAX_TAX_RATE = 0.25 est bien présent, SANS EXPERIMENTAL_CHECKOUT_V2 !
git branch -D feature/chantier-v2

# ==============================================================================
# 3. TRUNK-BASED DEVELOPMENT : BRANCHE COURTE + FEATURE FLAG + "git merge --squash"
# ==============================================================================
git switch -c feat/flag-vip-tier2
echo "import os" >> src/config.py
git add src/config.py && git commit -m "wip: import os"
echo 'FEATURE_VIP_TIER2 = os.getenv("FEATURE_VIP_TIER2", "false").lower() == "true"' >> src/config.py
git add src/config.py && git commit -m "wip: ajout interrupteur FEATURE_VIP_TIER2 (OFF par défaut)"

# Vérifier avec python3 -c (-c = exécuter une commande Python en ligne) le comportement OFF puis ON :
python3 -c "import sys; sys.path.insert(0, 'src'); import config; print('Flag par défaut (OFF) :', config.FEATURE_VIP_TIER2)"
FEATURE_VIP_TIER2=true python3 -c "import sys; sys.path.insert(0, 'src'); import config; print('Flag activé (ON)     :', config.FEATURE_VIP_TIER2)"

# Condenser les 2 petits commits "wip" dans le Staging pour n'en faire qu'UN SEUL commit atomique (--squash) :
git switch main
git merge --squash feat/flag-vip-tier2
git commit -m "feat(flags): ajout FEATURE_VIP_TIER2 sous Feature Flag (OFF par défaut)"
git branch -D feat/flag-vip-tier2
git push origin main
git log --oneline -n 6
```

**Résultat attendu :** git rebase + --force-with-lease réaligne linéairement, cherry-pick isole le seul hotfix, et merge --squash condense les brouillons en un seul commit propre avec Feature Flag vérifié OFF/ON.

## Étape 6 — Conflit de Fusion Réel : Tester d’abord le Siège Éjectable (git merge --abort), puis Résoudre Proprement

**Objectif :** Dédramatiser les conflits : provoquer une collision sur REQUEST_TIMEOUT_MS, tester le bouton d’annulation d’urgence git merge --abort (retour à zéro en 0,1s), puis relancer la fusion et trancher proprement dans nano.

```bash
# 1. Branche feature qui passe le timeout à 8000ms :
#    (Note Linux : sed -i 's/ANCIEN/NOUVEAU/' remplace automatiquement le texte directement dans le fichier)
git switch -c feature/timeout-long
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 8000/' src/config.py
git add src/config.py
git commit -m "feat(config): augmentation du timeout à 8000ms"

# 2. Modification concurrente sur main (2500ms sur EXACTEMENT la même ligne) :
git switch main
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 2500/' src/config.py
git add src/config.py
git commit -m "perf(config): réduction du timeout à 2500ms"

# 3. Première tentative de fusion -> CONFLIT (statut UU = "Unmerged, both modified") :
#    (Note Bash : "|| true" permet simplement de copier-coller tout le bloc sans interrompre le terminal quand Git signale le conflit)
git merge feature/timeout-long || true
git status -s

# 4. TEST DU SIÈGE ÉJECTABLE D'URGENCE (git merge --abort ; pendant un rebase : git rebase --abort) :
git merge --abort
git status -s
# -> Vide ! Le dépôt est revenu instantanément à son état propre d'avant le merge !

# 5. Relancer maintenant la fusion pour résoudre le conflit pour de vrai :
git merge feature/timeout-long || true
cat src/config.py
```

> **Note :** Ouvrez maintenant le fichier avec : nano src/config.py — Supprimez les lignes <<<<<<< HEAD, ======= et >>>>>>> feature/timeout-long pour ne garder que : REQUEST_TIMEOUT_MS = 5000 puis enregistrez (Ctrl+O, Entrée, Ctrl+X) et exécutez la suite :

```bash
# Vérifier qu'aucune balise de conflit ne subsiste avant de valider :
# (grep -rnE : -r cherche récursivement, -n affiche le n° de ligne, -E active l'expression régulière A|B|C)
grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src/config.py || echo "[OK] 0 balise résiduelle"
git add src/config.py
git commit -m "fix(config): résolution du conflit timeout à 5000ms"
git branch -d feature/timeout-long
git push origin main
git log --oneline --graph --decorate -n 6
```

**Résultat attendu :** git merge --abort prouve qu’on peut toujours annuler sans risque, puis le conflit est résolu proprement à 5000ms.

## Étape 7 — Enquête Médico-Légale en Production : git blame -L, Recherche Dichotomique git bisect & Annulation Sûre git revert

**Objectif :** Simuler un bug sournois noyé au milieu de plusieurs commits poussés sur main : identifier l’auteur d’un bloc avec git blame -L, laisser git bisect run démasquer automatiquement le commit coupable, puis l’annuler sans casser l’historique partagé avec git revert.

```bash
# 1. Simuler 3 nouveaux commits poussés sur main (dont un bug caché au commit n°1 !) :
sed -i 's/DEFAULT_TAX_RATE = 0.08/DEFAULT_TAX_RATE = -0.08/' src/config.py
git add src/config.py && git commit -m "refactor(tax): ajustement paramètres fiscaux"

echo 'SUPPORT_EMAIL = "sre@pulse-order.local"' >> src/config.py
git add src/config.py && git commit -m "chore(config): ajout contact équipe SRE"

echo 'PAGINATION_LIMIT = 50' >> src/config.py
git add src/config.py && git commit -m "feat(api): limite de pagination par défaut à 50"
git push origin main

# 2. ENQUÊTE N°1 — Qui a touché aux 6 premières lignes de src/config.py (-L 1,6 = plage des lignes 1 à 6) ?
git blame -L 1,6 src/config.py

# 3. ENQUÊTE N°2 — Trouver automatiquement QUEL commit a cassé la règle (DEFAULT_TAX_RATE >= 0) depuis v0.1.0 :
#    Comment fonctionne "git bisect run" ? Git coupe l'historique en 2 et lance la commande Python sur chaque commit :
#    - Si Python renvoie le code Linux 0 (sys.exit(0)) -> Git marque le commit GOOD (sain)
#    - Si Python renvoie le code Linux 1 (sys.exit(1)) -> Git marque le commit BAD (buggé)
git bisect start
git bisect bad HEAD
git bisect good v0.1.0
git bisect run python3 -c "import sys; sys.path.insert(0, 'src'); import config; sys.exit(0 if config.DEFAULT_TAX_RATE >= 0 else 1)"

# $(...) capture le numéro SHA court du commit coupable dans la variable BAD_SHA, puis "bisect reset" ramène sur main :
BAD_SHA=$(git rev-parse --short refs/bisect/bad)
echo "Commit coupable démasqué par bisect : $BAD_SHA"
git bisect reset

# 4. RÉPARATION SÛRE SUR MAIN PARTAGÉ : "git revert" crée un commit inverse (--no-edit garde le message automatique sans ouvrir nano)
git revert "$BAD_SHA" --no-edit
git push origin main
python3 -c "import sys; sys.path.insert(0, 'src'); import config; print('DEFAULT_TAX_RATE réparé =', config.DEFAULT_TAX_RATE)"
git log --oneline -n 5
```

**Résultat attendu :** git blame affiche auteur/date/SHA ligne par ligne, git bisect run isole automatiquement "is the first bad commit", et git revert restaure DEFAULT_TAX_RATE = 0.08 proprement.

## Étape 8 — .gitignore, Fuite de .env (git rm --cached) & Purge Totale de l’Historique avec git filter-repo

**Objectif :** Comprendre les DEUX niveaux de remédiation d’un secret commité : (1) git rm --cached détache .env des prochains commits en le gardant sur disque, mais le laisse lisible dans le passé ; (2) git filter-repo l’expurge de 100 % des anciens commits.

```bash
# 1. Simulation de l'erreur classique : commiter un fichier .env par inadvertance
echo "DB_PASSWORD=super_secret_local" > .env
git add .env
git commit -m "wip: ajout accidentel de .env"

# 2. Créer un .gitignore Python complet (mais constater que Git suit TOUJOURS .env !) :
printf '.env
.venv/
__pycache__/
*.pyc
.pytest_cache/
.coverage
*.log
' > .gitignore
git ls-files .env

# 3. Niveau 1 : détacher .env de l'Index Git (--cached = retirer du suivi Git SANS supprimer le fichier du disque Ubuntu !)
git rm --cached .env
git add .gitignore
git commit -m "chore: retrait de .env du suivi Git et ajout .gitignore Python"
ls -la .env
git ls-files .env

# 4. PREUVE SÉCURITÉ CRITIQUE : "git log -S" (Pickaxe : cherche dans TOUS les anciens commits) prouve que le secret est encore là !
git log -S "super_secret_local" --oneline

# 5. Niveau 2 (Purge Médico-Légale Totale) : expurger .env de 100 % de l'historique avec git filter-repo
#    - --path .env      : cible le fichier .env
#    - --invert-paths   : VITAL ! Inverse le filtre ("garde tout le dépôt SAUF .env" ; sans lui, Git ne garderait QUE .env !)
#    - --force          : autorise la réécriture sur ce clone de travail local
git clone "$HOME/bootcamp-cicd/pulse-order" /tmp/audit-purge
cd /tmp/audit-purge
git filter-repo --path .env --invert-paths --force
git log -S "super_secret_local" --oneline || true
# -> Plus AUCUNE trace de super_secret_local dans tout l'historique .git/objects/ !
cd ~/bootcamp-cicd/pulse-order && rm -rf /tmp/audit-purge
```

**Résultat attendu :** git rm --cached retire .env du suivi futur tout en le laissant sur disque, et git filter-repo efface définitivement toute trace du secret dans les anciens commits.

## Étape 9 — Arsenal Complet Anti-Panique : stash -u, restore, reset --soft/--hard, clean -nd, reflog (branche -D / HEAD détaché) & fsck --lost-found

**Objectif :** Exécuter de vos propres mains TOUTES les commandes d’annulation et de sauvetage de Git : même un commit écrasé par reset --hard, une branche supprimée par branch -D, un commit en HEAD détaché ou un fichier passé par git add sans jamais être commité !

```bash
# 1. Tiroir temporaire complet (attention : ici -u = --include-untracked pour inclure le fichier neuf temp_note.py !) :
echo "# brouillon en cours" >> README.md
echo "TEMP_NOTE = 1" > src/temp_note.py
git stash push -u -m "wip: readme + fichier neuf"
git stash list                        # -> Affiche stash@{0} (le tiroir n°0 tout en haut de la pile)
git stash show -p stash@{0}           # -> Inspecter le contenu exact du tiroir AVANT de l'appliquer !
git status -s
git stash apply stash@{0}             # -> Ré-applique le code tout en gardant stash@{0} en secours
git stash drop stash@{0}              # -> Supprime proprement le tiroir une fois vérifié (équivalent de stash pop)

# 2. Annuler dans l'éditeur (restore), sortir du carton (--staged) & simuler un nettoyage (clean -nd) :
git add README.md
git restore --staged README.md       # Sort du carton (annule git add), garde la modif
git restore README.md                # Remet README.md identique au dernier commit
git clean -nd                        # TOUJOURS simuler (-n = --dry-run, -d = dossiers) avant de supprimer !
git clean -fd                        # Supprime réellement src/temp_note.py (-f = --force)

# 3. Défaire un commit local SANS perdre son travail préparé (HEAD~1 = reculer d'1 commit ; --soft = garder le Staging) :
echo "SOFT_TEST = True" >> src/config.py
git add src/config.py && git commit -m "wip: commit trop tôt"
git reset --soft HEAD~1              # Annule le commit, mais laisse src/config.py prêt dans le carton !
git diff --staged
git restore --staged src/config.py && git restore src/config.py

# 4. SAUVETAGE N°1 — Commiter en mode "HEAD détaché" puis voir le commit disparaître :
git checkout v0.1.0
echo "# essai hors branche" >> README.md
git add README.md && git commit -m "exp: commit orphelin en HEAD détaché"
ORPHAN_SHA=$(git rev-parse --short HEAD)
git switch main                      # Le commit orphelin disparaît de git log !
git reflog -n 4                      # Observez HEAD@{1} dans la boîte noire locale (.git/logs/HEAD) !
git show --stat HEAD@{1}             # On peut même interroger directement HEAD@{1} !
git branch feature/sauvetage-detached "$ORPHAN_SHA"   # Sauvé sur une vraie branche !

# 5. SAUVETAGE N°2 — Supprimer par erreur une branche non fusionnée (git branch -D) puis la ressusciter :
git branch -D feature/sauvetage-detached
git branch feature/sauvetage-detached "$ORPHAN_SHA"   # Ressuscitée en 1 seconde !
git log feature/sauvetage-detached --oneline -n 2
git branch -D feature/sauvetage-detached

# 6. SAUVETAGE N°3 — Écraser un commit avec "git reset --hard HEAD~1" puis le ressusciter via reflog :
echo "VIP_DISCOUNT = 0.25" >> src/config.py
git add src/config.py && git commit -m "feat(vip): 4 heures de travail sur la remise VIP"
LOST_SHA=$(git rev-parse --short HEAD)
git reset --hard HEAD~1              # Le commit disparaît de git log !
git reflog -n 5
git reset --hard "$LOST_SHA"         # Ressuscité intact !
tail -n 1 src/config.py
git reset --hard HEAD~1              # Retour à l'état propre

# 7. SAUVETAGE MÉDICO-LÉGAL ULTIME (git fsck --lost-found) — Fichier "git add" mais JAMAIS commité !
echo 'SECRET_FORMULA = "42-devops"' > src/jamais_commite.py
git add src/jamais_commite.py        # Crée un Blob dans .git/objects/, SANS git commit !
git reset --hard HEAD                # Écrase tout : src/jamais_commite.py disparaît du disque !
ls -la src/jamais_commite.py || echo "Fichier disparu du disque !"
git fsck --lost-found
# (grep -rnwl : -r récursif, -n n° ligne, -w mot entier, -l affiche uniquement le chemin du fichier Blob correspondant)
BLOB_RESCUE=$(grep -rnwl "42-devops" .git/lost-found/other/ | head -n 1)
echo "Blob retrouvé dans : $BLOB_RESCUE" && cat "$BLOB_RESCUE"
```

**Résultat attendu :** Les 7 scénarios d’annulation et de sauvetage réussissent : même le fichier jamais commité réapparaît intact depuis .git/lost-found/other/ !

## Étape 10 — Multi-OS Linux (ext4) / Windows (NTFS) & Gros Binaires : .gitattributes, chmod +x dans Git & Git LFS

**Objectif :** Verrouiller les fins de ligne LF pour toute l’équipe (.gitattributes), forcer le bit exécutable Linux 100755 dans l’Index Git (update-index --chmod=+x) et stocker un modèle binaire via Git LFS en vérifiant son pointeur de 130 octets.

```bash
# 1. Créer .gitattributes à la racine pour éliminer 100 % des bugs CRLF Windows / Linux :
printf '* text=auto eol=lf
*.sh text eol=lf
*.py text eol=lf
*.yml text eol=lf
Dockerfile text eol=lf
*.png binary
*.tar.gz binary
' > .gitattributes

# 2. Simuler un script Bash créé sous Windows/NTFS (permission 100644 non exécutable -> planterait en CI !) :
mkdir -p scripts
printf '#!/usr/bin/env bash
set -euo pipefail
echo "[OK] PulseOrder env check"
' > scripts/check-env.sh
chmod 644 scripts/check-env.sh
git add .gitattributes scripts/check-env.sh
# git ls-files -s (-s = --stage) affiche le mode UNIX enregistré dans l'Index Git (100644 = non exécutable, 100755 = exécutable) :
git ls-files -s scripts/check-env.sh          # -> Affiche 100644 (NON exécutable !)

# Forcer la permission exécutable 100755 directement dans l'Index Git (--chmod=+x ajoute le bit exécutable Linux) :
git update-index --chmod=+x scripts/check-env.sh
git ls-files -s scripts/check-env.sh          # -> Affiche maintenant 100755 (exécutable en CI Linux !)
git commit -m "chore(git): normalisation LF .gitattributes et bit +x sur check-env.sh"

# 3. Activer Git LFS pour les gros fichiers binaires (modèles IA .onnx, archives) :
git lfs install
git lfs track "*.onnx"
git add .gitattributes

mkdir -p models
# (Note Linux : dd génère ici un petit fichier binaire factice de 64 Ko rempli de zéros pour tester Git LFS)
dd if=/dev/zero of=models/fraud_detector.onnx bs=1024 count=64 status=none
git add models/fraud_detector.onnx
git commit -m "feat(ml): suivi du modèle binaire fraud_detector.onnx via Git LFS"

# 4. Vérifier la liste LFS et PROUVER que .git/objects/ ne stocke qu'un pointeur texte de ~130 octets !
git lfs ls-files
git cat-file -p HEAD:models/fraud_detector.onnx
```

**Résultat attendu :** scripts/check-env.sh passe de 100644 à 100755 dans l’Index Git, et git cat-file -p affiche le pointeur léger "version https://git-lfs.github.com/spec/v1" (oid sha256 + size) au lieu des octets binaires !

## Étape 11 — Installer un vrai Hook de sécurité local .git/hooks/pre-commit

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

## Étape 12 — (Collaboratif en ligne — GitHub) Dépôt Partagé, Protection main, Pull Request & Comparatif en Direct git vs gh (GitHub CLI)

**Objectif :** Pratiquer le vrai flux d’équipe sur un dépôt partagé unique (Branch Protection, Request Changes, Approve, Squash & Merge) tout en voyant concrètement la différence entre les commandes universelles git et les commandes spécifiques gh (GitHub CLI).

```bash
# ==============================================================================
# PARTIE A — CHEF DE PROJET / FORMATEUR (sur github.com OU via gh CLI, 1 seule fois)
# ==============================================================================
# IMPORTANT : Même en mode PUBLIC, main N'EST PAS protégée automatiquement par défaut !
# 1. Créer le dépôt partagé "pulse-order-team" en PUBLIC avec README :
#    - Interface Web : "+" -> New repository -> pulse-order-team -> Public -> [x] Add a README -> Create
#    - Équivalent terminal gh CLI (--public = visibilité publique ; --add-readme = initialise README.md) :
#      gh auth login
#      gh repo create pulse-order-team --public --add-readme
#
# 2. Ajouter team-config.py sur main :
#      REQUEST_TIMEOUT_MS = 5000
#      MAX_RETRIES = 3
#
# 3. Inviter chaque étudiant : Settings -> Collaborators -> Add people
# 4. Verrouiller main : Settings -> Rules -> Rulesets -> New branch ruleset -> Active -> Default branch
#    -> [x] Require a pull request before merging (Required approvals : 1) -> Create

# ==============================================================================
# PARTIE B — CHAQUE DÉVELOPPEUR / ÉTUDIANT (sur sa VM Ubuntu)
#            OBSERVEZ LA DIFFÉRENCE : "git" (universel) vs "gh" (API GitHub.com) !
# ==============================================================================
# 1. Cloner le dépôt partagé avec la commande UNIVERSELLE "git clone" (marche partout) :
cd ~/bootcamp-cicd
git clone git@github.com:FORMATEUR/pulse-order-team.git
# (En HTTPS : git clone https://github.com/FORMATEUR/pulse-order-team.git)
cd pulse-order-team
git status

# 2. Prouver que le push direct sur main est REFUSÉ par la Branch Protection :
echo "# essai interdit" >> README.md
git add README.md
git commit -m "test: push direct sur main"
git push origin main || echo "OK : le serveur affiche 'protected branch hook declined' !"
git reset --hard origin/main

# 3. Créer VOTRE branche, commiter et pousser (100 % commandes "git" universelles) :
git switch -c feature/prenom-profil
mkdir -p contributions
echo "Nom : PRENOM" > contributions/prenom.txt
git add contributions/prenom.txt
git commit -m "feat(team): ajout de la fiche de prenom"
git push -u origin feature/prenom-profil

# 4. OUVRIR LA PULL REQUEST — 2 façons (Navigateur Web OU commande "gh" GitHub CLI) :
#    RAPPEL FONDAMENTAL : "git pr create" N'EXISTE PAS (Git ne connaît pas les Pull Requests) !
#    - Sur GitHub.com : on utilise l'interface web OU le binaire séparé "gh" :
#      (--base = branche cible main | --head = votre branche source | --title & --body = titre et texte de la PR, ou --fill auto)
#      gh auth login
#      gh pr create --base main --head feature/prenom-profil --title "feat(team): fiche de prenom" --body "Ajout profil équipe"
#      gh pr list
#      gh pr checks
#    (Sur GitLab on utiliserait "glab mr create", sur Gitea "tea pr create" — et jamais "hg" qui est Mercurial !)
```

> **Note :** PARTIE C — RELECTURE DE LA PULL REQUEST (Navigateur GitHub OU gh CLI) : 1) Si vous passez par le Web : cliquez "Compare & pull request" -> sélectionnez le Formateur dans "Reviewers" -> "Create pull request". 2) Le Formateur demande une modification : onglet "Files changed" -> "+" sur la ligne 1 -> "Ajoute ton rôle DevOps ligne 2 STP" -> "Request changes" (ou en terminal : gh pr review <NUMERO_PR> --request-changes -b "Ajoute ton rôle DevOps ligne 2 STP", où -b = --body). 3) L’étudiant corrige sur sa VM Ubuntu (SANS recréer de 2e PR) :

```bash
# ==============================================================================
# PARTIE D — CORRECTION SUITE AU "REQUEST CHANGES" (commandes "git" universelles)
# ==============================================================================
# (--show-current affiche uniquement le nom de la branche active pour vérifier qu'on n'est pas sur main)
git branch --show-current
echo "Rôle : Ingénieur DevOps Junior" >> contributions/prenom.txt
git add contributions/prenom.txt
git commit -m "fix(team): ajout du rôle DevOps suite à la code review"
git push origin feature/prenom-profil

# ==============================================================================
# PARTIE E — APPROBATION & SQUASH MERGE PAR LE CHEF DE PROJET (Web OU gh CLI)
# ==============================================================================
# - Via l'interface Web GitHub : "Files changed" -> "Review changes" -> "Approve" -> "Squash and merge" -> "Delete branch"
# - Équivalent terminal gh CLI du Formateur (--approve valide ; --squash condense en 1 commit ; --delete-branch supprime la branche) :
#   gh pr review <NUMERO_PR> --approve
#   gh pr merge <NUMERO_PR> --squash --delete-branch

# ==============================================================================
# PARTIE F — SYNCHRONISATION LOCALE (Tous les développeurs — commandes "git")
# ==============================================================================
# (pull --rebase récupère le nouveau main de toute l'équipe en gardant un historique 100 % linéaire)
git switch main
git pull --rebase origin main
git branch -d feature/prenom-profil
ls -la contributions/
git log --oneline --graph -n 10
```

**Résultat attendu :** Le push direct sur main est rejeté, la différence entre commandes universelles git et commandes API gh est maîtrisée en pratique, et le cycle Request Changes -> Fix -> Approve -> Squash & Merge réussit.

## Étape 13 — Conflit Réel sur Pull Request : Pas-à-Pas Complet entre Dev A, Dev B et le Chef de Projet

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

# 3. Après discussion avec Dev A et le Chef de Projet, on décide de garder 5000ms :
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

## Étape 14 — (Cap On-Premise Souverain) Lancer Gitea en binaire natif sur Ubuntu (:3000, zéro Docker requis !)

**Objectif :** Déployer votre propre forge Git privée (Pull Requests + Protection main 100 % hors-ligne, ~150 Mo RAM) avec un simple exécutable Linux, avant même de voir Docker au Jour 3 !

```bash
# 1. Télécharger l'exécutable unique Gitea pour Linux x86_64 (-o gitea = nom du fichier enregistré ; chmod +x = rendre exécutable) :
mkdir -p ~/gitea && cd ~/gitea
curl -fsSL -o gitea https://dl.gitea.com/gitea/1.22.6/gitea-1.22.6-linux-amd64
chmod +x gitea

# 2. Démarrer Gitea en arrière-plan sur le port 3000 et vérifier ses en-têtes HTTP :
#    - nohup ... & : laisse tourner le serveur en arrière-plan même si le terminal est fermé
#    - > gitea.log 2>&1 : redirige la sortie normale (>) ET les erreurs (2>&1) dans le fichier gitea.log
#    - curl -fsS -I : -I (--head) récupère uniquement les en-têtes HTTP (ex: HTTP/1.1 200 OK)
nohup ./gitea web --port 3000 > ~/gitea/gitea.log 2>&1 &
sleep 3
curl -fsS -I http://127.0.0.1:3000 | head -n 5
```

> **Note :** Ouvrez http://127.0.0.1:3000 pour initialiser Gitea (SQLite3 par défaut, zéro base externe requise), créez le dépôt pulse-order et poussez avec git push http://127.0.0.1:3000/admin/pulse-order.git main ! (Une fois Docker maîtrisé au Jour 3, retrouvez l’atelier complet 3h00 avec Webhooks Jenkins dans Addendum -> 5. Stack On-Premise -> 1. Gitea.)

**Résultat attendu :** HTTP/1.1 200 OK : vous disposez dès le Jour 1 de votre propre GitHub 100 % privé sur votre VM Ubuntu, sans Docker !

## Checklist de Validation de Fin de Journée

- [ ] Git, Git LFS, git-filter-repo, gh (GitHub CLI), Python 3 et open-vm-tools-desktop installés sur ma VM Ubuntu 24.04.
- [ ] Hiérarchie git config maîtrisée : 9 valeurs --global configurées, surcharge --local / --unset et --list --show-origin --show-scope vérifiés.
- [ ] Entrailles .git/ inspectées : git mv, commit --amend, git cat-file -p (Commit -> Tree -> Blob) et compression Packfile (git gc).
- [ ] Serveur bare origin relié, git remote set-url, git fetch --prune et shallow clone CI (git clone --depth 1) testés.
- [ ] Cycle complet des branches : switch -c, diff A..B, merge --no-ff, tag annoté v0.1.0 (git show), rebase + --force-with-lease, cherry-pick et merge --squash + Feature Flag.
- [ ] Conflit réel testé avec siège éjectable git merge --abort puis résolu proprement dans nano.
- [ ] Enquête de production réussie : git blame -L, recherche automatique git bisect run et annulation sûre git revert.
- [ ] Fuite .env traitée aux 2 niveaux : git rm --cached (+ .gitignore) ET purge complète d’historique via git filter-repo.
- [ ] Arsenal anti-panique validé : stash -u, restore/--staged, clean -nd, reset --soft/--hard, reflog (branche -D + HEAD détaché) et git fsck --lost-found.
- [ ] Interopérabilité Linux/Windows (.gitattributes + git update-index --chmod=+x) et pointeur binaire Git LFS vérifiés.
- [ ] Hook .git/hooks/pre-commit actif + atelier collaboratif Pull Request (distinction git universel vs gh CLI) + conflit à 2 développeurs + Gitea (:3000).
