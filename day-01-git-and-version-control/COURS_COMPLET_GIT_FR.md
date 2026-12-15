# Cours Complet Jour 1 — Git de A à Z, Catastrophes, Internals & Forge Gitea

## Définitions, Fondations & Acronymes du Jour 1

| Terme / Acronyme | Analogie | Définition |
| :--- | :--- | :--- |
| **Adresse IP & Port Réseau** | Adresse d’immeuble + numéro d’appartement | L’adresse IP désigne une machine sur le réseau (ex : 192.168.1.40) ; le Port (0 à 65535) désigne le logiciel précis qui écoute dessus (80 = HTTP, 443 = HTTPS, 3000 = Gitea, 8090 = Jenkins). |
| **Clé Publique vs Clé Privée (Asymétrique)** | Cadenas ouvert distribué + clé secrète unique | Vous partagez librement votre clé publique (id_ed25519.pub ou certificat TLS) avec les serveurs, tandis que votre clé privée reste secrète sur votre machine (chmod 600). Base absolue de SSH et HTTPS. |
| **DVCS (Distributed Version Control System)** | Historique intégral chez chaque développeur | Système de contrôle de version distribué (comme Git) où chaque poste possède une copie intégrale de tout l’historique, fonctionnant hors-ligne. |
| **Feature Flag (Feature Toggle)** | Interrupteur permettant d’installer une lampe sans encore l’allumer | Condition dynamique dans le code permettant de fusionner sur main et déployer en production une fonctionnalité inachevée en la gardant inactive, découplant ainsi le déploiement technique de la mise en service métier (Release). |
| **gh (GitHub CLI) vs git (et glab / tea)** | Le moteur universel (git) vs la télécommande propre à une marque de téléviseur (gh) | git est l’outil universel de contrôle de version (commits, branches, push/pull, 100 % hors-ligne et compatible toutes forges). gh (GitHub CLI) est un binaire séparé (paquet gh) qui appelle l’API web spécifique de GitHub (Pull Requests, Issues, GitHub Actions) depuis le terminal — ses équivalents sont glab pour GitLab et tea pour Gitea (à ne pas confondre avec hg = Mercurial). |
| **Git LFS (Large File Storage)** | Ticket de vestiaire de 130 octets | Extension Git qui stocke un minuscule pointeur de 130 octets dans .git/ et déporte les gros fichiers binaires (.zip, .onnx, .mp4) sur un stockage externe. |
| **GitFlow** | Autoroute multi-voies stricte pour versions planifiées | Modèle historique de branches longues séparant develop, feature/*, release/*, hotfix/* et main. Adapté aux progiciels livrés par versions trimestrielles, mais source de lourdeur et de conflits (Merge Hell) en déploiement continu. |
| **GitHub Flow** | Une seule branche main sacrée + petites branches courtes | Flux Git léger centré sur une unique branche main toujours déployable : toute évolution naît dans une branche courte (< 24-48h), passe la CI automatisée et une Pull Request relue, puis est fusionnée et déployée aussitôt. |
| **HEAD & Detached HEAD** | Le marque-page « Vous êtes ici » | Pointeur indiquant la version ouverte sur votre établi. Normalement posé sur une branche (main) ; posé directement sur un ancien SHA ou tag, on parle de HEAD détaché. |
| **HTTP (GET / POST) & Codes Statut** | Langage du Web & météo numérique | GET lit une ressource, POST envoie des données. Codes : 200 = OK ; 400 = requête invalide ; 401/403 = non authentifié / interdit ; 404 = introuvable ; 500 = bug serveur ; 502/503 = passerelle / service indisponible. |
| **JSON vs YAML** | Format machines strict vs fiche structurée par espaces | JSON ({ "cle": "valeur" }) est le format universel des API web. YAML utilise strictement l’indentation par espaces (jamais de tabulation) pour les pipelines CI/CD, Ansible et Kubernetes. |
| **LF vs CRLF** | Saut de ligne Linux vs Windows | Line Feed (\n sur Linux/macOS) vs Carriage Return + Line Feed (\r\n sur Windows). Normalisés dans toute l’équipe via .gitattributes pour éviter les plantages Bash. |
| **localhost (127.0.0.1) vs 0.0.0.0** | Parler dans son miroir vs ouvrir toutes les fenêtres | 127.0.0.1 (localhost) n’accepte que les connexions de la machine elle-même (100 % privé). 0.0.0.0 écoute sur toutes les interfaces réseau (indispensable à l’intérieur d’un conteneur Docker). |
| **Packfile (.git/objects/pack)** | Archive compressée en deltas binaires | Format compressé interne de Git créé par git gc qui stocke les versions proches en deltas binaires pour réduire drastiquement la taille de .git/. |
| **PAT (Personal Access Token)** | Badge HTTPS temporaire et limité | Jeton d’accès personnel temporaire et restreint remplaçant le mot de passe lors des accès HTTPS à une forge Git. |
| **Permissions Linux (chmod r/w/x)** | Lire, modifier ou exécuter un fichier | Chaque fichier définit Propriétaire / Groupe / Autres : r (4) = lecture, w (2) = écriture, x (1) = exécution. Exemple : chmod 600 .env (privé propriétaire) ; chmod +x script.sh (exécutable). |
| **PR / MR (Pull / Merge Request)** | Sas de revue avant fusion dans main | Demande formelle de fusion d’une branche de travail vers main, déclenchant la CI et la revue de code par un pair. |
| **Processus, PID & Démon (systemd)** | Programme vivant + numéro d’immatriculation | Un programme en cours d’exécution est un processus portant un numéro PID unique. Un démon (service géré par systemd comme Nginx ou Jenkins) tourne en arrière-plan et redémarre automatiquement. |
| **SemVer (MAJEUR.MINEUR.PATCH)** | Code universel des versions (ex : 2.4.1) | Semantic Versioning : PATCH (+0.0.1) = correctif compatible ; MINEUR (+0.1.0) = ajout compatible ; MAJEUR (+1.0.0) = changement cassant. |
| **SHA-256 / SHA-1** | Empreinte digitale à sens unique | Empreinte cryptographique unique prouvant qu’un fichier, un commit ou une image n’a subi aucune altération même d’un seul octet. |
| **SSH (Secure Shell)** | Tunnel chiffré par paire de clés | Protocole réseau chiffré permettant l’administration distante de serveurs Linux et l’authentification Git sans mot de passe par paire de clés. |
| **stdout, stderr & Exit Code ($?)** | Réponse normale, canal d’erreur & feu vert/rouge | Tout programme Linux émet une sortie normale (stdout), une sortie d’erreur (stderr) et un code numérique final : 0 = SUCCÈS, 1..255 = ÉCHEC (c’est ce qui pilote tous les pipelines CI/CD). |
| **Terminal & Shell (Bash)** | La ligne directe avec Linux | Fenêtre texte permettant d’envoyer des commandes précises au système d’exploitation ; Bash est l’interpréteur de commandes par défaut d’Ubuntu. |
| **Trunk-Based Development** | Petites fusions quotidiennes sur main | Pratique consistant à fusionner de petites Pull Requests fréquentes sur la branche principale main chaque jour plutôt que de laisser diverger des branches longues. |
| **Utilisateur standard vs root & sudo** | Locataire vs passe-partout du gardien | Un compte utilisateur normal ne peut pas casser le système. root est le super-administrateur absolu ; sudo prête temporairement ses privilèges pour une commande précise. |
| **Variable d’Environnement & PATH** | Post-it de configuration en mémoire | Paire CLE=VALEUR lue par les programmes au démarrage (ex : PORT=8888, VAULT_ADDR=...). PATH liste les dossiers (/usr/bin, .venv/bin) où Linux cherche vos commandes. |

## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)

### 1. Démarrer, Cloner & Configurer Git (git config : --system, --global, --local & tous les drapeaux)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `git config --global user.name "Votre Nom"` | --global écrit dans ~/.gitconfig (pour tout votre compte Ubuntu). Définit le nom d’auteur obligatoire sur chaque commit. | `git config --global user.name "Sarah Benali"` → *Écrit name = Sarah Benali dans ~/.gitconfig* |
| `git config --global user.email "vous@domaine.com"` | --global définit votre email par défaut dans ~/.gitconfig (sans user.name + user.email, Git bloque avec Author identity unknown). | `git config --global user.email "sarah.benali@exemple.com"` → *Écrit email = sarah.benali@exemple.com dans ~/.gitconfig* |
| `git config --local user.email "vous@banque.interne"` | --local (portée par défaut si omise) écrit dans .git/config du projet courant uniquement : écrase --global et --system (/etc/gitconfig). | `git config --local user.email "s.benali@banque-interne.fr"` → *Prioritaire dans ce seul dossier (.git/config)* |
| `git config --global init.defaultBranch main` | Remplace le vieux nom par défaut "master" par "main" lors de tout futur git init. | `git config --global init.defaultBranch main` → *Tout futur git init créera directement la branche main* |
| `git config --global core.editor "nano"` | Remplace l’éditeur par défaut vi/vim par nano lors des commits, merges et rebases interactifs (-i). | `git config --global core.editor "nano"` → *Ouvre nano (Ctrl+O / Ctrl+X) au lieu de vim* |
| `git config --global pull.rebase false` | Choisit la fusion explicite (false) plutôt que le rebase (true) lors d’un git pull sans argument, évitant l’erreur divergent branches. | `git config --global pull.rebase false` → *Supprime l’erreur jaune "Need to specify how to reconcile"* |
| `git config --global fetch.prune true && git config --global push.autoSetupRemote true` | fetch.prune nettoie auto les branches distantes supprimées ; push.autoSetupRemote relie auto toute nouvelle branche au 1er git push. | `git config --global fetch.prune true && git config --global push.autoSetupRemote true` → *Plus jamais d’erreur "has no upstream branch" au 1er git push* |
| `git config --list --show-origin --show-scope` | --list (-l) liste toutes les clés ; --show-scope affiche le niveau (system/global/local) ; --show-origin affiche le chemin exact du fichier. | `git config --list --show-origin --show-scope` → *global  file:/home/ubuntu/.gitconfig  user.name=Sarah Benali* |
| `git config --get <clé> / --unset <clé> / --edit` | --get lit la valeur active d’une clé ; --unset supprime une clé erronée ; --edit (-e) ouvre le fichier config dans votre éditeur. | `git config --get user.email && git config --local --unset user.email` → *Affiche l’email actif puis retire la surcharge locale* |
| `git init -b main [ / git init --bare <chemin.git> ]` | -b (--initial-branch) nomme d’emblée la branche initiale "main" ; --bare crée un dépôt serveur « nu » (sans dossier src/) apte à recevoir git push. | `mkdir -p ~/pulse-order && cd ~/pulse-order && git init -b main` → *Initialized empty Git repository in /home/ubuntu/pulse-order/.git/* |
| `git clone <url> [dossier]` | Télécharge une seule fois au départ tout le dépôt distant, configure automatiquement le remote "origin" et extrait la branche par défaut. | `git clone ~/serveur-git/pulse-order.git pulse-order-copie` → *Cloning into 'pulse-order-copie'... done.* |
| `git clone --depth 1 <url>` | --depth 1 (« shallow clone ») télécharge UNIQUEMENT le tout dernier commit sans les années d’historique (10x plus rapide dans les pipelines CI). | `git clone --depth 1 http://127.0.0.1:3000/devops/pulse-order.git ci-build` → *Télécharge uniquement le dernier snapshot* |
| `ssh-keygen -t ed25519 -C "note" -f <fichier> -N ""` | -t choisit l’algorithme Ed25519 ; -C ajoute un commentaire dans .pub ; -f fixe le chemin du fichier ; -N définit la passphrase ("" = vide en TP). | `ssh-keygen -t ed25519 -C "sarah@exemple.com" -f ~/.ssh/id_ed25519 -N ""` → *Crée ~/.ssh/id_ed25519 (privée, chmod 600) et ~/.ssh/id_ed25519.pub (publique)* |

**Scénario concret — Séparer son email personnel (--global) et son email d’entreprise (--local) sur un projet client :**

```bash
# 1. Votre identité globale par défaut sur la VM Ubuntu :
git config --global user.email "sarah.perso@gmail.com"

# 2. Vous clonez le projet interne de la banque : surchargez l'email UNIQUEMENT dans ce dossier !
git clone ~/serveur-git/pulse-order.git ~/projets/banque-pulse && cd ~/projets/banque-pulse
git config --local user.email "sarah.benali@banque-interne.local"

# 3. Vérifier quel réglage gagne dans ce dossier et d'où il vient :
git config --show-origin --show-scope user.email
# -> local   file:.git/config   user.email=sarah.benali@banque-interne.local
```

### 2. Observer (status -s), Comparer (diff .. vs ...), Enquêter (log -S/-L, blame, bisect)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `git status -s` | -s (--short) affiche 2 colonnes : 1re colonne = Carton/Staging, 2e colonne = Établi (M = modifié, A = ajouté, ?? = non suivi, UU = conflit). | `git status -s` → * M src/config.py   ?? .env.local* |
| `git diff [-w] [--stat] [fichier]` | Sans flag : diff de l’établi non préparé ; -w (--ignore-all-space) ignore les espaces/indentations ; --stat résume juste les fichiers (+lignes/-lignes). | `git diff -w src/config.py` → *-REQUEST_TIMEOUT_MS = 5000  /  +REQUEST_TIMEOUT_MS = 8000* |
| `git diff --staged   (synonyme : --cached)` | --staged (ou --cached) inspecte le contenu EXACT du carton ouvert (Staging Area) juste avant de lancer git commit. | `git diff --staged` → *Montre uniquement les lignes validées par git add* |
| `git diff <A>..<B> (2 points) vs <A>...<B> (3 points)` | A..B compare les 2 sommets bruts ; A...B (3 points) compare depuis l’ancêtre commun (merge-base) jusqu’à B = le diff EXACT d’une Pull Request ! | `git diff main...feature/promo-codes` → *Isole uniquement vos ajouts sur feature sans le bruit de main* |
| `git log --oneline --graph --decorate --all -n 10` | --oneline = 1 ligne/commit ; --graph = rails ASCII ; --decorate = badges branches/tags ; --all = toutes les branches ; -n 10 (--max-count) = 10 derniers. | `git log --oneline --graph --decorate --all -n 5` → ** 8f2c1a4 (HEAD -> main, tag: v0.1.0) feat(config): ajout codes promo* |
| `git log -p -S "texte"   /   git log -L <début>,<fin>:<fichier>` | -p (--patch) montre le diff ; -S "mot" (Pickaxe) trouve quel commit a ajouté/supprimé ce mot ; -L retrace toute l’histoire d’un bloc de lignes précis ! | `git log -S "DEFAULT_TAX_RATE" -p` → *Affiche uniquement les commits ayant créé, modifié ou supprimé ce symbole* |
| `git show [--stat] <sha_ou_tag_ou_HEAD:fichier>` | Affiche auteur + date + message + patch complet d’un commit ou tag (--stat = résumé seul ; HEAD:src/config.py = contenu du fichier à ce commit). | `git show --stat v0.1.0` → *Affiche les métadonnées du tag annoté v0.1.0 + résumé des fichiers* |
| `git blame -L <début>,<fin> <fichier>` | -L (--line-range) cible les lignes <début> à <fin> et révèle pour chacune le SHA du dernier commit, l’auteur et la date exacte. | `git blame -L 1,5 src/config.py` → *8f2c1a49 (Sarah Benali 2026-05-12 10:14) REQUEST_TIMEOUT_MS = 5000* |
| `git bisect start / bad / good / run <cmd> / reset` | Coupe l’historique en 2 à chaque étape : run exécute un test automatique (exit 0 = good, 1..127 = bad, 125 = skip) ; reset ramène HEAD sur main. | `git bisect start && git bisect bad HEAD && git bisect good v0.1.0` → *Bisecting: 4 revisions left to test -> démasque le commit coupable !* |

**Scénario concret — Trouver en 30 secondes quel commit a cassé les tests parmi 64 commits avec git bisect :**

```bash
# Un bug de calcul vient d'être découvert sur HEAD, alors que le tag v0.1.0 marchait parfaitement :
git bisect start
git bisect bad HEAD                # On déclare la version actuelle cassée
git bisect good v0.1.0             # On déclare v0.1.0 saine

# Mode 100 % automatique : Git teste lui-même pytest (-q = quiet) à chaque milieu jusqu'au coupable !
git bisect run pytest -q
# -> a91d3f2 is the first bad commit (affiche l'auteur et la ligne fautive !)
git bisect reset                   # OBLIGATOIRE à la fin : quitte bisect et revient sur main
```

### 3. Préparer (add -p / -u / -A), Commiter (-m / -v / --amend / --fixup) & Tags (-a)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `git add <fichier>   /   git add -u   /   git add -A` | <fichier> cible un chemin ; -u (--update) prépare tous les fichiers DÉJÀ suivis modifiés/supprimés (ignore les fichiers neufs !) ; -A prépare tout. | `git add src/config.py tests/test_pricing.py` → *Prépare uniquement ces 2 fichiers sans embarquer de brouillon non suivi* |
| `git add -p <fichier>` | -p (--patch) découpe vos modifs bloc par bloc interactivement : y = oui, n = non, s = diviser le bloc, e = éditer, q = quitter en gardant les oui. | `git add -p src/pricing.py` → *Stage this hunk [y,n,q,a,d,s,e,?]? -> commit chirurgical sans print DEBUG !* |
| `git commit -m "type(scope): résumé"   /   git commit -v` | -m (--message) passe le message en ligne sans ouvrir d’éditeur ; -v (--verbose) ouvre nano en affichant le diff complet en bas pour relecture finale. | `git commit -m "feat(pricing): ajout remise automatique de 10% dès 200 EUR"` → *[feature/remise 4b91e02] feat(pricing): ajout remise automatique...* |
| `git commit --amend [-m "..." \| --no-edit]` | --amend remplace le dernier commit LOCAL (intègre vos nouveaux git add) ; -m change le titre ; --no-edit garde exactement l’ancien message sans ouvrir nano. | `git add tests/test_pricing.py && git commit --amend --no-edit` → *Ajoute le fichier oublié dans le dernier commit sans créer de commit "oups"* |
| `git commit --fixup=<sha>   /   git commit --allow-empty` | --fixup marque ce commit pour être fusionné auto dans <sha> lors d’un rebase -i --autosquash ; --allow-empty crée un commit vide (ex: relancer la CI). | `git commit --fixup=a4f92c1` → *[feature/remise 9c12e04] fixup! feat(pricing): ajout remise automatique...* |
| `git mv <ancien> <nouveau>` | Renomme ou déplace un fichier sur le disque ET prépare le renommage dans le Staging d’un seul coup (indispensable sous Windows/NTFS pour la casse). | `git mv src/Config.py src/config.py` → *renamed: src/Config.py -> src/config.py (prêt dans le Staging)* |
| `git tag -a <version> -m "note"   [ -f ]` | -a (--annotated) crée un vrai objet Tag immuable (auteur + date + message -m), contrairement à un tag léger sans -a ; -f déplace un tag existant. | `git tag -a v1.0.0 -m "Première version validée pour la production"` → *Crée l’objet tag annoté v1.0.0 dans .git/refs/tags/* |
| `git push origin <tag>   /   git push origin --tags` | Par défaut git push N’ENVOIE PAS les tags ! origin v1.0.0 pousse un seul tag propre ; --tags pousse tous vos tags locaux d’un coup. | `git push origin v1.0.0` → * * [new tag]         v1.0.0 -> v1.0.0* |

**Scénario concret — Oups, j’ai oublié un fichier dans mon commit local il y a 10 secondes (--amend --no-edit) :**

```bash
# Vous venez de commiter src/pricing.py, mais vous avez oublié d'inclure tests/test_pricing.py !
git add src/pricing.py
git commit -m "feat(pricing): calcul TVA dynamique"

# Au lieu de faire un vilain 2e commit "oups oubli test", fusionnez-le dans le commit précédent :
git add tests/test_pricing.py
git commit --amend --no-edit       # --amend réécrit le dernier commit local ; --no-edit garde son message !
git show --stat HEAD               # -> Affiche bien src/pricing.py ET tests/test_pricing.py ensemble
```

### 4. Branches (-a/-d/-D/-m), Merge (--ff-only / --no-ff / --squash), Rebase (-i / --onto) & Cherry-Pick (-x)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `git branch -a   /   git branch --show-current   /   git branch --merged main` | -a (--all) liste branches locales + distantes ; --show-current affiche la branche active ; --merged main liste les branches déjà intégrées dans main. | `git branch -a` → ** main   feature/promo-codes   remotes/origin/main* |
| `git branch -m <nouveau-nom>   /   git branch -d vs -D <branche>` | -m (--move) renomme votre branche active (corrige une faute de frappe !) ; -d (--delete) supprime si fusionnée ; -D (--delete --force) supprime même non fusionnée ! | `git branch -m feature/promo-codes && git branch -d ancienne-branche` → *Branche renommée proprement / branche fusionnée supprimée* |
| `git switch -c <nouvelle-branche>   /   git switch <branche>` | -c (--create) crée une nouvelle branche à partir de HEAD et bascule dessus ; sans -c, bascule simplement vers une branche existante (remplace checkout). | `git switch -c feature/promo-codes` → *Switched to a new branch 'feature/promo-codes'* |
| `git merge --ff-only <b.>   vs   git merge --no-ff <b.> -m "..."` | --ff-only exige une Avance Rapide pure (0 commit de merge, échoue si divergence) ; --no-ff force toujours un commit de fusion explicite à 2 parents. | `git switch main && git merge --no-ff feature/promo-codes -m "Merge promo-codes"` → *Merge made by the 'ort' strategy.  src/config.py \| 1 +* |
| `git merge --squash <branche>` | --squash rassemble les modifs de tous les commits de <branche> dans le Staging (sans créer de lien merge) pour n’en faire qu’1 seul commit atomique sur main. | `git switch main && git merge --squash feat/flag-vip && git commit -m "feat(flags): FEATURE_VIP_TIER2"` → *Squash commit -- not updating HEAD -> [main 6c8a1f2] feat(flags): FEATURE_VIP_TIER2* |
| `git rebase [--autostash] main` | Détache vos commits perso et les RECRÉE (nouveaux SHA !) au sommet de main ; --autostash met vos fichiers modifiés de côté avant et les remet après. | `git switch feature/ma-tache-solo && git rebase --autostash main` → *Successfully rebased and updated refs/heads/feature/ma-tache-solo.* |
| `git rebase -i [--autosquash] HEAD~3` | -i (--interactive) ouvre la liste des 3 derniers commits (pick, reword, edit, squash, fixup, drop, exec) ; --autosquash range auto les commits --fixup. | `git rebase -i --autosquash HEAD~3` → *Nettoie et condense vos brouillons locaux avant ouverture de la Pull Request* |
| `git rebase --onto <cible> <ancienne-base> <branche>` | --onto transplante chirurgicalement les commits compris entre <ancienne-base> et <branche> directement sur <cible> (ex: détacher une sous-branche vers main). | `git rebase --onto main feature/parent-lent feature/sous-tache` → *Greffe feature/sous-tache directement sur main sans embarquer parent-lent* |
| `git rebase --continue / --skip / --abort   &   git merge --abort` | Après résolution d’un conflit rebase (git add) : --continue poursuit (PAS git commit !) ; --skip saute un patch vide ; --abort annule tout et restaure ORIG_HEAD. | `git merge --abort   # ou : git rebase --abort` → *Retour instantané à l’état exact d’avant la fusion ou le rebase* |
| `git cherry-pick [-x] [-n] <sha>` | Copie un seul commit précis sur la branche active : -x inscrit "(cherry picked from commit <sha>)" dans le message (audit prod) ; -n (--no-commit) prépare sans commiter. | `git switch main && git cherry-pick -x 9d3e12a` → *[main 71c04f8] fix(api): correction crash /healthz (cherry picked from commit 9d3e12a)* |

**Scénario concret — Urgence en prod : récupérer UN seul correctif (cherry-pick -x) sans embarquer toute une branche en chantier :**

```bash
# Sur feature/refonte-v2 (pas prête à livrer), le commit 9d3e12a corrige un bug critique de TVA :
git log feature/refonte-v2 --oneline -n 3
# f44a001 wip: nouveau design (inachevé)
# 9d3e12a fix(pricing): arrondi TVA à 2 décimales   <-- On ne veut QUE celui-ci !

git switch main
git switch -c hotfix/tva-arrondi
git cherry-pick -x 9d3e12a         # -x copie ce seul commit + trace le SHA source dans le message !
git push -u origin hotfix/tva-arrondi
```

### 5. Travail en Équipe : Remote (add / -v / set-url), Fetch (-p), Pull (--ff-only / --rebase) & Push (-u / --force-with-lease)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `git remote add origin <url>   /   git remote -v` | remote add enregistre l’adresse du serveur sous l’alias "origin" ; -v (--verbose) affiche les deux URL exactes (fetch = lecture, push = écriture). | `git remote add origin ~/serveur-git/pulse-order.git && git remote -v` → *origin  /home/ubuntu/serveur-git/pulse-order.git (fetch / push)* |
| `git remote set-url origin <nouvelle-url>` | Modifie l’adresse d’origin dans .git/config (ex: basculer d’un dépôt bare local vers Gitea, ou d’HTTPS vers SSH) sans jamais recloner. | `git remote set-url origin http://127.0.0.1:3000/devops/pulse-order.git` → *Met à jour [remote "origin"] dans .git/config* |
| `git fetch origin --prune   (raccourci : git fetch -p)` | Télécharge les nouveautés du serveur dans origin/* SANS modifier vos fichiers de travail ; --prune (-p) supprime les références distantes mortes. | `git fetch origin --prune` → *From origin  - [deleted] (none) -> origin/feature/ancienne* |
| `git pull --ff-only   vs   git pull --rebase [--autostash] origin main` | --ff-only met à jour main uniquement si l’avance est droite ; --rebase rejoue vos petits commits locaux au-dessus du nouveau main (--autostash protège vos modifs). | `git pull --rebase --autostash origin main` → *Successfully rebased and updated refs/heads/feature/ma-branche.* |
| `git push -u origin <branche>` | -u (--set-upstream) envoie votre branche (espace : serveur "origin", branche "<branche>") et mémorise le suivi pour les prochains git push / git pull. | `git push -u origin feature/promo-codes` → *branch 'feature/promo-codes' set up to track 'origin/feature/promo-codes'.* |
| `git push --force-with-lease [--force-if-includes] origin <branche>` | Remplace le dangereux --force après un rebase perso : refuse d’écraser la branche distante si un collègue a poussé un commit que vous n’avez pas encore vu ! | `git push --force-with-lease origin feature/ma-tache-solo` → * + 4a1b2c3...9f8e7d6 feature/ma-tache-solo -> origin (forced update safe)* |
| `git push origin --delete <branche>` | --delete supprime proprement une branche fonctionnalité sur le serveur distant une fois sa Pull Request fusionnée dans main. | `git push origin --delete feature/promo-codes` → * - [deleted]         feature/promo-codes* |

**Scénario concret — Le rituel du matin sans jamais subir un git pull surprise (origin vs origin/main) :**

```bash
# 1. Parler au réseau ("origin") pour télécharger ce que l'équipe a fait hier soir (0 modif sur vos fichiers) :
git fetch origin --prune

# 2. Comparer votre HEAD local au signet local mis à jour ("origin/main" avec slash) :
git log HEAD..origin/main --oneline
# -> c42f810 feat(api): ajout endpoint /metrics par Karim

# 3. Intégrer proprement en Avance Rapide stricte :
git merge --ff-only origin/main
```

### 6. Stash (-u / show -p / apply / pop / branch), Restore (--source), Reset (--soft/--mixed/--hard), Revert (-m 1) & Reflog

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `git stash push -u -m "note"   [ -a \| -p \| --keep-index ]` | -u (--include-untracked) inclut vos fichiers neufs (ignorés sans -u !) ; -m nomme le tiroir ; -a inclut .gitignore ; -p par bloc ; --keep-index garde le Staging. | `git stash push -u -m "wip: formulaire paiement à moitié écrit"` → *Saved working directory and index state On feature/pay: wip...* |
| `git stash list   &   git stash show -p stash@{0}` | list affiche la pile des tiroirs (stash@{0} = dernier créé) ; show -p (--patch) affiche le diff complet contenu dans le tiroir AVANT de l’appliquer. | `git stash list && git stash show -p stash@{0}` → *Affiche toutes les lignes sauvegardées dans stash@{0} sans toucher à l’établi* |
| `git stash apply vs pop   /   git stash branch <nom>   /   drop` | apply restaure en GARDANT le tiroir en secours ; pop restaure ET supprime le tiroir ; branch crée une branche sur le commit d’origine du stash ; drop supprime. | `git stash apply stash@{0} && git stash drop stash@{0}` → *Restaure vos modifications en toute sécurité puis nettoie stash@{0}* |
| `git restore <f>   /   git restore --staged <f>   /   --source=<ref>` | Sans flag : jette les modifs non préparées ; --staged sort du carton (annule git add, garde votre code) ; --source=v0.1.0 récupère le fichier tel qu’à v0.1.0. | `git restore --source=v0.1.0 src/config.py` → *src/config.py reprend exactement son contenu du tag v0.1.0* |
| `git rm --cached <fichier>` | --cached détache un fichier suivi par erreur (ex: .env) de l’Index Git SANS l’effacer de votre disque dur Ubuntu (contrairement à git rm sans --cached !). | `git rm --cached .env && git commit -m "chore: untrack .env"` → *rm '.env' (disparaît de Git, reste intact dans ls -la .env)* |
| `git reset --soft HEAD~1   vs   git reset [--mixed] HEAD~1` | HEAD~1 recule d’1 génération : --soft défait le commit en gardant tout dans le Carton (--staged) ; --mixed (défaut) vide aussi le Carton mais garde vos fichiers. | `git reset --soft HEAD~1` → *Commit défait, modifications prêtes à être re-commitées dans git diff --staged* |
| `git reset --hard <cible>   (ex: HEAD~1, ORIG_HEAD, origin/main)` | --hard recule HEAD, vide le Carton ET écrase les fichiers suivis sur le disque ! (ORIG_HEAD = signet auto avant un merge/rebase ; reflog sauve pendant 90j). | `git fetch origin && git reset --hard origin/main` → *HEAD is now at 8f2c1a4 (clone exact de origin/main)* |
| `git revert <sha> --no-edit   [ -n \| -m 1 <merge-sha> ]` | Crée un commit inverse sûr sur main : --no-edit garde le message auto ; -n (--no-commit) cumule plusieurs reverts ; -m 1 désigne main lors du revert d’un Merge ! | `git revert 8f2c1a4 --no-edit && git push origin main` → *[main d30a119] Revert "feat(config): ajout codes promo"* |
| `git reflog [-n 15]   /   git reflog show <branche>` | Lit .git/logs/ (100 % local, gardé 90j) : -n limite le nombre de lignes ; supporte les sélecteurs HEAD@{2} ou main@{10.minutes.ago} pour tout ressusciter. | `git reflog -n 5 && git branch sauvetage HEAD@{1}` → *4b91e02 HEAD@{1}: commit: 4h de travail -> ressuscité !* |
| `git fsck --lost-found` | --lost-found scanne .git/objects/ et extrait dans .git/lost-found/other/ les commits orphelins et même les Blobs passés par git add sans jamais être commités ! | `git fsck --lost-found && ls .git/lost-found/other/` → *dangling blob 6e91a0... -> lisible via git cat-file -p !* |
| `git clean -nd   puis   git clean -fd   [ -x ]` | -n (--dry-run) simule sans rien effacer ; -f (--force) confirme la suppression irréversible des fichiers neufs ; -d inclut les dossiers ; -x inclut .gitignore ! | `git clean -nd` → *Would remove tmp_debug.log (vérifiez toujours -nd avant -fd !)* |
| `git filter-repo --path <fichier> --invert-paths [--force]` | --path cible le fichier sensible ; --invert-paths INVERSE le filtre (« garde tout le dépôt SAUF <fichier> ») pour le purger de 100 % des anciens commits. | `git filter-repo --path .env --invert-paths --force` → *Parsed 42 commits... Completely removed .env from history* |

**Scénario concret — Interrompre son code à moitié écrit pour corriger une panne urgente sur main (git stash -u) :**

```bash
# Vous êtes en plein milieu de src/pricing.py + un nouveau fichier neuf quand une alerte prod tombe :
git stash push -u -m "wip: refonte calcul panier"   # -u inclut le fichier neuf non suivi !
git status -s                                       # -> Vide ! Votre établi est 100 % propre.

# Vous basculez sur main, corrigez l'urgence, puis inspectez et reprenez votre tiroir :
git switch main
# ... (hotfix + commit + push) ...
git switch feature/panier
git stash show -p stash@{0}        # Vérifie le contenu du tiroir n°0
git stash pop                      # Ré-applique vos fichiers et vide stash@{0}
```

### 7. Internes .git/ (cat-file -t/-p, count-objects -vH, gc), Exécution (-C, --git-dir) & Multi-OS (ls-files -s, --chmod)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `git count-objects -vH` | -v (--verbose) détaille objets libres (loose) vs Packfiles (.pack) ; -H (--human-readable) affiche les tailles en KiB / MiB lisibles. | `git count-objects -vH` → *count: 18, size: 72.00 KiB, in-pack: 140, size-pack: 36.50 KiB* |
| `git cat-file -t <objet>   /   git cat-file -p <objet>` | -t affiche le TYPE interne (commit, tree, blob, tag) ; -p (pretty-print) décompresse zlib et affiche le texte brut (ex: HEAD, HEAD^{tree}, HEAD:src/config.py). | `git cat-file -t HEAD && git cat-file -p HEAD` → *commit -> tree 3f2a19...  parent 1a8c04...  author Sarah Benali...* |
| `git gc --aggressive` | Ramasse-miettes Git : --aggressive recalcule les deltas binaires optimaux pour compacter .git/objects/pack/ et purge les orphelins expirés (> 30/90j). | `git gc --aggressive && du -sh .git/` → *Enumerating objects... pack-objects done (taille .git/ réduite)* |
| `git ls-files [-s] [fichier]   &   git update-index --chmod=+x <script>` | ls-files vérifie si un fichier est dans l’Index (-s = --stage affiche le mode 100644/100755 + SHA) ; --chmod=+x force le bit exécutable Linux 100755 dans Git. | `git update-index --chmod=+x scripts/ci-gate.sh && git ls-files -s scripts/ci-gate.sh` → *100755 e69de29... 0   scripts/ci-gate.sh (exécutable en CI Linux !)* |
| `git -C <dossier> <commande>   /   git --git-dir=<chemin.git> <cmd>` | -C (majuscule) exécute Git comme si vous étiez dans <dossier> sans faire cd ; --git-dir cible directement la base .git d’un serveur --bare. | `git -C /tmp/ci-build log --oneline -n 1` → *Exécute git log dans /tmp/ci-build sans quitter votre dossier courant* |
| `git config --global core.longpaths true` | Autorise sous Windows (NTFS) les chemins dépassant la limite historique MAX_PATH de 260 caractères lors d’un git clone. | `git config --global core.longpaths true` → *Évite l’erreur "Filename too long" en équipe mixte Windows/Linux* |

**Scénario concret — Ouvrir le capot de .git/ : suivre la chaîne HEAD -> Commit -> Tree -> Blob :**

```bash
cat .git/HEAD                      # -> ref: refs/heads/main
cat .git/refs/heads/main           # -> 8f2c1a49e7b1... (le SHA de 40 caractères = 41 octets !)
git cat-file -t HEAD               # -> commit (type de l'objet)
git cat-file -p HEAD               # -> Affiche l'objet Commit (et le SHA de son Tree)
git cat-file -p HEAD^{tree}        # -> 100644 blob 5c1e82...   README.md
git cat-file -p HEAD:src/config.py # -> Affiche le contenu exact de src/config.py dans ce commit !
```

### 8. Gros Fichiers Binaires avec Git LFS (Large File Storage)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `sudo apt install -y git-lfs && git lfs install` | apt -y (--yes) installe le paquet Ubuntu git-lfs sans pause ; git lfs install active les filtres clean/smudge LFS dans ~/.gitconfig. | `sudo apt install -y git-lfs && git lfs install` → *Git LFS initialized.* |
| `git lfs track "<motif>"` | Inscrit dans .gitattributes que tout fichier correspondant au motif (ex: "*.onnx") doit être remplacé dans Git par un pointeur léger de ~130 octets. | `git lfs track "*.onnx" "*.zip" && git add .gitattributes` → *Tracking "*.onnx"   Tracking "*.zip"* |
| `git lfs ls-files` | Liste tous les fichiers binaires du commit actif réellement pris en charge par LFS (avec leur empreinte SHA-256 courte). | `git lfs ls-files` → *b4e91c2a80 * models/fraud_detector.onnx* |

**Scénario concret — Versionner un modèle IA de 250 Mo sans faire exploser la taille de .git/ :**

```bash
git lfs install
git lfs track "*.onnx"
git add .gitattributes models/fraud_detector.onnx
git commit -m "feat(ml): ajout modèle ONNX via Git LFS"
# Preuve sous le capot : dans .git/objects/, le fichier ne pèse que 130 octets (pointeur SHA-256) !
git cat-file -p HEAD:models/fraud_detector.onnx
# -> version https://git-lfs.github.com/spec/v1  oid sha256:b4e91c...  size 262144000
```

### 9. Commandes gh (GitHub CLI — Client API spécifique à GitHub.com, distinct de git !)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `gh auth login   /   gh auth status` | Connecte le binaire séparé gh à l’API de GitHub.com (via navigateur ou Token PAT) ; auth status vérifie le compte et les permissions actives. | `gh auth status` → *Logged in to github.com account sarah-devops (scopes: repo, workflow)* |
| `gh repo create <nom> --public --add-readme   [ --private ]` | Crée un dépôt sur GitHub.com sans ouvrir le navigateur : --public (ou --private) règle la visibilité ; --add-readme initialise README.md. | `gh repo create pulse-order-team --public --add-readme` → *Created repository sarah-devops/pulse-order-team on GitHub* |
| `gh pr create --base main --head <branche> --fill` | Ouvre une Pull Request GitHub : --base = branche cible ; --head = votre branche ; --fill remplit auto titre/description depuis vos commits (ou --title / --body). | `gh pr create --base main --head feature/promo-codes --fill` → *https://github.com/formateur/pulse-order-team/pull/12* |
| `gh pr list   /   gh pr checks   /   gh run list --limit 5` | pr list liste les PR ouvertes ; pr checks affiche le verdict CI de la PR ; run list (--limit N) liste les N dernières exécutions GitHub Actions. | `gh pr checks` → *All checks were successful (2 successful, 0 failing)* |
| `gh pr review <N> --approve   \|   --request-changes -b "motif"` | --approve valide officiellement la PR #<N> ; --request-changes bloque la fusion en exigeant une correction expliquée dans -b (--body). | `gh pr review 12 --request-changes -b "Ajoute un test cas vide STP"` → *Reviewed pull request #12 (Changes requested)* |
| `gh pr merge <N> --squash --delete-branch` | Fusionne la PR #<N> : --squash condense tous les commits de la PR en 1 seul sur main ; --delete-branch nettoie automatiquement la branche feature. | `gh pr merge 12 --squash --delete-branch` → *Squashed and merged pull request #12 + deleted branch feature/promo-codes* |

**Scénario concret — Rappel vital : git (universel, toutes forges & hors-ligne) vs gh (API GitHub) / glab (GitLab) / tea (Gitea) :**

```bash
# 1. Le code et les branches se gèrent TOUJOURS avec "git" (universel) :
git switch -c feature/fix-tva
git add src/pricing.py && git commit -m "fix(tva): arrondi centime"
git push -u origin feature/fix-tva

# 2. La Pull Request et la CI GitHub.com se pilotent au choix dans le navigateur OU via "gh" :
gh pr create --base main --head feature/fix-tva --fill
gh pr checks
```

## 1. Pourquoi Git si je peux juste copier mon dossier sur une clé USB ou Google Drive ? — Les 5 Vrais « Pourquoi »

Avant de taper votre première commande, posons LA question honnête : « Pourquoi apprendre Git alors que je peux simplement dupliquer mon dossier (projet_v1.zip, projet_FINAL_mardi.zip) ou le partager sur Google Drive ? »

• POURQUOI N°1 — Travailler à 10 sur le MÊME fichier sans jamais s'écraser : sur Google Drive ou une clé USB, le dernier qui enregistre écrase le travail des autres. Git fusionne intelligemment ligne par ligne et bloque immédiatement sur un conflit explicite si deux personnes modifient exactement la même ligne.

• POURQUOI N°2 — Remonter le temps à la seconde près & trouver le coupable d'un bug : chaque sauvegarde (« commit ») prend une photo complète numérotée par une empreinte SHA unique (ex : a4f92c1). Quand un bug apparaît 3 semaines plus tard, git blame, git log -S et git bisect isolent le commit exact en quelques secondes.

• POURQUOI N°3 — Expérimenter sans JAMAIS casser la version qui marche : grâce aux branches isolées (feature/...), vous testez une nouvelle fonctionnalité pendant que la branche officielle (main) reste 100 % stable pour les clients.

• POURQUOI N°4 — Prouver qui a changé quelle ligne et pourquoi (Audit & Code Review) : chaque commit grave l'auteur, la date et le message, et toute modification passe par une Pull Request relue par un pair.

• POURQUOI N°5 — Travailler 100 % hors-ligne sans point de panne unique : créé en 2005 par Linus Torvalds, Git est distribué — chaque développeur possède tout l'historique complet sur son ordinateur, même sans Internet.

> **Ne confondez pas Git et GitHub / GitLab ! (Approche Offline-First)**
> Git est le logiciel libre installé sur votre VM Ubuntu (la commande git dans le terminal) : il fonctionne 100 % hors-ligne, y compris avec un serveur Git local (git init --bare) ou une forge interne d'entreprise (GitLab CE, Gitea, Bitbucket Server) dans une banque où le code ne doit jamais sortir du réseau privé. GitHub est un hébergeur en ligne optionnel : nous ne l'utilisons dans ce bootcamp que lorsque le travail collaboratif en ligne est indispensable (Pull Requests et conflits à 2 développeurs).

## 2. Les 4 Zones de Git (L'analogie du colis postal)

Presque toutes les confusions des débutants viennent du fait qu'ils pensent que Git n'a que deux endroits (« mon PC » et « Internet »). En réalité, vos fichiers traversent 4 zones bien distinctes. Imaginez que vous prépariez des cartons d'expédition dans votre atelier :

```mermaid
flowchart LR
  WD["1. Dossier de travail
(Votre établi)"]
  ST["2. Zone de préparation
(Index / Carton ouvert)"]
  LR["3. Dépôt local
(.git/ scellé)"]
  RM["4. Dépôt distant
(origin : Serveur local / GitLab / GitHub)"]

  WD -->|"git add"| ST
  ST -->|"git commit"| LR
  LR -->|"git push"| RM
  RM -->|"git fetch / pull"| WD
  ST -.->|"git restore --staged"| WD
```

> *Flux des 4 zones Git : du bureau local jusqu’au serveur partagé origin.*

| Zone Git | Analogie | Rôle | Commandes |
| :--- | :--- | :--- | :--- |
| **1. Dossier de travail (Working Directory)** | Votre établi | Ce sont vos fichiers ordinaires que vous modifiez dans votre éditeur. Tant qu'ils restent ici, Git voit que vous les avez touchés, mais rien n'est préparé ni sauvegardé. | `git status, git diff, git restore <fichier>` |
| **2. Zone de préparation (Staging / Index)** | Le carton ouvert sur la table | Pourquoi cette étape intermédiaire ? Parce que si vous avez touché à 6 fichiers mais que seuls 2 concernent la correction d'un bug, git add vous permet de ne glisser que ces 2 fichiers dans le carton pour faire une sauvegarde propre et ciblée. | `git add <fichier>, git add ., git restore --staged <fichier>` |
| **3. Dépôt local (.git/)** | Vos archives scellées au scotch | Avec git commit, vous fermez le carton, collez une étiquette descriptive dessus (le message de commit) et le rangez dans le coffre-fort caché .git/ de votre ordinateur. Tout ceci se passe 100 % hors-ligne. | `git commit -m "...", git log, git show` |
| **4. Dépôt distant (Remote origin)** | L'entrepôt central de l'équipe | C'est la copie hébergée sur le serveur commun (dépôt bare local, GitLab/Gitea interne en entreprise, ou GitHub en option). git push expédie vos nouveaux cartons scellés vers l'équipe ; git fetch et git pull récupèrent ceux de vos collègues. | `git remote -v, git fetch origin, git pull, git push` |

## 3. Zéro Supposition pour Débutants : Lire la Syntaxe Git, Comprendre origin/main vs origin main, HEAD~1 & Survivre dans le Terminal

La plupart des tutoriels Git sautent directement dans les commandes en supposant que vous connaissez déjà les conventions secrètes de Linux et la grammaire interne de Git. Résultat : un débutant tape littéralement les chevrons « git switch <branche> » (ce qui provoque une erreur Bash !), reste bloqué devant un écran affichant « (END) » sans pouvoir taper, ou ne comprend pas pourquoi on écrit parfois « origin main » avec un espace et parfois « origin/main » avec un slash.

Avant d'aller plus loin, levons 100 % de ces implicites une bonne fois pour toutes. Gardez ce tableau comme décodeur universel pour toute la semaine :

> **Repères vitaux dans le terminal Ubuntu avant chaque commande Git**
> Regardez toujours la fin de votre invite de commande Linux (ex : ubuntu@vm:~/bootcamp-cicd/pulse-order$) : le symbole ~ (tilde) représente votre dossier personnel (/home/ubuntu). Avant de taper git init, vérifiez avec pwd et git status que vous n'êtes PAS déjà à l'intérieur d'un autre dépôt Git (on ne crée jamais un .git/ dans un sous-dossier d'un .git/ existant !).

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **<argument> vs [option] (Lire une documentation CLI)** | Dans la doc, <fichier> entre chevrons signifie « remplacez tout ceci SANS taper < ni > ! » (en Linux, < et > redirigent des fichiers et font planter la commande). Les crochets [option] signifient « facultatif ». | Si la fiche indique git switch <branche>, vous tapez réellement : git switch feature/promo |
| **Écran bloqué sur « : » ou (END) / Sortir de nano ou vim** | Quand une sortie est longue (git log, git diff, git show, git config --list), Git ouvre la liseuse Linux less. Votre terminal n’a PAS planté ! | Appuyez sur la touche q (Quit) pour revenir au prompt $ ! Dans nano : Ctrl+O puis Entrée (sauvegarder), Ctrl+X (quitter). Coincé dans vim par accident : Échap puis tapez :q! et Entrée. |
| **origin main (AVEC ESPACE) vs origin/main (AVEC SLASH)** | AVEC ESPACE (origin main) = 2 arguments passés à une commande RÉSEAU (« contacte le serveur origin, agis sur sa branche main »). AVEC SLASH (origin/main) = 1 signet LOCAL caché dans .git/refs/remotes/origin/main mémorisant le dernier état connu du serveur ! | Espace pour parler au réseau (git push origin main, git pull origin main). Slash pour comparer ou fusionner localement (git merge origin/main, git diff HEAD..origin/main). |
| **HEAD, HEAD~1, HEAD~3 vs HEAD^2 (Tilde ~ vs Accent ^)** | HEAD = « le commit où je me trouve ». HEAD~1 (tilde) = 1 génération en arrière (le parent) ; HEAD~3 = 3 générations en arrière. ATTENTION : HEAD^2 (accent circonflexe) ne recule PAS de 2 crans — il désigne le 2e parent d’un commit de fusion (la branche fusionnée) ! | Au quotidien pour reculer de N commits en ligne droite, utilisez toujours le tilde : HEAD~1, HEAD~2, HEAD~3. |
| **HEAD@{2}, stash@{0} HEAD:fichier & ORIG_HEAD** | @{N} interroge une pile chronologique locale (stash@{0} = dernier tiroir ; HEAD@{2} = où j’étais il y a 2 actions dans reflog). HEAD:src/config.py lit ce fichier précis dans le commit HEAD. ORIG_HEAD sauvegarde votre position juste avant un merge/rebase/reset. | Si un merge ou rebase vient de mal tourner, git reset --hard ORIG_HEAD vous ramène immédiatement à l’état d’avant ! |
| **PIÈGE du drapeau « -u » (3 sens totalement opposés !)** | La même lettre -u change complètement de sens selon la commande : (1) git push -u = --set-upstream (relier la branche distante) ; (2) git stash push -u = --include-untracked (INCLURE les fichiers neufs) ; (3) git add -u = --update (EXCLURE les fichiers neufs, ne prendre que les fichiers déjà suivis !). | En cas de doute, écrivez l’argument en toutes lettres (--set-upstream, --include-untracked, --update) : c’est 100 % explicite. |
| **Dépôt normal (git init) vs Dépôt nu (git init --bare)** | Un dépôt normal contient vos fichiers .py modifiables + un sous-dossier caché .git/. Un dépôt --bare (« nu », utilisé sur un serveur) n’a AUCUN fichier .py modifiable : il contient uniquement la base de données Git à nu ! | On ne pousse (git push) QUE vers un dépôt --bare (serveur local, Gitea, GitLab, GitHub), car pousser vers un dossier où quelqu’un édite un fichier écraserait son écran. |
| **Avance Rapide (Fast-Forward) vs Fusion à 2 parents (--no-ff)** | Si personne n’a touché à main pendant que vous codiez sur feature, Git n’a rien à fusionner : il fait simplement glisser l’étiquette main vers l’avant jusqu’à votre dernier commit (« Fast-Forward », 0 commit créé). --no-ff interdit ce raccourci et crée un vrai nœud de fusion. | Fast-Forward (--ff-only) pour mettre à jour main depuis le serveur ; --no-ff (ou Squash) pour intégrer une branche fonctionnalité. |

### Attention aux lettres courtes recyclées par Git (-a, -p, -s/-S, -d/-D, -c/-C, -n, -b, -m) : le dictionnaire complet !

Comme l'alphabet n'a que 26 lettres, Git réutilise la même option courte avec des sens différents selon la sous-commande : • [-a] : git tag -a = --annotated (vrai objet Tag daté/signé, opposé à un tag léger) ; git branch -a = --all (branches locales + distantes) ; git commit -a = --all (prépare tous les fichiers suivis modifiés) ; git stash push -a = --all (inclut même les fichiers .gitignore !). • [-p] : git add -p / restore -p / stash -p = --patch (choix interactif bloc par bloc) ; git log -p / stash show -p = --patch (affiche le diff complet) ; git fetch -p = --prune (purge les branches distantes supprimées) ; git cat-file -p = pretty-print (décompresse et affiche un objet .git/objects/). • [-s vs -S] : git status -s = --short (format compact 2 lettres) ; git ls-files -s = --stage (affiche les permissions 100644/100755 dans l'Index) ; git log -S "mot" = Pickaxe (cherche l'ajout/retrait de ce mot dans tout l'historique) ; git commit -S = signature cryptographique GPG/SSH. • [-d vs -D] : git branch -d = --delete (suppression sûre, refusée si non fusionnée) ; git branch -D = --delete --force (suppression forcée même non fusionnée !). • [-c vs -C] : git switch -c = --create (crée et bascule sur la branche) ; git -C /dossier <cmd> (majuscule avant la sous-commande) = exécute Git dans /dossier sans faire cd (et --git-dir=/chemin cible directement un dossier .git ou --bare). • [-b, -m, -n] : git init -b main = --initial-branch ; -m "texte" = --message ; -n = --max-count sur log/reflog (-n 5 = 5 entrées), --dry-run sur clean/add (simulation sans rien modifier), et --no-commit sur revert/cherry-pick !

## 4. Branches, Pull Requests (PR) et travail en équipe DevOps

Imaginez que la branche principale, appelée « main », soit la vitrine officielle d'une boulangerie : tout ce qui y est posé est vendu immédiatement aux clients. Si vous inventez une nouvelle recette de croissant, vous n'allez pas faire vos essais directement dans la vitrine devant les clients !

Dans Git, vous créez une branche (git switch -c feature/paiement-carte). En un centième de seconde, Git crée une ligne temporelle parallèle identique à main. Vous pouvez y faire autant d'essais et de commits que nécessaire sans jamais risquer de casser main.

Dans une vraie équipe DevOps, personne n'envoie son code directement sur main (la branche est verrouillée). On pousse d'abord sa branche sur le serveur (git push -u origin feature/paiement-carte), puis on ouvre une Pull Request (sur GitHub) ou Merge Request (sur GitLab) : c'est une salle d'attente officielle où les robots de tests automatiques vérifient votre code et où un collègue le relit avant d'autoriser la fusion dans main.

```mermaid
gitGraph
  commit id: "init"
  commit id: "v0.1"
  branch feature/promo
  checkout feature/promo
  commit id: "code-promo"
  commit id: "tests-ok"
  checkout main
  merge feature/promo id: "PR-merge" tag: "v0.2.0"
```

> *Cycle quotidien : création d’une branche isolée, commits, Pull Request, puis fusion dans main.*

## 5. Fusionner & Réécrire l’Historique : git merge vs git rebase (Mécanique Interne & Tous leurs Arguments)

Pendant que vous développiez votre fonctionnalité sur une branche isolée pendant deux jours, vos collègues ont fusionné des correctifs dans main : les deux pistes ont divergé. Beaucoup de cours résument git merge et git rebase en une phrase floue, alors que comprendre leur mécanique réelle sur les objets .git/objects/ et maîtriser leurs arguments change radicalement votre aisance au quotidien.

La différence fondamentale tient au sort réservé à vos numéros de commits (empreintes SHA) : git merge ne modifie JAMAIS aucun commit existant (il ajoute simplement un nouveau « commit carrefour » possédant deux parents, préservant la chronologie exacte). À l'inverse, git rebase détache vos commits personnels un par un, avance votre branche tout au bout du dernier main, puis RECRÉE de tout nouveaux commits (C1 devient C1', C2 devient C2' avec de nouvelles empreintes SHA !) en rejouant vos modifications une à une.

C'est précisément cette recréation de SHA qui explique à la fois la puissance de git rebase (historique 100 % linéaire, nettoyage de vos brouillons avant Pull Request grâce au mode interactif -i) et sa Règle d'Or absolue : on ne lance JAMAIS git rebase sur une branche publique partagée (main ou branche où deux personnes poussent), sous peine de forcer toute l'équipe à réconcilier d'anciens SHA avec des SHA réécrits.

```mermaid
flowchart LR
  subgraph MERGE["Option A : git merge --no-ff (Conserve les vrais SHA)"]
    M1["main : M1"] --> M2["M2"] --> MM["Commit de Fusion M3
(2 parents : M2 + F2)"]
    M1 --> F1["feature : F1 (SHA intact)"] --> F2["F2 (SHA intact)"] --> MM
  end
  subgraph REBASE["Option B : git rebase main (Recrée C' avec nouveaux SHA !)"]
    R1["main : M1"] --> R2["M2 (Nouveau socle)"] --> RF1["F1' (Nouveau SHA !)"] --> RF2["F2' (Nouveau SHA !)"]
  end
```

> *Mécanique réelle sous le capot : merge relie les lignées existantes par un commit à 2 parents, tandis que rebase fabrique de nouveaux commits F1’ et F2’ au sommet de M2.*

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **git merge --ff-only <branche> (Fast-Forward strict)** | Avance simplement l’étiquette de la branche en ligne droite SANS créer de commit de fusion — et échoue proprement si les branches ont divergé. | Idéal avec git pull --ff-only pour mettre à jour main localement sans jamais créer de commit de merge parasite par surprise. |
| **git merge --no-ff <branche> (Fusion explicite à 2 parents)** | Force la création d’un commit de fusion même si un Fast-Forward était possible, conservant visible l’arc de la branche fonctionnalité. | Pour intégrer une fonctionnalité complète dans main en gardant la trace groupée de la branche et pouvoir l’annuler d’un bloc. |
| **git merge --squash <branche> (Condensation Trunk-Based)** | Rassemble les changements de tous les petits commits de la branche dans la Zone de préparation (Staging) pour n’en faire qu’UN SEUL commit propre (sans lien de parenté merge). | Standard des Pull Requests (« Squash and merge ») : transforme 8 brouillons « wip / typo / fix » en 1 seul commit atomique sur main. |
| **git merge -X ours / -X theirs & git merge --abort** | -X ours (ou -X theirs) fusionne normalement mais tranche automatiquement les lignes en conflit en faveur d’un côté ; --abort annule tout et remet l’établi à zéro. | --abort est votre siège éjectable dès qu’une fusion tourne mal ; -X est réservé aux fichiers générés dont on connaît la version gagnante. |
| **git rebase <base> & --autostash** | Rejoue vos commits personnels un par un au sommet de <base> (ex: main). Avec --autostash, Git range automatiquement vos fichiers modifiés non commités avant le rebase et les remet après ! | Sur VOTRE branche personnelle pour récupérer les dernières avancées de main et vérifier que votre code compile dessus avant d’ouvrir la PR. |
| **git rebase -i HEAD~N (--interactive & --autosquash)** | Ouvre un éditeur listant vos N derniers commits locaux pour les réordonner, renommer (reword), fusionner (squash/fixup), supprimer (drop) ou tester chacun (exec pytest). | Juste avant de partager votre branche en revue de code : vous nettoyez votre historique personnel pour ne présenter que 2 ou 3 commits limpides. |
| **git rebase --onto <cible> <ancienne-base> <branche>** | Transplante chirurgicalement une sous-branche : prend uniquement les commits après <ancienne-base> jusqu’à <branche> et les greffe directement sur <cible>. | Vous aviez créé feature-B à partir de feature-A (pas encore prête), et le Tech Lead vous demande de livrer feature-B tout de suite sur main ! |
| **git rebase --continue / --skip / --abort** | Lors d’un conflit pendant le rejeu du commit k/N : --continue reprend après votre git add ; --skip saute un commit devenu vide ; --abort annule tout et restaure ORIG_HEAD. | À noter : pendant un rebase, on résout le fichier puis on tape git add <fichier> + git rebase --continue (PAS git commit !). |

### Les 6 verbes du Rebase Interactif (git rebase -i HEAD~4) expliqués simplement

Quand nano s'ouvre sur vos 4 derniers commits (du plus ancien en haut au plus récent en bas), chaque ligne commence par le mot « pick » : (1) pick (p) garde le commit tel quel ; (2) reword (r) garde le code mais ouvre l'éditeur pour corriger le message ; (3) edit (e) met le rebase en pause sur ce commit pour modifier/découper un fichier ; (4) squash (s) fusionne ce commit DANS celui juste au-dessus et concatène leurs deux messages ; (5) fixup (f) fusionne ce commit dans celui du dessus en JETANT son message de brouillon (le plus utilisé !) ; (6) drop (d) supprime purement et simplement un commit raté ; (7) exec <cmd> exécute une commande (ex: exec pytest -q) après chaque commit pour garantir qu'aucune étape intermédiaire ne casse la CI !

### PIÈGE SUBTIL en cas de conflit pendant un git rebase : inversion de HEAD (« ours ») et « theirs » !

Lors d'un git merge classique sur votre branche, HEAD (« ours ») représente VOTRE branche et « theirs » représente main. Mais lors d'un git rebase main, Git se place D'ABORD sur main, puis ré-applique vos commits un par un par-dessus ! Conséquence : pendant un conflit de rebase, <<<<<<< HEAD (« ours ») est le code de MAIN, et >>>>>>> (« theirs ») est VOTRE commit en train d'être rejoué ! Relisez toujours le nom affiché à côté des chevrons plutôt que de lancer --ours / --theirs à l'aveugle.

**Pratique complète : Rebase interactif (-i), Fixup automatique (--autosquash) & Transplantation (--onto) :**

```bash
# 1. Vous êtes sur votre branche perso et avez fait un petit correctif pour réparer le commit a4f92c1 :
git commit --fixup=a4f92c1
# Git range et fusionne automatiquement le correctif au bon endroit sans même déplacer les lignes à la main :
git rebase -i --autosquash main

# 2. Nettoyer manuellement vos 3 derniers commits locaux avant d'ouvrir la Pull Request :
git rebase -i HEAD~3
# Dans nano, remplacez "pick" sur les lignes 2 et 3 par "fixup" (f) ou "reword" (r) :
#   pick   81c02a1 feat(pricing): calcul remise VIP
#   fixup  94e1b09 wip: oubli import math
#   reword c03d772 fix typo -> réécrire le message proprement

# 3. Si un conflit survient à l'étape 2/3 du rebase :
#    -> éditer le fichier dans nano -> git add src/pricing.py -> reprendre (SANS git commit !) :
git rebase --continue
#    -> ou tout annuler immédiatement et revenir exactement comme avant :
# git rebase --abort

# 4. Pousser votre branche perso rebasée en toute sécurité (échoue si un collègue a poussé dessus) :
git push --force-with-lease origin feature/ma-branche-solo

# 5. Chirurgie --onto : détacher feature/sous-tache de feature/parent-lent pour la greffer directement sur main
git rebase --onto main feature/parent-lent feature/sous-tache
```

## 6. Fichier .gitignore, HEAD détaché, Commits conventionnels et Tags

Quatre notions pratiques reviennent tous les jours dès votre première semaine en entreprise :

### Le fichier .gitignore (et le piège du fichier .env déjà commité !)

On ne met jamais dans Git les mots de passe (.env), les environnements virtuels Python (.venv/, __pycache__/) ni les fichiers temporaires (*.log). On liste leurs noms dans un fichier .gitignore. ATTENTION AU PIÈGE N°1 : si vous avez déjà commité .env par erreur avant de créer .gitignore, Git continuera quand même à le suivre ! Pour dire à Git « oublie ce fichier du dépôt mais laisse-le sur mon disque dur », il faut exécuter : git rm --cached .env puis faire un commit (pratiqué à l'Étape 8 du TP Ubuntu !).

### L'état « HEAD détaché » (Detached HEAD)

Dans Git, HEAD est simplement la flèche « Vous êtes ici ». Normalement, HEAD pointe sur une branche (ex. main). Si vous inspectez une vieille sauvegarde précise avec git checkout <numero-sha>, la flèche se pose directement sur cette ancienne photo hors de toute branche : c'est le mode HEAD détaché. Rien de grave ! Pour revenir au présent : git switch main. Pour garder des essais faits à cet endroit : git switch -c nouvelle-branche.

### Les Commits conventionnels (feat:, fix:, docs:, chore:)

Écrire « modifs » ou « truc » comme message de commit rend l'historique inutilisable. En DevOps, on commence ses messages par un mot-clé clair : feat: (nouvelle fonctionnalité), fix: (correction de bug), docs: (documentation), chore: (maintenance). Les outils CI/CD lisent ces préfixes pour générer automatiquement les notes de version !

### Les Tags de version (v1.0.0, v1.1.0)

Un commit a un nom cryptique comme 8cc394e. Quand une version est prête à être livrée aux utilisateurs, on colle dessus une étiquette humaine permanente avec git tag -a v1.0.0 -m "Première version" puis git push origin --tags. Souvent, pousser un tag déclenche automatiquement la mise en production !

## 7. Sous la Loupe : git stash, git reset (--soft / --mixed / --hard), git restore, git revert & git reflog (Tous leurs Arguments)

Trois familles de commandes sauvent quotidiennement les ingénieurs DevOps mais restent mal comprises parce qu'on les apprend sans leurs arguments : git stash (mettre un chantier en pause), le trio d'annulation git reset / git restore / git revert, et la boîte noire git reflog.

Sous le capot, git stash n'est ni une branche ni un fichier temporaire fragile : quand vous lancez git stash push, Git fabrique en réalité 2 (ou 3 avec -u) vrais objets Commit hors-branche pointés par .git/refs/stash (un commit pour votre Index, un commit pour votre Dossier de travail, et un 3e parent optionnel pour vos fichiers non suivis) et empile chaque sauvegarde dans une pile LIFO (stash@{0}, stash@{1}...) ! Mais son piège d'usine N°1 est qu'un simple « git stash » sans argument IGNORE totalement vos nouveaux fichiers non suivis (Untracked) : d'où l'importance vitale du drapeau -u (--include-untracked).

De même, la confusion autour de git reset disparaît instantanément dès qu'on observe sur quelles zones parmi les 3 arbres locaux (1. HEAD, 2. Index / Staging, 3. Dossier de travail) agissent ses trois modes --soft, --mixed (le mode par défaut !) et --hard — tandis que git reflog enregistre localement dans .git/logs/HEAD chaque déplacement de pointeur pendant 90 jours.

```mermaid
flowchart TD
  subgraph RESET["Que déplace réellement git reset <cible> sur vos 3 zones locales ?"]
    SOFT["git reset --soft HEAD~1
1. Recule HEAD uniquement
-> Index (Carton) : CONSERVÉ
-> Établi (Fichiers) : CONSERVÉ"]
    MIX["git reset --mixed HEAD~1 (Défaut)
1. Recule HEAD + 2. Vide le Carton
-> Établi (Fichiers) : CONSERVÉ intact !"]
    HARD["git reset --hard HEAD~1
1. Recule HEAD + 2. Vide le Carton
+ 3. ÉCRASE les fichiers suivis sur l'établi !"]
  end
  HARD -->|"Sauvetage pendant 90 jours
(.git/logs/HEAD)"| REFLOG["git reflog
Repérer HEAD@{1} ou SHA
-> git reset --hard <SHA>"]
```

> *Impact exact des 3 modes de git reset sur les zones Git, et filet de sécurité local assuré par .git/logs/HEAD (git reflog).*

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **git stash push -m "..." avec -u / -a / -p / --keep-index** | Sans option : ne range QUE les fichiers déjà suivis ! -u (--include-untracked) inclut vos fichiers neufs ; -a (--all) inclut même les fichiers ignorés (.gitignore) ; -p choisit bloc par bloc ; --keep-index garde le Staging en place. | Toujours préférer git stash push -u -m "raison claire" pour ne jamais laisser traîner un fichier neuf sur la mauvaise branche. |
| **git stash list & git stash show -p stash@{N}** | list affiche tous vos tiroirs empilés (stash@{0} = le plus récent) ; show -p (patch) affiche le diff exact ligne par ligne contenu dans un tiroir AVANT de le rouvrir. | Quand vous retrouvez 4 vieux stashs du mois dernier et voulez vérifier ce que contient stash@{2} sans toucher à vos fichiers. |
| **git stash apply vs pop vs git stash branch <nom>** | apply ré-applique le tiroir en GARDANT une copie de secours dans la pile ; pop ré-applique ET supprime le tiroir (sauf s’il y a conflit) ; branch crée une nouvelle branche à partir du commit exact où le stash avait été pris ! | Utilisez apply si vous craignez un conflit, pop pour un aller-retour rapide, et stash branch si main a trop divergé depuis. |
| **git stash drop stash@{N} & git stash clear** | drop supprime un seul tiroir précis de la pile ; clear détruit DÉFINITIVEMENT tous les tiroirs d’un coup. | Nettoyez un par un avec drop après vérification avec show -p ; évitez clear qui vide toute la pile sans confirmation. |
| **git reset --soft / --mixed / --hard <cible>** | --soft défait le commit mais garde tout prêt dans git diff --staged ; --mixed (défaut) défait commit + git add mais garde votre code dans l’éditeur ; --hard écrase aussi vos fichiers suivis. | --soft pour regrouper 3 petits commits locaux en 1 seul ; --mixed pour refaire son découpage git add ; --hard uniquement pour s’aligner sur origin/main. |
| **git restore <fichier> --staged / --source=<sha> / -p** | Remplace de façon chirurgicale l’ancien checkout sur un fichier : sans flag = annule les modifs de l’éditeur ; --staged = sort du carton (annule git add) ; --source=v0.1.0 = récupère la version d’un ancien commit précis ! | Idéal pour restaurer un seul fichier tel qu’il était hier (git restore --source=HEAD~3 src/config.py) sans toucher au reste du projet. |
| **git revert <sha> --no-edit / -n / -m 1** | Crée un NOUVEAU commit qui applique le patch exactement inverse de <sha>. -n (--no-commit) cumule plusieurs reverts en un seul commit ; -m 1 est OBLIGATOIRE pour annuler un commit de fusion (désigne main comme parent n°1). | LA SEULE méthode autorisée pour annuler un commit déjà poussé sur main ou une branche partagée. |
| **git reflog [show <ref>] HEAD@{N} / main@{yesterday}** | Lit le journal chronologique local (.git/logs/) de TOUS les déplacements de HEAD ou d’une branche (commit, reset, rebase, amend, checkout), avec sélecteurs par indice (@{2}) ou par date (@{1.hour.ago}). | Pour ressusciter instantanément un commit écrasé par reset --hard, un rebase raté ou une branche supprimée par git branch -D. |

### Les 3 vérités techniques indispensables sur git reflog (Ce qu’il sauve et ses limites réelles)

(1) STRICTEMENT LOCAL : .git/logs/ vit uniquement sur le disque dur de VOTRE machine Ubuntu — un git push ou git clone n'envoie JAMAIS votre reflog sur GitHub ou Gitea (chaque développeur possède sa propre boîte noire). (2) RÉTENTION DE 90 / 30 JOURS : Git conserve par défaut les entrées accessibles pendant 90 jours (gc.reflogExpire=90.days) et les commits devenus orphelins après un reset --hard ou rebase pendant 30 jours (gc.reflogExpireUnreachable=30.days) avant que git gc ne les purge. (3) FRONTIÈRE ABSOLUE : reflog ne connaît que ce qui a été enregistré dans .git/objects/ (commits). Un fichier modifié dans nano qui n'a jamais reçu ni git add ni git commit n'apparaîtra jamais dans reflog !

### Astuce Pro : tester votre commit proprement avec git stash push --keep-index

Vous avez modifié 5 fichiers, vous n'en avez préparé que 2 avec git add pour un commit propre, et vous lancez pytest : problème, pytest teste tout votre dossier de travail (les 5 fichiers mélangés) ! En tapant git stash push --keep-index -u, Git range temporairement les 3 fichiers non préparés et ne laisse sur disque QUE le contenu exact de votre futur commit : lancez pytest, commitez en toute certitude, puis récupérez le reste avec git stash pop !

**Usage avancé en situation réelle : Stash (-u / show -p / branch), Reset (--soft/--mixed) & Sélecteurs Reflog :**

```bash
# 1. Mettre de côté TOUT son chantier (y compris nouveaux fichiers -u) avec une étiquette lisible :
git stash push -u -m "wip(pricing): refonte TVA avant hotfix urgent"
git stash list
git stash show -p stash@{0}                 # Inspecter le diff complet du tiroir sans l'appliquer !
git stash apply stash@{0}                   # Ré-applique en gardant une copie de sécurité (puis git stash drop stash@{0})
# Ou créer directement une branche dédiée sur le commit d'origine du stash (0 conflit garanti) :
# git stash branch feature/reprise-tva stash@{0}

# 2. Regrouper vos 3 derniers petits commits locaux en UN SEUL sans perdre une ligne de code (--soft) :
git reset --soft HEAD~3                     # Défait les 3 commits, garde les 3 changements prêts dans le Staging !
git status -s                               # -> Tous vos fichiers sont verts (prêts à commiter)
git commit -m "feat(pricing): moteur complet de calcul TVA et remises"

# 3. Récupérer un seul fichier tel qu'il existait au tag v0.1.0 (--source) :
git restore --source=v0.1.0 src/config.py

# 4. Annuler un commit de fusion (Merge Commit) déjà poussé sur main (-m 1 indique de garder la lignée main) :
# git revert -m 1 <SHA_DU_MERGE_COMMIT> --no-edit

# 5. Exploiter toute la puissance de git reflog (par indice, par branche ou par horodatage !) :
git reflog -n 10                            # Journal de HEAD : HEAD@{0}, HEAD@{1}, HEAD@{2}...
git reflog show origin/main -n 5            # Voir où pointait origin/main AVANT le force-push d'un collègue !
git diff HEAD@{30.minutes.ago}..HEAD        # Qu'ai-je changé dans mon dépôt depuis 30 minutes ?
# Ressusciter une branche supprimée par erreur ou revenir avant un rebase raté :
# git branch feature/sauvee HEAD@{4}
# git reset --hard main@{10.minutes.ago}
```

## 8. Décortiquer les Arguments Essentiels au Quotidien : add, commit, diff (.. vs ...), log (-S / -L), push, cherry-pick & bisect

Au-delà de rebase, stash et reflog, la différence entre un utilisateur qui subit Git et un ingénieur DevOps autonome réside dans une quinzaine d'arguments précis sur les commandes de tous les jours. Par exemple : savez-vous pourquoi « git diff main..feature » et « git diff main...feature » (2 points vs 3 points) affichent des résultats très différents sur une Pull Request ? Ou comment retrouver en 1 seconde quel commit d'il y a 8 mois a supprimé une fonction Python grâce à l'argument Pickaxe « git log -S » ?

Ce chapitre de référence décortique le rôle exact de chaque drapeau important afin que vous ne tapiez plus jamais une option sans comprendre ce qu'elle ordonne au moteur Git :

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **git add -p vs -u vs -A (Préparation chirurgicale)** | -p (--patch) découpe chaque fichier modifié en blocs interactifs (y=oui, n=non, s=diviser un bloc) ; -u (--update) prépare tous les fichiers déjà suivis modifiés/supprimés SANS jamais embarquer un fichier neuf non suivi ; -A ajoute absolument tout. | -p pour ne jamais glisser un print("DEBUG") dans votre commit ; -u pour valider rapidement vos modifs sans risquer d’ajouter un brouillon non suivi. |
| **git commit -v / --amend --no-edit / --fixup / --allow-empty** | -v affiche le diff complet en bas de nano pendant la saisie du message ; --amend remplace le dernier commit local (--no-edit garde le message) ; --fixup=<sha> prépare une fusion auto ; --allow-empty crée un commit sans fichier modifié. | -v vous force à relire chaque ligne juste avant de sceller ; --allow-empty est très utilisé en DevOps pour relancer un pipeline CI/CD. |
| **git diff A..B (2 points) vs git diff A...B (3 points !)** | A..B compare brutalement l’état final de A et de B (inclut donc aussi ce que vos collègues ont ajouté sur main entre-temps !). A...B (3 points) compare l’ancêtre commun (merge-base) jusqu’à B : il isole UNIQUEMENT votre travail sur B ! | A...B (3 points) est le calcul exact affiché par l’onglet « Files changed » d’une Pull Request GitHub / Merge Request GitLab ! |
| **git diff --staged (--cached) / --stat / -w** | --staged (synonyme historique : --cached) montre ce qui est dans le carton prêt à commiter ; --stat affiche un résumé par fichier (+lignes/-lignes) ; -w (--ignore-all-space) masque les simples changements d’indentation. | --staged avant chaque commit ; -w lors d’une revue de code où un collègue a réindenté un bloc Python. |
| **git log -p / -S "texte" / -L début,fin:fichier** | -p affiche le diff de chaque commit ; -S "mot" (Pickaxe) filtre UNIQUEMENT les commits où ce mot/fonction a été ajouté ou supprimé ; -L 10,30:src/app.py retrace toute l’évolution historique de ces lignes précises ! | Arme absolue d’audit et de débogage pour comprendre quand et pourquoi une variable, une route API ou un secret est apparu ou a disparu. |
| **git fetch -p / pull --ff-only vs pull --rebase --autostash** | fetch -p (--prune) télécharge origin/* sans toucher à vos fichiers et supprime les références distantes mortes ; pull --ff-only refuse tout merge implicite ; pull --rebase --autostash garde vos petits commits locaux en ligne droite. | fetch -p pour observer avant d’agir ; pull --ff-only sur main ; pull --rebase --autostash sur une branche en cours. |
| **git push -u / --delete --force-with-lease / --tags** | -u (--set-upstream) relie votre branche locale à origin ; --force-with-lease vérifie que votre origin/<branche> connu est à jour avant d’écraser (complété par --force-if-includes) ; --delete supprime une branche distante. | Préférez pousser un tag précis (git push origin v1.2.0) plutôt que --tags si vous avez posé des tags d’essai locaux. |
| **git cherry-pick -x / -n & git bisect run (code 125)** | cherry-pick -x ajoute automatiquement « (cherry picked from commit <sha>) » dans le message pour la traçabilité d’audit (-n = sans commiter). bisect run teste un script (code 0 = sain, 1..127 = buggé, 125 = commit non compilable à sauter !). | Toujours passer -x lors d’un hotfix reporté sur une branche de release afin que l’équipe sache d’où vient le correctif. |

### Que signifient les lettres mystérieuses [y,n,q,a,d,s,e,?] quand vous lancez git add -p ?

La première fois qu'un débutant lance git add -p, Git affiche un bloc de code suivi de « Stage this hunk [y,n,q,a,d,s,e,?]? » et attend une lettre suivie d'Entrée : y (yes) = mettre CE bloc dans le carton ; n (no) = ignorer ce bloc pour ce commit (votre code reste intact dans le fichier !) ; s (split) = découper un gros bloc en plusieurs petits blocs plus fins ; e (edit) = choisir ligne par ligne dans nano ; q (quit) = arrêter ici en gardant les blocs déjà validés par y ; a / d = dire oui / non à tout le reste de ce fichier ; ? = afficher l'aide en direct.

### Décoder chaque argument de git log --oneline --graph --decorate --all -n 10, git clean -fdx & git filter-repo

• Dans git log --oneline --graph --decorate --all -n 10 : --oneline condense chaque commit sur 1 seule ligne (SHA court de 7 caractères + titre) ; --graph dessine les rails ASCII des branches/fusions (*, |\, |/) à gauche ; --decorate affiche les badges (HEAD -> main, tag: v0.1.0, origin/main) ; --all montre TOUTES les branches du dépôt (et pas seulement celle où vous êtes) ; -n 10 (--max-count=10) s'arrête aux 10 plus récents. • Dans git clean -nd / -fd / -fdx : -n (--dry-run) simule sans rien effacer ; -f (--force) déverrouille la suppression réelle ; -d inclut les sous-dossiers non suivis ; -x supprime AUSSI les fichiers ignorés par .gitignore (comme .venv/ ou .env — redoutable !). • Dans git filter-repo --path .env --invert-paths --force : --path .env désigne le fichier cible, et --invert-paths INVERSE la sélection (« garde tout le projet SAUF .env » — sans --invert-paths, Git effacerait tout votre code pour ne garder que .env !), tandis que --force autorise l'exécution sur une copie non fraîchement clonée en miroir.

**Commandes d’enquête et de précision dignes d’un Tech Lead sur Ubuntu :**

```bash
# 1. Comprendre la différence entre 2 points (..) et 3 points (...) avant d'ouvrir une Pull Request :
git diff main..feature/promo          # Diff brut entre les 2 sommets (pollué si main a avancé !)
git diff main...feature/promo         # Diff EXACT de votre Pull Request (depuis l'ancêtre commun merge-base)
git diff --stat main...feature/promo  # Résumé compact des fichiers touchés par votre PR

# 2. Archéologie de code avec git log (-S Pickaxe & -L évolution d'une fonction) :
git log -S "DEFAULT_TAX_RATE" -p      # Trouve les commits exacts qui ont créé, renommé ou supprimé cette constante !
git log -L 1,10:src/config.py         # Affiche toute l'histoire des lignes 1 à 10 depuis la création du fichier !
git log main..feature/promo --oneline # Liste les commits présents sur feature/promo mais PAS encore dans main

# 3. Reporter un hotfix urgent avec traçabilité d'audit (-x) :
git cherry-pick -x <SHA_HOTFIX>       # Ajoute "(cherry picked from commit ...)" dans le message !

# 4. Commiter en relisant le diff complet dans l'éditeur (-v) ou relancer un pipeline CI (--allow-empty) :
git commit -v
# git commit --allow-empty -m "chore(ci): relance vérification pipeline nocturne"
```

## 9. Idées Reçues sur Git & Les 7 Erreurs Classiques de Débutant (Arrêter Git à l’aveugle)

Maintenant que vous connaissez les 4 zones, les branches, merge/rebase et .gitignore, clarifions d'abord les fausses croyances qui piègent même des développeurs expérimentés. Beaucoup apprennent Git comme une formule magique en trois lignes (git add . -> git commit -m "fix" -> git push) en s'imaginant un modèle mental erroné — puis paniquent au premier imprévu en copiant-collant une commande destructrice trouvée sur un forum.

Déconstruire ces 8 idées reçues sur le fonctionnement réel de Git, puis éliminer les 7 réflexes à l'aveugle les plus répandus en entreprise, vous fait passer de la peur à la maîtrise totale :

> **Pourquoi de bons commits changent votre vie : git blame & git bisect**
> Quand chaque commit fait UNE seule chose logique avec un message clair, Git devient une machine d'enquête redoutable : git blame -L 10,25 src/pricing.py vous révèle instantanément qui a écrit ces lignes, quand et POURQUOI. Et si un bug mystérieux est apparu quelque part dans les 256 derniers commits, git bisect teste automatiquement le commit du milieu (128 -> 64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1) et démasque le commit coupable en seulement 8 étapes !

```mermaid
flowchart TD
  ERR["Oups ! Je veux annuler ou corriger quelque chose"] --> Q1{"Où se trouve l'erreur ?"}
  Q1 -->|"Fichier modifié dans l'éditeur
(pas encore git add)"| R1["git restore mon_fichier
(Remet le fichier propre)"]
  Q1 -->|"Mis dans le carton trop vite
(git add fait, pas commité)"| R2["git restore --staged mon_fichier
(Sort du carton, garde votre code)"]
  Q1 -->|"Commité en local uniquement
(PAS encore git push)"| R3["git commit --amend
ou git reset --soft HEAD~1"]
  Q1 -->|"Déjà poussé sur main
devant toute l'équipe"| R4["git revert SHA_COMMIT --no-edit
(Crée un commit inverse 100% sûr)"]
  Q1 -->|"Commit « disparu » après un
reset --hard ou mauvais rebase"| R5["git reflog -> repérer le SHA
-> git reset --hard SHA_COMMIT"]
```

> *Arbre de décision d’un ingénieur qui comprend Git : à chaque zone correspond une commande précise et sans danger.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Git et GitHub, c’est la même chose (il faut Internet pour utiliser Git) »** | Git est un moteur 100 % local et décentralisé créé par Linus Torvalds : toute l’histoire vit dans le dossier caché .git/ sur votre disque Ubuntu. GitHub, GitLab ou Gitea ne sont que des serveurs d’hébergement optionnels pour synchroniser plusieurs machines. | Travaillez, commitez, créez des branches et explorez git log 100 % hors-ligne ; poussez vers votre forge interne Gitea uniquement pour partager. |
| **« Git stocke les différences (diffs) ligne par ligne d’un commit à l’autre »** | Contrairement aux anciens outils (SVN/CVS), chaque commit Git est une photo complète (snapshot) de l’arbre du projet (Tree + Blobs). Si un fichier n’a pas changé, Git pointe simplement vers l’ancien Blob existant : 0 octet dupliqué ! | Changer de branche (git switch) est quasi instantané (< 5 ms) car Git n’a pas à rejouer 2 000 patches ligne par ligne. |
| **« Créer une branche copie tous les fichiers du projet dans un nouveau dossier »** | Une branche dans .git/refs/heads/ est un simple fichier texte de 41 octets contenant l’empreinte SHA d’un commit ! Créer 100 branches occupe à peine 4 Ko sur le disque. | Créez une branche dédiée pour chaque tâche ou expérimentation sans jamais craindre d’alourdir le dépôt. |
| **« Ajouter un fichier dans .gitignore le retire automatiquement de Git »** | .gitignore ne s’applique QU’AUX fichiers non suivis (Untracked). Si un fichier (.env, __pycache__/) a déjà été commité une seule fois dans l’Index, Git ignore .gitignore et continue de traquer toutes ses modifications ! | Détachez-le de l’Index sans l’effacer de votre disque avec : git rm --cached <fichier> puis commitez. |
| **« Un commit supprimé (reset --hard / branch -D / amend) est perdu à jamais »** | Les objets écrits dans .git/objects/ sont immuables : amender ou faire reset ne détruit pas l’ancien commit, cela déplace juste une étiquette vers un nouveau SHA. L’ancien SHA reste conservé ~90 jours dans le journal local. | Ne réécrivez jamais votre journée dans la panique : ouvrez git reflog, repérez le SHA et restaurez-le en 3 secondes. |
| **« git clone et git pull servent tous les deux à mettre à jour son projet »** | git clone télécharge un dépôt entier UNE SEULE FOIS au départ (en créant le dossier et son .git/). Retaper git clone à l’intérieur d’un projet existant crée un sous-dossier Git imbriqué parasite ! | Clonez une seule fois le premier jour ; utilisez ensuite exclusivement git fetch / git pull dans ce dossier. |
| **« Un conflit de fusion (CONFLICT) signifie que Git a planté ou cassé mon code »** | Un conflit n’est pas une erreur : c’est un garde-fou vital. Deux personnes ont modifié exactement la même ligne du même fichier ; Git refuse de deviner à votre place pour ne jamais écraser le travail d’un collègue en silence. | Lisez sereinement les balises <<<<<<< / ======= / >>>>>>> dans votre éditeur, tranchez humainement, puis git add + git commit. |
| **« Un Tag Git (v1.0.0) est identique à une branche nommée release-1.0 »** | Une branche est un pointeur mobile qui avance à chaque nouveau commit. Un Tag annoté (git tag -a v1.0.0) est une ancre scellée et immuable qui pointera éternellement vers le commit exact livré en production. | Utilisez des branches pour développer, et des Tags annotés immuables pour marquer chaque version livrée en production. |
| **« Les commandes gh (gh pr create, gh repo clone, gh run list) font partie de Git »** | git est le moteur universel Open-Source de contrôle de version (commits, branches, push/pull, 100 % hors-ligne et compatible toutes forges). gh (GitHub CLI) est un programme séparé créé par GitHub pour piloter l’API spécifique de GitHub.com (Pull Requests, Issues, GitHub Actions) depuis le terminal — tout comme glab pilote GitLab et tea pilote Gitea ! (Et attention à la faute de frappe : hg est Mercurial, un ancien outil concurrent de Git.) | Utilisez git pour 100 % des opérations universelles de code, et installez le paquet séparé gh (ou glab / tea) uniquement si vous voulez gérer les PR et pipelines de votre forge sans ouvrir le navigateur. |

### Erreurs classiques de débutant en pratique

| Erreur de débutant (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |
| :--- | :--- | :--- |
| `git add . ; (ou git commit -a)` | Glisse AVEUGLÉMENT tous les fichiers du dossier dans le carton : mots de passe temporaires (.env), print("DEBUG"), fichiers de test cassés ou deux sujets différents mélangés dans le même commit. | `git status -s ; git diff ; git add -p ; git diff --staged` |
| `git pull ; (tapé machinalement)` | git pull cache en réalité DEUX commandes d'un coup (git fetch + git merge ou git rebase) : il modifie immédiatement votre dossier de travail sans que vous ayez vu ce que vos collègues ont poussé. | `git fetch origin ; git log HEAD..origin/main --oneline ; git merge origin/main` |
| `git push --force ; (ou git push -f)` | Écrase brutalement l'historique du serveur distant : si un collègue a poussé 3 commits sur la même branche il y a 2 minutes, vous les effacez du serveur sans aucun avertissement ! | `git push --force-with-lease ; (et JAMAIS sur main !)` |
| `git checkout <tout> ; (couteau suisse ambigu)` | Historiquement, git checkout servait à la fois à changer de branche ET à écraser un fichier local. Une faute de frappe suffit à perdre ses modifications non commitées ou à atterrir en HEAD détaché. | `git switch <branche> ; git restore <fichier>` |
| `git reset --hard ; (puis paniquer et tout réécrire)` | Croire que git reset --hard a détruit vos commits ! En réalité, il n'a déplacé qu'un fichier pointeur de 41 octets : vos objets Commit restent intacts 90 jours dans .git/objects/. | `git reflog -n 10 ; git reset --hard <sha-retrouvé>` |
| `git commit -m "fix" ; / "wip" / "modifs"` | Six mois plus tard, lors d'une panne critique en production à 3h du matin, personne ne sait pourquoi une ligne existe ni quel commit annuler sans casser autre chose. | `Commits atomiques (feat:, fix:) ; + git blame -L ; + git bisect` |
| `Ajouter .env dans .gitignore APRÈS coup` | .gitignore n'ignore QUE les fichiers non suivis (Untracked). Si .env a déjà été commité une seule fois, Git continue d'envoyer vos nouvelles clés secrètes au serveur ! | `git rm --cached .env ; git ls-files .env` |

**Le rituel des 15 secondes avant chaque commit + Enquête pro (blame / force-with-lease) :**

```bash
# 1. Rituel conscient AVANT chaque commit (ne plus jamais commiter à l'aveugle) :
git status -s                  # Quels fichiers ont bougé ? (M = modifié, ?? = nouveau)
git diff                       # Relire ligne par ligne ce que j'ai changé
git add -p src/config.py       # Choisir bloc par bloc (y = oui, n = non) ce qui va dans le carton
git diff --staged              # Vérifier le contenu EXACT du carton ouvert avant de le sceller
git commit -m "fix(config): passage du timeout API de 2500ms à 5000ms"

# 2. Après un rebase sur VOTRE branche perso : pousser avec filet de sécurité
# Refuse le push si un collègue a poussé entre-temps (contrairement à --force qui écrase tout !)
git push --force-with-lease origin feature/ma-branche

# 3. Enquêter intelligemment sur un code existant :
git blame -L 1,10 src/config.py   # Affiche l'auteur, la date et le commit de chaque ligne
```

## 10. Les 8 Grands Accidents & Catastrophes Git d’Entreprise (Historique effacé, Rebase partagé, Fuite de secret...)

Tout ingénieur a déjà entendu ces histoires d'horreur du vendredi à 17h30 : « Un stagiaire a écrasé 3 ans d'historique sur main avec un force push ! », « Quelqu'un a fait un git rebase sur une branche d'équipe et tous nos commits apparaissent en double avec 40 conflits ! », ou encore « J'ai tapé git clean -fd et toute ma journée a disparu ! ».

Comprendre COMMENT ces 8 accidents réels se produisent mécaniquement dans .git/ vous donne un double super-pouvoir : (1) savoir exactement comment sauver l'équipe en 2 minutes sans paniquer, et (2) verrouiller vos serveurs Git pour rendre ces accidents impossibles.

> **Playbooks Complets d’Urgence dans l’Onglet 2 (« Conflits, Catastrophes Git & Guide de Survie »)**
> Retrouvez dans le 2e onglet en haut de cette page les 8 fiches d'intervention complètes (avec les commandes exactes copiables en 1 clic) pour réparer chacune de ces catastrophes en situation réelle.

```mermaid
flowchart TD
  subgraph AVANT["1. Avant le drame : Dev A et Dev B partagent la même branche"]
    M0["main"] --> C1["Commit C1 (SHA: a1b2)"] --> C2["Commit C2 (SHA: c3d4)"]
  end
  subgraph DRAME["2. L'erreur : Dev A fait git rebase + git push --force"]
    M1["main (avancé)"] --> C1P["Nouveau C1' (SHA: 99e1 !)"] --> C2P["Nouveau C2' (SHA: 88f2 !)"]
  end
  subgraph EXPLOSION["3. L'explosion : Dev B fait git pull (fusionne anciens + nouveaux SHA !)"]
    C2 --> MERGE["Commit de fusion monstrueux :
C1 + C1' + C2 + C2' en DOUBLE
+ conflits en boucle !"]
    C2P --> MERGE
  end
```

> *Pourquoi un git rebase sur une branche partagée sème le chaos : réécrire les SHA duplique tout l’historique dès qu’un collègue fait git pull.*

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **1. Historique de main écrasé (git push --force origin main)** | Un développeur fait un rebase malheureux ou un git init neuf et force le push : 3 ans et 4 000 commits disparaissent du serveur distant en 1 seconde ! | `Git est DISTRIBUÉ : le PC d’un collègue (avant fetch) ou git reflog possède toujours le vrai SHA ! Poussez git push --force-with-lease origin <BON_SHA>:main` |
| **2. git rebase sur une branche partagée à plusieurs** | Le rebase change les numéros SHA de tous les commits. Quand les collègues font git pull, Git fusionne les anciens SHA et les nouveaux SHA : commits doublés et conflits infinis ! | `Règle absolue : rebase UNIQUEMENT sur sa branche solo. Si un collègue a rebasé : git fetch origin && git reset --hard origin/<branche> (ou rebase --onto)` |
| **3. Branche de 2 semaines supprimée (git branch -D)** | On tape git branch -D feature/paiement (majuscule -D force sans vérifier la fusion !) avant de réaliser que la Pull Request n’avait jamais été fusionnée. | `Supprimer une branche n’efface qu’un pointeur de 41 octets ! Retrouvez le dernier SHA dans git reflog puis tapez : git branch feature/paiement <SHA>` |
| **4. La SEULE perte définitive : git clean -fdx / restore .** | Contrairement aux commits (protégés par .git/objects/), un fichier JAMAIS passé par git add ni git commit est effacé DÉFINITIVEMENT du disque dur par git clean -fd ou git restore ! | `Toujours simuler avec git clean -nd (--dry-run) avant -fd ! (Secret pro : si git add avait été fait une fois, git fsck --lost-found sauve le Blob !)` |
| **5. Supprimer .git/ (rm -rf .git) vs supprimer src/ (rm -rf src)** | rm -rf src/ n’est pas grave (.git/ restaure tout en 0,1s). En revanche, rm -rf .git détruit toute votre base locale (commits non poussés, stashs, reflog) ! | `Si src/ est effacé : git restore . — Si .git/ est effacé : recloner origin à côté, copier vos fichiers modifiés dedans et vérifier avec git diff` |
| **6. Commits fantômes en mode « HEAD détaché »** | Vous inspectez un tag (git checkout v0.1.0), codez pendant 4 heures (5 commits), puis tapez git switch main : vos 5 commits disparaissent car aucune branche ne les retient ! | `Ouvrez immédiatement git reflog, repérez le SHA de votre 5e commit et attachez-lui une vraie branche : git branch sauvetage-head <SHA>` |
| **7. Clé AWS / mot de passe DB ou fichier 500 Mo déjà poussé** | Faire un 2e commit avec git rm .env NE SERT À RIEN : le mot de passe reste lisible en clair par tout le monde dans le commit précédent (git log -p) ! | `1) Révoquer/changer le secret en < 60 secondes !  2) Purger tout l’historique avec git filter-repo --path .env --invert-paths` |
| **8. Coincé à l’étape 7/24 d’un rebase ou merge cassé** | Des dizaines de fichiers en conflit, le projet ne compile plus, et continuer à taper git add / commit à l’aveugle aggrave le carnage. | `Utilisez le siège éjectable d’urgence : git rebase --abort (ou git merge --abort / git cherry-pick --abort) -> retour instantané à l’état propre !` |

**Commandes médico-légales (Forensics) & Verrouillage anti-catastrophe d’un serveur Git :**

```bash
# 1. Verrouiller un serveur Git bare / interne contre TOUT force-push destructeur :
git --git-dir=~/serveur-git/pulse-order.git config receive.denyNonFastForwards true
git --git-dir=~/serveur-git/pulse-order.git config receive.denyDeletes true

# 2. Sauver un fichier qui avait reçu "git add" mais JAMAIS "git commit" avant un reset --hard :
git fsck --lost-found
ls -la .git/lost-found/other/          # Liste tous les Blobs orphelins retrouvés dans .git/objects/ !
git cat-file -p <SHA_DU_BLOB> > fichier_ressuscite.py

# 3. Restaurer main sur le serveur après le force-push malheureux d'un collègue :
# (À lancer depuis un poste sain AVANT de faire git pull, ou via git reflog origin/main)
git reflog show origin/main -n 5
git push --force-with-lease origin <DERNIER_BON_SHA>:main
```

## 11. Maîtriser git config de A à Z : Pourquoi les valeurs par défaut vous piègent, les 3 Niveaux & Tous les Arguments

Maintenant que toute la logique de Git est claire (branches, main, pull, rebase, remote), voyons pourquoi 90 % des blocages viennent du fait que les gens laissent Git avec ses valeurs d'usine par défaut (héritées de 2005) ! Par défaut, Git ne connaît pas votre identité (il refuse votre 1er commit), crée une branche nommée master au lieu de main, ouvre l'éditeur austère vim où les débutants restent coincés, et bloque git pull dès que deux branches divergent.

Voici comment fonctionnent les 3 niveaux d'héritage de git config, tous ses drapeaux d'inspection/édition, et les 9 réglages par défaut à remplacer sur votre VM Ubuntu :

```mermaid
flowchart LR
  SYS["1. Niveau --system
/etc/gitconfig
(Tous les comptes de la VM)"] -->|"Écrasé par"| GLOB["2. Niveau --global
~/.gitconfig
(Votre compte Ubuntu : défaut perso)"]
  GLOB -->|"Écrasé par"| LOC["3. Niveau --local (défaut)
.git/config
(Ce projet uniquement : prioritaire !)"]
```

> *Règle de priorité Git : le réglage le plus proche du projet (--local) gagne toujours sur --global, qui gagne sur --system.*

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **1. user.name & user.email** | Défaut : vide ! Git bloque catégoriquement votre 1er commit avec « Author identity unknown — Please tell me who you are ». | `git config --global user.name "Prénom Nom" && git config --global user.email "vous@exemple.com"` |
| **2. init.defaultBranch** | Défaut historique : crée une branche "master" avec un avertissement jaune, faisant échouer tous vos git push -u origin main ! | `git config --global init.defaultBranch main` |
| **3. core.editor** | Défaut sur beaucoup de systèmes : ouvre vi / vim lors d’un merge ! Les débutants ne savent pas taper Échap puis :wq pour sortir. | `git config --global core.editor "nano"` |
| **4. pull.rebase** | Défaut : non défini ! Dès que votre branche et origin divergent, git pull échoue avec le pavé jaune « Need to specify how to reconcile divergent branches ». | `git config --global pull.rebase false   # (fusion classique sûre ; ou true si votre équipe impose rebase)` |
| **5. push.autoSetupRemote** | Défaut : false ! À chaque nouvelle branche, git push échoue avec « fatal: The current branch has no upstream branch ». | `git config --global push.autoSetupRemote true   # (relie automatiquement la branche distante dès Git 2.37+)` |
| **6. fetch.prune** | Défaut : false ! Les branches supprimées sur le serveur restent affichées comme des branches fantômes dans git branch -a pendant des mois. | `git config --global fetch.prune true   # (nettoie automatiquement les références distantes supprimées)` |
| **7. core.autocrlf** | Défaut : false ! En équipe mixte Windows/Linux, des retours chariot Windows (\r) peuvent polluer les scripts Bash et les faire planter. | `git config --global core.autocrlf input   # (sur Ubuntu/macOS ; mettre true sous Windows)` |
| **8. rerere.enabled** | Défaut : false ! Si vous rencontrez deux fois le même conflit (longue branche ou rebase), vous devez tout re-résoudre à la main. | `git config --global rerere.enabled true   # (Reuse Recorded Resolution : mémorise vos résolutions !)` |
| **9. credential.helper** | Défaut : vide (redemande votre Token HTTPS à chaque push). PIÈGE : "store" écrit votre Token EN CLAIR dans ~/.git-credentials ! | `git config --global credential.helper 'cache --timeout=3600'   # (garde en RAM 1h, zéro fichier en clair)` |

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **--system (/etc/gitconfig)** | S’applique à tous les utilisateurs Linux de la machine. Nécessite les droits administrateur sudo. | Sur un serveur CI/Jenkins partagé ou un poste préconfiguré par le service informatique. |
| **--global (~/.gitconfig)** | Enregistre le réglage dans le fichier caché ~/.gitconfig de votre dossier personnel Ubuntu. | Le niveau que vous utilisez 95 % du temps : configure une bonne fois pour toutes vos préférences pour tous vos projets. |
| **--local (par défaut) (.git/config)** | S’applique UNIQUEMENT au dépôt courant (priorité maximale, écrase --global). Si vous omettez --global, Git utilise --local ! | Exemple typique : garder votre email perso en --global, mais forcer user.email "prenom.nom@banque.fr" sur le dépôt de votre client. |
| **--list (-l) --show-origin --show-scope** | Affiche toutes les clés actives, le niveau (global/local) ET le chemin exact du fichier qui définit chaque valeur. | Réflexe N°1 de diagnostic quand Git n’utilise pas l’email, l’éditeur ou le proxy attendu. |
| **--get <clé> --unset <clé>** | --get lit la valeur effective d’une seule option (ex: user.email) ; --unset supprime proprement une clé entrée par erreur. | Pour vérifier une valeur précise ou effacer une surcharge --local qui masquait votre réglage --global. |
| **--edit (-e)** | Ouvre directement le fichier de configuration (.git/config ou ~/.gitconfig avec --global) dans votre éditeur texte. | Pratique pour inspecter ou nettoyer d’un coup toute la configuration dans nano. |

**Ce que génère réellement git config --global dans votre fichier ~/.gitconfig sur Ubuntu :**

```bash
# Inspecter toutes vos options actives + le fichier exact d'où vient chacune :
git config --list --show-origin --show-scope

# Lire à quoi ressemble votre fichier ~/.gitconfig généré :
cat ~/.gitconfig
# [user]
#     name = Sarah Benali
#     email = sarah.benali@exemple.com
# [init]
#     defaultBranch = main
# [core]
#     editor = nano
#     autocrlf = input
# [pull]
#     rebase = false
# [push]
#     autoSetupRemote = true
# [fetch]
#     prune = true
# [rerere]
#     enabled = true

# Surcharger l'email UNIQUEMENT sur un dépôt professionnel (--local, dans .git/config) :
git config --local user.email "sarah.benali@banque-interne.local"
git config --get user.email                  # -> affiche sarah.benali@banque-interne.local dans ce dossier !
git config --local --unset user.email        # -> supprime la surcharge locale et revient au --global
```

## 12. Se connecter à GitHub / GitLab : Clé SSH vs Secret Généré (Token HTTPS / PAT)

Depuis 2021, GitHub et GitLab refusent catégoriquement votre mot de passe de compte lorsque vous faites un git push dans le terminal (message d'erreur : « Support for password authentication was removed »). Pour relier votre VM Ubuntu en toute sécurité, Git propose deux méthodes officielles :

> **Astuce : passer d’HTTPS à SSH (ou l’inverse) sans tout recloner**
> Si vous avez cloné en HTTPS mais souhaitez passer en SSH (ou vice-versa), il suffit d'exécuter : git remote set-url origin git@github.com:pseudo/repo.git (ou https://github.com/pseudo/repo.git), puis de vérifier avec git remote -v.

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Méthode 1 : Clé SSH (Ed25519) git@github.com:user/repo.git** | Un duo cadenas/clé : vous déposez votre clé publique (id_ed25519.pub) dans GitHub, et gardez votre clé privée secrète sur votre VM Ubuntu (chmod 600). Passe par le port 22. | Choix recommandé au quotidien pour un développeur : une fois configurée, vous ne tapez plus jamais aucun mot de passe ni token. |
| **Méthode 2 : HTTPS + Token (PAT) https://github.com/user/repo.git** | Vous générez dans GitHub un secret temporaire (Personal Access Token, ex : github_pat_...) limité au strict dépôt voulu avec date d'expiration. Passe par le port HTTPS 443. | Indispensable sur un réseau d'entreprise ou d'école qui bloque le port SSH 22, ou pour un accès temporaire/restreint. |

**Générer une clé SSH Ed25519 sur Ubuntu : explication de chaque argument (-t, -C, -f, -N, chmod 600, ssh-agent -s) :**

```bash
# 1. Générer la paire de clés SSH :
#    -t ed25519 : type d'algorithme cryptographique (courbe elliptique Ed25519, plus sûre et compacte que RSA)
#    -C "..."   : commentaire indicatif ajouté au bout de la clé publique .pub (pour identifier votre VM)
#    -f <chemin>: chemin du fichier à créer (crée id_ed25519 privée + id_ed25519.pub publique)
#    -N ""      : phrase secrète (passphrase) ; "" = vide en TP automatisé (en entreprise, mettez une vraie phrase !)
ssh-keygen -t ed25519 -C "sarah.benali@exemple.com" -f ~/.ssh/id_ed25519 -N ""

# 2. Verrouiller les permissions Linux de la clé PRIVÉE (obligatoire !) :
#    600 = lecture/écriture pour vous SEUL (rw-------). Sans cela, OpenSSH refuse la clé ("UNPROTECTED PRIVATE KEY FILE") !
chmod 600 ~/.ssh/id_ed25519

# 3. Démarrer le coffre-fort mémoire ssh-agent (-s génère les variables export Bash évaluées par eval) et charger la clé :
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# 4. Afficher UNIQUEMENT la clé PUBLIQUE (.pub) à copier-coller dans GitHub / GitLab / Gitea -> SSH Keys :
cat ~/.ssh/id_ed25519.pub
```

## 13. Scénario 100 % Entreprise : Un Seul Dépôt Partagé, git clone, Pull Request & Approbation

Dans 100 % des vraies équipes (et dans notre exercice collectif en classe), il n'existe qu'UN SEUL dépôt GitHub partagé appartenant à l'entreprise (ou au formateur / Tech Lead). Aucun développeur ne fait « git init » de son côté : le Tech Lead crée le dépôt, ajoute les développeurs comme Collaborateurs (Settings -> Collaborators) et verrouille la branche main (Branch Protection Rules).

Chaque développeur commence donc par un « git clone » de ce dépôt unique sur sa VM Ubuntu, crée SA propre branche (ex : feature/prenom-vip), pousse sa branche, puis ouvre une Pull Request (PR) vers main. Personne ne peut fusionner sans qu'un collègue ou le Tech Lead relise le code et clique sur « Approve ».

> **Oups ! J’ai commité directement sur main et GitHub refuse mon push (protected branch hook declined)**
> Pas de panique, ça arrive à tout le monde ! Sauvez votre commit sur une nouvelle branche avant d'ouvrir votre PR : (1) git switch -c feature/prenom-fix  (2) git push -u origin feature/prenom-fix  (3) Remettez votre main locale alignée sur le serveur : git switch main && git reset --hard origin/main.

```mermaid
sequenceDiagram
  actor Lead as Formateur / Tech Lead
  participant GH as Dépôt Partagé Unique (GitHub)
  actor Dev1 as Dev A (VM Ubuntu 1)
  actor Dev2 as Dev B (VM Ubuntu 2)
  Lead->>GH: 1. Crée le repo, protège main & invite les collaborateurs
  Dev1->>GH: 2. git clone <url-repo-partage>
  Dev2->>GH: 2. git clone <url-repo-partage>
  Dev1->>GH: 3. git switch -c feature/devA && git push -u origin feature/devA
  Dev1->>GH: 4. Ouvre une Pull Request vers main
  Lead->>GH: 5. Relit le diff (Request Changes ou Approve) -> Merge dans main !
  Dev2->>GH: 6. git switch main && git pull origin main (reçoit le code de Dev A !)
```

> *Vrai travail d’équipe sur un dépôt unique : 1 repo partagé, chacun clone, pousse sa branche, fait approuver sa PR, puis tout le monde fait git pull.*

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **1. Comment (Commentaire simple)** | Le Reviewer pose une question ou suggère une petite amélioration sans bloquer la fusion. | Pour clarifier un choix technique ou discuter d’un détail mineur. |
| **2. Request Changes (Demande de corrections)** | Le Reviewer bloque explicitement le bouton Merge tant que le problème signalé (bug, faille, test manquant) n’est pas corrigé. | Le développeur ajoute un nouveau commit sur la MÊME branche (git push) : la PR se met à jour toute seule ! |
| **3. Approve (Approbation)** | Le Reviewer valide officiellement la qualité du code (badge vert « Approved ») et débloque la fusion dans main. | Une fois que la CI est verte ET que le nombre requis d’approbations (souvent 1 ou 2) est atteint. |

### Rôle 1 — Ce que fait le Chef de Projet / Formateur (une seule fois sur GitHub)

ATTENTION : Par défaut sur GitHub, AUCUNE branche main n'est protégée automatiquement (même sur un dépôt Public !). 1) Crée UN dépôt partagé (ex : pulse-order-team) en visibilité PUBLIC : sur un compte GitHub Gratuit (Free), seul un dépôt Public débloque le menu de protection (sur un dépôt Privé gratuit, le menu est grisé/payant), mais vous devez quand même activer la règle à la main à l'étape 3 !  2) Ajoute l'équipe dans Settings -> Collaborators -> Add people (rôle Write) ; chaque élève accepte l'invitation reçue par mail ou cloche GitHub.  3) Active manuellement la protection via Settings -> Rules -> Rulesets -> New branch ruleset (cible : Default branch, Enforcement : Active, cocher « Require a pull request before merging » + « Required approvals : 1 ») OU via l'ancien menu Settings -> Branches -> Add classic branch protection rule (pattern : main).

### Rôle 2 — Ce que fait chaque Développeur pour proposer son code (Pull Request)

Le développeur fait git clone <url> (jamais git init), crée sa branche (git switch -c feature/prenom), commite et pousse (git push -u origin feature/prenom). Sur GitHub, il clique sur « Compare & pull request », vérifie que « base: main <- compare: feature/prenom », choisit le Chef de Projet dans « Reviewers » à droite, puis clique sur « Create pull request ».

### Rôle 3 — Comment le Chef de Projet demande une correction puis approuve

Dans la PR, le Chef de Projet ouvre l'onglet « Files changed », clique sur le « + » bleu d'une ligne pour commenter -> « Start a review » -> « Finish your review » -> « Request changes ». Le développeur corrige sur sa VM Ubuntu et fait simplement git add / git commit / git push sur la MÊME branche (on ne recrée JAMAIS une 2e PR !). Le Chef de Projet revient dans « Files changed » -> « Review changes » -> « Approve » -> puis onglet « Conversation » -> « Squash and merge » -> « Delete branch ».

### Distinction essentielle : Commandes git (universelles) vs gh (GitHub CLI) vs glab / tea (et hg !)

Sur Internet ou dans la documentation, vous croiserez souvent deux préfixes de commandes : « git ... » et « gh ... ». Ne les confondez jamais ! (1) git (créé par Linus Torvalds) est le moteur universel de contrôle de version : git clone, git switch, git add, git commit, git merge, git push fonctionnent PARTOUT (en local hors-ligne, sur un serveur git --bare, sur Gitea, GitLab, Bitbucket ou GitHub). En revanche, Git ne connaît ni les Pull Requests ni les pipelines CI ! (2) gh (GitHub CLI) est un logiciel séparé (non installé avec git) qui appelle l'API web de GitHub.com depuis le terminal (gh auth login, gh pr create, gh pr merge, gh run list) pour remplacer les clics dans le navigateur — il ne fonctionne QUE sur GitHub ! Sur GitLab, son équivalent s'appelle glab (glab mr create) ; sur Gitea, il s'appelle tea (tea pr create). Enfin, ne confondez pas gh avec hg (symbole chimique du mercure = Mercurial, un ancien gestionnaire de versions concurrent de Git).

**Comparatif concret : commandes git (universelles) vs gh (client API spécifique à GitHub.com) :**

```bash
# ==============================================================================
# 1. COMMANDES "git" — UNIVERSELLES (fonctionnent hors-ligne, Gitea, GitLab, GitHub...)
# ==============================================================================
git clone https://github.com/formateur/pulse-order-team.git
cd pulse-order-team
git switch -c feature/sarah-promo
# ... modification du code avec nano ...
git add src/pricing.py
git commit -m "feat(pricing): remise promo VIP"
git push -u origin feature/sarah-promo

# ==============================================================================
# 2. COMMANDES "gh" (GitHub CLI) — OPTIONNELLES & SPÉCIFIQUES À GITHUB UNIQUEMENT
#    Remplacent les clics dans le navigateur web sur github.com (PR, Issues, Actions)
# ==============================================================================
# Installer gh officiellement sur Ubuntu 24.04 LTS (binaire séparé de git !) :
if ! command -v gh >/dev/null 2>&1; then
  sudo mkdir -p -m 755 /etc/apt/keyrings
  curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg > /dev/null
  sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
  sudo apt update && sudo apt install -y gh
fi

# Piloter l'API GitHub depuis le terminal (au lieu de cliquer sur github.com) — détail des arguments gh :
# gh auth login                                    # S'authentifier une fois sur GitHub (stocke le jeton API)
# gh pr create --base main --fill                  # --base : branche cible ; --fill : remplit titre + description depuis vos commits !
# gh pr checks                                     # Affiche en direct le statut des jobs CI GitHub Actions de la PR
# gh pr review --approve                           # --approve : valide la PR (ou --request-changes -b "commentaire")
# gh pr merge --squash --delete-branch             # --squash : condense en 1 commit sur main ; --delete-branch : nettoie la branche
```

## 14. Sous le Capot de Git : Objets (.git/objects), Index, Packfiles, Verrous & Purge (git gc)

Pour passer d'utilisateur occasionnel à vrai ingénieur DevOps, il faut comprendre ce qui se passe réellement dans le dossier caché .git/. Git n'est pas un outil qui enregistre des « diffs lettre par lettre » : c'est un système de stockage adressable par contenu (Content-Addressable Storage).

À chaque fichier ajouté dans Git, le moteur calcule le hash cryptographique de « blob <taille>\0<contenu> », compresse le fichier entier avec zlib, et le range dans .git/objects/<2 premiers caractères>/<38 suivants>. Deux conséquences majeures : (1) si deux dossiers contiennent un fichier identique, Git ne le stocke qu'UNE SEULE fois (déduplication automatique) ; (2) les lignes rouges/vertes de git diff et les conflits sont calculés à la volée ligne par ligne (algorithme Myers diff) entre deux Blobs.

```mermaid
flowchart LR
  HEAD["HEAD
(ref: refs/heads/main)"] --> REF["refs/heads/main
(Fichier texte 41 octets
= SHA du commit)"]
  REF --> COMMIT["Objet Commit
Auteur + Message
+ Parent + Tree"]
  COMMIT --> TREE["Objet Tree
(Arborescence dossiers)"]
  TREE --> B1["Blob 1 (zlib)
src/app.py"]
  TREE --> B2["Blob 2 (zlib)
src/config.py"]
```

> *Graphe immuable dans .git/objects/ : une branche n’est qu’un fichier de 41 octets pointant vers un Commit, qui pointe vers un Tree et des Blobs.*

| Notion | Image simple | Rôle concret |
| :--- | :--- | :--- |
| **.git/objects/ (4 types)** | La base de données immuable | Contient 4 types d’objets compressés en zlib : Blob (contenu brut d’un fichier, sans son nom), Tree (dossier associant noms + permissions + SHA), Commit (pointeur vers un Tree + parent + auteur + message) et Tag annoté. |
| **.git/index (Staging)** | Le cache binaire stat() + carton | Enregistre les fichiers préparés ET met en cache leurs métadonnées OS (inode, taille, mtime). Quand vous lancez git status, Git compare d’abord mtime/taille via stat() sans relire les 10 000 fichiers du projet ! |
| **.git/refs/ & .git/HEAD** | Les pointeurs légers (41 octets) | Chaque branche (refs/heads/main) et tag (refs/tags/v1.0) est un minuscule fichier texte de 41 octets (40 caractères SHA + retour ligne). Créer une branche coûte 0 copie de fichier et 1 milliseconde. |
| **.git/objects/pack/ & .git/logs/** | Compression delta & boîte noire reflog | pack/*.pack regroupe les objets avec compression delta ; logs/ enregistre chaque mouvement de HEAD et de branche pendant 90 jours (source de git reflog). |

### Cycle de vie du stockage : Objets libres (Loose) -> Packfiles (Delta) -> Purge (git gc / prune)

Au début, chaque commit crée de petits fichiers individuels (« loose objects ») dans .git/objects/. Périodiquement (ou manuellement via git gc), Git déclenche son ramasse-miettes : (1) Il compacte les objets dans un Packfile (.pack + index .idx) en stockant la version la plus récente en entier et les anciennes versions sous forme de deltas binaires compressés (gain d'espace x5 à x10 !). (2) Il ne purge JAMAIS un commit encore relié à une branche ou un tag. Seuls les objets orphelins (ex : vieux commits abandonnés après rebase ou reset --hard) sont purgés par git prune après un délai de grâce (90 jours dans reflog, 14 jours par défaut pour gc.pruneExpire).

### Pourquoi un gros fichier supprimé fait-il quand même grossir .git/ — et comment fonctionne Git LFS ?

Si vous commitez un fichier binaire de 300 Mo (.zip, modèle IA .onnx, vidéo .mp4, dataset) puis le supprimez au commit suivant, son Blob de 300 Mo reste gravé dans le commit précédent (chaque collègue qui fait git clone téléchargera ces 300 Mo inutilement !). La solution officielle est Git LFS (Large File Storage) : au lieu de stocker les 300 Mo dans .git/objects/, Git LFS stocke dans Git un minuscule fichier texte « pointeur » de 130 octets (contenant l'empreinte SHA-256 et la taille), et range le vrai fichier binaire sur un serveur de stockage LFS séparé (inclus dans GitHub/GitLab). Lors d'un git checkout, seul le binaire de la version active est téléchargé ! (Et si un gros fichier a déjà contaminé l'historique, on le réécrit avec git filter-repo --path fichier.zip --invert-paths puis git gc --prune=now.)

### Écritures atomiques & le fichier .git/index.lock

Pour éviter toute corruption si votre VM plante au milieu d'un git add ou si deux commandes tournent en parallèle, Git crée un verrou .git/index.lock, écrit le nouvel index dedans, puis le renomme atomiquement en .git/index. Si un crash laisse l'erreur « Unable to create .git/index.lock: File exists », vérifiez qu'aucun processus git ne tourne (ps aux | grep git) puis supprimez simplement rm -f .git/index.lock.

**Explorer l’intérieur réel de .git/ sur votre VM Ubuntu (avec explication de chaque drapeau) :**

```bash
# 1. Mesurer la taille de .git/ et distinguer objets libres vs Packfiles :
#    du -sh      : -s (--summarize = total du dossier seul) + -h (--human-readable = Ko / Mo)
#    count-objects -vH : -v (--verbose = détail loose vs pack) + -H (tailles lisibles KiB / MiB)
du -sh .git/
git count-objects -vH

# 2. Ouvrir le vrai contenu des objets internes compressés en zlib (Commit -> Tree -> Blob) :
#    cat-file -t : affiche uniquement le TYPE de l'objet (commit, tree, blob, tag)
#    cat-file -p : "pretty-print", décompresse zlib et affiche le contenu lisible de l'objet
git cat-file -t HEAD          # Affiche : commit
git cat-file -p HEAD          # Affiche le Tree SHA, le parent, l'auteur et le message
git cat-file -p HEAD^{tree}   # HEAD^{tree} cible l'arbre racine : permissions (100644/100755), Blobs et noms

# 3. Compresser manuellement en Packfile (--aggressive recalcule les deltas binaires optimaux pour un gain maximal) :
git gc --aggressive
git count-objects -vH

# 4. Lister les 5 plus gros Blobs cachés dans tout l'historique .git/ :
#    rev-list --objects --all : énumère les SHA de TOUS les commits, trees et blobs de toutes les branches
#    cat-file --batch-check   : lit ces SHA en flux continu et formate leur type + taille en octets + chemin
git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectsize) %(rest)' | awk '/^blob/ {print $2, $3}' | sort -nr | head -n 5
```

**Installer et utiliser Git LFS sur Ubuntu 24.04 (pour gros fichiers binaires) :**

```bash
# 1. Installer Git LFS sur Ubuntu (1 seule fois sur la VM)
sudo apt update && sudo apt install -y git-lfs
git lfs install

# 2. Déclarer les extensions lourdes à déléguer à LFS (met à jour .gitattributes)
git lfs track "*.zip" "*.onnx" "*.mp4"
git add .gitattributes

# 3. Commiter et pousser normalement : Git n'envoie qu'un pointeur de 130 octets dans .git/ !
git add datasets/model.onnx
git commit -m "feat(data): ajout modèle binaire géré par Git LFS"
git push origin main

# 4. Vérifier les fichiers gérés par LFS
git lfs ls-files
```

## 15. Git et le Système de Fichiers : Comparatif Technique ext4 (Ubuntu/Linux) vs NTFS (Windows)

Git a été conçu à l'origine par Linus Torvalds pour le noyau Linux et son modèle POSIX (ext4). Lorsque votre équipe mêle des postes Windows (NTFS) et des serveurs/VMs Ubuntu (ext4), le système de fichiers sous-jacent influence directement le comportement, les permissions et la vitesse de Git.

Comprendre ces 6 différences techniques évite 90 % des bugs « mystérieux » entre collègues Windows et serveurs CI/CD Linux :

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **1. Sensibilité à la casse (Case Sensitivity)** | ext4 (Linux) : Config.py et config.py sont 2 fichiers distincts. NTFS (Windows) : insensible à la casse (Git active core.ignorecase=true) — les deux noms pointent sur le même fichier. | Piège réel : si un collègue Linux crée les deux, Windows les écrase ! Pour renommer Config.py -> config.py sous Windows, utilisez toujours git mv Config.py config.py. |
| **2. Bit exécutable (100755 vs 100644)** | ext4 stocke nativement le bit UNIX +x dans l’inode (Git suit core.filemode=true). NTFS n’a pas de bit UNIX +x (Git force core.filemode=false). | Un script deploy.sh créé sous Windows arrive en 100644 sur Ubuntu -> Permission denied en CI ! Corrigez dans Git : git update-index --chmod=+x scripts/deploy.sh. |
| **3. Fins de ligne (LF \n vs CRLF \r\n)** | Linux/macOS terminent chaque ligne par LF (\n). Windows utilise historiquement CRLF (\r\n). | Un script Bash sauvegardé en CRLF sous Windows plante sur Ubuntu avec « /usr/bin/env: bash\r: No such file or directory ». Solution universelle : ajouter .gitattributes à la racine du dépôt ! |
| **4. Performances I/O (stat() / inodes)** | Sur ext4, lstat() lit les métadonnées d’un inode en mémoire noyau ultra-rapidement. Sur NTFS, l’ouverture de descripteurs Win32 + antivirus (Windows Defender) rend git status 3x à 5x plus lent. | Règle d’or WSL2 / VMware : clonez TOUJOURS dans le système ext4 Linux (~/bootcamp-cicd), JAMAIS dans un dossier partagé Windows (/mnt/c/...). |
| **5. Liens symboliques (Symlinks 120000)** | ext4 crée des symlinks nativement sans privilège. Sous NTFS, créer un symlink exige le Mode Développeur Windows + core.symlinks=true, sinon Git écrit un simple fichier texte. | Évitez les symlinks dans un dépôt multi-OS, ou documentez l’activation du Mode Développeur Windows pour l’équipe. |
| **6. Longueur de chemin & Caractères interdits** | ext4 accepte des chemins jusqu’à 4096 octets et presque tous les caractères. NTFS a une limite historique MAX_PATH de 260 caractères et interdit : * ? " < > \| ainsi que CON, AUX, NUL. | Sous Windows, activez git config --global core.longpaths true et n’utilisez jamais de « : » ou de noms réservés dans vos fichiers. |

**Fichier .gitattributes de référence pour éliminer 100 % des conflits Windows / Ubuntu :**

```bash
# À placer à la racine du dépôt Git (commité dans main pour toute l'équipe !)
# Ouvrir .gitattributes avec nano :
nano .gitattributes
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# Normaliser automatiquement tous les fichiers texte en LF (\n) dans le dépôt
* text=auto eol=lf

# Forcer strictement LF sur les scripts Linux, Dockerfiles et YAML CI/CD
*.sh text eol=lf
*.py text eol=lf
*.yml text eol=lf
Dockerfile text eol=lf

# Ne jamais altérer les fichiers binaires
*.png binary
*.jpg binary
*.pdf binary
*.tar.gz binary

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Marquer un script exécutable dans l'Index Git (fonctionne même depuis Windows !)
git update-index --chmod=+x scripts/deploy-blue-green.sh
```

## 16. Passer à l’Échelle On-Premise : Votre Forge Git Souveraine (Gitea / GitLab CE)

Au début de ce Jour 1, vous créez un serveur Git bare local (~/serveur-git/pulse-order.git) pour travailler 100 % hors-ligne. Mais dès que votre équipe grandit en entreprise (banque, assurance, réseau privé où GitHub.com est interdit), un simple dossier bare ne fournit ni interface web, ni Pull Requests, ni revues de code, ni protection de branche main.

• Gitea / Forgejo (recommandé sur VM Ubuntu — ~150 Mo RAM) : Un seul exécutable Linux léger (sans même avoir besoin de Docker, que nous découvrirons au Jour 3 !) vous donne instantanément votre propre GitHub interne sur http://127.0.0.1:3000 avec Pull Requests, protection gratuite de main sur dépôts privés et Webhooks automatiques vers Jenkins (Jour 4) !

• GitLab CE Self-Managed (grandes entreprises — 4 à 8 Go RAM) : Alternative tout-en-un auto-hébergée combinant Forge Git, Merge Requests, GitLab CI et Registry.

> **Continuité du Bootcamp & Atelier Dédié (3h00)**
> À l'Étape 15 du TP Jour 1, vous démarrez Gitea directement en binaire natif sur votre VM Ubuntu. Une fois Docker maîtrisé au Jour 3, vous pourrez aussi le déployer en conteneur via l'atelier complet dans Addendum -> 5. Stack On-Premise -> 1. Gitea.

## 17. Stratégies de Branches en Entreprise : Trunk-Based Development vs GitFlow vs GitHub Flow & Feature Flags

Savoir créer une branche avec git switch -c ne suffit pas en entreprise : encore faut-il décider COMBIEN de temps cette branche a le droit de vivre avant d'être fusionnée dans main. Lorsqu'une équipe laisse 6 développeurs coder chacun dans leur coin pendant trois semaines sur de longues branches isolées, elle fabrique une bombe à retardement appelée le « Merge Hell » (l'enfer de la fusion) : le vendredi de la livraison, des centaines de fichiers ont divergé, des conflits sémantiques invisibles cassent la logique métier de PulseOrder, et personne ne peut relire sérieusement une Pull Request de 3 500 lignes.

Historiquement, trois grandes stratégies s'affrontent selon la nature du logiciel livré : GitFlow (conçu en 2010 pour les logiciels en boîte livrés tous les trimestres avec branches develop, release/* et hotfix/*), GitHub Flow (une seule branche main toujours déployable + branches courtes fusionnées par Pull Request), et le Trunk-Based Development (TBD), plébiscité par les études DORA, où toute l'équipe intègre son code dans le tronc commun main au moins une fois par jour via des branches de moins de 24 heures (< 200 lignes).

Mais comment fusionner du code sur main tous les jours si une fonctionnalité métier complexe (par exemple un nouveau moteur de frais de port dynamiques dans PulseOrder) demande 8 jours de développement ? La réponse tient en un patron d'architecture fondamental : découpler le Déploiement technique (livrer le binaire en production) de la Mise en Service métier (Release commerciale) grâce aux Feature Flags (interrupteurs de fonctionnalités). Le nouveau code est fusionné, testé et déployé chaque jour en production, mais reste inactif derrière un drapeau booléen (FEATURE_DYNAMIC_SHIPPING=false) jusqu'au jour exact où le métier décide de l'ouvrir !

> **Déploiement != Release : le secret des équipes qui livrent 10 fois par jour sans stress**
> Un Déploiement est un acte purement technique (poser la nouvelle image de PulseOrder en production, avec zéro changement visible si le Feature Flag est à false). Une Release est une décision métier (activer le Feature Flag pour 10 % puis 100 % des clients). En séparant les deux, vous supprimez à la fois les longues branches conflictuelles ET les nuits blanches de mise en production.

```mermaid
flowchart LR
  subgraph GF["Anti-Pattern SaaS : Branche longue (3 semaines hors de main)"]
    M_OLD["main (Semaine 1)"] --> LONG["feature/refonte-panier (42 commits isolés)"]
    M_OLD --> M_NEW["main avancé (+85 commits équipe)"]
    LONG --> HELL["Merge Hell : 38 conflits + PR illisible de 3 500 lignes"]
    M_NEW --> HELL
  end
  subgraph TBD["Standard DORA : Trunk-Based (< 24h) + Feature Flag"]
    T1["main (Toujours VERT)"] --> B1["Branche courte #1 (< 24h) : Code sous Flag OFF"]
    B1 -->|"PR rapide (< 150 lignes)"| T2["main déployé en Prod (Flag = false)"]
    T2 --> B2["Branche courte #2 (< 24h) : Tests + Activation Flag"]
    B2 -->|"Activation sans Merge Hell"| T3["main en Prod (Flag = true -> Release Métier)"]
  end
```

> *Comparaison entre une branche longue génératrice de Merge Hell et l’intégration quotidienne Trunk-Based protégée par Feature Flag.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Trunk-Based Development veut dire pousser directement sur main sans revue ni test ! »** | En entreprise, Trunk-Based utilise des branches ultra-courtes (quelques heures, < 200 lignes) qui passent par une Pull Request rapide et l’intégralité du portail CI automatique avant un Squash & Merge dans main protégé. | Gardez main verrouillée (Branch Protection), mais exigez des PR petites fusionnées en moins de 24 heures. |
| **« Tant que git merge n’affiche pas CONFLICT, ma branche de 3 semaines s’intègre sans bug »** | Git ne détecte que les collisions textuelles sur la même ligne ! Si un collègue a changé l’unité de tax_rate (0.20 -> 20.0) dans config.py pendant que votre vieille branche multiplie encore par 0.20 dans pricing.py, git merge réussit à 100 % mais la facturation explose (conflit sémantique). | Fusionnez quotidiennement avec main pour que la suite Pytest détecte tout conflit sémantique dans l’heure. |
| **« Les Feature Flags peuvent rester éternellement dans le code Python une fois la fonction lancée »** | Accumuler 80 vieux if FEATURE_X: jamais nettoyés multiplie exponentiellement les chemins d’exécution à tester (dette technique mortelle : célèbre panne Knight Capital causée par un ancien flag réutilisé !). | Associez chaque Feature Flag temporaire à une date d’expiration : dès que la fonction est stable à 100 % depuis 2 semaines, supprimez le if dans une PR dédiée. |

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **GitFlow (main + develop + release/*)** | Double tronc permanent (main et develop) entouré de branches feature/*, release/* et hotfix/* durant parfois plusieurs semaines. | Logiciels embarqués, progiciels installés chez le client ou applications mobiles devant maintenir simultanément v1.4, v1.5 et v2.0. |
| **GitHub Flow (main + PR courtes)** | Une seule branche de référence main toujours prête pour la production ; chaque changement passe par une branche courte et une Pull Request. | Excellent point de départ pour les équipes web et API souhaitant un flux simple, lisible et protégé par revue de code. |
| **Trunk-Based Development (Branches < 24h sur main)** | Tous les développeurs fusionnent sur main au moins une fois par jour par petits lots atomiques (< 200 lignes), validés en < 5 min par la CI. | Standard haute performance (élite DORA) pour les APIs et microservices en Intégration et Livraison Continues. |
| **Feature Flags (Interrupteurs dynamiques)** | Condition if is_enabled("dynamic_shipping"): évaluée au runtime via variable d’environnement ou service de configuration sans recompiler. | Indispensable en Trunk-Based pour livrer du code inachevé en toute sécurité, tester en interne et couper une fonction en 1 seconde (Kill Switch). |

### Hygiène d’un Feature Flag dans PulseOrder : Valeur par défaut sûre (Fail-Safe OFF) & Kill Switch

Un bon Feature Flag applicatif est toujours désactivé par défaut (os.getenv('FEATURE_VIP_TIER2', 'false').lower() == 'true') afin qu'un oubli de configuration n'expose jamais un chantier inachevé. En cas d'anomalie métier détectée en production, il agit aussi comme un disjoncteur d'urgence (Kill Switch) : repasser le flag à false désactive la nouveauté instantanément sans même revenir sur un commit Git.

**Cycle Trunk-Based (< 24h) + Vérification d’un Feature Flag Python dans PulseOrder :**

```python
# 1. Créer une branche courte ciblée (< 24h) à partir d'un main frais :
git switch main && git pull origin main
git switch -c feat/flag-vip-tier2

# 2. Vérifier en ligne de commande Python le comportement OFF (défaut sûr) puis ON du Feature Flag :
FEATURE_VIP_TIER2=false python3 -c "import os; flag = os.getenv('FEATURE_VIP_TIER2', 'false').lower() == 'true'; print('Remise VIP Tier-2 active :', flag)"
FEATURE_VIP_TIER2=true python3 -c "import os; flag = os.getenv('FEATURE_VIP_TIER2', 'false').lower() == 'true'; print('Remise VIP Tier-2 active :', flag)"

# 3. Fusionner proprement en Squash sur main puis supprimer immédiatement la branche courte terminée :
# git switch main && git merge --squash feat/flag-vip-tier2 && git commit -m "feat(pricing): code VIP Tier-2 sous Feature Flag (OFF par défaut)"
# git branch -d feat/flag-vip-tier2
```

## Comprendre les Conflits Git sans stress : ce n'est PAS une erreur !

Quand le terminal affiche « CONFLICT (content): Merge conflict in src/config.py » — ou quand GitHub affiche « This branch has conflicts that must be resolved » sur votre Pull Request — le premier réflexe d'un débutant est de croire qu'il a tout cassé. Rassurez-vous : rien n'est cassé, et aucun travail n'est perdu.

Dans 95 % des cas, même si deux développeurs modifient le même fichier (l'un en haut à la ligne 5, l'autre en bas à la ligne 60), Git est assez intelligent pour combiner les deux changements automatiquement.

Le scénario classique en entreprise (sur un dépôt partagé) : Dev A et Dev B partent tous les deux de la même version de main et ouvrent chacun une Pull Request en modifiant LA MÊME LIGNE de src/config.py (ex : REQUEST_TIMEOUT_MS = 2500 vs 8000). La PR de Dev A est approuvée et fusionnée en premier dans main. Aussitôt, la PR de Dev B passe en conflit sur GitHub ! Dev B doit alors rapatrier le nouveau main sur sa branche (git fetch origin && git merge origin/main), trancher humainement, commiter et faire git push : sa PR repasse immédiatement au VERT pour approbation.

### Comment lire les balises d’un conflit ligne par ligne

```text
<<<<<<< HEAD
REQUEST_TIMEOUT_MS = 8000
DEFAULT_TAX_RATE = 0.12
=======
REQUEST_TIMEOUT_MS = 2500
DEFAULT_TAX_RATE = 0.09
>>>>>>> origin/main
```

| Balise insérée par Git | Signification concrète |
| :--- | :--- |
| `<<<<<<< HEAD` | Début de VOTRE version actuelle (celle présente sur votre branche feature au moment où vous lancez git merge origin/main). |
| `=======` | La ligne de séparation au milieu : au-dessus se trouve votre version, en dessous se trouve la version qui vient d’arriver sur origin/main. |
| `>>>>>>> origin/main` | Fin de la version ENTRANTE (le travail du collègue qui vient d'être approuvé et fusionné dans main). |

### La méthode en 5 étapes pour résoudre n’importe quel conflit

1. Si le conflit apparaît sur une Pull Request GitHub : sur votre VM Ubuntu, récupérez le nouveau main et fusionnez-le dans VOTRE branche (git fetch origin && git merge origin/main).
2. Repérez les fichiers concernés avec git status (marqués « both modified » / UU), puis ouvrez le fichier dans nano ou VS Code et décidez avec votre collègue quelle valeur finale garder.
3. Nettoyez complètement les 3 lignes de balises Git (<<<<<<< HEAD, ======= et >>>>>>> origin/main) pour qu'il ne reste que du code Python valide.
4. Enregistrez puis tapez git add src/config.py : dans Git, git add sur un fichier en conflit signifie « J'ai résolu ce fichier, il est prêt ! ».
5. Finalisez avec git commit -m "fix: résolution du conflit avec main" puis git push origin <votre-branche> : la Pull Request repasse aussitôt au VERT sur GitHub !

## Dossier Noir : Les 8 Grandes Catastrophes Git & Playbooks de Sauvetage

```mermaid
sequenceDiagram
  actor DevA as Dev A (Auteur de la gaffe)
  participant SRV as Serveur Git (origin/main)
  actor DevB as Dev B (Collègue / Agent Jenkins)
  DevA->>SRV: 1. OUPS : git push --force origin main (4 000 commits écrasés !)
  Note over SRV: main ne contient plus qu'1 commit... Panique générale !
  Note over DevB: STOP : Dev B ne fait PAS git pull ! Son .git/objects/ contient toujours les 4 000 commits intacts !
  DevB->>SRV: 2. git push --force-with-lease origin <DERNIER_BON_SHA>:main
  Note over SRV: 100 % des 3 ans d'historique sont restaurés en 10 secondes !
```

### Catastrophe N°1 — Tout l’historique du serveur écrasé (git push --force sur main) (CRITIQUE)

- **Scénario :** Un développeur initialise un nouveau dossier vide (git init), ajoute 1 fichier, relie origin et tape git push -f origin main (ou force un vieux rebase) : 3 ans et 4 000 commits de toute l'entreprise disparaissent instantanément de GitHub / GitLab / Gitea !
- **Sous le capot :** Git est un système DISTRIBUÉ : le serveur distant n'est qu'une copie parmi d'autres ! Tant qu'un seul collègue (ou le dernier workspace Jenkins CI, ou le reflog de l'auteur) n'a pas purgé son .git/objects/, le graphe complet des 4 000 commits existe toujours intégralement.
- **Prévention :** Activez immédiatement Branch Protection sur main ( GitHub / Gitea ) ou git config receive.denyNonFastForwards true sur un serveur bare : le serveur rejettera catégoriquement tout --force !

```bash
# CAS A — Depuis le PC d'un collègue qui n'a PAS encore fait git fetch/pull :
# (Syntaxe <SHA>:main avec deux-points ":" = "envoie ce commit précis <SHA> pour qu'il devienne la branche main du serveur")
git log origin/main --oneline -n 5          # Vérifier le dernier bon SHA (ex: 7f3a91c)
git push --force-with-lease origin 7f3a91c:main

# CAS B — Depuis le PC même de celui qui a fait la bêtise (grâce au reflog local de origin/main) :
git reflog show origin/main -n 10           # Retrouver l'ancien SHA juste avant le force-push
git push --force-with-lease origin <ANCIEN_SHA_SAIN>:main
```

### Catastrophe N°2 — Le cauchemar du git rebase sur une branche partagée (Commits doublés !) (MAJEUR)

- **Scénario :** Deux développeurs travaillent ensemble sur feature/panier. Dev A fait git rebase main puis git push -f. Dev B (qui possède encore les anciens commits sur sa VM) fait un simple git pull puis git push : soudain, 30 commits apparaissent EN DOUBLE dans l'historique et les mêmes conflits reviennent en boucle !
- **Sous le capot :** Un rebase ne déplace pas les commits : il fabrique de NOUVEAUX commits avec de nouveaux numéros SHA (C1 -> C1'). Quand Dev B fait git pull (merge), Git croit que C1 et C1' sont deux travaux différents et fusionne les deux lignées !
- **Prévention :** Règle d'Or absolue : on ne fait git rebase QUE sur une branche strictement personnelle. Dès que 2 humains poussent sur la même branche, utilisez uniquement git merge.

```bash
# 1. Si vous êtes actuellement coincé au milieu d'un rebase infernal (étape 4/18) :
git rebase --abort

# 2. Si votre collègue a rebasé la branche partagée et que vous n'avez PAS de commit local inédit :
git fetch origin
git switch feature/panier
git reset --hard origin/feature/panier      # S'aligne proprement sur les nouveaux SHA sans fusionner !

# 3. Si vous aviez 1 commit personnel inédit au-dessus de l'ancienne branche :
git fetch origin
git rebase --onto origin/feature/panier <ANCIEN_SHA_PARTAGE> feature/panier
```

### Catastrophe N°3 — Branche de 2 semaines supprimée avant fusion (git branch -D) (FRÉQUENT)

- **Scénario :** En voulant faire le ménage dans ses branches locales, un développeur tape git branch -D feature/facturation (avec un -D majuscule qui ignore l'alerte de sécurité), puis réalise avec horreur que sa branche n'avait jamais été poussée ni fusionnée dans main !
- **Sous le capot :** Une branche dans Git n'est PAS un dossier contenant vos fichiers : ce n'est qu'un post-it texte de 41 octets (.git/refs/heads/feature/facturation). Le supprimer retire le post-it, mais tous vos commits restent intacts pendant 90 jours dans .git/objects/ !
- **Prévention :** Utilisez toujours git branch -d (minuscule) au quotidien : Git refusera poliment de supprimer toute branche non fusionnée.

```bash
# 1. Ouvrir la boîte noire reflog et repérer le dernier message de commit de la branche :
git reflog -n 20

# 2. Recréer la branche exactement sur ce numéro SHA :
git branch feature/facturation <SHA_RETROUVE>
git switch feature/facturation              # Vos 2 semaines de code sont de retour à 100 % !
```

### Catastrophe N°4 — La SEULE vraie perte définitive : git clean -fdx ou git restore . sans git add (IRRÉVERSIBLE)

- **Scénario :** Vous codez toute la matinée sur 4 nouveaux fichiers sans faire aucun git add ni git commit. En voulant nettoyer des fichiers temporaires, vous copiez-collez git clean -fdx (ou git restore . sur un fichier modifié) : tout votre travail de la matinée est désintégré.
- **Sous le capot :** C'est la frontière vitale à connaître : tant qu'un fichier n'a JAMAIS été passé par git add, aucun objet Blob n'existe dans .git/objects/ (ni dans reflog). En revanche, si vous aviez fait ne serait-ce qu'UN SEUL git add (même sans commit !), le Blob existe bel et bien dans .git/objects/ !
- **Prévention :** Ne tapez JAMAIS git clean -fd sans avoir d’abord vérifié la liste avec git clean -nd, et faites des commits de brouillon réguliers sur votre branche (ou git stash -u).

```bash
# 1. Si vous aviez fait au moins UN "git add" avant un reset --hard malheureux :
git fsck --lost-found                       # Extrait tous les Blobs orphelins dans .git/lost-found/other/ !
ls -la .git/lost-found/other/
git cat-file -p <SHA_DU_BLOB>               # Affiche le code source sauvé !

# 2. Si aucun git add n'avait jamais été fait :
# Git ne peut rien faire -> vérifiez immédiatement l'historique local de votre éditeur (VS Code Timeline) !

# 3. Réflexe préventif OBLIGATOIRE avant tout git clean : toujours lancer -nd (--dry-run) !
git clean -nd                               # Affiche la liste sans RIEN supprimer
```

### Catastrophe N°5 — Supprimer le dossier .git/ (rm -rf .git) vs supprimer src/ (rm -rf src/) (MAJEUR)

- **Scénario :** Deux erreurs opposées : (A) un script mal écrit fait rm -rf src/ et efface tout votre code Python ; (B) un débutant voulant « réinitialiser un conflit » tape rm -rf .git !
- **Sous le capot :** Dans le cas A (rm -rf src/), votre code est intact dans .git/objects/ : réparation en 0,1s. Dans le cas B (rm -rf .git), vos fichiers .py sont toujours là sur l'établi, mais vous avez détruit tout l'historique, les branches et le lien avec origin !
- **Prévention :** Ne touchez jamais manuellement à rm dans .git/ (à la seule exception d'un fichier verrou fantôme .git/index.lock après un crash avéré).

```bash
# CAS A — Vous avez supprimé vos fichiers source (rm -rf src/), mais .git/ est toujours là :
git restore .                               # 100 % du projet réapparaît en un éclair !

# CAS B — Vous avez détruit .git/ (rm -rf .git), mais le dépôt existe sur origin :
cd ..
git clone <URL_ORIGIN> pulse-order-rescue   # Recloner l'historique propre à côté
cp -r pulse-order/src/* pulse-order-rescue/src/
cd pulse-order-rescue && git status && git diff
```

### Catastrophe N°6 — Commiter pendant 4 heures en « HEAD détaché » puis les voir disparaître (FRÉQUENT)

- **Scénario :** Vous faites git checkout v0.1.0 pour tester une ancienne version, vous oubliez que vous êtes en Detached HEAD, vous codez et faites 4 commits, puis vous tapez git switch main : vos 4 commits se volatilisent instantanément !
- **Sous le capot :** En mode HEAD détaché, HEAD avançait directement de commit en commit sans faire avancer aucun nom de branche. Dès que HEAD repart sur main, vos 4 commits deviennent « orphelins » (dangling commits) — mais restent protégés 90 jours par reflog !
- **Prévention :** Pour repartir d’un tag ou d’un ancien commit afin de coder, créez toujours une branche dès la première seconde : git switch -c hotfix/v0.1.1 v0.1.0.

```bash
# 1. Retrouver le SHA du dernier commit créé avant le "git switch main" :
git reflog -n 10

# 2. Poser immédiatement une vraie branche sur ce SHA pour le sauver :
git branch feature/sauvetage-detached <SHA_ORPHELIN>
git switch main
git merge feature/sauvetage-detached
```

### Catastrophe N°7 — Clé secrète (.env / mot de passe DB / clé Cloud) ou fichier 500 Mo déjà poussé (SÉCURITÉ)

- **Scénario :** Un développeur pousse par erreur un fichier .env contenant le mot de passe de production (ou une archive vidéo de 500 Mo). Paniqué, il fait vite git rm .env && git commit -m "suppression" && git push en croyant avoir effacé sa trace.
- **Sous le capot :** FAUX SENTIMENT DE SÉCURITÉ : le commit n°2 ne fait qu'enregistrer que .env n'est plus présent dans l'arbre actuel, mais le commit n°1 contenant le mot de passe en clair (ou le Blob de 500 Mo) reste téléchargeable par n'importe qui via git log -p !
- **Prévention :** Installez un hook pre-commit bloquant les motifs de secrets (pratiqué à l’Étape 12 du TP Jour 1 !) et injectez vos secrets via HashiCorp Vault au Jour 4.

```bash
# ÉTAPE 1 ABSOLUE (< 60 secondes) : RÉVOQUER / CHANGER LE MOT DE PASSE !
# Des robots scannent les dépôts publics en moins de 10 secondes : un secret poussé est grillé à vie.

# ÉTAPE 2 : Réécrire tout l'historique (--invert-paths = "garde tout le projet SAUF .env" !) :
sudo apt install -y git-filter-repo
git filter-repo --path .env --invert-paths

# ÉTAPE 3 : Rattacher origin (retiré par sécurité par filter-repo), ignorer .env et pousser toutes les branches (--all) :
git remote add origin <URL_ORIGIN>
echo ".env" >> .gitignore && git add .gitignore && git commit -m "chore: ignore .env"
git push --force origin --all
```

### Catastrophe N°8 — Coincé dans un champ de ruines au milieu d’un rebase ou merge géant (FRÉQUENT)

- **Scénario :** Vous lancez un rebase ou un merge de 25 commits : des conflits éclatent partout, vous éditez à moitié 6 fichiers, rien ne marche plus, et Git refuse de changer de branche (« error: you need to resolve your current index first »).
- **Sous le capot :** Tant que le dossier temporaire .git/rebase-merge/ ou le fichier .git/MERGE_HEAD existe, Git est dans un état transactionnel intermédiaire — et garde précieusement le SHA exact d'avant l'opération dans ORIG_HEAD !
- **Prévention :** Avant une opération délicate (gros rebase), posez un tag ou une branche témoin gratuite en 1 seconde : git branch sauvegarde-avant-rebase.

```bash
# 1. Vérifier quelle opération exacte est bloquée :
git status

# 2. Appuyer sur le bouton d'annulation correspondant (retour 100 % propre garanti !) :
git merge --abort                           # Si un merge est en cours
git rebase --abort                          # Si un rebase est en cours
git cherry-pick --abort                     # Si un cherry-pick est en cours
```

## Matrice Rapide : « Comment réparer ma bêtise en 1 commande ? »

| Situation rencontrée | Commande exacte à taper | Effet |
| :--- | :--- | :--- |
| Ma Pull Request sur GitHub dit « This branch has conflicts that must be resolved » après la fusion d'un collègue ! | `git fetch origin && git merge origin/main -> résoudre -> git add <fichier> && git commit && git push` | Rapatrie le nouveau main dans votre branche, marque le fichier résolu (git add) et débloque la PR. |
| J'ai modifié un fichier dans mon éditeur, c'est n'importe quoi, je veux revenir au propre. | `git restore src/config.py` | Annule vos modifications non préparées sur ce fichier. |
| J'ai fait git add trop vite sur un fichier que je ne voulais pas commiter. | `git restore --staged src/config.py` | Sort le fichier du carton sans effacer votre code. |
| J'ai commité un fichier secret (.env) ou un fichier log par erreur ! | `Ajoutez-le dans .gitignore puis : git rm --cached .env && git commit -m "chore: untrack env"` | Le fichier disparaît de Git mais reste intact sur votre disque. |
| J'ai fait une faute dans le message de mon tout dernier commit (pas encore poussé). | `git commit --amend -m "feat: message corrigé"` | Remplace uniquement l'étiquette du dernier commit local. |
| Je dois changer de branche tout de suite, mais mon code actuel est à moitié écrit. | `git stash push -u -m "wip"   (puis plus tard : git stash pop)` | Range votre brouillon (-u = inclut aussi vos fichiers neufs non suivis !) dans stash@{0} le temps de changer de branche. |
| Je suis en plein conflit de merge et je panique, je veux juste annuler la fusion. | `git merge --abort` | Remet instantanément votre dépôt dans son état exact avant le merge. |
| Un commit contenant un bug a déjà été poussé sur main devant toute l’équipe. | `git revert <sha> --no-edit` | Crée un nouveau commit qui annule proprement l'effet du bug sans casser l'historique partagé. |
| Je vois « HEAD detached » (HEAD détaché), je ne suis plus sur aucune branche ! | `git switch main   (ou git switch -c ma-branche pour garder vos essais)` | Rattache immédiatement votre curseur à une vraie branche. |
