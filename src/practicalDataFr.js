// Fiches de Travaux Pratiques Réels sur VM Ubuntu 24.04 LTS (VMware Workstation)

export const PRACTICAL_LABS_FR = {
  'day-01': {
    title: 'TP Jour 1 : De Zéro à Héros Git sur VM Ubuntu 24.04 LTS (VMware Workstation)',
    environmentBadge: 'Ubuntu 24.04 LTS · VMware Workstation · Terminal Bash',
    intro:
      'Exécutez ces 9 étapes dans l’ordre sur une machine virtuelle Ubuntu vierge. Chaque bloc contient les vraies commandes à copier dans votre terminal Ubuntu (Ctrl+Alt+T) ainsi que le résultat attendu.',
    prerequisites: [
      'VMware Workstation avec une VM Ubuntu 24.04 LTS fraîchement installée (2 vCPU, 4 Go RAM, 30 Go disque).',
      'Carte réseau VMware réglée en mode NAT (pour accéder à Internet et apt/GitHub).',
      'Un compte GitHub gratuit (facultatif : l’Étape 3 propose aussi une option 100 % locale sans Internet).'
    ],
    steps: [
      {
        id: 'd1-s0',
        title: 'Étape 0 — Mettre à jour Ubuntu et installer les prérequis',
        goal: 'Installer Git, curl, nano, tree, les outils de compilation et open-vm-tools-desktop (qui active le copier-coller entre votre PC et la VM Ubuntu).',
        commands: `sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl ca-certificates tree nano build-essential open-vm-tools-desktop
git --version`,
        expected: 'git version 2.43.x (ou plus récent). Si le copier-coller VMware ne s’active pas immédiatement, redémarrez une fois la VM (sudo reboot).'
      },
      {
        id: 'd1-s1',
        title: 'Étape 1 — Configurer votre identité Git et générer une clé SSH Ed25519',
        goal: 'Définir le nom/email signant vos commits, la branche par défaut main, et créer une clé SSH sécurisée pour pousser sur GitHub/GitLab sans mot de passe.',
        commands: `git config --global user.name "Votre Prénom Nom"
git config --global user.email "votre.email@exemple.com"
git config --global init.defaultBranch main
git config --global core.editor "nano"
git config --global pull.rebase false
git config --global --list

# Génération de la clé SSH moderne Ed25519
ssh-keygen -t ed25519 -C "votre.email@exemple.com" -f ~/.ssh/id_ed25519 -N ""
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub`,
        note: 'Copiez la ligne commençant par ssh-ed25519 dans GitHub -> Settings -> SSH and GPG keys -> New SSH key, puis testez avec : ssh -T git@github.com',
        expected: 'Hi <votre-pseudo>! You\'ve successfully authenticated, but GitHub does not provide shell access.'
      },
      {
        id: 'd1-s2',
        title: 'Étape 2 — Initialiser le dépôt local et manipuler les 4 Zones',
        goal: 'Créer le projet PulseOrder, observer les fichiers non suivis (Working Directory), les préparer (git add -> Index), puis créer votre premier commit local.',
        commands: `mkdir -p ~/bootcamp-cicd/pulse-order/src
cd ~/bootcamp-cicd/pulse-order
git init

cat << 'EOF' > README.md
# PulseOrder — Projet Bootcamp DevOps & CI/CD
Service de gestion de commandes construit du Jour 1 au Jour 5.
EOF

cat << 'EOF' > src/config.js
export const SERVICE_NAME = 'pulse-order';
export const REQUEST_TIMEOUT_MS = 5000;
export const DEFAULT_TAX_RATE = 0.08;
EOF

git status
git add README.md src/config.js
git diff --staged
git commit -m "chore: initialisation du projet PulseOrder"
git log --oneline --graph --decorate --all`,
        expected: 'Un commit initial sur (HEAD -> main) et "nothing to commit, working tree clean".'
      },
      {
        id: 'd1-s3',
        title: 'Étape 3 — Relier un vrai dépôt distant (origin) et faire son premier git push',
        goal: 'Connecter votre dépôt local à un serveur distant (GitHub en SSH, ou un vrai dépôt bare local sur Ubuntu si la salle n’a pas Internet).',
        commands: `# OPTION A (Avec compte GitHub — créez d'abord un dépôt vide "pulse-order" sur GitHub) :
git remote add origin git@github.com:VOTRE_PSEUDO/pulse-order.git
git push -u origin main

# OPTION B (100 % local sur votre VM Ubuntu, sans Internet) :
git init --bare ~/serveur-git/pulse-order.git
git remote add origin ~/serveur-git/pulse-order.git
git push -u origin main

# Vérification du lien distant :
git remote -v`,
        expected: 'Branch \'main\' set up to track \'origin/main\'.'
      },
      {
        id: 'd1-s4',
        title: 'Étape 4 — Créer une branche feature, fusionner (--no-ff) et poser un Tag v0.1.0',
        goal: 'Isoler une nouvelle fonctionnalité sur une branche dédiée, la fusionner proprement dans main, nettoyer la branche et marquer une version v0.1.0.',
        commands: `git switch -c feature/promo-codes

cat << 'EOF' >> src/config.js
export const PROMO_CODES = { BOOTCAMP10: 0.10, DEVOPS20: 0.20 };
EOF

git diff
git add src/config.js
git commit -m "feat(config): ajout des codes promo BOOTCAMP10 et DEVOPS20"
git push -u origin feature/promo-codes

# Retour sur main, fusion explicite et création du Tag v0.1.0
git switch main
git merge --no-ff feature/promo-codes -m "Merge branch 'feature/promo-codes' into main"
git branch -d feature/promo-codes
git tag -a v0.1.0 -m "Première version avec codes promo"
git push origin main --tags
git log --oneline --graph --decorate --all`,
        expected: 'Le graphe affiche la fourche de fusion (Merge branch) ainsi que le tag (tag: v0.1.0).'
      },
      {
        id: 'd1-s5',
        title: 'Étape 5 — Provoquer et résoudre un VRAI Conflit de Fusion',
        goal: 'Modifier exactement la même ligne (REQUEST_TIMEOUT_MS) sur deux branches différentes, observer les balises <<<<<<< / ======= / >>>>>>>, éditer et finaliser la fusion.',
        commands: `# 1. Branche feature qui passe le timeout à 8000ms
git switch -c feature/timeout-long
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 8000/' src/config.js
git add src/config.js
git commit -m "feat(config): augmentation du timeout à 8000ms"

# 2. Modification concurrente sur main (2500ms sur la MÊME ligne)
git switch main
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 2500/' src/config.js
git add src/config.js
git commit -m "perf(config): réduction du timeout à 2500ms"

# 3. Fusion -> Git met la fusion en pause !
git merge feature/timeout-long

# 4. Observer le conflit :
git status
cat src/config.js`,
        note: 'Ouvrez maintenant le fichier avec : nano src/config.js — Supprimez les lignes <<<<<<< HEAD, ======= et >>>>>>> feature/timeout-long pour ne garder que : export const REQUEST_TIMEOUT_MS = 5000; puis enregistrez (Ctrl+O, Entrée, Ctrl+X) et exécutez les commandes ci-dessous :',
        followUpCommands: `git add src/config.js
git commit -m "fix(config): résolution du conflit timeout à 5000ms"
git branch -d feature/timeout-long
git log --oneline --graph --decorate --all`,
        expected: 'CONFLICT résolu proprement, plus aucune balise dans src/config.js, commit de fusion visible dans git log.'
      },
      {
        id: 'd1-s6',
        title: 'Étape 6 — Maîtriser .gitignore et corriger une fuite de .env (git rm --cached)',
        goal: 'Vivre le piège n°1 des débutants : commiter .env par erreur, constater que .gitignore seul ne suffit pas, et le retirer de Git sans le supprimer du disque.',
        commands: `# Simulation de l'erreur classique
echo "DB_PASSWORD=super_secret_local" > .env
git add .env
git commit -m "wip: ajout accidentel de .env"

# Création de .gitignore (mais Git suit encore .env !)
printf ".env\n*.log\nnode_modules/\n" > .gitignore
git ls-files .env

# Réparation propre : retirer de l'Index Git sans supprimer le fichier physique
git rm --cached .env
git add .gitignore
git commit -m "chore: retrait de .env du suivi Git et ajout .gitignore"

# Double vérification :
ls -la .env
git ls-files .env`,
        expected: 'ls -la .env montre que le fichier existe toujours sur Ubuntu, mais git ls-files .env ne renvoie plus rien (ignoré par Git !).'
      },
      {
        id: 'd1-s7',
        title: 'Étape 7 — Pratiquer git stash, le mode HEAD détaché, git revert et git reflog',
        goal: 'Savoir ranger un brouillon en cours, inspecter un ancien commit sans paniquer, annuler un commit proprement et consulter la boîte noire reflog.',
        commands: `# 1. Mettre un brouillon de côté avec stash
echo "// travail en cours" >> README.md
git stash push -m "brouillon readme"
git status
git stash pop
git restore README.md

# 2. Explorer le mode HEAD détaché puis revenir sur main
FIRST_SHA=$(git rev-list --max-parents=0 HEAD)
git checkout "$FIRST_SHA"
git status
git switch main

# 3. Consulter la boîte noire locale de Git
git reflog -n 10`,
        expected: 'git status affiche "HEAD detached at ..." puis revient proprement sur "On branch main".'
      },
      {
        id: 'd1-s8',
        title: 'Étape 8 — Installer un vrai Hook de sécurité .git/hooks/pre-commit',
        goal: 'Automatiser le blocage local des balises de conflit oubliées et des secrets écrits en dur avant même la création du commit.',
        commands: `cat << 'EOF' > .git/hooks/pre-commit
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

# Test réel : tenter de commiter un secret -> le hook doit refuser !
echo 'export const API_SECRET = "sk_live_123456";' >> src/config.js
git add src/config.js
git commit -m "test: secret interdit" || echo "Parfait : le hook a bloqué le commit !"

# Nettoyage du test
git restore --staged src/config.js
git restore src/config.js`,
        expected: '[BLOQUÉ] Secret codé en dur détecté dans src/ ! — Git refuse d’enregistrer le commit.'
      }
    ],
    checklist: [
      'Git et open-vm-tools-desktop installés sur ma VM Ubuntu 24.04.',
      'Clé SSH Ed25519 générée et identité Git configurée.',
      'Dépôt pulse-order initialisé, commité et relié à origin.',
      'Branche feature créée, fusionnée (--no-ff) et taggée v0.1.0.',
      'Conflit réel provoqué, nettoyé dans nano et résolu proprement.',
      'Fichier .env retiré de Git via git rm --cached tout en restant sur disque.',
      'Hook .git/hooks/pre-commit actif et testé contre une fuite de secret.'
    ]
  }
};
