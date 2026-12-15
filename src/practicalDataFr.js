// Fiches de Travaux Pratiques Réels sur VM Ubuntu 24.04 LTS (VMware Workstation)
// Stack fil rouge : Python 3.12 + Tornado (cohérente du Jour 1 au Jour 5)

export const PRACTICAL_LABS_FR = {
  'day-01': {
    title: 'TP Jour 1 : De Zéro à Héros Git sur VM Ubuntu 24.04 LTS (Tous les Scénarios Réels & Réparation de Catastrophes)',
    environmentBadge: 'Ubuntu 24.04 LTS · VMware Workstation · Git + Git LFS + gh + Python',
    intro:
      'Exécutez les Étapes 0 à 15 dans l’ordre sur une VM Ubuntu vierge pour vivre EN DIRECT chaque scénario d’un ingénieur DevOps — du 1er commit jusqu’aux commandes dangereuses provoquées et réparées en direct (conflit de rebase + --continue/--abort, rebase -i --autosquash, rebase --onto, revert -m 1 d’un merge, commit accidentel sur main, rm -rf src/, crash .git/index.lock, force-push qui écrase origin/main restauré par reflog, fsck --lost-found, filter-repo, Git LFS et git vs gh). Stratégie Offline-First : Étapes 0 à 12 et 15 tournent 100 % hors-ligne.',
    prerequisites: [
      'VMware Workstation avec une VM Ubuntu 24.04 LTS fraîchement installée (2 vCPU, 4 Go RAM, 30 Go disque).',
      'Carte réseau VMware réglée en mode NAT (pour apt lors de l’installation initiale et les Étapes 13–14 collaboratives).',
      'Offline-First (Étapes 0 à 12 & 15) : zéro compte cloud requis — vous créez votre propre serveur Git local (git init --bare) et Gitea.',
      'Pour les Étapes 13 et 14 uniquement (Pull Request, gh CLI & conflit à 2 développeurs) : un compte GitHub gratuit (équivalent en entreprise : GitLab CE + glab ou Gitea + tea).'
    ],
    steps: [
      {
        id: 'd1-s0',
        title: 'Étape 0 — Mettre à jour Ubuntu 24.04 LTS et installer Git, Git LFS, git-filter-repo, gh (GitHub CLI) & Python 3',
        goal: 'Installer sur une VM Ubuntu vierge l’intégralité des binaires du Jour 1 : git (moteur universel), ses extensions professionnelles (git-lfs pour gros binaires, git-filter-repo pour purger un secret de l’historique), gh (client API spécifique à GitHub.com, distinct de git !), Python 3.12 et open-vm-tools-desktop.',
        commands: `# 1. Rafraîchir l'index APT officiel Ubuntu 24.04 LTS et appliquer les correctifs sécurité :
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
#    - if ! command -v gh >/dev/null 2>&1 : "!" = si NON trouvé ; "command -v" teste si le binaire existe ;
#      ">/dev/null 2>&1" cache la sortie normale (>) et les erreurs (2>&1) dans le trou noir /dev/null
#    - mkdir -p -m 755 : crée le dossier (-p = parents inclus, sans erreur s'il existe) avec permissions rwxr-xr-x (-m 755)
#    - curl -fsSL      : -f (échoue si erreur HTTP 404/500), -sS (silencieux sauf erreur), -L (suit les redirections HTTPS)
#    - | sudo tee <f>  : "|" (pipe) envoie la sortie de gauche vers "tee" qui écrit dans <f> avec les droits sudo
#    - chmod go+r      : donne le droit de lecture (+r) au groupe (g) et aux autres utilisateurs (o)
#    - $(dpkg --print-architecture) : $(...) exécute la commande et insère son résultat (amd64 ou arm64) dans la ligne
if ! command -v gh >/dev/null 2>&1; then
  sudo mkdir -p -m 755 /etc/apt/keyrings
  curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg >/dev/null
  sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list >/dev/null
  sudo apt update && sudo apt install -y gh
fi

# 4. Vérifier chaque binaire installé (head -n 1 affiche uniquement la 1re ligne ; notez bien : "git" != "gh", et "hg" = Mercurial !) :
git --version && git lfs version && git filter-repo --version && gh --version | head -n 1 && python3 --version`,
        note: '3 réflexes vitaux de survie terminal pour tout le TP : (1) Si une commande Git affiche ":" ou "(END)" tout en bas de l’écran (liseuse less), le terminal n’est PAS bloqué : appuyez simplement sur la touche q pour quitter ! (2) Dans l’éditeur nano : Ctrl+O puis Entrée pour enregistrer, Ctrl+X pour quitter. (3) Ne tapez jamais les chevrons < > autour d’un exemple (<branche> devient feature/promo).',
        expected: 'git version 2.43.x, git-lfs/3.x, git-filter-repo, gh version 2.x et Python 3.12.x. Si le copier-coller VMware ne s’active pas immédiatement, redémarrez une fois la VM (sudo reboot).'
      },
      {
        id: 'd1-s1',
        title: 'Étape 1 — Configurer Git de A à Z (git config : 9 valeurs par défaut, inspection --show-origin/--show-scope & SSH/PAT)',
        goal: 'Remplacer les valeurs d’usine piégeuses de Git dans ~/.gitconfig (--global), inspecter la hiérarchie de configuration (--list --show-origin --show-scope, --get) et préparer une clé SSH Ed25519 ou le cache mémoire HTTPS.',
        commands: `# 1. Remplacer les valeurs par défaut d'usine de Git (--global écrit dans ~/.gitconfig) :
git config --global user.name "Votre Prénom Nom"            # Défaut vide -> sans lui, git commit échoue !
git config --global user.email "votre.email@exemple.com"    # Défaut vide -> identifie l'auteur de chaque commit
git config --global init.defaultBranch main                 # Défaut "master" -> aligne git init sur "main"
git config --global core.editor "nano"                      # Défaut vi/vim -> ouvre nano (Ctrl+O / Ctrl+X)
git config --global pull.rebase false                       # Défaut non défini -> évite le blocage au git pull
git config --global push.autoSetupRemote true               # Défaut false -> évite l'erreur "no upstream branch"
git config --global fetch.prune true                        # Défaut false -> nettoie les vieilles branches distantes
git config --global core.autocrlf input                     # Défaut false -> protège Linux contre les \\r Windows
git config --global rerere.enabled true                     # Défaut false -> mémorise vos résolutions de conflits
git config --global core.longpaths true                     # Utile en équipe mixte Windows/NTFS (> 260 caractères)

# 2. Inspecter TOUTES les clés actives + leur portée (system/global/local) + le fichier exact sur disque :
#    - --list : affiche toutes les clés  |  --show-origin : chemin du fichier  |  --show-scope : niveau (global/local)
#    - --get <clé> : lit la valeur effective d'une seule clé
git config --list --show-origin --show-scope
git config --get user.name
git config --get init.defaultBranch
cat ~/.gitconfig
# (Astuce : "git config --global --edit" ouvre directement ~/.gitconfig dans nano)

# --- OPTIONNEL (pour les Étapes 13–14 sur GitHub ou une forge GitLab/Gitea distante) ---
# MÉTHODE A : CLÉ SSH Ed25519 (recommandée, port 22)
#   - chmod 700 ~/.ssh : rwx------ (dossier privé propriétaire seul, exigé par OpenSSH)
#   - -t ed25519 : algorithme moderne Ed25519  |  -C "..." : commentaire au bout de la clé .pub
#   - -f <chemin>: fichier clé à créer         |  -N ""    : passphrase vide en TP (mettre une phrase en prod !)
#   - chmod 600  : rw------- (clé privée lisible par vous seul)
#   - eval "$(ssh-agent -s)" : démarre l'agent SSH en mémoire ; ssh-add y charge la clé privée
mkdir -p ~/.ssh && chmod 700 ~/.ssh
ssh-keygen -t ed25519 -C "votre.email@exemple.com" -f ~/.ssh/id_ed25519 -N ""
chmod 600 ~/.ssh/id_ed25519
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub

# MÉTHODE B : HTTPS + Token PAT (port 443) -> --timeout=3600 garde le token en RAM 3600s (1h) (JAMAIS "store" en clair sur disque !)
git config --global credential.helper 'cache --timeout=3600'`,
        expected: 'git config --list --show-origin --show-scope affiche chaque clé précédée de "global file:/home/.../.gitconfig".'
      },
      {
        id: 'd1-s2',
        title: 'Étape 2 — Initialiser PulseOrder (git init -b main), tester --local/--unset, add -u vs -p, mv, --amend & ouvrir .git/objects/',
        goal: 'Prouver la priorité --local > --global, manipuler les 4 Zones en mode ingénieur conscient (status -s, diff, add -u qui ignore les brouillons neufs, mv, commit --amend --no-edit, show --stat) et décompresser les vrais objets Commit -> Tree -> Blob + Packfiles (cat-file, count-objects, gc).',
        commands: `# 1. Initialiser le dépôt explicitement sur la branche "main" :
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
#    (Note Linux : printf '...\\n' > fichier crée directement un fichier propre de plusieurs lignes sans ouvrir nano)
printf '# PulseOrder — Projet Bootcamp DevOps & CI/CD (Python + Tornado)\nService web construit et déployé du Jour 1 au Jour 5.\n' > README.md
printf 'SERVICE_NAME = "pulse-order"\nREQUEST_TIMEOUT_MS = 5000\nDEFAULT_TAX_RATE = 0.08\n' > src/Config.py

# git status -s (-s = --short) affiche ?? pour "Untracked" (fichier neuf non suivi par Git) :
# git diff --staged : inspecte ce qui est déjà dans le Carton (Staging) avant de valider
# git commit -m "..." : -m (--message) passe le message directement sans ouvrir nano
git status -s
git add README.md src/Config.py
git diff --staged
git commit -m "chore: initialisation brute de PulseOrder"

# 4. Renommer proprement dans Git avec "git mv" (vital en environnement Linux ext4 / Windows NTFS) :
git mv src/Config.py src/config.py
git status -s

# 5. PROUVER la différence vitale entre "git add -u" (--update) et "git add ." :
#    (Rappel Bash vital : ">" ÉCRASE/crée le fichier ; ">>" AJOUTE une ligne à la fin sans rien effacer !)
#    Créons un brouillon parasite non suivi (notes_perso.txt) + une vraie modif dans src/config.py :
echo "TODO perso à ne pas commiter" > notes_perso.txt
echo "MAX_RETRIES = 3" >> src/config.py
git add -u                           # -u prépare UNIQUEMENT les fichiers déjà suivis (src/config.py) et IGNORE notes_perso.txt !
git status -s                        # -> Observez : "M  src/config.py" (vert) et "?? notes_perso.txt" (laissé dehors !)
rm -f notes_perso.txt                # -f (--force) : supprime sans demander confirmation et sans erreur si absent

# Intégrer cette modification au commit précédent (--amend) SANS créer un 2e commit "oups" :
# git show --stat HEAD : affiche les métadonnées + résumé des fichiers modifiés (--stat) du commit actuel (HEAD)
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
ls -la .git/objects/pack/`,
        expected: 'Vous voyez --local primer sur --global, git add -u ignorer le fichier neuf notes_perso.txt, git mv + commit --amend produire 1 seul commit propre, git cat-file décompresser Commit/Tree/Blob, et git gc créer .pack.'
      },
      {
        id: 'd1-s3',
        title: 'Étape 3 — Serveur Git origin Offline-First (init --bare), remote set-url, fetch --prune, merge --ff-only & Shallow Clone CI',
        goal: 'Créer votre propre serveur Git bare local sur Ubuntu, voir pourquoi un dépôt bare n’a pas de src/, tester remote set-url, fetch --prune, merge --ff-only et le shallow clone CI (--depth 1 + git -C).',
        commands: `# 1. Créer le serveur Git "--bare" (« nu ») 100 % local :
#    POURQUOI --bare ? Un serveur central n'a pas de dossier src/ modifiable (seulement la base Git pure),
#    car Git interdit par sécurité de faire "git push" vers un dossier où quelqu'un édite des fichiers !
mkdir -p ~/serveur-git
git init --bare ~/serveur-git/pulse-order.git
ls -la ~/serveur-git/pulse-order.git   # Observez : HEAD, config, objects, refs directement à la racine (pas de src/) !

# Relier notre projet au serveur sous le surnom "origin" et pousser main :
#   - -u (--set-upstream) : mémorise le lien main <-> origin/main pour les futurs git pull / git push
#   - remote -v (-v = --verbose) : affiche les URLs complètes utilisées pour fetch et push
git remote add origin ~/serveur-git/pulse-order.git
git push -u origin main
git remote -v

# 2. Savoir modifier l'URL du serveur distant sans jamais recloner (git remote set-url) :
#    ($HOME est la variable Linux qui contient votre dossier personnel /home/<utilisateur>, équivalent de ~ entre guillemets)
git remote set-url origin "$HOME/serveur-git/pulse-order.git"
git remote -v

# 3. Le rituel conscient de synchronisation ("origin" sans slash = réseau ; "origin/main" avec slash = signet local !) :
#    - --prune : supprime les vieux signets locaux des branches effacées sur le serveur
#    - HEAD..origin/main --oneline : liste (1 ligne/commit) uniquement les commits du serveur absents chez vous
#    - --ff-only : exige une Avance Rapide stricte (refuse de créer un commit de merge caché)
git fetch origin --prune
git log HEAD..origin/main --oneline
git merge --ff-only origin/main

# 4. Comparer un clone complet vs un "Shallow Clone" CI/CD :
#    - --depth 1 : télécharge UNIQUEMENT le dernier commit (sans les années d'historique -> 10x plus rapide en CI)
#    - git -C <dossier> : -C (majuscule) exécute Git dans <dossier> sans quitter votre répertoire courant !
#    - rm -rf : -r (--recursive = dossier entier) + -f (--force = sans confirmation)
git clone --depth 1 "$HOME/serveur-git/pulse-order.git" /tmp/pulse-shallow-ci
git -C /tmp/pulse-shallow-ci log --oneline
rm -rf /tmp/pulse-shallow-ci`,
        expected: 'origin est relié et suivi (origin/main), git fetch --prune + merge --ff-only réussissent, et le clone --depth 1 ne télécharge qu’1 seul snapshot.'
      },
      {
        id: 'd1-s4',
        title: 'Étape 4 — Branches (switch -c, branch -m renommer une faute), Diff 2 vs 3 points, Merge (--no-ff), Tag v0.1.0 & Purge distante',
        goal: 'Créer une branche, corriger une faute de frappe dans son nom (git branch -m), comparer 2 points (..) vs 3 points (...), fusionner avec --no-ff, poser et inspecter le tag annoté v0.1.0, puis nettoyer local + distant.',
        commands: `# 1. Créer une branche avec une faute de frappe volontaire ("featur/promo"), puis la renommer proprement :
#    - switch -c : -c (--create) crée la nouvelle branche ET bascule immédiatement dessus
#    - branch -m : -m (--move) corrige le nom de la branche active en 1 milliseconde !
#    - branch --show-current : affiche uniquement le nom de la branche où vous êtes
git switch -c featur/promo
git branch -m feature/promo-codes
git branch --show-current             # -> Affiche bien : feature/promo-codes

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
#    - --oneline (1 ligne/commit) | --graph (arbre ASCII) | --decorate (étiquettes HEAD/tags) | --all (toutes les branches)
git branch --merged main
git branch -d feature/promo-codes
git push origin --delete feature/promo-codes
git log --oneline --graph --decorate --all`,
        expected: 'branch -m renomme la branche, git show v0.1.0 affiche le tag annoté + diff, et la branche terminée est nettoyée localement et sur origin.'
      },
      {
        id: 'd1-s5',
        title: 'Étape 5 — Rebase Complet (Vrai Conflit de Rebase + --abort/--continue, --fixup/--autosquash, --onto), Cherry-Pick -x & Squash + Feature Flag',
        goal: 'Maîtriser TOUTES les manœuvres avancées que les débutants évitent par peur : vivre et résoudre un VRAI conflit de rebase (--abort puis --continue), condenser automatiquement des brouillons (--fixup + rebase -i --autosquash), transplanter une sous-branche (--onto), picorer un hotfix traçable (cherry-pick -x) et livrer en Trunk-Based (--squash + Feature Flag).',
        commands: `# ==============================================================================
# 1. REBASE SOLO AVEC VRAI CONFLIT : TESTER --abort PUIS RÉSOUDRE AVEC --continue !
# ==============================================================================
# (Rappel Bash : "cmd1 && cmd2" exécute cmd2 UNIQUEMENT si cmd1 réussit)
git switch -c feature/vip-solo
echo "VIP_MIN_CART_EUR = 200" >> src/config.py
git add src/config.py && git commit -m "feat(vip): seuil panier VIP à 200 EUR"
git push -u origin feature/vip-solo

# Pendant ce temps, main modifie la MÊME fin de fichier src/config.py (ce qui va provoquer un conflit au rebase !) :
git switch main
echo "VIP_MIN_CART_EUR = 150" >> src/config.py
git add src/config.py && git commit -m "feat(vip): seuil panier VIP à 150 EUR sur main"
git push origin main

# Lancer le rebase sur notre branche solo -> CONFLIT !
# ATTENTION AU PIÈGE : pendant un rebase, <<<<<<< HEAD est MAIN (150) et >>>>>>> est VOTRE commit (200) !
git switch feature/vip-solo
git rebase main || true
git status -s                         # -> UU src/config.py (rebase en pause !)

# A) Tester d'abord le siège éjectable "git rebase --abort" (retour instantané avant le rebase !) :
git rebase --abort
git status -s                         # -> Propre !

# B) Relancer le rebase, résoudre le conflit (on garde 200 EUR) et continuer avec "git rebase --continue" (PAS git commit !) :
#    - python3 -c "..." : -c exécute directement une courte commande Python sans créer de fichier .py
#    - GIT_EDITOR=true  : "true" est une commande Linux qui répond OK sans ouvrir nano (pratique en script ;
#      en travail normal, tapez simplement "git rebase --continue" puis validez dans nano avec Ctrl+X)
#    - --force-with-lease : pousse le nouveau SHA UNIQUEMENT si personne n'a poussé sur cette branche entre-temps
git rebase main || true
python3 -c "
p='src/config.py'
lines=[l for l in open(p) if not l.startswith(('<<<<<<<','=======','>>>>>>>')) and 'VIP_MIN_CART_EUR = 150' not in l]
open(p,'w').writelines(lines)
"
git add src/config.py
GIT_EDITOR=true git rebase --continue
git push --force-with-lease origin feature/vip-solo
git switch main && git merge --ff-only feature/vip-solo
git branch -d feature/vip-solo && git push origin --delete feature/vip-solo

# ==============================================================================
# 2. NETTOYER DES BROUILLONS AVANT PR : "git commit --fixup" + "git rebase -i --autosquash"
# ==============================================================================
#    - git rev-parse --short HEAD : traduit HEAD en son identifiant SHA court de 7 caractères (ex: a3f91b2)
#    - -n 2 (--max-count=2)       : limite l'affichage de git log aux 2 derniers commits
#    - -i (--interactive) + --autosquash : réordonne et fusionne automatiquement les commits "fixup!" dans leur cible
#    - GIT_SEQUENCE_EDITOR=true   : valide automatiquement le plan de rebase sans ouvrir nano
git switch -c feature/clean-history
echo "CURRENCY = 'EUR'" >> src/config.py
git add src/config.py && git commit -m "feat(i18n): devise par défaut EUR"
BASE_COMMIT=$(git rev-parse --short HEAD)
echo "LOCALE = 'fr_FR'" >> src/config.py
git add src/config.py && git commit --fixup="$BASE_COMMIT"   # Marque ce correctif pour fusion auto dans BASE_COMMIT !
git log --oneline -n 2                # Observez le préfixe "fixup! feat(i18n)..."
GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main
git log --oneline -n 2                # -> Un seul commit propre ! Plus aucune trace du fixup !
git switch main && git merge --ff-only feature/clean-history && git branch -d feature/clean-history

# ==============================================================================
# 3. CHIRURGIE "git rebase --onto" : DÉTACHER UNE SOUS-BRANCHE D'UN PARENT LENT VERS MAIN
# ==============================================================================
#    Syntaxe des 3 arguments : git rebase --onto <nouvelle_base> <ancienne_base_à_exclure> <branche_à_déplacer>
#    - branch -D (D majuscule = --delete --force) : force la suppression même si la branche n'est PAS fusionnée !
git switch -c feature/parent-lent
echo "LENT_FEATURE_WIP = True" > src/parent_wip.py
git add src/parent_wip.py && git commit -m "wip: gros chantier parent pas prêt"
git switch -c feature/sous-tache-urgente
echo "URGENT_HEADER = 'X-Pulse-Id'" >> src/config.py
git add src/config.py && git commit -m "feat(http): en-tête urgent X-Pulse-Id"

git rebase --onto main feature/parent-lent feature/sous-tache-urgente
ls src/ && git log --oneline -n 2     # -> parent_wip.py a disparu, seul URGENT_HEADER est au sommet de main !
git switch main && git merge --ff-only feature/sous-tache-urgente
git branch -d feature/sous-tache-urgente && git branch -D feature/parent-lent

# ==============================================================================
# 4. HOTFIX CHIRURGICAL "git cherry-pick -x" (AVEC TRAÇABILITÉ D'AUDIT)
# ==============================================================================
git switch -c feature/chantier-v2
echo "MAX_TAX_RATE = 0.25" >> src/config.py
git add src/config.py && git commit -m "fix(tax): plafond légal MAX_TAX_RATE à 25%"
HOTFIX_SHA=$(git rev-parse --short HEAD)
echo "EXPERIMENTAL_CHECKOUT_V2 = True" >> src/config.py
git add src/config.py && git commit -m "wip: chantier v2 instable (ne pas livrer !)"

git switch main
git cherry-pick -x "$HOTFIX_SHA"      # -x inscrit "(cherry picked from commit ...)" dans le message d'audit !
git log -n 1                          # Vérifiez la ligne "(cherry picked from commit ...)" !
git branch -D feature/chantier-v2

# ==============================================================================
# 5. TRUNK-BASED : BRANCHE COURTE + FEATURE FLAG + "git merge --squash"
# ==============================================================================
#    - VAR=valeur commande : passe une variable d'environnement temporaire à cette seule exécution
#    - sys.path.insert(0, 'src') : indique à Python où importer le module src/config.py
#    - merge --squash : compresse tous les commits de la branche en 1 seule modif prête dans le Carton (à commiter)
git switch -c feat/flag-vip-tier2
echo "import os" >> src/config.py
git add src/config.py && git commit -m "wip: import os"
echo 'FEATURE_VIP_TIER2 = os.getenv("FEATURE_VIP_TIER2", "false").lower() == "true"' >> src/config.py
git add src/config.py && git commit -m "wip: interrupteur FEATURE_VIP_TIER2 (OFF par défaut)"

python3 -c "import sys; sys.path.insert(0, 'src'); import config; print('Flag OFF :', config.FEATURE_VIP_TIER2)"
FEATURE_VIP_TIER2=true python3 -c "import sys; sys.path.insert(0, 'src'); import config; print('Flag ON  :', config.FEATURE_VIP_TIER2)"

git switch main
git merge --squash feat/flag-vip-tier2
git commit -m "feat(flags): ajout FEATURE_VIP_TIER2 sous Feature Flag (OFF par défaut)"
git branch -D feat/flag-vip-tier2
git push origin main`,
        expected: 'Vous avez vécu un vrai conflit de rebase (--abort puis --continue), vu --autosquash condenser un fixup, vu --onto détacher une sous-branche, vu cherry-pick -x tracer le SHA source et validé merge --squash + Feature Flag !'
      },
      {
        id: 'd1-s6',
        title: 'Étape 6 — Conflit de Fusion (merge --abort puis Résolution) + Piège Réel : Annuler un Merge Commit (git revert -m 1)',
        goal: 'Provoquer un conflit de fusion sur REQUEST_TIMEOUT_MS, tester git merge --abort, résoudre proprement dans nano, PUIS vivre le piège classique de git revert sur un Merge Commit (pourquoi -m 1 est obligatoire !).',
        commands: `# 1. Branche feature qui passe le timeout à 8000ms :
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

# 4. TEST DU SIÈGE ÉJECTABLE D'URGENCE :
git merge --abort
git status -s                         # -> Vide ! Retour instantané avant le merge !

# 5. Relancer la fusion pour résoudre le conflit pour de vrai :
git merge feature/timeout-long || true
cat src/config.py`,
        note: 'Ouvrez maintenant le fichier avec : nano src/config.py — Supprimez les lignes <<<<<<< HEAD, ======= et >>>>>>> feature/timeout-long pour ne garder que : REQUEST_TIMEOUT_MS = 5000 puis enregistrez (Ctrl+O, Entrée, Ctrl+X) et exécutez la suite (qui démontre aussi git revert -m 1 sur un commit de fusion !) :',
        followUpCommands: `# 1. Vérifier qu'aucune balise de conflit ne subsiste (grep -rnE : récursif, n° ligne, regex étendue) :
grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src/config.py || echo "[OK] 0 balise résiduelle"
git add src/config.py
git commit -m "fix(config): résolution du conflit timeout à 5000ms"
git branch -d feature/timeout-long

# 2. BONUS ENTREPRISE : Comment annuler une branche entière déjà fusionnée (--no-ff) ?
git switch -c feature/test-revert-merge
echo "TEMP_FEATURE = True" >> src/config.py
git add src/config.py && git commit -m "feat: fonctionnalité temporaire à annuler"
git switch main
git merge --no-ff feature/test-revert-merge -m "Merge branch 'feature/test-revert-merge'"
MERGE_SHA=$(git rev-parse --short HEAD)
git branch -d feature/test-revert-merge

# Observez l'erreur célèbre si on oublie -m 1 sur un Merge Commit (--no-edit = garde le message auto sans ouvrir nano) :
git revert "$MERGE_SHA" --no-edit || echo "[VU !] Git exige -m 1 pour savoir quelle lignée parente (1 = main) garder !"
# Avec -m 1 (--mainline 1 = parent n°1 = main), toute la branche fusionnée est proprement annulée !
git revert -m 1 "$MERGE_SHA" --no-edit
git push origin main
git log --oneline --graph --decorate -n 6   # -n 6 : affiche les 6 derniers commits`,
        expected: 'Conflit résolu à 5000ms, erreur "is a merge but no -m option was given" observée en direct, puis annulée proprement avec git revert -m 1.'
      },
      {
        id: 'd1-s7',
        title: 'Étape 7 — Enquête Médico-Légale : git blame -L, git log -S (Pickaxe), git log -L, git bisect run & git revert',
        goal: 'Simuler un bug sournois noyé dans plusieurs commits poussés sur main : retrouver l’auteur avec git blame -L, faire de l’archéologie de code avec git log -S et -L, laisser git bisect run démasquer le coupable automatiquement, puis réparer proprement avec git revert.',
        commands: `# 1. Simuler 3 nouveaux commits poussés sur main (dont un bug caché au commit n°1 !) :
sed -i 's/DEFAULT_TAX_RATE = 0.08/DEFAULT_TAX_RATE = -0.08/' src/config.py
git add src/config.py && git commit -m "refactor(tax): ajustement paramètres fiscaux"

echo 'SUPPORT_EMAIL = "sre@pulse-order.local"' >> src/config.py
git add src/config.py && git commit -m "chore(config): ajout contact équipe SRE"

echo 'PAGINATION_LIMIT = 50' >> src/config.py
git add src/config.py && git commit -m "feat(api): limite de pagination par défaut à 50"
git push origin main

# 2. ENQUÊTE N°1 — Qui a touché aux 6 premières lignes de src/config.py (-L 1,6 = plage des lignes 1 à 6) ?
git blame -L 1,6 src/config.py

# 3. ENQUÊTE N°2 — Archéologie de code :
#    - git log -S "texte" (Pickaxe) : retrouve TOUS les commits ayant ajouté, modifié ou supprimé ce texte !
#    - git log -L 1,4:src/config.py : affiche toute l'évolution historique des lignes 1 à 4 depuis le 1er jour !
git log -S "DEFAULT_TAX_RATE" --oneline
git log -L 1,4:src/config.py -n 2

# 4. ENQUÊTE N°3 — Trouver automatiquement QUEL commit a cassé la règle (DEFAULT_TAX_RATE >= 0) depuis v0.1.0 :
#    Comment fonctionne "git bisect run" ? Git coupe l'historique en 2 et lance la commande Python sur chaque commit :
#    - Code Linux 0 (sys.exit(0)) -> Git marque le commit GOOD (sain)
#    - Code Linux 1 (sys.exit(1)) -> Git marque le commit BAD (buggé)
git bisect start
git bisect bad HEAD
git bisect good v0.1.0
git bisect run python3 -c "import sys; sys.path.insert(0, 'src'); import config; sys.exit(0 if config.DEFAULT_TAX_RATE >= 0 else 1)"

# $(...) capture le SHA court depuis "refs/bisect/bad" (repère auto posé par Git sur le 1er commit coupable),
# puis "git bisect reset" quitte le mode enquête et vous ramène sur la branche main :
BAD_SHA=$(git rev-parse --short refs/bisect/bad)
echo "Commit coupable démasqué par bisect : $BAD_SHA"
git bisect reset

# 5. RÉPARATION SÛRE SUR MAIN PARTAGÉ : "git revert" crée un commit inverse (--no-edit garde le message auto)
git revert "$BAD_SHA" --no-edit
git push origin main
python3 -c "import sys; sys.path.insert(0, 'src'); import config; print('DEFAULT_TAX_RATE réparé =', config.DEFAULT_TAX_RATE)"`,
        expected: 'git blame, git log -S/-L et git bisect run isolent le commit coupable automatiquement, et git revert restaure DEFAULT_TAX_RATE = 0.08.'
      },
      {
        id: 'd1-s8',
        title: 'Étape 8 — .gitignore, Fuite de .env (git rm --cached) & Purge Totale de l’Historique avec git filter-repo',
        goal: 'Comprendre les DEUX niveaux de remédiation d’un secret commité : (1) git rm --cached détache .env des prochains commits en le gardant sur disque, mais le laisse lisible dans le passé ; (2) git filter-repo l’expurge de 100 % des anciens commits.',
        commands: `# 1. Simulation de l'erreur classique : commiter un fichier .env par inadvertance
echo "DB_PASSWORD=super_secret_local" > .env
git add .env
git commit -m "wip: ajout accidentel de .env"

# 2. Créer un .gitignore Python complet (git ls-files liste les fichiers suivis par Git -> .env y est ENCORE !) :
printf '.env\n.venv/\n__pycache__/\n*.pyc\n.pytest_cache/\n.coverage\n*.log\n' > .gitignore
git ls-files .env

# 3. Niveau 1 : détacher .env de l'Index Git (--cached = retirer du suivi Git SANS supprimer le fichier du disque Ubuntu !)
git rm --cached .env
git add .gitignore
git commit -m "chore: retrait de .env du suivi Git et ajout .gitignore Python"
git push origin main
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
cd ~/bootcamp-cicd/pulse-order && rm -rf /tmp/audit-purge`,
        expected: 'git rm --cached retire .env du suivi futur tout en le laissant sur disque, et git filter-repo efface définitivement toute trace du secret dans les anciens commits.'
      },
      {
        id: 'd1-s9',
        title: 'Étape 9 — Maîtriser Stash (-u / show -p / --keep-index / branch), Restore (--source), Reset (--soft / --mixed / --hard) & Commit par erreur sur main',
        goal: 'Pratiquer en direct chaque nuance d’annulation et de mise de côté : les 3 niveaux de git reset (--soft vs --mixed vs --hard), git restore --source=v0.1.0, git stash branch & --keep-index, et comment déplacer un commit fait par erreur sur main vers une nouvelle branche !',
        commands: `# 1. Tiroirs Stash complets :
#    - stash push -u -m "..." : range le chantier (-u = --include-untracked inclut les fichiers neufs ; -m = titre)
#    - stash show -p stash@{0} : -p (--patch) affiche le diff ligne par ligne du tiroir n°0 AVANT de l'appliquer !
echo "# brouillon en cours" >> README.md
echo "TEMP_NOTE = 1" > src/temp_note.py
git stash push -u -m "wip: readme + fichier neuf"
git stash list                        # -> Affiche stash@{0} (le tiroir n°0 tout en haut de la pile)
git stash show -p stash@{0}           # -> Inspecter le diff exact du tiroir AVANT de l'appliquer !
git stash apply stash@{0}             # -> Ré-applique le code tout en gardant stash@{0} en secours
git stash drop stash@{0}              # -> Supprime proprement le tiroir une fois vérifié

# 2. Annuler dans l'éditeur (restore), sortir du carton (--staged), restaurer depuis un vieux tag (--source) & clean -nd :
git add README.md
git restore --staged README.md        # Sort du carton (annule git add), garde la modif
git restore README.md                 # Remet README.md identique au dernier commit
git clean -nd                         # TOUJOURS simuler (-n = --dry-run, -d = dossiers) avant de supprimer !
git clean -fd                         # Supprime réellement src/temp_note.py (-f = --force)

# Récupérer un seul fichier exactement tel qu'il existait au tag v0.1.0 (--source=v0.1.0) puis revenir à HEAD :
git restore --source=v0.1.0 src/config.py
git diff src/config.py | head -n 12   # Voyez tout ce qui a changé depuis v0.1.0 !
git restore src/config.py             # Remet src/config.py à la version actuelle (HEAD)

# 3. COMPARER EN DIRECT LES 3 NIVEAUX DE "git reset" (--soft vs --mixed vs --hard) :
#    (Rappel : HEAD~1 signifie "1 commit avant HEAD", c'est-à-dire le commit parent direct)
echo "RESET_DEMO = 1" >> src/config.py
git add src/config.py && git commit -m "wip: test des 3 modes de reset"
# A) --soft : défait le commit, laisse src/config.py PRÊT dans le Carton (Staging) :
git reset --soft HEAD~1
git status -s                         # -> "M  src/config.py" (colonne 1 = dans le Carton !)
git commit -m "wip: re-commité après --soft"
# B) --mixed (mode par défaut !) : défait le commit ET vide le Carton, mais GARDE le fichier modifié sur l'établi :
git reset --mixed HEAD~1
git status -s                         # -> " M src/config.py" (colonne 2 = sur l'Établi, hors Carton !)
git restore src/config.py

# 4. SCÉNARIO RÉEL N°1 : "Oups ! J'ai commité sur main au lieu de créer une branche feature !"
echo "ACCIDENTAL_MAIN_WORK = True" >> src/config.py
git add src/config.py && git commit -m "feat: travail fait par erreur sur main !"
# Réparation en 3 commandes propres (sans rien perdre !) :
git switch -c feature/sauve-de-main   # 1) Pose une nouvelle branche sur votre commit
git switch main                       # 2) Revient sur main
git reset --hard origin/main          # 3) Remet main propre aligné sur le serveur
git log feature/sauve-de-main --oneline -n 2   # -> Votre commit est sain et sauf sur sa branche !
git branch -D feature/sauve-de-main`,
        expected: 'Vous voyez concrètement la différence colonne 1 vs colonne 2 entre --soft et --mixed, restore --source=v0.1.0, et la réparation instantanée d’un commit fait par erreur sur main.'
      },
      {
        id: 'd1-s10',
        title: 'Étape 10 — Laboratoire des 6 Catastrophes Git : Provoquer & Réparer (HEAD détaché, branch -D, fsck, rm -rf src/, index.lock & Force-Push sur origin/main !)',
        goal: 'Vivre et réparer de vos propres mains les 6 catastrophes les plus effrayantes d’entreprise afin de ne plus JAMAIS paniquer devant un terminal Git — y compris restaurer un serveur origin/main écrasé par un git push --force !',
        commands: `# ==============================================================================
# CATASTROPHE 1 & 2 — Commit orphelin en HEAD détaché + Branche supprimée (branch -D)
# ==============================================================================
#    - git checkout v0.1.0 : bascule volontairement sur un tag -> mode "HEAD détaché" (hors de toute branche)
#    - HEAD@{1} : position où pointait HEAD il y a 1 mouvement dans la boîte noire "git reflog" (.git/logs/HEAD)
git checkout v0.1.0
echo "# essai hors branche" >> README.md
git add README.md && git commit -m "exp: commit orphelin en HEAD détaché"
ORPHAN_SHA=$(git rev-parse --short HEAD)
git switch main                       # Le commit orphelin disparaît de git log !
git reflog -n 4                       # Observez HEAD@{1} dans .git/logs/HEAD !
git show --stat HEAD@{1}
git branch feature/sauvetage "$ORPHAN_SHA"     # Sauvé !
git branch -D feature/sauvetage                # OUPS : supprimée avec -D !
git branch feature/sauvetage "$ORPHAN_SHA"     # Ressuscitée en 1 seconde via reflog !
git branch -D feature/sauvetage

# ==============================================================================
# CATASTROPHE 3 — Commit écrasé (reset --hard) + Fichier "git add" JAMAIS commité (fsck --lost-found)
# ==============================================================================
echo "VIP_DISCOUNT = 0.25" >> src/config.py
git add src/config.py && git commit -m "feat(vip): 4 heures de travail sur la remise VIP"
LOST_SHA=$(git rev-parse --short HEAD)
git reset --hard HEAD~1               # Disparu de git log !
git reset --hard "$LOST_SHA"          # Ressuscité via reflog !
git reset --hard HEAD~1               # Retour propre

#    - git reset --hard HEAD : remet l'Établi + le Carton exactement comme HEAD (efface toute modif non commitée)
#    - grep -rnwl : -r (récursif), -n (n° ligne), -w (mot entier), -l (affiche UNIQUEMENT le chemin du fichier trouvé)
echo 'SECRET_FORMULA = "42-devops"' > src/jamais_commite.py
git add src/jamais_commite.py         # Écrit un Blob dans .git/objects/ SANS aucun git commit !
git reset --hard HEAD                 # Écrase tout : src/jamais_commite.py disparaît du disque !
git fsck --lost-found                 # Extrait tous les Blobs orphelins dans .git/lost-found/other/
BLOB_RESCUE=$(grep -rnwl "42-devops" .git/lost-found/other/ | head -n 1)
echo "Fichier jamais commité ressuscité depuis : $BLOB_RESCUE" && cat "$BLOB_RESCUE"

# ==============================================================================
# CATASTROPHE 4 — Quelqu'un a tapé "rm -rf src/" !
# ==============================================================================
#    - 2>/dev/null : masque le message d'erreur "No such file or directory" (flux d'erreur n°2)
rm -rf src/
ls -la src/ 2>/dev/null || echo "[PANIQUE ?] Tout le dossier src/ a disparu du disque !"
git restore .                         # "." = tout le répertoire courant -> restaure 100 % de src/ en 0,05s !
ls -la src/

# ==============================================================================
# CATASTROPHE 5 — Crash en plein milieu d'un git add : le verrou fantôme ".git/index.lock" !
# ==============================================================================
#    - touch <fichier> : crée un fichier vide sur disque
#    - ps aux | grep '[g]it' : liste tous les processus ; les crochets [g] empêchent grep de se trouver lui-même !
touch .git/index.lock                 # Simule un crash brutal qui laisse le verrou sur disque
git add README.md || echo "[VU !] Git bloque : Unable to create .git/index.lock: File exists !"
ps aux | grep '[g]it' || echo "Aucun processus git actif -> suppression sûre du verrou"
rm -f .git/index.lock
git status -s                         # -> Débloqué !

# ==============================================================================
# CATASTROPHE 6 (LA PLUS CÉLÈBRE !) — Un collègue écrase origin/main avec "git push --force" !
# ==============================================================================
#    - git --git-dir=<chemin> : interroge ou configure directement le dépôt bare du serveur SANS "cd" dedans
#    - refspec "<source>:<destination>" : "\${GOOD_MAIN_SHA}:main" = "pousse ce SHA précis sur la branche main distante"
#    - receive.denyNonFastForwards true : règle serveur qui refuse TOUT push non Fast-Forward (bloque --force !)
GOOD_MAIN_SHA=$(git rev-parse --short HEAD)
echo "Dernier bon SHA de main avant catastrophe : $GOOD_MAIN_SHA"

# Un stagiaire recule de 3 commits et force-push sur le serveur origin/main :
git reset --hard HEAD~3
git push --force origin main          # CATASTROPHE : 3 commits viennent de disparaître du serveur !
git --git-dir="$HOME/serveur-git/pulse-order.git" log --oneline -n 3

# SAUVETAGE EN 5 SECONDES grâce à git reflog show origin/main + refspec <SHA>:main :
git reflog show origin/main -n 3      # La boîte noire locale a gardé l'ancien SHA sain !
git push --force-with-lease origin "\${GOOD_MAIN_SHA}:main"
git reset --hard "$GOOD_MAIN_SHA"
git --git-dir="$HOME/serveur-git/pulse-order.git" log --oneline -n 3   # -> 100 % restauré !

# VERROUILLAGE DÉFINITIF DU SERVEUR BARE (empêche TOUT futur force-push destructeur !) :
git --git-dir="$HOME/serveur-git/pulse-order.git" config receive.denyNonFastForwards true
git push --force origin HEAD~1:main || echo "[PARFAIT] Le serveur verrouillé rejette désormais tout --force !"`,
        expected: 'Les 6 catastrophes réelles (dont rm -rf src/, .git/index.lock et un vrai force-push sur origin/main) sont provoquées, réparées à 100 %, puis le serveur est verrouillé contre tout futur --force !'
      },
      {
        id: 'd1-s11',
        title: 'Étape 11 — Multi-OS Linux (ext4) / Windows (NTFS) & Gros Binaires : .gitattributes, chmod +x dans Git & Git LFS',
        goal: 'Verrouiller les fins de ligne LF pour toute l’équipe (.gitattributes), forcer le bit exécutable Linux 100755 dans l’Index Git (update-index --chmod=+x) et stocker un modèle binaire via Git LFS en vérifiant son pointeur de 130 octets.',
        commands: `# 1. Créer .gitattributes à la racine pour éliminer 100 % des bugs CRLF Windows / Linux :
#    - text=auto : détecte automatiquement les fichiers texte  |  eol=lf : impose les fins de ligne UNIX (\\n)
#    - binary    : interdit à Git de modifier le moindre octet dans les images / archives
printf '* text=auto eol=lf\n*.sh text eol=lf\n*.py text eol=lf\n*.yml text eol=lf\nDockerfile text eol=lf\n*.png binary\n*.tar.gz binary\n' > .gitattributes

# 2. Simuler un script Bash créé sous Windows/NTFS (chmod 644 = rw-r--r--, non exécutable -> planterait en CI !) :
#    - set -euo pipefail : -e (stoppe à la 1re erreur), -u (erreur si variable inconnue), -o pipefail (propage les erreurs de pipe "|")
mkdir -p scripts
printf '#!/usr/bin/env bash\nset -euo pipefail\necho "[OK] PulseOrder env check"\n' > scripts/check-env.sh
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
# (Note Linux : dd copie des blocs bruts — if=/dev/zero = source de zéros, of=... = fichier créé,
#  bs=1024 = blocs de 1 Ko, count=64 = 64 blocs soit 64 Ko, status=none = mode silencieux)
dd if=/dev/zero of=models/fraud_detector.onnx bs=1024 count=64 status=none
git add models/fraud_detector.onnx
git commit -m "feat(ml): suivi du modèle binaire fraud_detector.onnx via Git LFS"

# 4. Vérifier la liste LFS et PROUVER que .git/objects/ ne stocke qu'un pointeur texte de ~130 octets !
git lfs ls-files
git cat-file -p HEAD:models/fraud_detector.onnx`,
        expected: 'scripts/check-env.sh passe de 100644 à 100755 dans l’Index Git, et git cat-file -p affiche le pointeur léger "version https://git-lfs.github.com/spec/v1" (oid sha256 + size) au lieu des octets binaires !'
      },
      {
        id: 'd1-s12',
        title: 'Étape 12 — Installer un vrai Hook de sécurité local .git/hooks/pre-commit',
        goal: 'Automatiser le blocage local des balises de conflit oubliées et des secrets écrits en dur avant même la création du commit.',
        commands: `# Ouvrir .git/hooks/pre-commit avec nano :
# (Rappel : "#!/usr/bin/env bash" = shebang Linux ; "exit 1" = code retour d'erreur qui force Git à ANNULER le commit ;
#  "\\s*=" dans grep -rnE signifie "zéro ou plusieurs espaces suivis du signe =")
nano .git/hooks/pre-commit
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail
if grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src/ 2>/dev/null; then
  echo "[BLOQUÉ] Marqueurs de conflit détectés dans src/ !"
  exit 1
fi
if grep -rnE '(API_SECRET|DB_PASSWORD)\\s*=' src/ 2>/dev/null; then
  echo "[BLOQUÉ] Secret codé en dur détecté dans src/ !"
  exit 1
fi
echo "[PRE-COMMIT OK] Aucun conflit ni secret détecté."

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# chmod +x rend le hook exécutable (indispensable : sans +x, Git ignore le fichier silencieusement !)
chmod +x .git/hooks/pre-commit

# Test réel : tenter de commiter un secret -> le hook doit refuser !
echo 'API_SECRET = "sk_live_123456"' >> src/config.py
git add src/config.py
git commit -m "test: secret interdit" || echo "Parfait : le hook a bloqué le commit !"

# Nettoyage du test
git restore --staged src/config.py
git restore src/config.py`,
        expected: '[BLOQUÉ] Secret codé en dur détecté dans src/ ! — Git refuse d’enregistrer le commit.'
      },
      {
        id: 'd1-s13',
        title: 'Étape 13 — (Collaboratif en ligne — GitHub) Dépôt Partagé, Protection main, Pull Request & Comparatif en Direct git vs gh (GitHub CLI)',
        goal: 'Pratiquer le vrai flux d’équipe sur un dépôt partagé unique (Branch Protection, Request Changes, Approve, Squash & Merge) tout en voyant concrètement la différence entre les commandes universelles git et les commandes spécifiques gh (GitHub CLI).',
        commands: `# ==============================================================================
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
#      - gh auth login : connecte votre terminal à votre compte GitHub.com (OAuth navigateur ou token PAT)
#      - --base = branche cible main | --head = votre branche source | --title & --body = titre et texte de la PR
#      - gh pr list : liste les PR ouvertes | gh pr checks : affiche le statut des tests CI sur la PR
#      gh auth login
#      gh pr create --base main --head feature/prenom-profil --title "feat(team): fiche de prenom" --body "Ajout profil équipe"
#      gh pr list
#      gh pr checks
#    (Sur GitLab on utiliserait "glab mr create", sur Gitea "tea pr create" — et jamais "hg" qui est Mercurial !)`,
        note: 'PARTIE C — RELECTURE DE LA PULL REQUEST (Navigateur GitHub OU gh CLI) : 1) Si vous passez par le Web : cliquez "Compare & pull request" -> sélectionnez le Formateur dans "Reviewers" -> "Create pull request". 2) Le Formateur demande une modification : onglet "Files changed" -> "+" sur la ligne 1 -> "Ajoute ton rôle DevOps ligne 2 STP" -> "Request changes" (ou en terminal : gh pr review <NUMERO_PR> --request-changes -b "Ajoute ton rôle DevOps ligne 2 STP", où -b = --body). 3) L’étudiant corrige sur sa VM Ubuntu (SANS recréer de 2e PR) :',
        followUpCommands: `# ==============================================================================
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
git log --oneline --graph -n 10`,
        expected: 'Le push direct sur main est rejeté, la différence entre commandes universelles git et commandes API gh est maîtrisée en pratique, et le cycle Request Changes -> Fix -> Approve -> Squash & Merge réussit.'
      },
      {
        id: 'd1-s14',
        title: 'Étape 14 — Conflit Réel sur Pull Request : Pas-à-Pas Complet entre Dev A, Dev B et le Chef de Projet',
        goal: 'Reproduire exactement un vrai conflit de production : Dev A et Dev B modifient la même ligne de team-config.py sur le dépôt partagé, le Chef de Projet fusionne Dev A en premier, la PR de Dev B passe en conflit sur GitHub, et Dev B résout le conflit ligne par ligne sans rien deviner.',
        commands: `# ==============================================================================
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
git push -u origin feature/devB-timeout`,
        note: 'PARTIE D — DÉCLENCHEMENT DU CONFLIT SUR GITHUB : 1) Dev A ouvre sa PR #1 (feature/devA-timeout -> main) et Dev B ouvre sa PR #2 (feature/devB-timeout -> main). Les DEUX PR affichent d’abord "Able to merge" (vert). 2) Le Chef de Projet ouvre PR #1 (Dev A) -> "Files changed" -> "Approve" -> "Squash and merge". 3) Maintenant, rafraîchissez PR #2 (Dev B) : GitHub bloque le bouton Merge et affiche en rouge "This branch has conflicts that must be resolved — Conflicting files: team-config.py" ! Dev B lance alors la résolution exacte ci-dessous :',
        followUpCommands: `# ==============================================================================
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
cat team-config.py`,
        expected: 'PR #2 passe de "This branch has conflicts" (rouge) à "No conflicts" (vert) dès le git push, est approuvée puis fusionnée, et team-config.py vaut 5000ms chez tout le monde.'
      },
      {
        id: 'd1-s15',
        title: 'Étape 15 — (Cap On-Premise Souverain) Lancer Gitea en binaire natif sur Ubuntu (:3000, zéro Docker requis !)',
        goal: 'Déployer votre propre forge Git privée (Pull Requests + Protection main 100 % hors-ligne, ~150 Mo RAM) avec un simple exécutable Linux, avant même de voir Docker au Jour 3 !',
        commands: `# 1. Télécharger l'exécutable unique Gitea pour Linux x86_64 (-o gitea = nom du fichier enregistré ; chmod +x = rendre exécutable) :
mkdir -p ~/gitea && cd ~/gitea
curl -fsSL -o gitea https://dl.gitea.com/gitea/1.22.6/gitea-1.22.6-linux-amd64
chmod +x gitea

# 2. Démarrer Gitea en arrière-plan sur le port 3000 et vérifier ses en-têtes HTTP :
#    - nohup ... & : laisse tourner le serveur en arrière-plan même si le terminal est fermé
#    - > gitea.log 2>&1 : redirige la sortie normale (>) ET les erreurs (2>&1) dans le fichier gitea.log
#    - curl -fsS -I : -I (--head) récupère uniquement les en-têtes HTTP (ex: HTTP/1.1 200 OK)
nohup ./gitea web --port 3000 > ~/gitea/gitea.log 2>&1 &
sleep 3
curl -fsS -I http://127.0.0.1:3000 | head -n 5`,
        note: 'Ouvrez http://127.0.0.1:3000 pour initialiser Gitea (SQLite3 par défaut, zéro base externe requise), créez le dépôt pulse-order et poussez avec git push http://127.0.0.1:3000/admin/pulse-order.git main ! (Une fois Docker maîtrisé au Jour 3, retrouvez l’atelier complet 3h00 avec Webhooks Jenkins dans Addendum -> 5. Stack On-Premise -> 1. Gitea.)',
        expected: 'HTTP/1.1 200 OK : vous disposez dès le Jour 1 de votre propre GitHub 100 % privé sur votre VM Ubuntu, sans Docker !'
      }
    ],
    checklist: [
      'Git, Git LFS, git-filter-repo, gh (GitHub CLI), Python 3 et open-vm-tools-desktop installés sur ma VM Ubuntu 24.04.',
      'Hiérarchie git config maîtrisée : 9+ valeurs --global configurées, surcharge --local / --unset et --list --show-origin --show-scope vérifiés.',
      'Entrailles .git/ inspectées : git add -u, git mv, commit --amend, git cat-file -t/-p (Commit -> Tree -> Blob) et Packfile (git gc).',
      'Serveur bare origin relié, git remote set-url, git fetch --prune, merge --ff-only et shallow clone CI (--depth 1 + git -C) testés.',
      'Cycle complet des branches : switch -c, branch -m, diff .. vs ..., merge --no-ff, tag v0.1.0, vrai conflit de rebase (--abort/--continue), --fixup/--autosquash, --onto, cherry-pick -x et merge --squash + Feature Flag.',
      'Conflit de fusion résolu dans nano + piège git revert -m 1 sur un Merge Commit pratiqué en direct.',
      'Enquête de production réussie : git blame -L, git log -S (Pickaxe), git log -L, git bisect run et git revert --no-edit.',
      'Fuite .env traitée aux 2 niveaux : git rm --cached (+ .gitignore) ET purge complète d’historique via git filter-repo.',
      'Arsenal d’annulation validé : stash -u/show -p/apply/drop, restore --source=v0.1.0, clean -nd, reset --soft vs --mixed vs --hard, et sauvetage d’un commit fait par erreur sur main.',
      '6 catastrophes provoquées et réparées en direct : HEAD détaché, branch -D, reset --hard, fsck --lost-found, rm -rf src/, crash .git/index.lock et restauration d’un force-push sur origin/main + verrou receive.denyNonFastForwards.',
      'Multi-OS (.gitattributes + update-index --chmod=+x), Git LFS, Hook pre-commit, PR collaborative (git vs gh CLI), conflit PR et Gitea (:3000) validés.'
    ]
  },

  'day-02': {
    title: 'TP Jour 2 : Intégration Continue (CI) Réelle sur VM Ubuntu — Python 3, Tornado, Ruff & Pytest',
    environmentBadge: 'Ubuntu 24.04 LTS · Python 3.12 · Tornado · Ruff · Pytest',
    intro:
      '100 % autonome (zéro dépendance bloquante au Jour 1) : vous construisez l’API web Tornado complète (config.py + pricing.py + app.py), installez Ruff et Pytest, et automatisez un portail CI Fail-Fast avec couverture >= 80 %.',
    prerequisites: [
      'Ce TP est 100 % indépendant : tous les fichiers nécessaires (y compris src/config.py) sont inclus dans ce Jour 2 !',
      'VM Ubuntu 24.04 LTS (pour installer Tornado, Ruff et Pytest via pip ou votre miroir Nexus).'
    ],
    steps: [
      {
        id: 'd2-s0',
        title: 'Étape 0 — Installer les paquets Python/Ubuntu, créer .venv et installer Ruff, Bandit & Pytest',
        goal: 'Garantir que python3-venv et git sont présents sur Ubuntu 24.04 (même si vous démarrez sur une VM neuve au Jour 2), isoler les dépendances dans .venv, installer la suite CI/DevSecOps et figer requirements.txt.',
        commands: `# 1. Installer les paquets système Ubuntu 24.04 requis (sans python3-venv, "python3 -m venv" échoue !) :
sudo apt update
sudo apt install -y git python3 python3-venv python3-pip curl jq ca-certificates nano

# 2. Initialiser le dossier du projet et créer l'environnement virtuel Python isolé (.venv) :
#    (-m venv exécute le module standard Python venv ; source activate bascule pip/python dans .venv)
mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order
[ -d .git ] || git init -b main
python3 -m venv .venv
source .venv/bin/activate

# 3. Installer et épingler le serveur Tornado + toute la suite CI/DevSecOps (Linter, SAST, SCA, Tests & Couverture) :
pip install --upgrade pip
pip install tornado==6.6.1 ruff==0.9.6 bandit==1.8.3 pip-audit==2.7.3 pytest==9.0.3 pytest-cov==6.0.0
pip freeze > requirements.txt

# 4. Vérifier que chaque outil CI/DevSecOps est bien installé dans .venv :
python --version && ruff --version && bandit --version | head -n 1 && pip-audit --version && pytest --version
cat requirements.txt`,
        expected: 'Votre invite affiche (.venv) et requirements.txt liste tornado==6.6.1, ruff==0.9.6, bandit==1.8.3, pip-audit==2.7.3, pytest==9.0.3 et pytest-cov==6.0.0.'
      },
      {
        id: 'd2-s1',
        title: 'Étape 1 — Construire et comprendre l’architecture 2 couches (src/pricing.py + src/app.py)',
        goal: 'Ne JAMAIS tout mélanger dans un seul fichier ! Nous séparons le cerveau métier pur (src/pricing.py, testable en 1 ms sans réseau) de la couche web Tornado (src/app.py, qui gère uniquement HTTP/JSON).',
        commands: `mkdir -p src tests scripts
# __init__.py indique à Python que src/ et tests/ sont des packages importables (from src.pricing import ...)
touch src/__init__.py tests/__init__.py

# ==============================================================================
# FICHIER 0 : src/config.py — Constantes partagées (inclus ici pour rendre le Jour 2 100 % autonome !)
# ==============================================================================
# Ouvrir src/config.py avec nano :
nano src/config.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
SERVICE_NAME = "pulse-order"
REQUEST_TIMEOUT_MS = 5000
DEFAULT_TAX_RATE = 0.08
PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}

# ==============================================================================
# FICHIER 1 : src/pricing.py — Logique métier PURE (zéro dépendance HTTP/Tornado)
# ==============================================================================
# Ouvrir src/pricing.py avec nano :
nano src/pricing.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
from src.config import DEFAULT_TAX_RATE, PROMO_CODES

# Règles métier centralisées en constantes (faciles à modifier et à tester)
FREE_SHIPPING_THRESHOLD = 100.0
STANDARD_SHIPPING_FEE = 12.0


def calculate_order_summary(items, promo_code=None, tax_rate=DEFAULT_TAX_RATE):
    # 1. Validation défensive des entrées : rejeter immédiatement toute donnée incohérente
    if not isinstance(items, list) or len(items) == 0:
        raise ValueError("La commande doit contenir au moins un article.")
    if tax_rate < 0 or tax_rate > 0.5:
        raise ValueError("Le taux de TVA doit être compris entre 0 et 0.5.")

    # 2. Calcul du sous-total brut en vérifiant chaque article (prix >= 0, quantité > 0)
    subtotal = 0.0
    for item in items:
        price = item.get("price", -1)
        qty = item.get("quantity", 0)
        if not isinstance(price, int | float) or price < 0 or qty <= 0:
            raise ValueError(f"Article invalide : {item.get('name', 'inconnu')}")
        subtotal += price * qty

    # 3. Normalisation du code promo (" devops20 " -> "DEVOPS20") pour tolérer la saisie humaine
    normalized = promo_code.strip().upper() if promo_code else None
    discount_rate = PROMO_CODES.get(normalized, 0.0) if normalized else 0.0
    discount_amount = round(subtotal * discount_rate, 2)
    discounted_subtotal = round(subtotal - discount_amount, 2)

    # 4. Frais de port offerts dès 100 € APRÈS remise, puis TVA et total arrondis au centime
    shipping = 0.0 if discounted_subtotal >= FREE_SHIPPING_THRESHOLD else STANDARD_SHIPPING_FEE
    tax = round(discounted_subtotal * tax_rate, 2)
    total = round(discounted_subtotal + tax + shipping, 2)

    return {
        "subtotal": round(subtotal, 2),
        "discount_amount": discount_amount,
        "discounted_subtotal": discounted_subtotal,
        "shipping": shipping,
        "tax": tax,
        "total": total,
        "applied_promo": normalized if discount_rate > 0 else None,
    }

# ==============================================================================
# FICHIER 2 : src/app.py — Couche HTTP Tornado (traduit HTTP <-> src/pricing.py)
# ==============================================================================
# Ouvrir src/app.py avec nano :
nano src/app.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json
import os

import tornado.ioloop
import tornado.web

from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary


# Handler 1 : Sonde de santé GET /healthz (utilisée par Docker, Nginx et Kubernetes !)
class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        self.write({"status": "ok", "service": SERVICE_NAME})


# Handler 2 : API métier POST /api/quote (lit le JSON, appelle pricing.py, renvoie HTTP 200 ou 400)
class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        try:
            # Décode le corps JSON envoyé par le client (ex: curl -d '{"items":[...]}')
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"),
                payload.get("promo_code"),
                payload.get("tax_rate", 0.08),
            )
            self.set_status(200)
            self.write({"ok": True, "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            # Transforme une erreur de saisie client en HTTP 400 propre (et NON en crash HTTP 500 !)
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})


# Fonction factory make_app() : indispensable pour que les tests d'intégration puissent
# instancier l'API Tornado en mémoire SANS bloquer sur IOLoop.start() !
def make_app():
    return tornado.web.Application(
        [
            (r"/healthz", HealthHandler),
            (r"/api/quote", QuoteHandler),
        ]
    )


if __name__ == "__main__":
    # Port configurable par variable d'environnement (principe 12-Factor, Jour 5)
    port = int(os.environ.get("PORT", "8888"))
    app = make_app()
    # address="0.0.0.0" : obligatoire pour accepter le trafic dans un conteneur Docker (Jour 3)
    app.listen(port, address="0.0.0.0")  # nosec B104
    print(f"Serveur Tornado {SERVICE_NAME} démarré sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()`,
        note: 'Pourquoi cette séparation est-elle une règle d’or DevOps ? Parce que 70 % de vos bugs viennent de la logique métier (src/pricing.py) : en l’isolant de Tornado, on peut exécuter 100 tests unitaires en 50 millisecondes. Et grâce à make_app(), src/app.py reste testable en intégration HTTP sans lancer de vrai serveur à la main.',
        expected: 'Les deux modules commentés src/pricing.py et src/app.py sont créés proprement.'
      },
      {
        id: 'd2-s2',
        title: 'Étape 2 — Démarrer votre serveur Tornado et vérifier avec curl',
        goal: 'Constater que votre serveur Tornado répond en direct sur Ubuntu avant d’écrire les tests automatisés.',
        commands: `# Démarrer Tornado en arrière-plan (&) et capturer son PID ($!) pour l'arrêter proprement ensuite
python -m src.app &
TORNADO_PID=$!
sleep 1

# 1. Tester la sonde de santé (doit renvoyer HTTP 200 + {"status": "ok"})
curl -s http://127.0.0.1:8888/healthz && echo ""

# 2. Tester le calcul d'une vraie commande (3 x 50€ = 150€ - 20% = 120€ + 0€ port + 8% TVA = 129.6€)
#    (curl : -s = silencieux | -X POST = méthode HTTP | -H = en-tête HTTP | -d = corps JSON envoyé)
curl -s -X POST http://127.0.0.1:8888/api/quote \\
  -H "Content-Type: application/json" \\
  -d '{"items":[{"name":"Livre DevOps","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

# Arrêter proprement le serveur de test manuel (libère le port 8888 ; wait absorbe le message "Terminated")
kill "$TORNADO_PID" && wait "$TORNADO_PID" 2>/dev/null || true`,
        expected: '{"status": "ok", "service": "pulse-order"} puis {"ok": true, "quote": {..., "total": 129.6, "applied_promo": "DEVOPS20"}}.'
      },
      {
        id: 'd2-s3',
        title: 'Étape 3 — Configurer le Linter Statique Ruff et Pytest (pyproject.toml)',
        goal: 'Comprendre chaque famille de règles activées dans pyproject.toml (le fichier de configuration standard moderne en Python).',
        commands: `# Ouvrir pyproject.toml avec nano :
nano pyproject.toml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[tool.ruff]
line-length = 100          # Longueur max lisible d'une ligne en Code Review
target-version = "py312"   # Cible explicitement Python 3.12 (Ubuntu 24.04)

[tool.ruff.lint]
# Familles de règles activées :
#   E = Erreurs de style PEP 8 (pycodestyle)
#   F = Imports inutilisés, variables non définies (Pyflakes)
#   W = Avertissements d'espaces/formatage
#   B = Bugs subtils Python (flake8-bugbear, ex: argument mutable par défaut)
select = ["E", "F", "W", "B"]

[tool.pytest.ini_options]
# Ajoute la racine du projet au PYTHONPATH pour que "from src.pricing import ..." fonctionne partout
pythonpath = ["."]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Lancer l'analyse statique (check) ET la vérification de formatage (--check = lecture seule, sans modifier) :
ruff check .
ruff format --check .
# (Si un fichier était mal mis en page : "ruff format ." le reformate automatiquement ; "ruff check --fix ." nettoie les imports morts !)`,
        expected: 'All checks passed! et "files already formatted" (code de sortie 0).'
      },
      {
        id: 'd2-s4',
        title: 'Étape 4 — Tests Unitaires Pro : AAA, @pytest.fixture, @pytest.mark.parametrize, monkeypatch & Flags Pytest',
        goal: 'Protéger chaque règle métier critique avec les 3 patrons indispensables de Pytest (Fixture, Paramétrage multi-cas, Monkeypatch) et pratiquer les drapeaux de débogage rapide (-v, -k, -x, --lf, --durations=5).',
        commands: `# Ouvrir tests/test_pricing.py avec nano :
nano tests/test_pricing.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import pytest

import src.pricing as pricing_module
from src.pricing import calculate_order_summary


# 1. FIXTURE (@pytest.fixture) : fournit un panier propre et réutilisable sans duplication
@pytest.fixture
def sample_cart():
    return [{"name": "Livre Cloud", "price": 50, "quantity": 3}]


def test_standard_order_below_free_shipping():
    # Modèle AAA — Contrat : sous 100 €, les frais de port de 12 € DOIVENT être facturés
    # 1. ARRANGE (données d'entrée fixes et déterministes)
    items = [{"name": "Clavier", "price": 60, "quantity": 1}]
    # 2. ACT (appel direct à la fonction pure)
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    # 3. ASSERT (vérification de chaque champ calculé)
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0


# 2. PARAMÉTRAGE (@pytest.mark.parametrize) : 1 seule fonction -> 4 scénarios promo exécutés !
@pytest.mark.parametrize(
    "code,expected_promo,expected_discounted,expected_total",
    [
        ("devops20", "DEVOPS20", 120.0, 129.6),
        ("  BOOTCAMP10 ", "BOOTCAMP10", 135.0, 145.8),
        ("INCONNU", None, 150.0, 162.0),
        (None, None, 150.0, 162.0),
    ],
)
def test_promo_codes_parametrized(
    sample_cart, code, expected_promo, expected_discounted, expected_total
):
    result = calculate_order_summary(sample_cart, promo_code=code, tax_rate=0.08)
    assert result["applied_promo"] == expected_promo
    assert result["discounted_subtotal"] == expected_discounted
    assert result["shipping"] == 0.0
    assert result["total"] == expected_total


# 3. MONKEYPATCH : modifie une constante pour UN seul test sans polluer les autres
def test_custom_shipping_fee_with_monkeypatch(monkeypatch):
    monkeypatch.setattr(pricing_module, "STANDARD_SHIPPING_FEE", 25.0)
    result = calculate_order_summary([{"name": "Câble", "price": 20, "quantity": 1}], tax_rate=0.0)
    assert result["shipping"] == 25.0
    assert result["total"] == 45.0


def test_rejects_empty_cart_and_negative_price():
    # Contrat d'erreur : les entrées invalides doivent lever ValueError (jamais un total négatif !)
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])

    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Bug", "price": -5, "quantity": 1}])

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 1. Lancer tous les tests unitaires (-v = --verbose : affiche le nom de chaque cas paramétré) :
pytest -v tests/test_pricing.py

# 2. Pratiquer les drapeaux de productivité Pytest :
#    -k "promo"      : filtre uniquement les tests dont le nom contient "promo"
#    --durations=5   : affiche les 5 tests les plus lents (repère les time.sleep() parasites)
pytest -k "promo" -v tests/test_pricing.py
pytest --durations=5 -v tests/test_pricing.py`,
        expected: '7 passed in ~0.05s (dont les 4 cas paramétrés et le test monkeypatch), et pytest -k "promo" n’exécute que les 4 cas promo.'
      },
      {
        id: 'd2-s5',
        title: 'Étape 5 — Écrire les Tests d’Intégration HTTP Tornado (tests/test_api_integration.py)',
        goal: 'Vérifier le câblage complet (routage URL + JSON + codes HTTP 200/400) grâce à tornado.testing.AsyncHTTPTestCase qui démarre un vrai serveur éphémère en local.',
        commands: `# Ouvrir tests/test_api_integration.py avec nano :
nano tests/test_api_integration.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json

from tornado.testing import AsyncHTTPTestCase

from src.app import make_app


class TestPulseOrderTornadoApi(AsyncHTTPTestCase):
    # Tornado démarre automatiquement make_app() sur un port local aléatoire libre avant chaque test
    def get_app(self):
        return make_app()

    def test_healthz_returns_200(self):
        # self.fetch() envoie une VRAIE requête HTTP GET vers le serveur Tornado de test
        response = self.fetch("/healthz")
        assert response.code == 200
        body = json.loads(response.body)
        assert body["status"] == "ok"

    def test_quote_endpoint_calculates_valid_order(self):
        # Vérifie la chaîne complète : JSON POST -> QuoteHandler -> pricing.py -> JSON HTTP 200
        payload = json.dumps(
            {
                "items": [{"name": "Dock USB-C", "price": 60, "quantity": 2}],
                "promo_code": "BOOTCAMP10",
                "tax_rate": 0.10,
            }
        )
        response = self.fetch("/api/quote", method="POST", body=payload)
        assert response.code == 200
        body = json.loads(response.body)
        assert body["ok"] is True
        assert body["quote"]["discounted_subtotal"] == 108.0
        assert body["quote"]["shipping"] == 0.0
        assert body["quote"]["total"] == 118.8

    def test_quote_endpoint_rejects_empty_items_with_400(self):
        # Vérifie qu'une ValueError métier est convertie en HTTP 400 propre (pas HTTP 500 !)
        response = self.fetch("/api/quote", method="POST", body=json.dumps({"items": []}))
        assert response.code == 400
        body = json.loads(response.body)
        assert body["ok"] is False

    def test_quote_response_respects_json_api_contract(self):
        # CONTRAT D'API : vérifie les clés JSON et types exacts attendus par le Frontend
        payload = json.dumps({"items": [{"name": "Audit", "price": 40, "quantity": 1}]})
        response = self.fetch("/api/quote", method="POST", body=payload)
        assert response.code == 200
        assert "application/json" in response.headers.get("Content-Type", "")
        body = json.loads(response.body)
        assert {"ok", "quote"}.issubset(body.keys())
        expected_fields = {
            "subtotal",
            "discount_amount",
            "discounted_subtotal",
            "shipping",
            "tax",
            "total",
            "applied_promo",
        }
        assert set(body["quote"].keys()) == expected_fields
        assert isinstance(body["quote"]["total"], int | float)

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
pytest -v tests/test_api_integration.py`,
        expected: '4 passed — les routes HTTP Tornado /healthz, /api/quote et le contrat JSON strict sont vérifiés automatiquement.'
      },
      {
        id: 'd2-s5b',
        title: 'Étape 6 — (Spécial Data & Forecast) Mock Data Déterministes : Série Temporelle (Seed 42), Mock Warehouse, Anti-Leakage & Seuil MAPE',
        goal: 'Construire un vrai module de prévision de demande (src/forecast.py) et le tester à 100 % hors-ligne avec des Mock Data synthétiques déterministes (graine fixe), des données « poison » (None, négatifs, fuite du futur) et un seuil MAPE.',
        commands: `# 1. Créer le module métier src/forecast.py (100 % Python standard, zéro dépendance lourde !) :
nano src/forecast.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
from datetime import date


def validate_demand_series(rows: list[dict], forecast_date: date) -> list[dict]:
    """Valide l'intégrité d'une série temporelle avant entraînement/prévision."""
    if len(rows) < 7:
        raise ValueError("Historique insuffisant : au moins 7 jours requis.")
    seen_dates = set()
    cleaned = []
    for row in rows:
        row_date = row.get("date")
        demand = row.get("demand")
        if row_date is None or demand is None:
            raise ValueError("Valeur manquante (date ou demand = None) détectée.")
        if row_date >= forecast_date:
            raise ValueError(f"Data Leakage détecté : {row_date} >= {forecast_date} !")
        if row_date in seen_dates:
            raise ValueError(f"Timestamp dupliqué détecté : {row_date}")
        if demand < 0:
            raise ValueError(f"Demande négative interdite : {demand}")
        seen_dates.add(row_date)
        cleaned.append({"date": row_date, "demand": float(demand)})
    return sorted(cleaned, key=lambda r: r["date"])


def forecast_next_day(warehouse_client, sku: str, forecast_date: date) -> float:
    """Prévoit la demande de forecast_date via moyenne mobile 7 jours sur le client injecté."""
    raw_rows = warehouse_client.fetch_daily_demand(sku=sku, days=28)
    valid = validate_demand_series(raw_rows, forecast_date=forecast_date)
    last_7 = [r["demand"] for r in valid[-7:]]
    return round(sum(last_7) / len(last_7), 2)


def compute_mape(actuals: list[float], predictions: list[float]) -> float:
    """Calcule le MAPE (Mean Absolute Percentage Error) entre réels et prévisions."""
    if not actuals or len(actuals) != len(predictions):
        raise ValueError("actuals et predictions doivent avoir la même taille non nulle.")
    if any(a <= 0 for a in actuals):
        raise ValueError("MAPE indéfini si une valeur réelle est <= 0.")
    errors = [abs(a - p) / a for a, p in zip(actuals, predictions, strict=True)]
    return round(sum(errors) / len(actuals), 4)

# --- Après Ctrl+O, Entrée, Ctrl+X, créer la suite Pytest Mock Data : ---
nano tests/test_forecast_mock_data.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import random
from datetime import date, timedelta
from unittest.mock import MagicMock

import pytest

from src.forecast import compute_mape, forecast_next_day, validate_demand_series


@pytest.fixture
def synthetic_demand_28d():
    """Série synthétique 100 % déterministe (seed=42) : tendance + baisse week-end + bruit."""
    rng = random.Random(42)
    start = date(2026, 1, 5)
    rows = []
    for i in range(28):
        day = start + timedelta(days=i)
        base = 120.0 + i * 0.4
        weekend = -20.0 if day.weekday() >= 5 else 0.0
        rows.append({"date": day, "demand": round(base + weekend + rng.uniform(-2.0, 2.0), 2)})
    return rows


def test_forecast_uses_mock_warehouse_without_prod_db(synthetic_demand_28d):
    fake_dw = MagicMock()
    fake_dw.fetch_daily_demand.return_value = synthetic_demand_28d
    pred = forecast_next_day(fake_dw, sku="PULSE-SKU-01", forecast_date=date(2026, 2, 2))
    fake_dw.fetch_daily_demand.assert_called_once_with(sku="PULSE-SKU-01", days=28)
    assert 115.0 <= pred <= 135.0


def test_golden_seasonal_forecast_meets_mape_sla(synthetic_demand_28d):
    # Backtest sur les 7 derniers jours (prévision saisonnière J-7) : contrat MAPE <= 5 %
    actuals = [r["demand"] for r in synthetic_demand_28d[21:28]]
    preds = [r["demand"] for r in synthetic_demand_28d[14:21]]
    assert compute_mape(actuals, preds) <= 0.05


@pytest.mark.parametrize(
    "poison_row, expected_msg",
    [
        pytest.param({"date": date(2026, 2, 1), "demand": None}, "manquante", id="none-demand"),
        pytest.param({"date": date(2026, 2, 1), "demand": -5.0}, "négative", id="negative-demand"),
        pytest.param({"date": date(2026, 1, 5), "demand": 100.0}, "dupliqué", id="duplicate-date"),
        pytest.param({"date": date(2026, 2, 2), "demand": 110.0}, "Leakage", id="future-leakage"),
    ],
)
def test_poison_data_is_blocked_immediately(synthetic_demand_28d, poison_row, expected_msg):
    corrupted = synthetic_demand_28d[:-1] + [poison_row]
    with pytest.raises(ValueError, match=expected_msg):
        validate_demand_series(corrupted, forecast_date=date(2026, 2, 2))


def test_edge_cases_short_history_and_invalid_mape():
    with pytest.raises(ValueError, match="7 jours"):
        validate_demand_series([], forecast_date=date(2026, 2, 2))
    with pytest.raises(ValueError, match="même taille"):
        compute_mape([100.0], [100.0, 105.0])
    with pytest.raises(ValueError, match="<= 0"):
        compute_mape([0.0], [10.0])

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
pytest -v tests/test_forecast_mock_data.py`,
        expected: '7 passed en < 0.1s (couverture branches 100 % sur src/forecast.py !) : Mock Warehouse, Golden Backtest (MAPE <= 5 %), 4 données poison (None, négatif, doublon, Data Leakage) et garde-fous validés hors-ligne !'
      },
      {
        id: 'd2-s6',
        title: 'Étape 7 — Assembler le Portail CI/DevSecOps 3 Étages (Ruff + Bandit SAST + Pytest --cov-branch >= 80 %) & SCA pip-audit',
        goal: 'Réunir Analyse Statique (Ruff), Formatage, Sécurité SAST (Bandit) et Couverture Lignes+Branches (Pytest) dans scripts/ci-gate.sh (Fail-Fast), puis lancer l’audit SCA CVE (pip-audit).',
        commands: `# Ouvrir scripts/ci-gate.sh avec nano :
nano scripts/ci-gate.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
# Mode strict Bash : -e arrête le script au 1er exit != 0 (Fail-Fast !), -u interdit variables vides, -o pipefail protège les pipes
set -euo pipefail

# Étape 1 (la plus rapide : ~0.2s) -> bloque les erreurs de syntaxe/lint et formatage avant tout le reste
echo "==> [1/3] Analyse Statique & Formatage Python (Ruff)"
ruff check .
ruff format --check .

# Étape 2 -> Scanner SAST Bandit (-r = récursif dans src/, -ll = bloque sévérités Moyenne & Haute)
echo "==> [2/3] Audit Sécurité Statique SAST (Bandit)"
bandit -r src/ -ll

# Étape 3 -> lance tous les tests + mesure couverture LIGNES & BRANCHES (--cov-branch) >= 80 %
#   --cov=src                 : mesure src/
#   --cov-branch              : vérifie aussi que les 2 côtés Vrai/Faux de chaque "if" sont testés !
#   --cov-report=term-missing : affiche les numéros exacts des lignes oubliées
#   --cov-fail-under=80       : renvoie exit code 1 (ROUGE) si la couverture tombe sous 80 % !
echo "==> [3/3] Tests Unitaires + Intégration Tornado + Couverture >= 80% (--cov-branch)"
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80

echo "==> [CI VERT] Code Python/Tornado propre, audité SAST, testé et couvert >= 80% !"

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x scripts/ci-gate.sh
./scripts/ci-gate.sh
echo "Code de sortie UNIX du portail CI : $?"    # Doit afficher 0 (= SUCCÈS) !

# Audit SCA complémentaire (vérifie si nos versions Python dans requirements.txt ont une faille CVE connue) :
pip-audit -r requirements.txt`,
        expected: '11 passed, Bandit 0 issue (Medium/High), couverture Lignes+Branches >= 80 %, exit code 0, et pip-audit sans vulnérabilité critique.'
      },
      {
        id: 'd2-s7',
        title: 'Étape 8 — Expérience « Casser & Réparer » (Linter Ruff + Faille SAST Bandit + Régression Pytest -x --lf) & Push',
        goal: 'Prouver en direct que votre portail CI/DevSecOps bloque 3 classes d’incidents différentes (lint, faille sécurité eval, régression métier) et pratiquer ruff check --fix et pytest -x --lf.',
        commands: `# 1. TEST FAIL-FAST N°1 (Linter Ruff) : injecter un import inutilisé puis réparer auto avec "ruff check --fix" !
sed -i '1i import os' src/pricing.py
./scripts/ci-gate.sh || echo "[OK] Ruff a bloqué le pipeline avant Bandit et Pytest !"
ruff check --fix src/pricing.py

# 2. TEST FAIL-FAST N°2 (Sécurité SAST Bandit) : injecter une faille d'exécution arbitraire eval() !
#    (On sauvegarde src/pricing.py + on ajoute 2 lignes vides \\n\\n pour passer Ruff format afin que Bandit B307 bloque !)
cp src/pricing.py /tmp/pricing.py.bak
printf '\\n\\nDANGEROUS_TEST = eval("1 + 1")\\n' >> src/pricing.py
./scripts/ci-gate.sh || echo "[OK] Bandit SAST (B307) a bloqué la faille de sécurité avant Pytest !"
mv /tmp/pricing.py.bak src/pricing.py

# 3. TEST FAIL-FAST N°3 (Régression Métier) : casser FREE_SHIPPING_THRESHOLD (100 -> 500) + cibler avec -x --lf
sed -i 's/FREE_SHIPPING_THRESHOLD = 100.0/FREE_SHIPPING_THRESHOLD = 500.0/' src/pricing.py
# (-x = --exitfirst stoppe dès la 1re assertion fausse)
pytest -x -v || echo "[OK] Pytest -x a stoppé net sur la régression !"
sed -i 's/FREE_SHIPPING_THRESHOLD = 500.0/FREE_SHIPPING_THRESHOLD = 100.0/' src/pricing.py
# (--lf = --last-failed ne relance QUE le test qui venait d'échouer pour confirmer la réparation en 0,03s !)
pytest --lf -v

# 4. Validation finale au vert et commit Git (diff --cached --quiet vérifie silencieusement s'il y a du neuf à commiter)
./scripts/ci-gate.sh
git config user.email >/dev/null 2>&1 || (git config --global user.name "DevOps Bootcamp" && git config --global user.email "devops@pulse.local")
git remote get-url origin >/dev/null 2>&1 || (mkdir -p ~/serveur-git && [ -d ~/serveur-git/pulse-order.git ] || git init --bare ~/serveur-git/pulse-order.git && git remote add origin ~/serveur-git/pulse-order.git)
git add requirements.txt pyproject.toml src/ tests/ scripts/ci-gate.sh
git diff --cached --quiet || git commit -m "feat(ci): ajout API Tornado, Ruff, Bandit SAST, Pytest paramétré/contrat et couverture >= 80%"
git push -u origin main`,
        expected: 'Chacune des 3 pannes (Ruff, Bandit B307, Pytest) est bloquée avec exit != 0, pytest --lf valide la réparation, puis tout passe au vert et est poussé sur origin.'
      },
      {
        id: 'd2-s8',
        title: 'Étape 9 — (Cap On-Premise Air-Gap) Bundle PyPI Hors-Ligne (wheels) & Rapport coverage.xml (SonarQube)',
        goal: 'Prouver que vous pouvez installer les dépendances Python sans Internet (mode Air-Gap / Nexus) et générer le rapport XML de couverture attendu par SonarQube.',
        commands: `cd ~/bootcamp-cicd/pulse-order
source .venv/bin/activate

# 1. Pré-télécharger toutes les roues Python (.whl) pour un serveur sans Internet (Air-Gap)
#    (-r = lire la liste requirements.txt | -d = dossier de destination des fichiers .whl | ls -lh = tailles lisibles Ko/Mo)
mkdir -p ~/offline-wheels
pip download -r requirements.txt -d ~/offline-wheels
ls -lh ~/offline-wheels | head -n 10

# 2. Tester l'installation 100 % hors-ligne dans un venv temporaire :
#    (--no-index interdit tout accès Internet à PyPI.org | --find-links lit uniquement notre dossier local !)
python3 -m venv /tmp/venv-offline
/tmp/venv-offline/bin/pip install --no-index --find-links=~/offline-wheels -r requirements.txt
rm -rf /tmp/venv-offline

# 3. Générer les rapports CI standards : Cobertura coverage.xml (SonarQube) + junit-report.xml (Jenkins / GitLab / GitHub)
pytest --cov=src --cov-branch --cov-report=xml:coverage.xml --junitxml=junit-report.xml
ls -lh coverage.xml junit-report.xml`,
        expected: 'Installation réussie en mode --no-index (zéro requête Internet) et fichiers coverage.xml + junit-report.xml générés.'
      }
    ],
    checklist: [
      'Environnement virtuel .venv créé et Tornado, Ruff, Bandit, pip-audit, Pytest & pytest-cov figés dans requirements.txt.',
      'Serveur web Tornado (/healthz et POST /api/quote) testé en direct avec curl (-s, -X POST, -H, -d).',
      'Ruff configuré dans pyproject.toml et vérifié avec ruff check . et ruff format --check .',
      'Tests unitaires pro (@pytest.fixture, @pytest.mark.parametrize, monkeypatch, pytest -k / --durations) + intégration Tornado + Contrat JSON verts.',
      'Portail DevSecOps 3 étages (./scripts/ci-gate.sh : Ruff + Bandit SAST -ll + Pytest --cov-branch >= 80 %) et SCA pip-audit validés.',
      '3 pannes injectées et bloquées (Linter + ruff check --fix, faille eval() Bandit B307, régression métier + pytest -x / --lf), puis poussées sur Git.',
      '(On-Premise) Bundle wheels hors-ligne (--no-index --find-links) et rapports coverage.xml + junit-report.xml générés.'
    ]
  },

  'day-03': {
    title: 'TP Jour 3 : Docker Engine, Dockerfile Durci (Python/Tornado), SHA-256 & SBOM sur VM Ubuntu',
    environmentBadge: 'Ubuntu 24.04 LTS · Docker Engine · Python 3.12 · Tornado · SHA-256',
    intro:
      '100 % autonome : installez Docker Engine sur Ubuntu 24.04, conteneurisez l’API Tornado en appliquant les 6 règles de sécurité de production, exportez un artefact signé en SHA-256 + SBOM, et poussez sur votre Registry privé local.',
    prerequisites: [
      '100 % indépendant des Jours 1–2 : si vous attaquez directement au Jour 3, copiez en 1 clic la commande « Démarrage autonome » ci-dessus pour récupérer requirements.txt et src/ automatiquement !',
      'VM Ubuntu 24.04 LTS pour installer Docker Engine et tirer l’image de base python:3.12.8-slim.'
    ],
    steps: [
      {
        id: 'd3-s0',
        title: 'Étape 0 — Installer les outils système & Docker Engine officiel sur Ubuntu 24.04 LTS',
        goal: 'Installer les utilitaires requis (git, python3, curl, jq, gnupg), configurer le dépôt officiel Docker Engine (docker-ce + buildx + compose) et autoriser votre utilisateur Ubuntu à exécuter docker sans sudo.',
        commands: `# 1. Installer les prérequis système Ubuntu 24.04 (garantit l'autonomie complète même sur VM vierge) :
sudo apt update
sudo apt install -y ca-certificates curl wget gnupg git python3 python3-venv jq nano

# 2. Ajouter le dépôt officiel de Docker (le dépôt Ubuntu standard propose souvent une version ancienne) :
#    - install -m 0755 -d : crée le dossier des clés APT avec droits lecture/exécution pour tous (rwxr-xr-x)
#    - curl -fsSL ... -o docker.asc : télécharge la clé publique cryptographique de Docker (prouve que les paquets ne sont pas falsifiés)
#    - chmod a+r : autorise APT (tous les utilisateurs "a") à lire cette clé publique
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# 3. Enregistrer l'adresse du dépôt APT Docker correspondant exactement à votre Ubuntu :
#    - $(. /etc/os-release && echo "$VERSION_CODENAME") lit le nom de code Ubuntu ("noble" pour 24.04)
echo \\
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \\
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \\
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 4. Installer les 5 paquets officiels de Docker (rôle concret de chacun) :
#    - docker-ce             : le service principal (dockerd) qui tourne en arrière-plan et gère images, réseaux et conteneurs
#    - docker-ce-cli         : la commande "docker" que vous tapez dans le terminal pour parler au service dockerd
#    - containerd.io         : le moteur bas-niveau qui crée et isole concrètement les processus conteneurs sur le noyau Linux
#    - docker-buildx-plugin  : l'extension moderne de "docker build" (builds plus rapides + compatibilité PC Intel amd64 & serveurs ARM arm64)
#    - docker-compose-plugin : ajoute la commande "docker compose" pour lancer plusieurs conteneurs liés (ex: API + Redis) via compose.yaml
#    - systemctl enable --now docker : active le démarrage automatique au boot Ubuntu (enable) ET démarre le service tout de suite (--now)
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker

# 5. Autoriser votre utilisateur Ubuntu à lancer "docker" sans taper "sudo" à chaque commande :
#    - usermod -aG docker "$USER" : ajoute (-a = append, VITAL pour ne pas perdre vos autres groupes comme sudo !) votre compte au groupe docker
#    - newgrp docker : recharge vos groupes dans ce terminal immédiatement (sinon il faudrait fermer/rouvrir la session Ubuntu)
sudo usermod -aG docker "$USER"
newgrp docker

docker --version && docker compose version
# (--rm supprime automatiquement le petit conteneur de test hello-world dès qu'il a fini d'afficher son message)
docker run --rm hello-world`,
        expected: 'Docker Engine + Docker Compose v2 affichés et "Hello from Docker! This message shows that your installation appears to be working correctly."'
      },
      {
        id: 'd3-s1',
        title: 'Étape 1 — Écrire .dockerignore et un Dockerfile de Production sécurisé',
        goal: 'Exclure .git/.env/.venv du contexte Docker, épingler python:3.12.8-slim, optimiser le cache par couches, créer USER appuser, ajouter HEALTHCHECK et CMD en tableau JSON.',
        commands: `mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order

# Autonomie totale Jour 3 : si vous démarrez directement au Jour 3, récupère automatiquement src/ et requirements.txt !
if [ ! -f requirements.txt ] || [ ! -f src/app.py ]; then
  curl -fsSL https://abdelouahabb.github.io/isgp-cicd/static-api/bundles/day-03-flat.tar.gz | tar -xz
fi

# Ouvrir .dockerignore avec nano :
nano .dockerignore
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
.git
.venv
.env
.env.*
__pycache__
*.pyc
.pytest_cache
.coverage
tests
dist
*.log

# Ouvrir Dockerfile avec nano :
nano Dockerfile
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# 1. Image de base officielle épinglée (JAMAIS :latest) et légère (-slim = Debian minimal)
FROM python:3.12.8-slim

# 2. Variables Python indispensables en conteneur :
#    - PYTHONDONTWRITEBYTECODE=1 : évite les fichiers .pyc inutiles
#    - PYTHONUNBUFFERED=1 : envoie les logs Tornado immédiatement vers "docker logs"
ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1 \\
    PORT=8888

# Dossier de travail interne au conteneur
WORKDIR /app

# 3. Sécurité : créer un compte technique non-root dédié (évite de tourner en administrateur root !)
#    - --system : compte de service sans mot de passe ni dossier /home  |  --gid appgroup : rattache appuser à appgroup
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser

# 4. Optimisation du Cache par Couches : copier requirements.txt AVANT src/
#    -> --no-cache-dir évite de garder les archives .whl dans l'image (-30 Mo) ; si seul src/ change, pip reste en cache !
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copier uniquement le code applicatif en donnant la propriété (--chown) à appuser:appgroup
COPY --chown=appuser:appgroup src/ ./src/

# Documentation du port interne écouté par Tornado (rappel : EXPOSE n'ouvre PAS le port sur l'hôte -> -p requis au run !)
EXPOSE 8888

# Basculer définitivement sur l'utilisateur non-root avant le démarrage
USER appuser

# 6. Sonde de santé intégrée (interroge /healthz toutes les 15s ; pourquoi Python au lieu de curl ?
#    Parce que python:3.12.8-slim n'a PAS curl installé : on utilise urllib déjà présent -> 0 paquet en plus !)
#    --interval=15s (fréquence) | --timeout=3s (délai max) | --start-period=5s (grâce au boot) | --retries=3 (3 échecs = unhealthy)
#    "|| exit 1" renvoie le code d'erreur 1 si /healthz échoue
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \\
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz', timeout=2)" || exit 1

# Format tableau JSON (exec form) : Python devient PID 1 et reçoit proprement SIGTERM
CMD ["python", "-m", "src.app"]`,
        note: 'Remarquez l’ordre stratégique des lignes du Dockerfile : ce qui change rarement (OS + requirements.txt) est en haut pour profiter du cache Docker ; ce qui change souvent (src/) est tout en bas !',
        expected: 'Les fichiers .dockerignore et Dockerfile respectent les 6 règles d’or de sécurité.'
      },
      {
        id: 'd3-s2',
        title: 'Étape 2 — Construire l’image Docker et observer le Cache par Couches',
        goal: 'Construire pulse-order-tornado:1.0.0, inspecter sa taille et ses couches, puis relancer le build pour constater la vitesse du cache.',
        commands: `# -t (--tag) donne un nom:version lisible à l'image ; le point final "." désigne le dossier courant envoyé à Docker
# docker images  : liste vos images locales et leur taille totale sur disque
# docker history : détaille chaque couche créée par chaque ligne du Dockerfile et son poids exact
docker build -t pulse-order-tornado:1.0.0 .
docker images pulse-order-tornado
docker history pulse-order-tornado:1.0.0

# Relancez immédiatement pour observer le mode CACHED (< 1 seconde) :
docker build -t pulse-order-tornado:1.0.0 .`,
        expected: 'Le second build affiche CACHED sur toutes les étapes et termine en moins de 1 seconde.'
      },
      {
        id: 'd3-s3',
        title: 'Étape 3 — Lancer le conteneur Tornado (Quotas cgroups, PID 1, Logs, Stats, HEALTHCHECK) & Prouver Volumes vs Couche Éphémère',
        goal: 'Vérifier concrètement non-root (appuser), PID 1, limites RAM/CPU (--memory/--cpus), docker logs/stats, HEALTHCHECK healthy, et prouver en direct qu’un Volume Docker survit à docker rm contrairement à la couche éphémère.',
        commands: `# rm -f arrête et supprime un éventuel ancien conteneur du même nom ;
# -d = détaché en arrière-plan | --name = nom lisible | --memory=256m --cpus=0.5 = quotas Linux cgroups
# -p 127.0.0.1:8888:8888 = publie le port 8888 du conteneur UNIQUEMENT sur 127.0.0.1 de l'hôte (protégé d'Internet)
docker rm -f pulse-order-test 2>/dev/null || true
docker run -d --name pulse-order-test --memory=256m --cpus=0.5 \\
  -p 127.0.0.1:8888:8888 pulse-order-tornado:1.0.0

# 1. Preuve d'isolation sécurité & PID 1 :
#    - docker exec lance une commande DANS le conteneur actif -> whoami doit afficher "appuser" (JAMAIS root !)
#    - Sous Linux, /proc/1/cmdline est le fichier virtuel du noyau donnant la commande exacte du processus n°1 (PID 1)
#      À L'INTÉRIEUR du conteneur (séparée par des octets nuls \\x00 remplacés par des espaces -> affiche "python -m src.app") :
docker exec pulse-order-test whoami
docker exec pulse-order-test python -c "print(open('/proc/1/cmdline').read().replace('\\x00', ' '))"

# 2. Test HTTP en direct sur le conteneur Tornado (-X POST = méthode HTTP, -H = en-tête JSON, -d = corps JSON) :
curl -s http://127.0.0.1:8888/healthz && echo ""
curl -s -X POST http://127.0.0.1:8888/api/quote \\
  -H "Content-Type: application/json" \\
  -d '{"items":[{"name":"Docker Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

# 3. Observer les logs stdout (grâce à PYTHONUNBUFFERED=1) et la conso CPU/RAM réelle (--no-stream = 1 cliché) :
docker logs --tail 20 pulse-order-test
docker stats --no-stream pulse-order-test

# 4. Vérifier la sonde HEALTHCHECK intégrée (--format='{{...}}' extrait un champ précis du JSON docker inspect) :
sleep 16
docker inspect --format='{{.State.Health.Status}}' pulse-order-test
docker rm -f pulse-order-test

# 5. PREUVE PERSISTANCE : Couche éphémère (PERDUE après docker rm) vs Volume nommé (-v pulse_demo_vol:/data) :
#    (alpine = mini image Linux de 7 Mo idéale pour un test rapide ; sh -c '...' exécute les commandes dans le conteneur)
docker volume create pulse_demo_vol
docker run --rm -v pulse_demo_vol:/data alpine sh -c 'echo "survit_au_rm" > /data/persistant.txt && echo "perdu" > /tmp/ephemere.txt'
docker run --rm -v pulse_demo_vol:/data alpine sh -c 'cat /data/persistant.txt && (cat /tmp/ephemere.txt 2>/dev/null || echo "[PROUVÉ] /tmp/ephemere.txt a disparu !")'
docker volume rm pulse_demo_vol`,
        expected: 'whoami retourne "appuser", Python est PID 1, /api/quote retourne total: 129.6, Health.Status vaut "healthy", et seul le fichier dans le Volume nommé survit après suppression du conteneur.'
      },
      {
        id: 'd3-s4',
        title: 'Étape 4 — Exporter l’Artefact .tar.gz, calculer SHA-256 et générer le SBOM',
        goal: 'Produire un artefact binaire transportable accompagné de son empreinte SHA-256 et de la liste exacte des paquets Python embarqués (sbom.json).',
        commands: `mkdir -p dist scripts
# docker save exporte toutes les couches de l'image en flux tar, compressé à la volée par gzip :
docker save pulse-order-tornado:1.0.0 | gzip > dist/pulse-order-tornado-1.0.0.tar.gz
sha256sum dist/pulse-order-tornado-1.0.0.tar.gz > dist/sha256sums.txt
cat dist/sha256sums.txt
# sha256sum -c (--check) recalcule le hash du fichier .tar.gz et vérifie qu'il correspond à sha256sums.txt :
sha256sum -c dist/sha256sums.txt

# Ouvrir scripts/generate_sbom.py avec nano :
nano scripts/generate_sbom.py
# Coller le script Python ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import datetime
import json
import subprocess  # nosec B404

deps = subprocess.check_output(  # nosec
    ["docker", "run", "--rm", "pulse-order-tornado:1.0.0", "pip", "freeze"],
    text=True,
).strip().splitlines()
sbom = {
    "service": "pulse-order-tornado",
    "version": "1.0.0",
    "generated_at": datetime.datetime.now(datetime.UTC).isoformat(),
    "packages": deps,
}
with open("dist/sbom.json", "w", encoding="utf-8") as f:
    json.dump(sbom, f, indent=2)
print("SBOM généré dans dist/sbom.json :", len(deps), "paquets recensés.")

# Exécuter le script puis afficher le SBOM généré :
python3 scripts/generate_sbom.py
cat dist/sbom.json`,
        expected: 'dist/pulse-order-tornado-1.0.0.tar.gz: OK et dist/sbom.json affiche la liste exacte des dépendances.'
      },
      {
        id: 'd3-s5',
        title: 'Étape 5 — Expérience d’Intégrité : détecter 1 octet corrompu avec sha256sum',
        goal: 'Constater en direct qu’un seul octet modifié après le build invalide immédiatement la signature cryptographique.',
        commands: `# 1. Copier l'archive (cp), injecter 1 seul caractère "X" à la fin (printf "X" >>) pour simuler une corruption/piratage,
#    et adapter le nom du fichier dans la copie de l'empreinte (sed 's/ANCIEN/NOUVEAU/') :
cp dist/pulse-order-tornado-1.0.0.tar.gz dist/tampered.tar.gz
printf "X" >> dist/tampered.tar.gz
sed 's/pulse-order-tornado-1.0.0.tar.gz/tampered.tar.gz/' dist/sha256sums.txt > dist/tampered.sha256

sha256sum -c dist/tampered.sha256 || echo "Parfait : sha256sum a bloqué l'artefact altéré !"
rm -f dist/tampered.tar.gz dist/tampered.sha256`,
        expected: 'dist/tampered.tar.gz: FAILED — preuve concrète de la protection contre la corruption.'
      },
      {
        id: 'd3-s6',
        title: 'Étape 6 — Ignorer dist/, commiter le Dockerfile et poser le Tag v1.0.0',
        goal: 'Ne jamais commiter les grosses archives binaires dans Git, mais versionner Dockerfile et .dockerignore (100 % autonome même sans Jour 1).',
        commands: `# Autonomie : si vous avez démarré directement au Jour 3 sans faire le Jour 1, initialise Git localement :
if [ ! -d .git ]; then
  git init -b main
  git config user.name "Etudiant Bootcamp"
  git config user.email "etudiant@bootcamp.local"
fi

# grep -qxF : vérifie silencieusement (-q) si la ligne exacte (-x) littérale (-F) "dist/" est déjà dans .gitignore
grep -qxF "dist/" .gitignore 2>/dev/null || echo "dist/" >> .gitignore
git add .gitignore .dockerignore Dockerfile
git diff --cached --quiet || git commit -m "feat(docker): ajout Dockerfile Python 3.12/Tornado durci et .dockerignore"
# -fa = -f (déplace le tag s'il existait déjà lors d'un rejeu) + -a (tag annoté complet)
git tag -fa v1.0.0 -m "Première image Docker de production PulseOrder"
# Pousse vers origin uniquement si un serveur distant origin a été configuré (Jour 1) :
if git remote get-url origin >/dev/null 2>&1; then
  git push -u origin main --tags --force-with-lease
fi`,
        expected: 'Commit propre enregistré avec le tag annoté v1.0.0 (et poussé sur origin s’il est configuré).'
      },
      {
        id: 'd3-s7',
        title: 'Étape 7 — (Cap On-Premise Souverain) Registry Docker Privé (:5000), Scan CVE Trivy & Signature Cryptographique Cosign en Direct',
        goal: 'Pousser votre image vers votre Registry interne (:5000), auditer le Dockerfile + l’image avec Trivy, puis SIGNER et VÉRIFIER cryptographiquement votre image hors-ligne avec Cosign !',
        commands: `# 1. Démarrer votre Registry Docker privé interne sur le port 5000 (mini Docker Hub local 100 % privé) :
#    - registry:2 = serveur Registry officiel léger  |  --restart unless-stopped = redémarre tout seul avec la VM
#    - -v registry_data:/var/lib/registry = volume Docker persistant qui conserve vos images poussées
docker rm -f registry-local 2>/dev/null || true
docker run -d --name registry-local --restart unless-stopped \\
  -p 5000:5000 -v registry_data:/var/lib/registry registry:2

# 2. Étiqueter et pousser pulse-order-tornado:1.0.0 dans votre Registry interne
#    (/v2/_catalog est la route API standard d'un Registry Docker listant tous les dépôts stockés)
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog

# 3. Installer le scanner CVE Trivy (wget -qO - télécharge vers le pipe | gpg --dearmor convertit la clé GPG) :
if ! command -v trivy >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y wget gnupg
  wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | gpg --dearmor | sudo tee /usr/share/keyrings/trivy.gpg > /dev/null
  echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list > /dev/null
  sudo apt update && sudo apt install -y trivy
fi
# Scanner le Dockerfile (règles sécurité) PUIS l'image (--severity HIGH,CRITICAL cible les failles bloquantes) :
trivy config Dockerfile
trivy image --severity HIGH,CRITICAL pulse-order-tornado:1.0.0

# 3 bis. Générer un VRAI SBOM standard CycloneDX (OS Debian + Python + PURL) et le ré-auditer sans toucher à l'image !
#        (Observez : contrairement à requirements.txt qui n'a que 5 lignes, CycloneDX recense ~95 composants OS + Python !)
trivy image --format cyclonedx --output dist/sbom.cdx.json pulse-order-tornado:1.0.0
jq '.components | length' dist/sbom.cdx.json
jq -r '.components[] | .purl' dist/sbom.cdx.json | grep -E 'tornado|openssl' | head -n 5
# Scénario "Vendredi 22h" : ré-analyser le seul fichier SBOM JSON quand une nouvelle CVE sort 6 mois plus tard :
trivy sbom --severity HIGH,CRITICAL dist/sbom.cdx.json

# 4. Installer Cosign puis SIGNER et VÉRIFIER votre image 100 % HORS-LIGNE (paire cosign.key / cosign.pub) :
if ! command -v cosign >/dev/null 2>&1; then
  COSIGN_ARCH="$(dpkg --print-architecture)"
  curl -fsSL -o /tmp/cosign.deb "https://github.com/sigstore/cosign/releases/download/v2.4.1/cosign_2.4.1_\${COSIGN_ARCH}.deb"
  sudo dpkg -i /tmp/cosign.deb && rm -f /tmp/cosign.deb
fi
# Génère une paire de clés asymétriques : cosign.key (privée -> coffre CI pour SIGNER, JAMAIS dans Git !)
# et cosign.pub (publique -> serveurs de prod pour VÉRIFIER). COSIGN_PASSWORD="" évite le prompt en TP (en prod : mot de passe Vault !).
COSIGN_PASSWORD="" cosign generate-key-pair
# --tlog-upload=false + --insecure-ignore-tlog = mode souverain 100 % offline (sans journal public Rekor sur Internet) :
COSIGN_PASSWORD="" cosign sign --key cosign.key --tlog-upload=false -y localhost:5000/pulse-order-tornado:1.0.0
cosign verify --key cosign.pub --insecure-ignore-tlog localhost:5000/pulse-order-tornado:1.0.0
# Protéger la clé privée en l'excluant immédiatement de Git :
grep -qxF "cosign.key" .gitignore 2>/dev/null || echo "cosign.key" >> .gitignore`,
        expected: '{"repositories":["pulse-order-tornado"]} sur localhost:5000, rapport Trivy affiché, et "cosign verify" confirme cryptographiquement la signature de votre image !'
      },
      {
        id: 'd3-s8',
        title: 'Étape 8 — Docker Compose Multi-Conteneurs : API Tornado + Cache Redis, DNS Interne & Volume Data Read-Only (:ro)',
        goal: 'Démarrer une stack multi-conteneurs déclarative (compose.yaml), vérifier la résolution DNS par nom de service (redis:6379, jamais localhost !) et monter un dossier de données/modèles en lecture seule (:ro).',
        commands: `# 1. Simuler un dossier de données/modèles ML externes (jamais copiés dans l'image Docker !) :
mkdir -p data
printf '{"model_version":"forecast-v1","mape_sla":0.05}\n' > data/model_meta.json

# 2. Ouvrir compose.yaml avec nano :
nano compose.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
services:
  api:
    image: pulse-order-tornado:1.0.0
    ports:
      - "127.0.0.1:8888:8888"
    environment:
      - APP_VERSION=1.0.0-compose
      - REDIS_HOST=redis
    volumes:
      - ./data:/app/data:ro          # :ro = Read-Only (le conteneur peut lire les modèles/CSV mais JAMAIS les corrompre !)
    depends_on:
      - redis                        # Démarre le conteneur redis avant api
    restart: unless-stopped
  redis:
    image: redis:7-alpine            # Serveur de cache mémoire Redis officiel (version 7 légère)
    restart: unless-stopped

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 3. Démarrer toute la stack (-d = arrière-plan) et inspecter les services :
docker compose up -d
docker compose ps

# 4. Prouver le DNS interne Docker + lecture seule (:ro) :
#    - socket.create_connection(('redis', 6379), 2) ouvre une vraie connexion TCP vers le port 6379 de Redis (timeout 2s)
#      en utilisant le NOM DE SERVICE "redis" (sans aucune IP codée en dur !)
docker compose exec api python -c "import socket; s=socket.create_connection(('redis', 6379), 2); print('[OK] Connecté à redis:6379 via DNS interne Docker !'); s.close()"
docker compose exec api cat /app/data/model_meta.json
docker compose exec api sh -c 'touch /app/data/pirate.txt 2>&1 || echo "[OK] Écriture bloquée par :ro (Read-Only) !"'

# 5. Arrêter et nettoyer proprement les conteneurs + réseau virtuel (down) :
docker compose down`,
        expected: 'api joint redis:6379 par DNS interne, lit /app/data/model_meta.json, mais toute tentative d’écriture dans /app/data est bloquée par :ro (Read-Only).'
      },
      {
        id: 'd3-s9',
        title: 'Étape 9 — Atelier Multi-Stage Build en Direct : Builder des Wheels puis Runtime Minimal (COPY --from=builder)',
        goal: 'Construire un vrai Dockerfile.multistage à 2 étapes (Stage 1 compile les wheels .whl, Stage 2 n’embarque QUE le runtime final), comparer les tailles et valider le démarrage en non-root.',
        commands: `# 1. Ouvrir Dockerfile.multistage avec nano :
nano Dockerfile.multistage
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# --- STAGE 1 : BUILDER ("AS builder" donne un surnom à cette 1re étape temporaire, jetée à la fin du build !) ---
FROM python:3.12.8-slim AS builder
WORKDIR /build
COPY requirements.txt ./
# pip wheel télécharge/compile tous les paquets Python en archives .whl prêtes à installer dans /wheels :
RUN pip wheel --no-cache-dir --wheel-dir /wheels -r requirements.txt

# --- STAGE 2 : RUNTIME FINAL (image propre, zéro outil de compilation, non-root) ---
FROM python:3.12.8-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1 \\
    PORT=8888
WORKDIR /app
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser
# COPY --from=builder récupère UNIQUEMENT le dossier /wheels depuis le Stage 1 :
COPY --from=builder /wheels /wheels
# --no-index interdit à pip d'accéder à Internet ; --find-links=/wheels installe uniquement depuis nos .whl locaux,
# puis "&& rm -rf /wheels" efface les archives dans le MÊME RUN pour ne pas alourdir la couche !
RUN pip install --no-cache-dir --no-index --find-links=/wheels /wheels/* && rm -rf /wheels
COPY --chown=appuser:appgroup src/ ./src/
EXPOSE 8888
USER appuser
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \\
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz', timeout=2)" || exit 1
CMD ["python", "-m", "src.app"]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 2. Construire avec -f (--file) pour cibler Dockerfile.multistage :
docker build -f Dockerfile.multistage -t pulse-order-tornado:1.0.0-multi .

# 3. Comparer la taille et vérifier l'utilisateur non-root + l'API :
docker images pulse-order-tornado
docker run --rm pulse-order-tornado:1.0.0-multi id
docker run -d --name pulse-multi-test -p 127.0.0.1:8889:8888 pulse-order-tornado:1.0.0-multi
sleep 2 && curl -fsS http://127.0.0.1:8889/healthz && echo ""
docker rm -f pulse-multi-test`,
        expected: 'Image pulse-order-tornado:1.0.0-multi construite en 2 étapes, exécutée sous appuser (jamais root) et répondant {"status":"ok"} sur /healthz.'
      },
      {
        id: 'd3-s10',
        title: 'Étape 10 — Laboratoire des 5 Catastrophes Docker : Provoquer & Diagnostiquer (OOMKill 137, 127.0.0.1, Crash Exit 1, Fuite ENV & Air-Gap Load)',
        goal: 'Vivre et diagnostiquer en direct les 5 pannes Docker les plus fréquentes en production afin de reconnaître chaque code de sortie et chaque symptôme en 5 secondes.',
        commands: `# ==============================================================================
# CATASTROPHE 1 — OOMKilled (Exit Code 137) : le conteneur dépasse sa RAM cgroup !
# ==============================================================================
# - --memory=32m --memory-swap=32m : plafond strict 32 Mo RAM (0 Mo de swap disque)
# - bytearray(80 * 1024 * 1024) : demande 80 Mo d'un coup (1024*1024 octets = 1 Mo) -> le noyau Linux tue le conteneur !
# - Pourquoi 137 ? En Linux, 128 + 9 (signal SIGKILL n°9) = 137 -> signature universelle d'un manque de RAM (OOMKill) !
docker rm -f demo-oom 2>/dev/null || true
docker run --name demo-oom --memory=32m --memory-swap=32m python:3.12.8-slim \\
  python -c "x = bytearray(80 * 1024 * 1024); print(len(x))" || echo "[VU !] Tué par le noyau Linux (OOMKill) !"
docker inspect --format='OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}' demo-oom
docker rm -f demo-oom

# ==============================================================================
# CATASTROPHE 2 — Le Piège 127.0.0.1 à l'intérieur du conteneur ("Empty reply from server") !
# ==============================================================================
# A) MAUVAIS : serveur écoutant sur 127.0.0.1 DANS le conteneur -> injoignable depuis l'hôte !
docker rm -f demo-net 2>/dev/null || true
docker run -d --name demo-net -p 127.0.0.1:18888:8888 python:3.12.8-slim \\
  python -m http.server 8888 --bind 127.0.0.1
sleep 2
curl -fsS http://127.0.0.1:18888 || echo "[VU !] Empty reply / Reset car le serveur écoute sur 127.0.0.1 interne !"
docker rm -f demo-net

# B) BON : écouter sur 0.0.0.0 DANS le conteneur + restreindre à 127.0.0.1 sur l'hôte (-p 127.0.0.1:18888:8888) :
docker run -d --name demo-net -p 127.0.0.1:18888:8888 python:3.12.8-slim \\
  python -m http.server 8888 --bind 0.0.0.0
sleep 2
curl -fsS -I http://127.0.0.1:18888 | head -n 3
docker rm -f demo-net

# ==============================================================================
# CATASTROPHE 3 — Crash immédiat au démarrage (Exit Code 1) -> réflexe "docker ps -a" + "docker logs" !
# ==============================================================================
docker rm -f demo-crash 2>/dev/null || true
docker run --name demo-crash -e PORT=pas_un_nombre pulse-order-tornado:1.0.0 || echo "[VU !] Conteneur crashé au boot !"
docker ps -a --filter "name=demo-crash" --format "table {{.Names}}\\t{{.Status}}"
docker logs demo-crash | tail -n 10
docker rm -f demo-crash

# ==============================================================================
# CATASTROPHE 4 — Audit de couches (docker history --no-trunc) & Ports réels (ss -tulpn)
# ==============================================================================
docker history --no-trunc pulse-order-tornado:1.0.0 | head -n 8
# Vérifie quels ports sont réellement ouverts sur la VM Ubuntu (5000 = Registry local) :
ss -tulpn | grep -E ':(5000|8888)' || true

# ==============================================================================
# CATASTROPHE 5 — Restauration 100 % Air-Gap (sans réseau !) + Hygiène Disque Docker
# ==============================================================================
# - docker rmi : supprime l'image locale ; gunzip -c décompresse le .tar.gz vers la sortie standard (-c) sans effacer le fichier,
#   puis le pipe "|" envoie le flux directement dans "docker load" pour recharger l'image 100 % hors-ligne !
docker rmi pulse-order-tornado:1.0.0
gunzip -c dist/pulse-order-tornado-1.0.0.tar.gz | docker load
docker images pulse-order-tornado
# docker system df ("disk free") : affiche l'espace disque occupé par images, conteneurs, volumes et cache de build (évite "No space left on device") :
docker system df`,
        expected: 'Vous avez diagnostiqué OOMKilled=true (ExitCode=137), prouvé 127.0.0.1 vs 0.0.0.0, lu un crash Python dans docker logs, restauré une image 100 % hors-ligne via docker load et inspecté docker system df !'
      }
    ],
    checklist: [
      'Docker Engine installé officiellement sur Ubuntu 24.04 et utilisable sans sudo.',
      'Dockerfile durci écrit (python:3.12.8-slim, USER appuser, HEALTHCHECK, CMD JSON, .dockerignore).',
      'Image pulse-order-tornado:1.0.0 construite et cache par couches observé.',
      'Conteneur vérifié en non-root (whoami = appuser), PID 1, quotas cgroups (--memory/--cpus), sonde healthy et preuve Volume vs couche éphémère.',
      'Artefact .tar.gz exporté avec sha256sums.txt, SBOM généré et test d’altération détecté.',
      'Dockerfile et .dockerignore commités et taggés v1.0.0 dans Git.',
      '(On-Premise) Image poussée sur le Registry privé local (localhost:5000), scannée par Trivy et signée/vérifiée par Cosign hors-ligne.',
      'Stack Docker Compose (API Tornado + Redis) validée avec DNS interne (redis:6379) et volume données en lecture seule (:ro).',
      'Image Multi-Stage construite (Dockerfile.multistage) et 5 catastrophes Docker diagnostiquées en direct (OOMKill 137, 127.0.0.1 vs 0.0.0.0, crash Exit 1, history et Air-Gap docker load).'
    ]
  },

  'day-04': {
    title: 'TP Jour 4 : Orchestration CI/CD — On-Premise Offline-First (Jenkins LTS) & Option Cloud (GitHub Actions YAML)',
    environmentBadge: 'Ubuntu 24.04 LTS · On-Premise Jenkins LTS · yamllint · Option GitHub Actions',
    intro:
      'Fidèle à notre approche Offline-First (réplicable en banque ou réseau privé sans cloud tiers), vous orchestrez votre chaîne 100 % en local sur votre VM Ubuntu avec Jenkins LTS + Jenkinsfile (relié à votre dépôt Git local ~/serveur-git/pulse-order.git), ET vous maîtrisez l’équivalent YAML déclaratif (.github/workflows/ci-pipeline.yml) validé localement avec yamllint.',
    prerequisites: [
      '100 % indépendant des Jours 1–3 : si vous démarrez directement au Jour 4, exécutez le bloc « Démarrage autonome » ci-dessus pour récupérer en 1 seconde Dockerfile, requirements.txt, src/, tests/ et le dépôt Git local !',
      'Voie On-Premise (recommandée, zéro cloud) : Jenkins LTS + HashiCorp Vault sur votre VM Ubuntu.',
      'Option Cloud (facultative) : un compte GitHub uniquement si vous souhaitez tester l’Étape 4 en ligne.'
    ],
    steps: [
      {
        id: 'd4-s0',
        title: 'Étape 0 — (Voie Souveraine On-Premise) Installer Docker (si absent), Java 21 & Jenkins LTS (:8090)',
        goal: 'Installer tous les outils requis du Jour 4 (Git, Python 3.12 venv, jq, yamllint, Docker Engine si vous démarrez sur une VM neuve, OpenJDK 21 et Jenkins LTS en service systemd natif sur le port 8090).',
        commands: `# 1. Installer les paquets système Ubuntu 24.04 :
#    - openjdk-21-jre + fontconfig : Jenkins est écrit en Java (Java 21 obligatoire + polices système)
#    - yamllint : validateur local qui détecte les erreurs d'espaces/tabulations YAML avant tout git push
sudo apt update
sudo apt install -y git fontconfig openjdk-21-jre python3 python3-venv python3-pip curl wget jq yamllint gnupg ca-certificates nano

# 2. Installer Docker Engine automatiquement s'il n'a pas encore été installé au Jour 3 :
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
fi

# 3. Ajouter le dépôt officiel Jenkins LTS (Long Term Support = version stable entreprise) et installer le service :
sudo wget -qO /usr/share/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key
echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null
sudo apt update && sudo apt install -y jenkins

# 4. Surcharger la config systemd de Jenkins (override.conf survit aux mises à jour d'APT !) :
#    - JENKINS_PORT=8090 : évite le conflit avec le port 8080 souvent utilisé par nos apps locales
#    - -Djava.awt.headless=true : indique à Java qu'il tourne sur serveur sans écran graphique
#    - ALLOW_LOCAL_CHECKOUT=true : autorise Jenkins à lire votre dépôt Git local file:///home/... (hors-ligne !)
sudo mkdir -p /etc/systemd/system/jenkins.service.d
sudo nano /etc/systemd/system/jenkins.service.d/override.conf
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[Service]
Environment="JENKINS_PORT=8090"
Environment="JAVA_OPTS=-Djava.awt.headless=true -Dhudson.plugins.git.GitSCM.ALLOW_LOCAL_CHECKOUT=true"

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# - usermod -aG docker jenkins : autorise le compte système "jenkins" à lancer "docker build" / "docker run"
# - chmod o+rx "$HOME" + chmod -R a+rX ~/serveur-git : permet au compte "jenkins" de traverser votre dossier et lire le dépôt bare
# - systemctl daemon-reload : oblige Linux à relire override.conf avant de redémarrer Jenkins
sudo usermod -aG docker jenkins
chmod o+rx "$HOME" && [ -d "$HOME/serveur-git" ] && chmod -R a+rX "$HOME/serveur-git" || true
sudo systemctl daemon-reload && sudo systemctl restart jenkins

# 5. Vérifier Java, Docker, l'état du service Jenkins et afficher le mot de passe administrateur initial :
java -version && docker --version
sudo systemctl is-active jenkins
sudo cat /var/lib/jenkins/secrets/initialAdminPassword`,
        note: 'Ouvrez http://127.0.0.1:8090 dans le navigateur de votre VM Ubuntu : collez le mot de passe initial -> cliquez sur "Install suggested plugins" -> créez votre compte administrateur local.',
        expected: 'L’interface web Jenkins LTS répond sur http://127.0.0.1:8090 avec accès direct à Python, Docker et votre dépôt Git local.'
      },
      {
        id: 'd4-s1',
        title: 'Étape 1 — (On-Premise) Créer votre Jenkinsfile déclaratif et exécuter le pipeline depuis votre dépôt Git local',
        goal: 'Versionner la chaîne CI/CD (création .venv + Lint Ruff + Tests Pytest >= 80 % + Build Docker + Smoke Test) dans un Jenkinsfile et le lancer depuis ~/serveur-git/pulse-order.git.',
        commands: `mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order

# Autonomie totale Jour 4 : si vous démarrez au Jour 4, récupère le projet + initialise Git et le serveur bare local !
if [ ! -f Dockerfile ] || [ ! -f src/app.py ]; then
  curl -fsSL https://abdelouahabb.github.io/isgp-cicd/static-api/bundles/day-04-flat.tar.gz | tar -xz
fi
git config user.email >/dev/null 2>&1 || (git config --global user.name "DevOps Bootcamp" && git config --global user.email "devops@pulse.local")
[ -d .git ] || (git init -b main && git add . && git commit -m "chore: initialisation autonome Jour 4")
[ -d ~/serveur-git/pulse-order.git ] || (mkdir -p ~/serveur-git && git init --bare ~/serveur-git/pulse-order.git)
git remote get-url origin >/dev/null 2>&1 || git remote add origin ~/serveur-git/pulse-order.git

# Créer un Jenkinsfile déclaratif autonome (Pipeline-as-Code 100 % souverain)
# Ouvrir Jenkinsfile avec nano :
nano Jenkinsfile
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
pipeline {
    agent any                                // Exécute sur le premier Agent disponible (ici votre VM Ubuntu)

    options {
        timestamps()                         // Affiche la date et l'heure exacte sur chaque ligne de log (pratique pour mesurer les durées)
        timeout(time: 10, unit: 'MINUTES')   // Coupe automatiquement tout build bloqué > 10 min
        disableConcurrentBuilds()            // Empêche deux builds simultanés de se disputer le port 18888 !
    }

    stages {
        stage('1. Environnement .venv, Lint Ruff, Bandit SAST & Audit Dockerfile') {
            steps {
                // Triples guillemets SIMPLES (''') : Bash interprète lui-même ses variables (évite les pièges Groovy !)
                sh '''
                    set -euo pipefail
                    python3 -m venv .venv
                    . .venv/bin/activate
                    pip install --quiet -r requirements.txt
                    ruff check .
                    ruff format --check .
                    bandit -r src/ -ll
                    grep -qE "^USER appuser" Dockerfile
                    grep -qE "^HEALTHCHECK" Dockerfile
                '''
            }
        }
        stage('2. Tests Pytest, Couverture Branches >= 80% & Rapport JUnit') {
            steps {
                sh '.venv/bin/pytest -v --cov=src --cov-branch --cov-fail-under=80 --junitxml=junit-report.xml'
            }
        }
        stage('3. Build Docker & Smoke Test') {
            steps {
                sh 'docker build -t pulse-order-tornado:\${BUILD_NUMBER} .'
                sh '''
                    set -euo pipefail
                    docker run -d --name ci-smoke-\${BUILD_NUMBER} -p 127.0.0.1:18888:8888 pulse-order-tornado:\${BUILD_NUMBER}
                    sleep 2
                    curl -fsS http://127.0.0.1:18888/healthz
                '''
            }
        }
    }

    post {
        always {
            // Exécuté MÊME EN CAS D'ÉCHEC : libère toujours le port 18888 pour le prochain build !
            sh 'docker rm -f ci-smoke-\${BUILD_NUMBER} 2>/dev/null || true'
        }
    }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git add Jenkinsfile
git diff --cached --quiet || git commit -m "ci(jenkins): ajout Jenkinsfile déclaratif Python/Tornado + Docker"
git push -u origin main
echo "URL locale exacte à coller dans Jenkins -> file://$HOME/serveur-git/pulse-order.git"`,
        note: 'Dans Jenkins (http://127.0.0.1:8090) : "New Item" -> "pulse-order-pipeline" -> "Pipeline" -> OK -> section Pipeline -> "Pipeline script from SCM" -> Git -> Repository URL : collez l’URL file:///home/... affichée ci-dessus (aucun besoin de GitHub !) -> Branches to build : */main -> Script Path : Jenkinsfile -> Save -> "Build Now".',
        expected: 'Les 3 stages du Jenkinsfile passent au VERT dans la Stage View de Jenkins dès le premier "Build Now" !'
      },
      {
        id: 'd4-s2',
        title: 'Étape 2 — (On-Premise) Tester le blocage Fail-Fast dans Jenkins (100 % local)',
        goal: 'Prouver que Jenkins bloque automatiquement un commit contenant une erreur Ruff et empêche la construction de l’image Docker, puis repasse au vert après correction.',
        commands: `cd ~/bootcamp-cicd/pulse-order

# 1. Injecter volontairement un import inutilisé dans src/pricing.py et pousser sur le dépôt local
sed -i '1i import os' src/pricing.py
git add src/pricing.py
git commit -m "test: vérification blocage Fail-Fast dans Jenkins"
git push origin main`,
        note: 'Cliquez sur "Build Now" dans Jenkins : l’étape 1 (Lint Ruff) échoue immédiatement en ROUGE et le Build Docker n’est jamais lancé ! Corrigez ensuite le fichier avec les commandes ci-dessous et relancez "Build Now" :',
        followUpCommands: `sed -i '1d' src/pricing.py
git add src/pricing.py
git commit -m "fix: suppression import inutilisé"
git push origin main`,
        expected: 'Jenkins échoue en Fail-Fast sur l’import inutilisé, puis repasse immédiatement au VERT après le commit de correction.'
      },
      {
        id: 'd4-s3',
        title: 'Étape 3 — (On-Premise Souverain) HashiCorp Vault (:8200) : Rotation KV v2 (v1/v2), Policy Moindre Privilège, Token 15m & API REST',
        goal: 'Déployer Vault, pratiquer le versionnement des secrets (v1 -> v2 -> lecture v1), créer une vraie Policy HCL lecture seule, prouver le refus 403 en écriture et lire le secret via l’API REST curl + jq.',
        commands: `# 1. Installer le client officiel HashiCorp Vault CLI sur Ubuntu 24.04 (si absent) :
if ! command -v vault >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y gpg wget lsb-release
  wget -qO - https://apt.releases.hashicorp.com/gpg | gpg --dearmor | sudo tee /usr/share/keyrings/hashicorp-archive-keyring.gpg > /dev/null
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list > /dev/null
  sudo apt update && sudo apt install -y vault
fi
vault version

# 2. Démarrer le serveur HashiCorp Vault localement sur le port 8200 (mode labo dev ; en prod : stockage chiffré + unseal) :
#    - --cap-add=IPC_LOCK : autorise Vault à verrouiller sa mémoire RAM pour qu'aucun secret ne soit jamais écrit sur le swap disque
docker rm -f vault 2>/dev/null || true
docker run -d --name vault --cap-add=IPC_LOCK -p 8200:8200 \\
  -e VAULT_DEV_ROOT_TOKEN_ID="bootcamp-root" \\
  -e VAULT_DEV_LISTEN_ADDRESS="0.0.0.0:8200" \\
  hashicorp/vault:1.18
sleep 2

# 3. ROTATION & HISTORIQUE KV v2 : enregistrer v1, faire tourner vers v2, puis relire l'ancienne v1 !
export VAULT_ADDR="http://127.0.0.1:8200"
export VAULT_TOKEN="bootcamp-root"
vault kv put secret/pulse-order/prod DB_PASSWORD="BankProdSecret!2026"
vault kv put secret/pulse-order/prod DB_PASSWORD="BankRotatedSecret!2027"
vault kv metadata get secret/pulse-order/prod                     # Affiche l'historique complet (versions 1 et 2) !
vault kv get -field=DB_PASSWORD secret/pulse-order/prod           # -> Version actuelle (v2)
vault kv get -version=1 -field=DB_PASSWORD secret/pulse-order/prod # -> Ancienne version (v1) en cas de rollback !

# 4. MOINDRE PRIVILÈGE : créer une Policy HCL qui autorise UNIQUEMENT la lecture sur secret/data/pulse-order/* :
printf 'path "secret/data/pulse-order/*" {\\n  capabilities = ["read"]\\n}\\n' > /tmp/pulse-read.hcl
vault policy write pulse-read /tmp/pulse-read.hcl

# Créer un token éphémère de 15 minutes (-ttl=15m) lié à cette seule policy (JAMAIS le root token dans Jenkins !) :
CI_TOKEN=$(vault token create -policy=pulse-read -ttl=15m -field=token)
echo "Token CI éphémère (15m) généré avec succès."

# 5. PROUVER LA SÉCURITÉ EN DIRECT (lecture OK sur pulse-order, mais 403 INTERDIT sur écriture ou autre équipe !) :
VAULT_TOKEN="$CI_TOKEN" vault kv get -field=DB_PASSWORD secret/pulse-order/prod
VAULT_TOKEN="$CI_TOKEN" vault kv put secret/pulse-order/prod DB_PASSWORD="hack" || echo "[PARFAIT] Écriture bloquée (403 permission denied) !"
VAULT_TOKEN="$CI_TOKEN" vault kv get secret/autre-equipe/prod || echo "[PARFAIT] Cloisonnement inter-équipes vérifié (403) !"

# 6. Interroger Vault directement en HTTP REST API (exactement comme un script Jenkins ou Python) :
curl -fsS -H "X-Vault-Token: $CI_TOKEN" \\
  http://127.0.0.1:8200/v1/secret/data/pulse-order/prod | jq -r '.data.data.DB_PASSWORD'`,
        note: 'Ouvrez http://127.0.0.1:8200 (Token : bootcamp-root). Pour AppRole Jenkins et la PKI HTTPS Nginx, consultez Addendum -> 5. Stack On-Premise -> 4. HashiCorp Vault.',
        expected: 'Rotation v1/v2 vérifiée, token éphémère 15m autorisé en lecture sur pulse-order mais rejeté en 403 en écriture et sur autre-equipe, et secret lu via curl + jq !'
      },
      {
        id: 'd4-s7',
        title: 'Étape 4 — Déclenchement Automatique 100 % Hors-Ligne : Hook Git post-receive -> Webhook Jenkins',
        goal: 'Comprendre concrètement comment fonctionne un Webhook Git en écrivant vous-même un hook serveur post-receive sur ~/serveur-git/pulse-order.git qui notifie Jenkins à chaque git push !',
        commands: `# 1. Dans Jenkins (http://127.0.0.1:8090 -> pulse-order-pipeline -> Configure -> Triggers) :
#    Cochez "Poll SCM" (laissez la case Schedule VIDE : Jenkins attendra alors une notification HTTP push !) -> Save.
#
# 2. Créer le hook serveur "post-receive" dans votre dépôt bare local (exécuté automatiquement par Git après CHAQUE git push !) :
printf '#!/usr/bin/env bash\\necho "[WEBHOOK LOCAL] Nouveau push détecté -> notification de Jenkins (:8090)..."\\ncurl -fsS "http://127.0.0.1:8090/git/notifyCommit?url=file://%s/serveur-git/pulse-order.git" || true\\n' "$HOME" > ~/serveur-git/pulse-order.git/hooks/post-receive
chmod +x ~/serveur-git/pulse-order.git/hooks/post-receive

# 3. PROUVER LE DÉCLENCHEMENT AUTOMATIQUE SANS CLIQUER SUR "BUILD NOW" :
cd ~/bootcamp-cicd/pulse-order
git commit --allow-empty -m "ci: test déclenchement automatique par Webhook local post-receive"
git push origin main`,
        expected: 'Le terminal affiche "[WEBHOOK LOCAL] ... Scheduled polling of pulse-order-pipeline", et Jenkins lance immédiatement un nouveau build tout seul sans aucun clic !'
      },
      {
        id: 'd4-s4',
        title: 'Étape 5 — (Équivalent YAML / Option Cloud) Installer yamllint et créer .github/workflows/ci-pipeline.yml',
        goal: 'Savoir aussi traduire exactement le même pipeline en YAML déclaratif (GitLab CI / GitHub Actions) et le valider 100 % en local avec yamllint sans même avoir besoin d’Internet.',
        commands: `# 1. Installer le validateur YAML local sur Ubuntu
sudo apt update && sudo apt install -y yamllint jq

# 2. Créer le workflow YAML déclaratif équivalent
cd ~/bootcamp-cicd/pulse-order
mkdir -p .github/workflows

# Ouvrir .github/workflows/ci-pipeline.yml avec nano :
nano .github/workflows/ci-pipeline.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
name: PulseOrder Tornado CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  lint-and-docker-audit:
    name: Analyse Statique (Ruff) & Audit Dockerfile
    runs-on: ubuntu-latest
    steps:
      - name: Récupération du dépôt
        uses: actions/checkout@v4

      - name: Installation Python 3.12
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Vérification Ruff
        run: |
          pip install ruff==0.9.6
          ruff check .

      - name: Vérification des règles de sécurité Dockerfile
        run: |
          grep -qE '^FROM python:[0-9]+\\.[0-9]+' Dockerfile
          grep -qE '^USER appuser' Dockerfile
          grep -qE '^HEALTHCHECK' Dockerfile

  tests-matrix:
    name: Tests Unitaires & Intégration Tornado
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ['3.11', '3.12']
    steps:
      - name: Récupération du dépôt
        uses: actions/checkout@v4

      - name: Installation Python \${{ matrix.python-version }}
        uses: actions/setup-python@v5
        with:
          python-version: \${{ matrix.python-version }}
          cache: 'pip'

      - name: Installation des dépendances
        run: pip install -r requirements.txt

      - name: Exécution Pytest + Couverture >= 80%
        run: pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80

  build-and-smoke:
    name: Build Docker & Smoke Test HTTP
    needs: [lint-and-docker-audit, tests-matrix]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - name: Récupération du dépôt
        uses: actions/checkout@v4

      - name: Construction image Docker
        run: docker build -t pulse-order-tornado:\${{ github.sha }} .

      - name: Smoke Test du conteneur Tornado (loopback 127.0.0.1)
        run: |
          docker run -d --name ci-smoke -p 127.0.0.1:8888:8888 pulse-order-tornado:\${{ github.sha }}
          sleep 2
          curl -fsS http://127.0.0.1:8888/healthz

      - name: Nettoyage garanti du conteneur de test
        if: always()
        run: docker rm -f ci-smoke 2>/dev/null || true

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 3. Valider la syntaxe YAML 100 % en local (-d passe la règle de validation directement en ligne de commande) :
yamllint -d "{extends: relaxed, rules: {line-length: {max: 120}}}" .github/workflows/ci-pipeline.yml`,
        expected: 'yamllint ne renvoie aucune erreur (code 0) : votre workflow YAML déclaratif est valide.'
      },
      {
        id: 'd4-s5',
        title: 'Étape 6 — (Option Cloud GitHub uniquement) Pousser le workflow, utiliser l’UI ou gh (GitHub CLI) et tester une PR',
        goal: 'Si votre entreprise autorise GitHub, observer l’exécution des 2 jobs parallèles (Ruff + Matrice Python 3.11/3.12) via le navigateur ou l’outil optionnel gh (GitHub CLI — binaire distinct de git).',
        commands: `cd ~/bootcamp-cicd/pulse-order
git add .github/workflows/ci-pipeline.yml
git commit -m "ci: ajout workflow GitHub Actions Python/Tornado + matrice + Docker"
git push origin main

# Tester le blocage Fail-Fast sur une Pull Request :
git switch -c feature/test-pr-gate
sed -i '1i import os' src/pricing.py
git add src/pricing.py
git commit -m "test: vérification blocage CI sur PR"
git push -u origin feature/test-pr-gate

# OPTIONNEL — Installer "gh" (GitHub CLI, client API officiel de GitHub, distinct de "git" !)
# pour ouvrir la PR et lire les logs GitHub Actions directement dans le terminal Ubuntu :
if ! command -v gh >/dev/null 2>&1; then
  sudo mkdir -p -m 755 /etc/apt/keyrings
  curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg > /dev/null
  sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
  sudo apt update && sudo apt install -y gh
fi
gh --version`,
        note: 'Ouvrez la Pull Request sur GitHub dans le navigateur (ou via gh auth login && gh pr create --fill puis gh run list) -> onglet Actions pour voir le statut ROUGE. Corrigez ensuite la branche avec les commandes ci-dessous :',
        followUpCommands: `sed -i '1d' src/pricing.py
git add src/pricing.py
git commit -m "fix: suppression import inutilisé"
git push origin feature/test-pr-gate
git switch main`,
        expected: 'La PR repasse immédiatement au VERT sur GitHub Actions dès que le correctif est poussé.'
      },
      {
        id: 'd4-s6',
        title: 'Étape 7 — (Option Hybride Avancée) Installer un GitHub Self-Hosted Runner sur votre VM Ubuntu',
        goal: 'Pour les entreprises qui utilisent GitHub en ligne tout en gardant l’exécution des builds sur leurs serveurs internes (HTTPS sortant uniquement, zéro port pare-feu ouvert).',
        commands: `mkdir -p ~/actions-runner && cd ~/actions-runner
curl -fsSL -o actions-runner-linux-x64.tar.gz \\
  https://github.com/actions/runner/releases/download/v2.322.0/actions-runner-linux-x64-2.322.0.tar.gz
# tar xzf : x = extraire (extract), z = décompresser gzip, f = lire le fichier archive indiqué
tar xzf actions-runner-linux-x64.tar.gz

# Récupérez votre token dans GitHub -> Settings -> Actions -> Runners -> New self-hosted runner
./config.sh --url https://github.com/VOTRE_PSEUDO/pulse-order --token VOTRE_TOKEN_EPHEMERE

# Installer et démarrer le runner en service systemd
sudo ./svc.sh install
sudo ./svc.sh start
sudo ./svc.sh status`,
        expected: 'Le runner apparaît "Idle" (vert) dans GitHub -> Settings -> Actions -> Runners.'
      },
      {
        id: 'd4-s8',
        title: 'Étape 8 — Laboratoire des 4 Catastrophes Pipeline : Tabulation YAML, Sous-Shells, Bypass Base64 & Port Bloqué',
        goal: 'Provoquer et réparer en direct les 4 pièges CI/CD qui bloquent les équipes en production (tabulation YAML invisible, état perdu entre 2 steps, secret qui fuit en Base64 et conteneur smoke oublié).',
        commands: `cd ~/bootcamp-cicd/pulse-order

# ==============================================================================
# CATASTROPHE 1 — Une seule tabulation (\\t) cachée dans un fichier YAML !
# ==============================================================================
printf 'name: Test\\non: [push]\\njobs:\\n\\tbuild:\\n\\t\\truns-on: ubuntu-latest\\n' > /tmp/bad-pipeline.yml
yamllint -d "{extends: relaxed}" /tmp/bad-pipeline.yml || echo "[VU !] yamllint a bloqué la tabulation YAML AVANT le git push !"
rm -f /tmp/bad-pipeline.yml

# ==============================================================================
# CATASTROPHE 2 — Pourquoi "cd /tmp" dans un Step 1 NE PERSISTE PAS au Step 2 (Sous-Shells isolés) !
# ==============================================================================
# Chaque directive sh / run: lance un NOUVEAU processus bash indépendant :
bash -c 'cd /tmp && export MA_VAR="hello" && echo "Step 1 : pwd=$(pwd), MA_VAR=$MA_VAR"'
bash -c 'echo "Step 2 : pwd=$(pwd), MA_VAR=\${MA_VAR:-VIDE !}"'

# ==============================================================================
# CATASTROPHE 3 — Pourquoi "echo $SECRET | base64" contourne le masquage des logs CI (***) !
# ==============================================================================
# Les orchestrateurs masquent la chaîne exacte du secret dans les logs, mais si un script le transforme en Base64,
# la chaîne encodée s'affiche en clair dans la console et n'importe qui la décode en 1 seconde :
FAKE_SECRET="SuperSecretBancaire2026"
LEAKED=$(printf "%s" "$FAKE_SECRET" | base64)
echo "Log CI non masqué (Base64) : $LEAKED"
echo "Décodé en 1 seconde par un attaquant : $(printf "%s" "$LEAKED" | base64 -d)"

# ==============================================================================
# CATASTROPHE 4 — Le port 18888 reste bloqué quand on oublie "post { always }" !
# ==============================================================================
docker rm -f ci-smoke-orphan 2>/dev/null || true
docker run -d --name ci-smoke-orphan -p 127.0.0.1:18888:8888 pulse-order-tornado:1.0.0
# Le build suivant tente d'utiliser le même port 18888 -> CRASH immédiat ("port is already allocated") :
docker run -d --name ci-smoke-next -p 127.0.0.1:18888:8888 pulse-order-tornado:1.0.0 || echo "[VU !] Port 18888 bloqué par le conteneur orphelin !"
# Nettoyage (ce que garantit automatiquement post { always { ... } } dans Jenkins / if: always() dans YAML) :
docker rm -f ci-smoke-orphan ci-smoke-next 2>/dev/null || true`,
        expected: 'Vous avez vu yamllint bloquer une tabulation, prouvé l’isolation des sous-shells, compris le piège Base64 sur les secrets, et vécu le blocage de port sans post { always } !'
      }
    ],
    checklist: [
      'Serveur Jenkins LTS démarré en local sur la VM Ubuntu (http://127.0.0.1:8090, 100 % Offline-First).',
      'Jenkinsfile déclaratif versionné dans Git et exécuté depuis votre dépôt local ~/serveur-git/pulse-order.git.',
      'Blocage Fail-Fast vérifié en direct dans Jenkins (erreur Ruff -> ROUGE, correction -> VERT).',
      'Coffre-fort HashiCorp Vault (:8200) démarré en local : rotation KV v2 (v1/v2), Policy moindre privilège (refus 403 prouvé), token 15m et lecture REST API.',
      'Équivalent YAML (.github/workflows/ci-pipeline.yml) créé et validé localement avec yamllint.',
      'Webhook 100 % local (hook Git post-receive -> Jenkins) et 4 catastrophes pipeline (tab YAML, sous-shells, Base64, port bloqué) pratiqués en direct.'
    ]
  },

  'day-05': {
    title: 'TP Jour 5 : Déploiement Blue/Green Zero-Downtime avec Nginx, Docker Tornado & Auto-Rollback',
    environmentBadge: 'Ubuntu 24.04 LTS · Nginx Reverse Proxy · Docker Blue/Green · Observabilité',
    intro:
      'Vous transformez votre VM Ubuntu en serveur de production : Nginx (port 80) route le trafic vers deux conteneurs Tornado (Bleu :8881 et Vert :8882), avec bascule sans coupure, sondes /healthz, rollback automatique et inspection des logs/métriques.',
    prerequisites: [
      '100 % indépendant des Jours 1–4 : si vous démarrez directement au Jour 5, exécutez le bloc « Démarrage autonome » ci-dessus pour récupérer instantanément Dockerfile, requirements.txt, src/ et scripts/ sans naviguer dans les autres jours !',
      'Docker Engine installé et droits sudo sur la VM Ubuntu 24.04 pour gérer Nginx.'
    ],
    steps: [
      {
        id: 'd5-s0',
        title: 'Étape 0 — Installer Nginx, Ansible, jq, openssl & vérifier Docker Engine sur Ubuntu 24.04 LTS',
        goal: 'Installer tous les outils de mise en production du Jour 5 (Reverse Proxy Nginx, Ansible, jq, openssl, git) et installer automatiquement Docker Engine si vous démarrez sur une VM neuve au Jour 5.',
        commands: `# 1. Installer les outils de production Ubuntu (rôle exact de chaque paquet) :
#    - nginx           : serveur web Reverse Proxy frontal qui écoute le port 80 et redirige vers Bleu ou Vert
#    - ansible         : outil d'automatisation (Configuration as Code) pour piloter 1 à 100 serveurs via SSH
#    - curl            : client HTTP en ligne de commande pour tester nos sondes /healthz et /api/quote
#    - jq              : filtre JSON en ligne de commande pour lire proprement les réponses API
#    - openssl         : boîte à outils cryptographique pour générer/inspecter des certificats HTTPS (TLS)
#    - ca-certificates + gnupg : certificats racines HTTPS + vérification de la clé cryptographique Docker
sudo apt update
sudo apt install -y nginx ansible curl jq git openssl python3 ca-certificates gnupg nano

# 2. Installer Docker Engine automatiquement s'il n'est pas encore présent sur cette VM Ubuntu :
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
  echo "Docker vient d'être installé : lancez 'newgrp docker' (ou rouvrez un terminal) avant l'Étape 1."
fi

# 3. Activer Nginx au démarrage via systemd (--no-pager affiche le statut directement sans bloquer dans less) :
#    curl -I envoie une requête HEAD qui affiche uniquement les en-têtes HTTP (ex: HTTP/1.1 200 OK)
sudo systemctl enable --now nginx
sudo systemctl status nginx --no-pager
nginx -v && ansible --version | head -n 1 && docker --version && jq --version
curl -I http://127.0.0.1`,
        expected: 'Nginx Active: active (running) (HTTP/1.1 200 OK), Ansible, Docker Engine et jq installés.'
      },
      {
        id: 'd5-s1',
        title: 'Étape 1 — Initialiser le projet autonome Jour 5 (Dockerfile + src/app.py avec APP_VERSION & CACHE_READY) et builder les images',
        goal: 'Garantir l’autonomie complète du Jour 5 (récupération automatique de Dockerfile, requirements.txt et src/ si absents), ajouter APP_VERSION + la sonde HTTP 503 dans src/app.py, puis construire les images 1.0.0, 1.1.0 et 2.0.0.',
        commands: `mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order

# Autonomie totale Jour 5 : si vous démarrez directement au Jour 5, récupère Dockerfile, requirements.txt et src/ !
if [ ! -f Dockerfile ] || [ ! -f requirements.txt ] || [ ! -f src/pricing.py ]; then
  curl -fsSL https://abdelouahabb.github.io/isgp-cicd/static-api/bundles/day-05-flat.tar.gz | tar -xz
fi
ls -la Dockerfile requirements.txt src/

# Ouvrir src/app.py avec nano :
nano src/app.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json
import os

import tornado.ioloop
import tornado.web

from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary

APP_VERSION = os.environ.get("APP_VERSION", "1.0.0")
CACHE_READY = os.environ.get("CACHE_READY", "true").lower() == "true"


class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
            self.set_status(503)
            self.write({
                "status": "unhealthy",
                "service": SERVICE_NAME,
                "version": APP_VERSION,
                "error": "Cache non initialisé (CACHE_READY=false)",
            })
            return
        self.set_status(200)
        self.write({"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION})


class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
            self.set_status(503)
            self.write({"ok": False, "error": "Service indisponible"})
            return
        try:
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"),
                payload.get("promo_code"),
                payload.get("tax_rate", 0.08),
            )
            self.set_status(200)
            self.write({"ok": True, "version": APP_VERSION, "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})


def make_app():
    return tornado.web.Application(
        [
            (r"/healthz", HealthHandler),
            (r"/api/quote", QuoteHandler),
        ]
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8888"))
    app = make_app()
    app.listen(port, address="0.0.0.0")  # nosec B104
    print(f"Tornado {SERVICE_NAME} v{APP_VERSION} sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
docker build -t pulse-order-tornado:1.0.0 .
docker build -t pulse-order-tornado:1.1.0 .
docker build -t pulse-order-tornado:2.0.0 .`,
        note: 'Si vous attaquez directement le Jour 5 sans avoir fait le Jour 3 (Dockerfile manquant), ouvrez l’onglet "3. Fichiers Code" de ce Jour 5 : vous y trouverez le Dockerfile complet, requirements.txt et src/ (ou cliquez sur "Copier curl | tar -xz" pour récupérer tout le dossier autonome en 1 commande) !',
        expected: 'Les trois images Docker (1.0.0, 1.1.0 et 2.0.0) sont prêtes sur votre VM Ubuntu.'
      },
      {
        id: 'd5-s2',
        title: 'Étape 2 — Démarrer le Slot Bleu (:8881) et configurer Nginx Reverse Proxy',
        goal: 'Relier le port public 80 de Nginx au conteneur Tornado Bleu sur 127.0.0.1:8881 avec redémarrage automatique (--restart unless-stopped).',
        commands: `# 1. Nettoyer d'éventuels anciens slots (2>/dev/null || true = ne pas planter s'ils n'existent pas encore)
docker rm -f pulse-blue pulse-green 2>/dev/null || true

# 2. Démarrer le Slot Bleu en arrière-plan (-d) :
#    --restart unless-stopped = Docker redémarre automatiquement le conteneur s'il plante ou après un reboot VM
#    -p 127.0.0.1:8881:8888   = n'expose le port 8881 QU'EN LOCAL (seul Nginx peut lui parler, jamais Internet !)
docker run -d --name pulse-blue --restart unless-stopped \\
  -p 127.0.0.1:8881:8888 \\
  -e APP_VERSION=1.0.0 \\
  pulse-order-tornado:1.0.0

# 3. Écrire le fichier d'aiguillage (1 seule ligne que le script Blue/Green modifiera pour basculer 8881 <-> 8882) :
echo "proxy_pass http://127.0.0.1:8881;" | sudo tee /etc/nginx/conf.d/pulse-upstream.inc > /dev/null

# 4. Déclarer le Virtual Host Nginx dans sites-available/ (les sites actifs sont des liens dans sites-enabled/) :
#    proxy_set_header transmet à Tornado le vrai nom de domaine et la vraie IP du client (pas 127.0.0.1)
sudo nano /etc/nginx/sites-available/pulse-order
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
server {
    listen 80 default_server;
    server_name _;

    location / {
        include /etc/nginx/conf.d/pulse-upstream.inc;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Activer le site (ln -sf crée/remplace un lien symbolique -s forcé -f), vérifier la syntaxe (nginx -t = test obligatoire !)
# puis recharger Nginx à chaud SANS couper une seule connexion client (reload != restart) :
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/pulse-order /etc/nginx/sites-enabled/pulse-order
sudo nginx -t
sudo systemctl reload nginx

curl -s http://127.0.0.1/healthz && echo ""`,
        expected: '{"status": "ok", "service": "pulse-order", "version": "1.0.0"} servi directement par Nginx sur le port 80.'
      },
      {
        id: 'd5-s3',
        title: 'Étape 3 — Écrire les Scripts Blue/Green (Déploiement Warm Standby + Rollback en 1 seconde)',
        goal: 'Automatiser la bascule Nginx zéro-coupure en gardant l’ancien slot chaud en veille (Warm Standby), et créer rollback-blue-green.sh pour revenir en arrière en < 1 seconde.',
        commands: `mkdir -p scripts
# Ouvrir scripts/deploy-blue-green.sh avec nano :
nano scripts/deploy-blue-green.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail

VERSION="\${1:?Usage: $0 <version> [cache_ready:true|false]}"
CACHE_READY="\${2:-true}"
UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"

if grep -q "8881" "\${UPSTREAM_FILE}"; then
  ACTIVE_SLOT="blue"; ACTIVE_PORT="8881"
  NEXT_SLOT="green";  NEXT_PORT="8882"
else
  ACTIVE_SLOT="green"; ACTIVE_PORT="8882"
  NEXT_SLOT="blue";    NEXT_PORT="8881"
fi

echo "==> Production active : \${ACTIVE_SLOT} (:\${ACTIVE_PORT})"
echo "==> Déploiement candidate v\${VERSION} sur slot \${NEXT_SLOT} (:\${NEXT_PORT})..."

docker rm -f "pulse-\${NEXT_SLOT}" 2>/dev/null || true
docker run -d --name "pulse-\${NEXT_SLOT}" --restart unless-stopped \\
  -p "127.0.0.1:\${NEXT_PORT}:8888" \\
  -e "APP_VERSION=\${VERSION}" \\
  -e "CACHE_READY=\${CACHE_READY}" \\
  "pulse-order-tornado:\${VERSION}" >/dev/null

sleep 2

echo "==> Sondes /healthz et Smoke Test POST /api/quote sur :\${NEXT_PORT}..."
if curl -fsS "http://127.0.0.1:\${NEXT_PORT}/healthz" && \\
   curl -fsS -X POST "http://127.0.0.1:\${NEXT_PORT}/api/quote" \\
     -H "Content-Type: application/json" \\
     -d '{"items":[{"name":"SmokeTest","price":50,"quantity":2}]}' >/dev/null; then
  echo ""
  echo "[SONDES VERTES] Bascule zéro-coupure de Nginx vers \${NEXT_SLOT} (:\${NEXT_PORT})..."
  echo "proxy_pass http://127.0.0.1:\${NEXT_PORT};" | sudo tee "\${UPSTREAM_FILE}" >/dev/null
  sudo nginx -t && sudo systemctl reload nginx
  echo "[SUCCÈS] Production désormais servie par v\${VERSION} (\${NEXT_SLOT} :\${NEXT_PORT})."
  echo "[STANDBY] L'ancien slot \${ACTIVE_SLOT} (:\${ACTIVE_PORT}) reste actif en veille pour un rollback en 1s."
else
  echo ""
  echo "[ALERTE] La candidate v\${VERSION} a échoué les sondes ! Auto-Rollback immédiat..."
  docker rm -f "pulse-\${NEXT_SLOT}" 2>/dev/null || true
  echo "[ROLLBACK OK] Trafic 100% préservé sur \${ACTIVE_SLOT} (:\${ACTIVE_PORT})."
  exit 1
fi

# Ouvrir scripts/rollback-blue-green.sh avec nano :
nano scripts/rollback-blue-green.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail

UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"

if grep -q "8881" "\${UPSTREAM_FILE}"; then
  ACTIVE_SLOT="blue";   ACTIVE_PORT="8881"
  STANDBY_SLOT="green"; STANDBY_PORT="8882"
else
  ACTIVE_SLOT="green";  ACTIVE_PORT="8882"
  STANDBY_SLOT="blue";  STANDBY_PORT="8881"
fi

echo "==> Vérification du slot standby \${STANDBY_SLOT} (:\${STANDBY_PORT})..."
curl -fsS "http://127.0.0.1:\${STANDBY_PORT}/healthz" >/dev/null

echo "==> [ROLLBACK INSTANTANÉ] Bascule Nginx vers \${STANDBY_SLOT} (:\${STANDBY_PORT})..."
echo "proxy_pass http://127.0.0.1:\${STANDBY_PORT};" | sudo tee "\${UPSTREAM_FILE}" >/dev/null
sudo nginx -t && sudo systemctl reload nginx
curl -fsS http://127.0.0.1/healthz && echo ""

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x scripts/deploy-blue-green.sh scripts/rollback-blue-green.sh`,
        expected: 'Scripts deploy-blue-green.sh et rollback-blue-green.sh prêts et exécutables.'
      },
      {
        id: 'd5-s4',
        title: 'Étape 4 — Pratiquer les 2 Rollbacks : Auto-Rollback avant bascule & Rollback Manuel en 1s après bascule',
        goal: 'Tester en conditions réelles les deux filets de sécurité Blue/Green : blocage automatique d’une v2.0.0 cassée, puis rollback instantané après mise en prod.',
        commands: `# 1. Promouvoir v1.1.0 (Bleu -> Vert sans coupure ; Bleu v1.0.0 reste chaud en standby)
./scripts/deploy-blue-green.sh 1.1.0 true
curl -s http://127.0.0.1/healthz && echo ""

# 2. SCÉNARIO A (Auto-Rollback AVANT bascule) : v2.0.0 cassée (HTTP 503)
./scripts/deploy-blue-green.sh 2.0.0 false || echo "Production protégée !"
curl -s http://127.0.0.1/healthz && echo ""

# 3. Corriger et déployer v2.0.0 saine (Vert -> Bleu ; Vert v1.1.0 reste en standby !)
./scripts/deploy-blue-green.sh 2.0.0 true
curl -s http://127.0.0.1/healthz && echo ""

# 4. SCÉNARIO B (Rollback Manuel INSTANTANÉ APRÈS bascule) : bug métier détecté sur v2.0.0 !
./scripts/rollback-blue-green.sh`,
        expected: 'Scénario A bloque v2.0.0 cassée (reste sur 1.1.0) ; Scénario B bascule instantanément de v2.0.0 vers v1.1.0 en < 1 seconde sans redémarrer de conteneur.'
      },
      {
        id: 'd5-s5',
        title: 'Étape 5 — Observabilité en Production (Logs, Métriques Docker & Permissions .env)',
        goal: 'Savoir inspecter les journaux Tornado, les logs d’accès Nginx, la consommation CPU/RAM et verrouiller les permissions Linux du fichier .env.',
        commands: `# 1. Conteneur actif (--format personnalise les colonnes) + 20 dernières lignes de logs (--tail 20)
docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"
docker logs --tail 20 "$(docker ps --filter 'name=pulse-' --format '{{.Names}}' | head -n 1)"
sudo tail -n 15 /var/log/nginx/access.log

# 2. Métriques CPU / Mémoire (--no-stream prend une mesure instantanée au lieu de bloquer l'écran en continu)
docker stats --no-stream

# 3. Hygiène 12-Factor : protéger .env (lecture/écriture propriétaire uniquement)
[ -f .env ] || echo "APP_ENV=production" > .env
chmod 600 .env
ls -la .env`,
        expected: 'Logs HTTP visibles dans Nginx, métriques CPU/RAM affichées et .env protégé en -rw------- (600).'
      },
      {
        id: 'd5-s6',
        title: 'Étape 6 — (Cap On-Premise Multi-Serveurs) Automatiser le déploiement avec Ansible',
        goal: 'Passer d’un script Bash local à un Playbook Ansible déclaratif capable de déployer PulseOrder sur 1 ou 50 serveurs Ubuntu via SSH.',
        commands: `sudo apt update && sudo apt install -y ansible
mkdir -p ~/ansible-pulse && cd ~/ansible-pulse

# Ouvrir inventory.ini avec nano :
nano inventory.ini
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[prod_servers]
localhost ansible_connection=local

# Ouvrir check-prod.yml avec nano :
nano check-prod.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
---
- name: Audit et vérification santé production PulseOrder
  hosts: prod_servers
  tasks:
    - name: Vérifier que Nginx est actif
      ansible.builtin.command: systemctl is-active nginx
      changed_when: false

    - name: Vérifier la sonde /healthz derrière Nginx (HTTP 200)
      ansible.builtin.uri:
        url: "http://127.0.0.1/healthz"
        status_code: 200

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# (-i inventory.ini indique à Ansible la liste des serveurs cibles à auditer/configurer)
ansible-playbook -i inventory.ini check-prod.yml`,
        note: 'Pour l’atelier complet 4h00 (Templates Jinja2, Handlers Nginx, Ansible Vault et ArgoCD GitOps sur Minikube), ouvrez Addendum -> 5. Stack On-Premise -> 5. Ansible & ArgoCD.',
        expected: 'PLAY RECAP : ok=3 changed=0 failed=0 — votre production répond HTTP 200 sous contrôle Ansible.'
      },
      {
        id: 'd5-s7',
        title: 'Étape 7 — (Bouquet Final Observabilité) Prometheus (:9090) & Grafana (:3001) 100 % locaux',
        goal: 'Démarrer votre propre stack d’observabilité souveraine (Node Exporter + Prometheus + Grafana) pour surveiller CPU, RAM et disponibilité en direct.',
        commands: `mkdir -p ~/onprem-obs && cd ~/onprem-obs

# Ouvrir prometheus.yml avec nano :
nano prometheus.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
global:
  scrape_interval: 10s
scrape_configs:
  - job_name: 'ubuntu-vm'
    static_configs:
      - targets: ['node-exporter:9100']

# Ouvrir docker-compose.yml avec nano :
nano docker-compose.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
services:
  node-exporter:
    image: prom/node-exporter:v1.8.2
    ports: ["9100:9100"]
  prometheus:
    image: prom/prometheus:v2.55.1
    ports: ["9090:9090"]
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]
  grafana:
    image: grafana/grafana-oss:11.3.0
    ports: ["3001:3000"]
    environment: ["GF_SECURITY_ADMIN_USER=admin", "GF_SECURITY_ADMIN_PASSWORD=admin"]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# (compose up -d télécharge si besoin et démarre les 3 conteneurs en arrière-plan ; jq filtre proprement la réponse JSON)
docker compose up -d
sleep 5
curl -fsS http://127.0.0.1:9090/api/v1/targets | jq '.data.activeTargets[] | {job: .labels.job, health: .health}'`,
        note: 'Ouvrez Prometheus (http://127.0.0.1:9090) et Grafana (http://127.0.0.1:3001, login admin/admin). Pour les règles d’alerte FIRING et l’instrumentation /metrics Tornado, ouvrez Addendum -> 5. Stack On-Premise -> 6. Prometheus & Grafana.',
        expected: 'Target ubuntu-vm en état "up" dans Prometheus et Grafana accessible sur http://127.0.0.1:3001 !'
      },
      {
        id: 'd5-s8',
        title: 'Étape 8 — Laboratoire des 4 Catastrophes Production : Syntaxe Nginx, 502 Bad Gateway, Certificat TLS & Audit Ports',
        goal: 'Provoquer et diagnostiquer en toute sécurité 4 incidents réels de production (erreur de config Nginx, conteneur arrêté -> HTTP 502, certificat TLS auto-signé OpenSSL et contrôle des ports ouverts ss -tlnp).',
        commands: `# === CATASTROPHE 1 : Erreur de syntaxe Nginx (pourquoi "sudo nginx -t" AVANT reload sauve la production) ===
# On simule un point-virgule oublié dans un fichier de test temporaire :
echo "proxy_pass http://127.0.0.1:8881" | sudo tee /etc/nginx/conf.d/zz-test-broken.conf >/dev/null
# nginx -t détecte immédiatement l'erreur SANS toucher au trafic client en cours !
sudo nginx -t || echo "-> [SAUVÉ] nginx -t a bloqué la faute AVANT reload : 0 seconde de coupure client !"
# Nettoyer le fichier cassé et vérifier que Nginx est de nouveau valide :
sudo rm -f /etc/nginx/conf.d/zz-test-broken.conf && sudo nginx -t

# === CATASTROPHE 2 : Crash du conteneur actif -> Observer le vrai HTTP 502 Bad Gateway dans Nginx ===
# Identifier quel slot (pulse-blue ou pulse-green) reçoit actuellement le trafic Nginx :
ACTIVE_PORT=$(grep -oE '888[12]' /etc/nginx/conf.d/pulse-upstream.inc)
ACTIVE_NAME=$([ "$ACTIVE_PORT" = "8881" ] && echo "pulse-blue" || echo "pulse-green")
echo "Arrêt volontaire du slot actif ($ACTIVE_NAME sur :$ACTIVE_PORT)..."
docker stop "$ACTIVE_NAME" >/dev/null
# Le client reçoit 502 Bad Gateway car Nginx tourne, mais le backend derrière lui est mort :
curl -s -o /dev/null -w "Code HTTP reçu par le client : %{http_code}\\n" http://127.0.0.1/healthz
# Diagnostic réflexe d'astreinte : lire les 3 dernières lignes du journal d'erreur Nginx :
sudo tail -n 3 /var/log/nginx/error.log
# Réparation immédiate : redémarrer le conteneur (ou basculer via rollback-blue-green.sh) :
docker start "$ACTIVE_NAME" >/dev/null && sleep 2
curl -fsS http://127.0.0.1/healthz && echo ""

# === CATASTROPHE 3 : Générer et inspecter un certificat TLS HTTPS auto-signé (OpenSSL) ===
mkdir -p ~/tls-demo && cd ~/tls-demo
# -x509 = certificat auto-signé ; -newkey rsa:2048 = clé privée 2048 bits ; -nodes = sans mot de passe ; -days 30 = valable 30 jours
openssl req -x509 -newkey rsa:2048 -nodes \\
  -keyout server.key -out server.crt -days 30 \\
  -subj "/CN=pulse-order.local/O=BootcampCICD" 2>/dev/null
chmod 600 server.key
# Vérifier les dates d'expiration (réflexe anti-panne "certificat expiré en production" !) :
openssl x509 -in server.crt -noout -subject -dates

# === CATASTROPHE 4 : Vérifier la surface d'attaque réseau (ss -tlnp = sockets TCP en écoute) ===
# -t = TCP, -l = listening (en écoute), -n = ports numériques, -p = processus
# Vérifiez que 8881/8882 n'écoutent QUE sur 127.0.0.1 (privé) et que seul Nginx écoute sur 0.0.0.0:80 !
sudo ss -tlnp | grep -E ":80 |:8881 |:8882 " || true`,
        note: 'Ces 4 réflexes (nginx -t avant reload, corréler un HTTP 502 avec /var/log/nginx/error.log, auditer la date d’expiration TLS avec openssl x509 -dates, et vérifier 127.0.0.1 vs 0.0.0.0 avec ss -tlnp) couvrent 80 % des incidents réels d’un serveur web Linux en production !',
        expected: 'nginx -t bloque la faute, le 502 apparaît puis disparaît après docker start, le certificat affiche ses dates notBefore/notAfter et ss -tlnp confirme que 8881/8882 sont bien isolés sur 127.0.0.1.'
      }
    ],
    checklist: [
      'Nginx installé, activé via systemd et configuré en Reverse Proxy sur le port 80.',
      'Conteneur Tornado Bleu démarré avec --restart unless-stopped et servi par Nginx.',
      'Script Blue/Green avec Warm Standby + rollback-blue-green.sh écrits et testés.',
      'Auto-Rollback avant bascule (HTTP 503) et Rollback Manuel instantané (< 1s) vérifiés.',
      'Logs Tornado/Nginx, métriques docker stats et permissions chmod 600 .env maîtrisés.',
      '(On-Premise) Playbook Ansible + stack Prometheus (:9090) / Grafana (:3001) validés en local.',
      'Laboratoire des 4 Catastrophes Production réussi (nginx -t, 502 Bad Gateway, certificat TLS OpenSSL & ss -tlnp).'
    ]
  }
};
