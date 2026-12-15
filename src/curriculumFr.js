// Cours théoriques complets en français (langage simple et analogies concrètes) pour les 5 jours du Bootcamp CI/CD

export const GIT_THEORY_CHAPTERS_FR = [
  {
    id: 'ch1',
    title: "1. Pourquoi Git si je peux juste copier mon dossier sur une clé USB ou Google Drive ? — Les 5 Vrais « Pourquoi »",
    paragraphs: [
      "Avant de taper votre première commande, posons LA question honnête : « Pourquoi apprendre Git alors que je peux simplement dupliquer mon dossier (projet_v1.zip, projet_FINAL_mardi.zip) ou le partager sur Google Drive ? »",
      "• POURQUOI N°1 — Travailler à 10 sur le MÊME fichier sans jamais s'écraser : sur Google Drive ou une clé USB, le dernier qui enregistre écrase le travail des autres. Git fusionne intelligemment ligne par ligne et bloque immédiatement sur un conflit explicite si deux personnes modifient exactement la même ligne.",
      "• POURQUOI N°2 — Remonter le temps à la seconde près & trouver le coupable d'un bug : chaque sauvegarde (« commit ») prend une photo complète numérotée par une empreinte SHA unique (ex : a4f92c1). Quand un bug apparaît 3 semaines plus tard, git blame, git log -S et git bisect isolent le commit exact en quelques secondes.",
      "• POURQUOI N°3 — Expérimenter sans JAMAIS casser la version qui marche : grâce aux branches isolées (feature/...), vous testez une nouvelle fonctionnalité pendant que la branche officielle (main) reste 100 % stable pour les clients.",
      "• POURQUOI N°4 — Prouver qui a changé quelle ligne et pourquoi (Audit & Code Review) : chaque commit grave l'auteur, la date et le message, et toute modification passe par une Pull Request relue par un pair.",
      "• POURQUOI N°5 — Travailler 100 % hors-ligne sans point de panne unique : créé en 2005 par Linus Torvalds, Git est distribué — chaque développeur possède tout l'historique complet sur son ordinateur, même sans Internet."
    ],
    callout: {
      title: 'Ne confondez pas Git et GitHub / GitLab ! (Approche Offline-First)',
      body: "Git est le logiciel libre installé sur votre VM Ubuntu (la commande git dans le terminal) : il fonctionne 100 % hors-ligne, y compris avec un serveur Git local (git init --bare) ou une forge interne d'entreprise (GitLab CE, Gitea, Bitbucket Server) dans une banque où le code ne doit jamais sortir du réseau privé. GitHub est un hébergeur en ligne optionnel : nous ne l'utilisons dans ce bootcamp que lorsque le travail collaboratif en ligne est indispensable (Pull Requests et conflits à 2 développeurs)."
    }
  },
  {
    id: 'ch2',
    title: "2. Les 4 Zones de Git (L'analogie du colis postal)",
    paragraphs: [
      "Presque toutes les confusions des débutants viennent du fait qu'ils pensent que Git n'a que deux endroits (« mon PC » et « Internet »). En réalité, vos fichiers traversent 4 zones bien distinctes. Imaginez que vous prépariez des cartons d'expédition dans votre atelier :"
    ],
    mermaidDiagram: `flowchart LR
  WD["1. Dossier de travail\n(Votre établi)"]
  ST["2. Zone de préparation\n(Index / Carton ouvert)"]
  LR["3. Dépôt local\n(.git/ scellé)"]
  RM["4. Dépôt distant\n(origin : Serveur local / GitLab / GitHub)"]

  WD -->|"git add"| ST
  ST -->|"git commit"| LR
  LR -->|"git push"| RM
  RM -->|"git fetch / pull"| WD
  ST -.->|"git restore --staged"| WD`,
    mermaidCaption: 'Flux des 4 zones Git : du bureau local jusqu’au serveur partagé origin.',
    areasTable: [
      {
        zone: '1. Dossier de travail (Working Directory)',
        analogie: 'Votre établi',
        explication: "Ce sont vos fichiers ordinaires que vous modifiez dans votre éditeur. Tant qu'ils restent ici, Git voit que vous les avez touchés, mais rien n'est préparé ni sauvegardé.",
        commandes: 'git status, git diff, git restore <fichier>'
      },
      {
        zone: '2. Zone de préparation (Staging / Index)',
        analogie: 'Le carton ouvert sur la table',
        explication: "Pourquoi cette étape intermédiaire ? Parce que si vous avez touché à 6 fichiers mais que seuls 2 concernent la correction d'un bug, git add vous permet de ne glisser que ces 2 fichiers dans le carton pour faire une sauvegarde propre et ciblée.",
        commandes: 'git add <fichier>, git add ., git restore --staged <fichier>'
      },
      {
        zone: '3. Dépôt local (.git/)',
        analogie: 'Vos archives scellées au scotch',
        explication: "Avec git commit, vous fermez le carton, collez une étiquette descriptive dessus (le message de commit) et le rangez dans le coffre-fort caché .git/ de votre ordinateur. Tout ceci se passe 100 % hors-ligne.",
        commandes: 'git commit -m "...", git log, git show'
      },
      {
        zone: '4. Dépôt distant (Remote origin)',
        analogie: "L'entrepôt central de l'équipe",
        explication: "C'est la copie hébergée sur le serveur commun (dépôt bare local, GitLab/Gitea interne en entreprise, ou GitHub en option). git push expédie vos nouveaux cartons scellés vers l'équipe ; git fetch et git pull récupèrent ceux de vos collègues.",
        commandes: 'git remote -v, git fetch origin, git pull, git push'
      }
    ]
  },
  {
    id: 'ch-zero-assumptions',
    title: '3. Zéro Supposition pour Débutants : Lire la Syntaxe Git, Comprendre origin/main vs origin main, HEAD~1 & Survivre dans le Terminal',
    paragraphs: [
      "La plupart des tutoriels Git sautent directement dans les commandes en supposant que vous connaissez déjà les conventions secrètes de Linux et la grammaire interne de Git. Résultat : un débutant tape littéralement les chevrons « git switch <branche> » (ce qui provoque une erreur Bash !), reste bloqué devant un écran affichant « (END) » sans pouvoir taper, ou ne comprend pas pourquoi on écrit parfois « origin main » avec un espace et parfois « origin/main » avec un slash.",
      "Avant d'aller plus loin, levons 100 % de ces implicites une bonne fois pour toutes. Gardez ce tableau comme décodeur universel pour toute la semaine :"
    ],
    comparisonTable: [
      {
        methode: '<argument> vs [option]\n(Lire une documentation CLI)',
        principe: 'Dans la doc, <fichier> entre chevrons signifie « remplacez tout ceci SANS taper < ni > ! » (en Linux, < et > redirigent des fichiers et font planter la commande). Les crochets [option] signifient « facultatif ».',
        quand: 'Si la fiche indique git switch <branche>, vous tapez réellement : git switch feature/promo'
      },
      {
        methode: 'Écran bloqué sur « : » ou (END)\n/ Sortir de nano ou vim',
        principe: 'Quand une sortie est longue (git log, git diff, git show, git config --list), Git ouvre la liseuse Linux less. Votre terminal n’a PAS planté !',
        quand: 'Appuyez sur la touche q (Quit) pour revenir au prompt $ ! Dans nano : Ctrl+O puis Entrée (sauvegarder), Ctrl+X (quitter). Coincé dans vim par accident : Échap puis tapez :q! et Entrée.'
      },
      {
        methode: 'origin main (AVEC ESPACE)\nvs origin/main (AVEC SLASH)',
        principe: 'AVEC ESPACE (origin main) = 2 arguments passés à une commande RÉSEAU (« contacte le serveur origin, agis sur sa branche main »). AVEC SLASH (origin/main) = 1 signet LOCAL caché dans .git/refs/remotes/origin/main mémorisant le dernier état connu du serveur !',
        quand: 'Espace pour parler au réseau (git push origin main, git pull origin main). Slash pour comparer ou fusionner localement (git merge origin/main, git diff HEAD..origin/main).'
      },
      {
        methode: 'HEAD, HEAD~1, HEAD~3\nvs HEAD^2 (Tilde ~ vs Accent ^)',
        principe: 'HEAD = « le commit où je me trouve ». HEAD~1 (tilde) = 1 génération en arrière (le parent) ; HEAD~3 = 3 générations en arrière. ATTENTION : HEAD^2 (accent circonflexe) ne recule PAS de 2 crans — il désigne le 2e parent d’un commit de fusion (la branche fusionnée) !',
        quand: 'Au quotidien pour reculer de N commits en ligne droite, utilisez toujours le tilde : HEAD~1, HEAD~2, HEAD~3.'
      },
      {
        methode: 'HEAD@{2}, stash@{0}\nHEAD:fichier & ORIG_HEAD',
        principe: '@{N} interroge une pile chronologique locale (stash@{0} = dernier tiroir ; HEAD@{2} = où j’étais il y a 2 actions dans reflog). HEAD:src/config.py lit ce fichier précis dans le commit HEAD. ORIG_HEAD sauvegarde votre position juste avant un merge/rebase/reset.',
        quand: 'Si un merge ou rebase vient de mal tourner, git reset --hard ORIG_HEAD vous ramène immédiatement à l’état d’avant !'
      },
      {
        methode: 'PIÈGE du drapeau « -u »\n(3 sens totalement opposés !)',
        principe: 'La même lettre -u change complètement de sens selon la commande : (1) git push -u = --set-upstream (relier la branche distante) ; (2) git stash push -u = --include-untracked (INCLURE les fichiers neufs) ; (3) git add -u = --update (EXCLURE les fichiers neufs, ne prendre que les fichiers déjà suivis !).',
        quand: 'En cas de doute, écrivez l’argument en toutes lettres (--set-upstream, --include-untracked, --update) : c’est 100 % explicite.'
      },
      {
        methode: 'Dépôt normal (git init)\nvs Dépôt nu (git init --bare)',
        principe: 'Un dépôt normal contient vos fichiers .py modifiables + un sous-dossier caché .git/. Un dépôt --bare (« nu », utilisé sur un serveur) n’a AUCUN fichier .py modifiable : il contient uniquement la base de données Git à nu !',
        quand: 'On ne pousse (git push) QUE vers un dépôt --bare (serveur local, Gitea, GitLab, GitHub), car pousser vers un dossier où quelqu’un édite un fichier écraserait son écran.'
      },
      {
        methode: 'Avance Rapide (Fast-Forward)\nvs Fusion à 2 parents (--no-ff)',
        principe: 'Si personne n’a touché à main pendant que vous codiez sur feature, Git n’a rien à fusionner : il fait simplement glisser l’étiquette main vers l’avant jusqu’à votre dernier commit (« Fast-Forward », 0 commit créé). --no-ff interdit ce raccourci et crée un vrai nœud de fusion.',
        quand: 'Fast-Forward (--ff-only) pour mettre à jour main depuis le serveur ; --no-ff (ou Squash) pour intégrer une branche fonctionnalité.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Attention aux lettres courtes recyclées par Git (-a, -p, -s/-S, -d/-D, -c/-C, -n, -b, -m) : le dictionnaire complet !',
        text: "Comme l'alphabet n'a que 26 lettres, Git réutilise la même option courte avec des sens différents selon la sous-commande : • [-a] : git tag -a = --annotated (vrai objet Tag daté/signé, opposé à un tag léger) ; git branch -a = --all (branches locales + distantes) ; git commit -a = --all (prépare tous les fichiers suivis modifiés) ; git stash push -a = --all (inclut même les fichiers .gitignore !). • [-p] : git add -p / restore -p / stash -p = --patch (choix interactif bloc par bloc) ; git log -p / stash show -p = --patch (affiche le diff complet) ; git fetch -p = --prune (purge les branches distantes supprimées) ; git cat-file -p = pretty-print (décompresse et affiche un objet .git/objects/). • [-s vs -S] : git status -s = --short (format compact 2 lettres) ; git ls-files -s = --stage (affiche les permissions 100644/100755 dans l'Index) ; git log -S \"mot\" = Pickaxe (cherche l'ajout/retrait de ce mot dans tout l'historique) ; git commit -S = signature cryptographique GPG/SSH. • [-d vs -D] : git branch -d = --delete (suppression sûre, refusée si non fusionnée) ; git branch -D = --delete --force (suppression forcée même non fusionnée !). • [-c vs -C] : git switch -c = --create (crée et bascule sur la branche) ; git -C /dossier <cmd> (majuscule avant la sous-commande) = exécute Git dans /dossier sans faire cd (et --git-dir=/chemin cible directement un dossier .git ou --bare). • [-b, -m, -n] : git init -b main = --initial-branch ; -m \"texte\" = --message ; -n = --max-count sur log/reflog (-n 5 = 5 entrées), --dry-run sur clean/add (simulation sans rien modifier), et --no-commit sur revert/cherry-pick !"
      }
    ],
    callout: {
      title: 'Repères vitaux dans le terminal Ubuntu avant chaque commande Git',
      body: "Regardez toujours la fin de votre invite de commande Linux (ex : ubuntu@vm:~/bootcamp-cicd/pulse-order$) : le symbole ~ (tilde) représente votre dossier personnel (/home/ubuntu). Avant de taper git init, vérifiez avec pwd et git status que vous n'êtes PAS déjà à l'intérieur d'un autre dépôt Git (on ne crée jamais un .git/ dans un sous-dossier d'un .git/ existant !)."
    }
  },
  {
    id: 'ch-config',
    collapsible: true,
    collapsibleSummary: '3 niveaux, tous les arguments & 9 valeurs par défaut',
    title: '4. Maîtriser git config de A à Z : Pourquoi les valeurs par défaut vous piègent, les 3 Niveaux & Tous les Arguments',
    paragraphs: [
      "Maintenant que toute la logique de Git est claire (branches, main, pull, rebase, remote), voyons pourquoi 90 % des blocages viennent du fait que les gens laissent Git avec ses valeurs d'usine par défaut (héritées de 2005) ! Par défaut, Git ne connaît pas votre identité (il refuse votre 1er commit), crée une branche nommée master au lieu de main, ouvre l'éditeur austère vim où les débutants restent coincés, et bloque git pull dès que deux branches divergent.",
      "Voici comment fonctionnent les 3 niveaux d'héritage de git config, tous ses drapeaux d'inspection/édition, et les 9 réglages par défaut à remplacer sur votre VM Ubuntu :"
    ],
    mermaidDiagram: `flowchart LR
  SYS["1. Niveau --system\n/etc/gitconfig\n(Tous les comptes de la VM)"] -->|"Écrasé par"| GLOB["2. Niveau --global\n~/.gitconfig\n(Votre compte Ubuntu : défaut perso)"]
  GLOB -->|"Écrasé par"| LOC["3. Niveau --local (défaut)\n.git/config\n(Ce projet uniquement : prioritaire !)"]`,
    mermaidCaption: 'Règle de priorité Git : le réglage le plus proche du projet (--local) gagne toujours sur --global, qui gagne sur --system.',
    comparisonTable: [
      {
        methode: '--system\n(/etc/gitconfig)',
        principe: 'S’applique à tous les utilisateurs Linux de la machine. Nécessite les droits administrateur sudo.',
        quand: 'Sur un serveur CI/Jenkins partagé ou un poste préconfiguré par le service informatique.'
      },
      {
        methode: '--global\n(~/.gitconfig)',
        principe: 'Enregistre le réglage dans le fichier caché ~/.gitconfig de votre dossier personnel Ubuntu.',
        quand: 'Le niveau que vous utilisez 95 % du temps : configure une bonne fois pour toutes vos préférences pour tous vos projets.'
      },
      {
        methode: '--local (par défaut)\n(.git/config)',
        principe: 'S’applique UNIQUEMENT au dépôt courant (priorité maximale, écrase --global). Si vous omettez --global, Git utilise --local !',
        quand: 'Exemple typique : garder votre email perso en --global, mais forcer user.email "prenom.nom@banque.fr" sur le dépôt de votre client.'
      },
      {
        methode: '--list (-l)\n--show-origin --show-scope',
        principe: 'Affiche toutes les clés actives, le niveau (global/local) ET le chemin exact du fichier qui définit chaque valeur.',
        quand: 'Réflexe N°1 de diagnostic quand Git n’utilise pas l’email, l’éditeur ou le proxy attendu.'
      },
      {
        methode: '--get <clé>\n--unset <clé>',
        principe: '--get lit la valeur effective d’une seule option (ex: user.email) ; --unset supprime proprement une clé entrée par erreur.',
        quand: 'Pour vérifier une valeur précise ou effacer une surcharge --local qui masquait votre réglage --global.'
      },
      {
        methode: '--edit (-e)',
        principe: 'Ouvre directement le fichier de configuration (.git/config ou ~/.gitconfig avec --global) dans votre éditeur texte.',
        quand: 'Pratique pour inspecter ou nettoyer d’un coup toute la configuration dans nano.'
      }
    ],
    rulesTable: [
      {
        regle: '1. user.name & user.email',
        risque: 'Défaut : vide ! Git bloque catégoriquement votre 1er commit avec « Author identity unknown — Please tell me who you are ».',
        bonnePratique: 'git config --global user.name "Prénom Nom" && git config --global user.email "vous@exemple.com"'
      },
      {
        regle: '2. init.defaultBranch',
        risque: 'Défaut historique : crée une branche "master" avec un avertissement jaune, faisant échouer tous vos git push -u origin main !',
        bonnePratique: 'git config --global init.defaultBranch main'
      },
      {
        regle: '3. core.editor',
        risque: 'Défaut sur beaucoup de systèmes : ouvre vi / vim lors d’un merge ! Les débutants ne savent pas taper Échap puis :wq pour sortir.',
        bonnePratique: 'git config --global core.editor "nano"'
      },
      {
        regle: '4. pull.rebase',
        risque: 'Défaut : non défini ! Dès que votre branche et origin divergent, git pull échoue avec le pavé jaune « Need to specify how to reconcile divergent branches ».',
        bonnePratique: 'git config --global pull.rebase false   # (fusion classique sûre ; ou true si votre équipe impose rebase)'
      },
      {
        regle: '5. push.autoSetupRemote',
        risque: 'Défaut : false ! À chaque nouvelle branche, git push échoue avec « fatal: The current branch has no upstream branch ».',
        bonnePratique: 'git config --global push.autoSetupRemote true   # (relie automatiquement la branche distante dès Git 2.37+)'
      },
      {
        regle: '6. fetch.prune',
        risque: 'Défaut : false ! Les branches supprimées sur le serveur restent affichées comme des branches fantômes dans git branch -a pendant des mois.',
        bonnePratique: 'git config --global fetch.prune true   # (nettoie automatiquement les références distantes supprimées)'
      },
      {
        regle: '7. core.autocrlf',
        risque: 'Défaut : false ! En équipe mixte Windows/Linux, des retours chariot Windows (\\r) peuvent polluer les scripts Bash et les faire planter.',
        bonnePratique: 'git config --global core.autocrlf input   # (sur Ubuntu/macOS ; mettre true sous Windows)'
      },
      {
        regle: '8. rerere.enabled',
        risque: 'Défaut : false ! Si vous rencontrez deux fois le même conflit (longue branche ou rebase), vous devez tout re-résoudre à la main.',
        bonnePratique: 'git config --global rerere.enabled true   # (Reuse Recorded Resolution : mémorise vos résolutions !)'
      },
      {
        regle: '9. credential.helper',
        risque: 'Défaut : vide (redemande votre Token HTTPS à chaque push). PIÈGE : "store" écrit votre Token EN CLAIR dans ~/.git-credentials !',
        bonnePratique: "git config --global credential.helper 'cache --timeout=3600'   # (garde en RAM 1h, zéro fichier en clair)"
      }
    ],
    codeLabel: 'Ce que génère réellement git config --global dans votre fichier ~/.gitconfig sur Ubuntu',
    codeExample: `# Inspecter toutes vos options actives + le fichier exact d'où vient chacune :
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
git config --local --unset user.email        # -> supprime la surcharge locale et revient au --global`
  },
  {
    id: 'ch-essential-args',
    title: '5. Décortiquer les Arguments Essentiels au Quotidien : add, commit, diff (.. vs ...), log (-S / -L), push, cherry-pick & bisect',
    paragraphs: [
      "Au-delà de rebase, stash et reflog, la différence entre un utilisateur qui subit Git et un ingénieur DevOps autonome réside dans une quinzaine d'arguments précis sur les commandes de tous les jours. Par exemple : savez-vous pourquoi « git diff main..feature » et « git diff main...feature » (2 points vs 3 points) affichent des résultats très différents sur une Pull Request ? Ou comment retrouver en 1 seconde quel commit d'il y a 8 mois a supprimé une fonction Python grâce à l'argument Pickaxe « git log -S » ?",
      "Ce chapitre de référence décortique le rôle exact de chaque drapeau important afin que vous ne tapiez plus jamais une option sans comprendre ce qu'elle ordonne au moteur Git :"
    ],
    comparisonTable: [
      {
        methode: 'git add -p vs -u vs -A\n(Préparation chirurgicale)',
        principe: '-p (--patch) découpe chaque fichier modifié en blocs interactifs (y=oui, n=non, s=diviser un bloc) ; -u (--update) prépare tous les fichiers déjà suivis modifiés/supprimés SANS jamais embarquer un fichier neuf non suivi ; -A ajoute absolument tout.',
        quand: '-p pour ne jamais glisser un print("DEBUG") dans votre commit ; -u pour valider rapidement vos modifs sans risquer d’ajouter un brouillon non suivi.'
      },
      {
        methode: 'git commit -v / --amend\n--no-edit / --fixup / --allow-empty',
        principe: '-v affiche le diff complet en bas de nano pendant la saisie du message ; --amend remplace le dernier commit local (--no-edit garde le message) ; --fixup=<sha> prépare une fusion auto ; --allow-empty crée un commit sans fichier modifié.',
        quand: '-v vous force à relire chaque ligne juste avant de sceller ; --allow-empty est très utilisé en DevOps pour relancer un pipeline CI/CD.'
      },
      {
        methode: 'git diff A..B (2 points)\nvs git diff A...B (3 points !)',
        principe: 'A..B compare brutalement l’état final de A et de B (inclut donc aussi ce que vos collègues ont ajouté sur main entre-temps !). A...B (3 points) compare l’ancêtre commun (merge-base) jusqu’à B : il isole UNIQUEMENT votre travail sur B !',
        quand: 'A...B (3 points) est le calcul exact affiché par l’onglet « Files changed » d’une Pull Request GitHub / Merge Request GitLab !'
      },
      {
        methode: 'git diff --staged (--cached)\n/ --stat / -w',
        principe: '--staged (synonyme historique : --cached) montre ce qui est dans le carton prêt à commiter ; --stat affiche un résumé par fichier (+lignes/-lignes) ; -w (--ignore-all-space) masque les simples changements d’indentation.',
        quand: '--staged avant chaque commit ; -w lors d’une revue de code où un collègue a réindenté un bloc Python.'
      },
      {
        methode: 'git log -p / -S "texte"\n/ -L début,fin:fichier',
        principe: '-p affiche le diff de chaque commit ; -S "mot" (Pickaxe) filtre UNIQUEMENT les commits où ce mot/fonction a été ajouté ou supprimé ; -L 10,30:src/app.py retrace toute l’évolution historique de ces lignes précises !',
        quand: 'Arme absolue d’audit et de débogage pour comprendre quand et pourquoi une variable, une route API ou un secret est apparu ou a disparu.'
      },
      {
        methode: 'git fetch -p / pull --ff-only\nvs pull --rebase --autostash',
        principe: 'fetch -p (--prune) télécharge origin/* sans toucher à vos fichiers et supprime les références distantes mortes ; pull --ff-only refuse tout merge implicite ; pull --rebase --autostash garde vos petits commits locaux en ligne droite.',
        quand: 'fetch -p pour observer avant d’agir ; pull --ff-only sur main ; pull --rebase --autostash sur une branche en cours.'
      },
      {
        methode: 'git push -u / --delete\n--force-with-lease / --tags',
        principe: '-u (--set-upstream) relie votre branche locale à origin ; --force-with-lease vérifie que votre origin/<branche> connu est à jour avant d’écraser (complété par --force-if-includes) ; --delete supprime une branche distante.',
        quand: 'Préférez pousser un tag précis (git push origin v1.2.0) plutôt que --tags si vous avez posé des tags d’essai locaux.'
      },
      {
        methode: 'git cherry-pick -x / -n\n& git bisect run (code 125)',
        principe: 'cherry-pick -x ajoute automatiquement « (cherry picked from commit <sha>) » dans le message pour la traçabilité d’audit (-n = sans commiter). bisect run teste un script (code 0 = sain, 1..127 = buggé, 125 = commit non compilable à sauter !).',
        quand: 'Toujours passer -x lors d’un hotfix reporté sur une branche de release afin que l’équipe sache d’où vient le correctif.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Que signifient les lettres mystérieuses [y,n,q,a,d,s,e,?] quand vous lancez git add -p ?',
        text: "La première fois qu'un débutant lance git add -p, Git affiche un bloc de code suivi de « Stage this hunk [y,n,q,a,d,s,e,?]? » et attend une lettre suivie d'Entrée : y (yes) = mettre CE bloc dans le carton ; n (no) = ignorer ce bloc pour ce commit (votre code reste intact dans le fichier !) ; s (split) = découper un gros bloc en plusieurs petits blocs plus fins ; e (edit) = choisir ligne par ligne dans nano ; q (quit) = arrêter ici en gardant les blocs déjà validés par y ; a / d = dire oui / non à tout le reste de ce fichier ; ? = afficher l'aide en direct."
      },
      {
        subtitle: 'Décoder chaque argument de git log --oneline --graph --decorate --all -n 10, git clean -fdx & git filter-repo',
        text: "• Dans git log --oneline --graph --decorate --all -n 10 : --oneline condense chaque commit sur 1 seule ligne (SHA court de 7 caractères + titre) ; --graph dessine les rails ASCII des branches/fusions (*, |\\, |/) à gauche ; --decorate affiche les badges (HEAD -> main, tag: v0.1.0, origin/main) ; --all montre TOUTES les branches du dépôt (et pas seulement celle où vous êtes) ; -n 10 (--max-count=10) s'arrête aux 10 plus récents. • Dans git clean -nd / -fd / -fdx : -n (--dry-run) simule sans rien effacer ; -f (--force) déverrouille la suppression réelle ; -d inclut les sous-dossiers non suivis ; -x supprime AUSSI les fichiers ignorés par .gitignore (comme .venv/ ou .env — redoutable !). • Dans git filter-repo --path .env --invert-paths --force : --path .env désigne le fichier cible, et --invert-paths INVERSE la sélection (« garde tout le projet SAUF .env » — sans --invert-paths, Git effacerait tout votre code pour ne garder que .env !), tandis que --force autorise l'exécution sur une copie non fraîchement clonée en miroir."
      }
    ],
    codeLabel: 'Commandes d’enquête et de précision dignes d’un Tech Lead sur Ubuntu',
    codeExample: `# 1. Comprendre la différence entre 2 points (..) et 3 points (...) avant d'ouvrir une Pull Request :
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
# git commit --allow-empty -m "chore(ci): relance vérification pipeline nocturne"`
  },
  {
    id: 'ch5',
    title: '6. Fichier .gitignore, HEAD détaché, Commits conventionnels et Tags',
    paragraphs: [
      "Quatre notions pratiques reviennent tous les jours dès votre première semaine en entreprise :"
    ],
    subTopics: [
      {
        subtitle: 'Le fichier .gitignore (et le piège du fichier .env déjà commité !)',
        text: "On ne met jamais dans Git les mots de passe (.env), les environnements virtuels Python (.venv/, __pycache__/) ni les fichiers temporaires (*.log). On liste leurs noms dans un fichier .gitignore. ATTENTION AU PIÈGE N°1 : si vous avez déjà commité .env par erreur avant de créer .gitignore, Git continuera quand même à le suivre ! Pour dire à Git « oublie ce fichier du dépôt mais laisse-le sur mon disque dur », il faut exécuter : git rm --cached .env puis faire un commit (pratiqué à l'Étape 8 du TP Ubuntu !)."
      },
      {
        subtitle: "L'état « HEAD détaché » (Detached HEAD)",
        text: "Dans Git, HEAD est simplement la flèche « Vous êtes ici ». Normalement, HEAD pointe sur une branche (ex. main). Si vous inspectez une vieille sauvegarde précise avec git checkout <numero-sha>, la flèche se pose directement sur cette ancienne photo hors de toute branche : c'est le mode HEAD détaché. Rien de grave ! Pour revenir au présent : git switch main. Pour garder des essais faits à cet endroit : git switch -c nouvelle-branche."
      },
      {
        subtitle: 'Les Commits conventionnels (feat:, fix:, docs:, chore:)',
        text: "Écrire « modifs » ou « truc » comme message de commit rend l'historique inutilisable. En DevOps, on commence ses messages par un mot-clé clair : feat: (nouvelle fonctionnalité), fix: (correction de bug), docs: (documentation), chore: (maintenance). Les outils CI/CD lisent ces préfixes pour générer automatiquement les notes de version !"
      },
      {
        subtitle: 'Les Tags de version (v1.0.0, v1.1.0)',
        text: "Un commit a un nom cryptique comme 8cc394e. Quand une version est prête à être livrée aux utilisateurs, on colle dessus une étiquette humaine permanente avec git tag -a v1.0.0 -m \"Première version\" puis git push origin --tags. Souvent, pousser un tag déclenche automatiquement la mise en production !"
      }
    ]
  },
  {
    id: 'ch3',
    title: '7. Branches, Pull Requests (PR) et travail en équipe DevOps',
    paragraphs: [
      "Imaginez que la branche principale, appelée « main », soit la vitrine officielle d'une boulangerie : tout ce qui y est posé est vendu immédiatement aux clients. Si vous inventez une nouvelle recette de croissant, vous n'allez pas faire vos essais directement dans la vitrine devant les clients !",
      "Dans Git, vous créez une branche (git switch -c feature/paiement-carte). En un centième de seconde, Git crée une ligne temporelle parallèle identique à main. Vous pouvez y faire autant d'essais et de commits que nécessaire sans jamais risquer de casser main.",
      "Dans une vraie équipe DevOps, personne n'envoie son code directement sur main (la branche est verrouillée). On pousse d'abord sa branche sur le serveur (git push -u origin feature/paiement-carte), puis on ouvre une Pull Request (sur GitHub) ou Merge Request (sur GitLab) : c'est une salle d'attente officielle où les robots de tests automatiques vérifient votre code et où un collègue le relit avant d'autoriser la fusion dans main."
    ],
    mermaidDiagram: `gitGraph
  commit id: "init"
  commit id: "v0.1"
  branch feature/promo
  checkout feature/promo
  commit id: "code-promo"
  commit id: "tests-ok"
  checkout main
  merge feature/promo id: "PR-merge" tag: "v0.2.0"`,
    mermaidCaption: 'Cycle quotidien : création d’une branche isolée, commits, Pull Request, puis fusion dans main.',
  },
  {
    id: 'ch4',
    title: '8. Fusionner & Réécrire l’Historique : git merge vs git rebase (Mécanique Interne & Tous leurs Arguments)',
    paragraphs: [
      "Pendant que vous développiez votre fonctionnalité sur une branche isolée pendant deux jours, vos collègues ont fusionné des correctifs dans main : les deux pistes ont divergé. Beaucoup de cours résument git merge et git rebase en une phrase floue, alors que comprendre leur mécanique réelle sur les objets .git/objects/ et maîtriser leurs arguments change radicalement votre aisance au quotidien.",
      "La différence fondamentale tient au sort réservé à vos numéros de commits (empreintes SHA) : git merge ne modifie JAMAIS aucun commit existant (il ajoute simplement un nouveau « commit carrefour » possédant deux parents, préservant la chronologie exacte). À l'inverse, git rebase détache vos commits personnels un par un, avance votre branche tout au bout du dernier main, puis RECRÉE de tout nouveaux commits (C1 devient C1', C2 devient C2' avec de nouvelles empreintes SHA !) en rejouant vos modifications une à une.",
      "C'est précisément cette recréation de SHA qui explique à la fois la puissance de git rebase (historique 100 % linéaire, nettoyage de vos brouillons avant Pull Request grâce au mode interactif -i) et sa Règle d'Or absolue : on ne lance JAMAIS git rebase sur une branche publique partagée (main ou branche où deux personnes poussent), sous peine de forcer toute l'équipe à réconcilier d'anciens SHA avec des SHA réécrits."
    ],
    mermaidDiagram: `flowchart LR
  subgraph MERGE["Option A : git merge --no-ff (Conserve les vrais SHA)"]
    M1["main : M1"] --> M2["M2"] --> MM["Commit de Fusion M3\n(2 parents : M2 + F2)"]
    M1 --> F1["feature : F1 (SHA intact)"] --> F2["F2 (SHA intact)"] --> MM
  end
  subgraph REBASE["Option B : git rebase main (Recrée C' avec nouveaux SHA !)"]
    R1["main : M1"] --> R2["M2 (Nouveau socle)"] --> RF1["F1' (Nouveau SHA !)"] --> RF2["F2' (Nouveau SHA !)"]
  end`,
    mermaidCaption: 'Mécanique réelle sous le capot : merge relie les lignées existantes par un commit à 2 parents, tandis que rebase fabrique de nouveaux commits F1’ et F2’ au sommet de M2.',
    comparisonTable: [
      {
        methode: 'git merge --ff-only <branche>\n(Fast-Forward strict)',
        principe: 'Avance simplement l’étiquette de la branche en ligne droite SANS créer de commit de fusion — et échoue proprement si les branches ont divergé.',
        quand: 'Idéal avec git pull --ff-only pour mettre à jour main localement sans jamais créer de commit de merge parasite par surprise.'
      },
      {
        methode: 'git merge --no-ff <branche>\n(Fusion explicite à 2 parents)',
        principe: 'Force la création d’un commit de fusion même si un Fast-Forward était possible, conservant visible l’arc de la branche fonctionnalité.',
        quand: 'Pour intégrer une fonctionnalité complète dans main en gardant la trace groupée de la branche et pouvoir l’annuler d’un bloc.'
      },
      {
        methode: 'git merge --squash <branche>\n(Condensation Trunk-Based)',
        principe: 'Rassemble les changements de tous les petits commits de la branche dans la Zone de préparation (Staging) pour n’en faire qu’UN SEUL commit propre (sans lien de parenté merge).',
        quand: 'Standard des Pull Requests (« Squash and merge ») : transforme 8 brouillons « wip / typo / fix » en 1 seul commit atomique sur main.'
      },
      {
        methode: 'git merge -X ours / -X theirs\n& git merge --abort',
        principe: '-X ours (ou -X theirs) fusionne normalement mais tranche automatiquement les lignes en conflit en faveur d’un côté ; --abort annule tout et remet l’établi à zéro.',
        quand: '--abort est votre siège éjectable dès qu’une fusion tourne mal ; -X est réservé aux fichiers générés dont on connaît la version gagnante.'
      },
      {
        methode: 'git rebase <base>\n& --autostash',
        principe: 'Rejoue vos commits personnels un par un au sommet de <base> (ex: main). Avec --autostash, Git range automatiquement vos fichiers modifiés non commités avant le rebase et les remet après !',
        quand: 'Sur VOTRE branche personnelle pour récupérer les dernières avancées de main et vérifier que votre code compile dessus avant d’ouvrir la PR.'
      },
      {
        methode: 'git rebase -i HEAD~N\n(--interactive & --autosquash)',
        principe: 'Ouvre un éditeur listant vos N derniers commits locaux pour les réordonner, renommer (reword), fusionner (squash/fixup), supprimer (drop) ou tester chacun (exec pytest).',
        quand: 'Juste avant de partager votre branche en revue de code : vous nettoyez votre historique personnel pour ne présenter que 2 ou 3 commits limpides.'
      },
      {
        methode: 'git rebase --onto <cible>\n<ancienne-base> <branche>',
        principe: 'Transplante chirurgicalement une sous-branche : prend uniquement les commits après <ancienne-base> jusqu’à <branche> et les greffe directement sur <cible>.',
        quand: 'Vous aviez créé feature-B à partir de feature-A (pas encore prête), et le Tech Lead vous demande de livrer feature-B tout de suite sur main !'
      },
      {
        methode: 'git rebase --continue\n/ --skip / --abort',
        principe: 'Lors d’un conflit pendant le rejeu du commit k/N : --continue reprend après votre git add ; --skip saute un commit devenu vide ; --abort annule tout et restaure ORIG_HEAD.',
        quand: 'À noter : pendant un rebase, on résout le fichier puis on tape git add <fichier> + git rebase --continue (PAS git commit !).'
      }
    ],
    subTopics: [
      {
        subtitle: 'Les 6 verbes du Rebase Interactif (git rebase -i HEAD~4) expliqués simplement',
        text: "Quand nano s'ouvre sur vos 4 derniers commits (du plus ancien en haut au plus récent en bas), chaque ligne commence par le mot « pick » : (1) pick (p) garde le commit tel quel ; (2) reword (r) garde le code mais ouvre l'éditeur pour corriger le message ; (3) edit (e) met le rebase en pause sur ce commit pour modifier/découper un fichier ; (4) squash (s) fusionne ce commit DANS celui juste au-dessus et concatène leurs deux messages ; (5) fixup (f) fusionne ce commit dans celui du dessus en JETANT son message de brouillon (le plus utilisé !) ; (6) drop (d) supprime purement et simplement un commit raté ; (7) exec <cmd> exécute une commande (ex: exec pytest -q) après chaque commit pour garantir qu'aucune étape intermédiaire ne casse la CI !"
      },
      {
        subtitle: 'PIÈGE SUBTIL en cas de conflit pendant un git rebase : inversion de HEAD (« ours ») et « theirs » !',
        text: "Lors d'un git merge classique sur votre branche, HEAD (« ours ») représente VOTRE branche et « theirs » représente main. Mais lors d'un git rebase main, Git se place D'ABORD sur main, puis ré-applique vos commits un par un par-dessus ! Conséquence : pendant un conflit de rebase, <<<<<<< HEAD (« ours ») est le code de MAIN, et >>>>>>> (« theirs ») est VOTRE commit en train d'être rejoué ! Relisez toujours le nom affiché à côté des chevrons plutôt que de lancer --ours / --theirs à l'aveugle."
      }
    ],
    codeLabel: 'Pratique complète : Rebase interactif (-i), Fixup automatique (--autosquash) & Transplantation (--onto)',
    codeExample: `# 1. Vous êtes sur votre branche perso et avez fait un petit correctif pour réparer le commit a4f92c1 :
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
git rebase --onto main feature/parent-lent feature/sous-tache`
  },
  {
    id: 'ch-stash-reflog',
    title: '9. Sous la Loupe : git stash, git reset (--soft / --mixed / --hard), git restore, git revert & git reflog (Tous leurs Arguments)',
    paragraphs: [
      "Trois familles de commandes sauvent quotidiennement les ingénieurs DevOps mais restent mal comprises parce qu'on les apprend sans leurs arguments : git stash (mettre un chantier en pause), le trio d'annulation git reset / git restore / git revert, et la boîte noire git reflog.",
      "Sous le capot, git stash n'est ni une branche ni un fichier temporaire fragile : quand vous lancez git stash push, Git fabrique en réalité 2 (ou 3 avec -u) vrais objets Commit hors-branche pointés par .git/refs/stash (un commit pour votre Index, un commit pour votre Dossier de travail, et un 3e parent optionnel pour vos fichiers non suivis) et empile chaque sauvegarde dans une pile LIFO (stash@{0}, stash@{1}...) ! Mais son piège d'usine N°1 est qu'un simple « git stash » sans argument IGNORE totalement vos nouveaux fichiers non suivis (Untracked) : d'où l'importance vitale du drapeau -u (--include-untracked).",
      "De même, la confusion autour de git reset disparaît instantanément dès qu'on observe sur quelles zones parmi les 3 arbres locaux (1. HEAD, 2. Index / Staging, 3. Dossier de travail) agissent ses trois modes --soft, --mixed (le mode par défaut !) et --hard — tandis que git reflog enregistre localement dans .git/logs/HEAD chaque déplacement de pointeur pendant 90 jours."
    ],
    mermaidDiagram: `flowchart TD
  subgraph RESET["Que déplace réellement git reset <cible> sur vos 3 zones locales ?"]
    SOFT["git reset --soft HEAD~1\n1. Recule HEAD uniquement\n-> Index (Carton) : CONSERVÉ\n-> Établi (Fichiers) : CONSERVÉ"]
    MIX["git reset --mixed HEAD~1 (Défaut)\n1. Recule HEAD + 2. Vide le Carton\n-> Établi (Fichiers) : CONSERVÉ intact !"]
    HARD["git reset --hard HEAD~1\n1. Recule HEAD + 2. Vide le Carton\n+ 3. ÉCRASE les fichiers suivis sur l'établi !"]
  end
  HARD -->|"Sauvetage pendant 90 jours\n(.git/logs/HEAD)"| REFLOG["git reflog\nRepérer HEAD@{1} ou SHA\n-> git reset --hard <SHA>"]`,
    mermaidCaption: 'Impact exact des 3 modes de git reset sur les zones Git, et filet de sécurité local assuré par .git/logs/HEAD (git reflog).',
    comparisonTable: [
      {
        methode: 'git stash push -m "..."\navec -u / -a / -p / --keep-index',
        principe: 'Sans option : ne range QUE les fichiers déjà suivis ! -u (--include-untracked) inclut vos fichiers neufs ; -a (--all) inclut même les fichiers ignorés (.gitignore) ; -p choisit bloc par bloc ; --keep-index garde le Staging en place.',
        quand: 'Toujours préférer git stash push -u -m "raison claire" pour ne jamais laisser traîner un fichier neuf sur la mauvaise branche.'
      },
      {
        methode: 'git stash list\n& git stash show -p stash@{N}',
        principe: 'list affiche tous vos tiroirs empilés (stash@{0} = le plus récent) ; show -p (patch) affiche le diff exact ligne par ligne contenu dans un tiroir AVANT de le rouvrir.',
        quand: 'Quand vous retrouvez 4 vieux stashs du mois dernier et voulez vérifier ce que contient stash@{2} sans toucher à vos fichiers.'
      },
      {
        methode: 'git stash apply vs pop\nvs git stash branch <nom>',
        principe: 'apply ré-applique le tiroir en GARDANT une copie de secours dans la pile ; pop ré-applique ET supprime le tiroir (sauf s’il y a conflit) ; branch crée une nouvelle branche à partir du commit exact où le stash avait été pris !',
        quand: 'Utilisez apply si vous craignez un conflit, pop pour un aller-retour rapide, et stash branch si main a trop divergé depuis.'
      },
      {
        methode: 'git stash drop stash@{N}\n& git stash clear',
        principe: 'drop supprime un seul tiroir précis de la pile ; clear détruit DÉFINITIVEMENT tous les tiroirs d’un coup.',
        quand: 'Nettoyez un par un avec drop après vérification avec show -p ; évitez clear qui vide toute la pile sans confirmation.'
      },
      {
        methode: 'git reset --soft / --mixed\n/ --hard <cible>',
        principe: '--soft défait le commit mais garde tout prêt dans git diff --staged ; --mixed (défaut) défait commit + git add mais garde votre code dans l’éditeur ; --hard écrase aussi vos fichiers suivis.',
        quand: '--soft pour regrouper 3 petits commits locaux en 1 seul ; --mixed pour refaire son découpage git add ; --hard uniquement pour s’aligner sur origin/main.'
      },
      {
        methode: 'git restore <fichier>\n--staged / --source=<sha> / -p',
        principe: 'Remplace de façon chirurgicale l’ancien checkout sur un fichier : sans flag = annule les modifs de l’éditeur ; --staged = sort du carton (annule git add) ; --source=v0.1.0 = récupère la version d’un ancien commit précis !',
        quand: 'Idéal pour restaurer un seul fichier tel qu’il était hier (git restore --source=HEAD~3 src/config.py) sans toucher au reste du projet.'
      },
      {
        methode: 'git revert <sha>\n--no-edit / -n / -m 1',
        principe: 'Crée un NOUVEAU commit qui applique le patch exactement inverse de <sha>. -n (--no-commit) cumule plusieurs reverts en un seul commit ; -m 1 est OBLIGATOIRE pour annuler un commit de fusion (désigne main comme parent n°1).',
        quand: 'LA SEULE méthode autorisée pour annuler un commit déjà poussé sur main ou une branche partagée.'
      },
      {
        methode: 'git reflog [show <ref>]\nHEAD@{N} / main@{yesterday}',
        principe: 'Lit le journal chronologique local (.git/logs/) de TOUS les déplacements de HEAD ou d’une branche (commit, reset, rebase, amend, checkout), avec sélecteurs par indice (@{2}) ou par date (@{1.hour.ago}).',
        quand: 'Pour ressusciter instantanément un commit écrasé par reset --hard, un rebase raté ou une branche supprimée par git branch -D.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Les 3 vérités techniques indispensables sur git reflog (Ce qu’il sauve et ses limites réelles)',
        text: "(1) STRICTEMENT LOCAL : .git/logs/ vit uniquement sur le disque dur de VOTRE machine Ubuntu — un git push ou git clone n'envoie JAMAIS votre reflog sur GitHub ou Gitea (chaque développeur possède sa propre boîte noire). (2) RÉTENTION DE 90 / 30 JOURS : Git conserve par défaut les entrées accessibles pendant 90 jours (gc.reflogExpire=90.days) et les commits devenus orphelins après un reset --hard ou rebase pendant 30 jours (gc.reflogExpireUnreachable=30.days) avant que git gc ne les purge. (3) FRONTIÈRE ABSOLUE : reflog ne connaît que ce qui a été enregistré dans .git/objects/ (commits). Un fichier modifié dans nano qui n'a jamais reçu ni git add ni git commit n'apparaîtra jamais dans reflog !"
      },
      {
        subtitle: 'Astuce Pro : tester votre commit proprement avec git stash push --keep-index',
        text: "Vous avez modifié 5 fichiers, vous n'en avez préparé que 2 avec git add pour un commit propre, et vous lancez pytest : problème, pytest teste tout votre dossier de travail (les 5 fichiers mélangés) ! En tapant git stash push --keep-index -u, Git range temporairement les 3 fichiers non préparés et ne laisse sur disque QUE le contenu exact de votre futur commit : lancez pytest, commitez en toute certitude, puis récupérez le reste avec git stash pop !"
      }
    ],
    codeLabel: 'Usage avancé en situation réelle : Stash (-u / show -p / branch), Reset (--soft/--mixed) & Sélecteurs Reflog',
    codeExample: `# 1. Mettre de côté TOUT son chantier (y compris nouveaux fichiers -u) avec une étiquette lisible :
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

# 5. Exploiter toute la puissance de git reflog (par indice, par branche ou par date/heure !) :
git reflog -n 10                            # Journal de HEAD : HEAD@{0}, HEAD@{1}, HEAD@{2}...
git reflog show origin/main -n 5            # Voir où pointait origin/main AVANT le force-push d'un collègue !
git diff HEAD@{30.minutes.ago}..HEAD        # Qu'ai-je changé dans mon dépôt depuis 30 minutes ?
# Ressusciter une branche supprimée par erreur ou revenir avant un rebase raté :
# git branch feature/sauvee HEAD@{4}
# git reset --hard main@{10.minutes.ago}`
  },
  {
    id: 'ch6',
    title: '10. Se connecter à GitHub / GitLab : Clé SSH vs Secret Généré (Token HTTPS / PAT)',
    paragraphs: [
      "Depuis 2021, GitHub et GitLab refusent catégoriquement votre mot de passe de compte lorsque vous faites un git push dans le terminal (message d'erreur : « Support for password authentication was removed »). Pour relier votre VM Ubuntu en toute sécurité, Git propose deux méthodes officielles :"
    ],
    comparisonTable: [
      {
        methode: 'Méthode 1 : Clé SSH (Ed25519)\ngit@github.com:user/repo.git',
        principe: "Un duo cadenas/clé : vous déposez votre clé publique (id_ed25519.pub) dans GitHub, et gardez votre clé privée secrète sur votre VM Ubuntu (chmod 600). Passe par le port 22.",
        quand: 'Choix recommandé au quotidien pour un développeur : une fois configurée, vous ne tapez plus jamais aucun mot de passe ni token.'
      },
      {
        methode: 'Méthode 2 : HTTPS + Token (PAT)\nhttps://github.com/user/repo.git',
        principe: "Vous générez dans GitHub un secret temporaire (Personal Access Token, ex : github_pat_...) limité au strict dépôt voulu avec date d'expiration. Passe par le port HTTPS 443.",
        quand: "Indispensable sur un réseau d'entreprise ou d'école qui bloque le port SSH 22, ou pour un accès temporaire/restreint."
      }
    ],
    callout: {
      title: 'Astuce : passer d’HTTPS à SSH (ou l’inverse) sans tout recloner',
      body: "Si vous avez cloné en HTTPS mais souhaitez passer en SSH (ou vice-versa), il suffit d'exécuter : git remote set-url origin git@github.com:pseudo/repo.git (ou https://github.com/pseudo/repo.git), puis de vérifier avec git remote -v."
    },
    codeLabel: 'Générer une clé SSH Ed25519 sur Ubuntu : explication de chaque argument (-t, -C, -f, -N, chmod 600, ssh-agent -s)',
    codeExample: `# 1. Générer la paire de clés SSH :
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
cat ~/.ssh/id_ed25519.pub`
  },
  {
    id: 'ch7',
    title: '11. Scénario 100 % Entreprise : Un Seul Dépôt Partagé, git clone, Pull Request & Approbation',
    paragraphs: [
      "Dans 100 % des vraies équipes (et dans notre exercice collectif en classe), il n'existe qu'UN SEUL dépôt GitHub partagé appartenant à l'entreprise (ou au formateur / Tech Lead). Aucun développeur ne fait « git init » de son côté : le Tech Lead crée le dépôt, ajoute les développeurs comme Collaborateurs (Settings -> Collaborators) et verrouille la branche main (Branch Protection Rules).",
      "Chaque développeur commence donc par un « git clone » de ce dépôt unique sur sa VM Ubuntu, crée SA propre branche (ex : feature/prenom-vip), pousse sa branche, puis ouvre une Pull Request (PR) vers main. Personne ne peut fusionner sans qu'un collègue ou le Tech Lead relise le code et clique sur « Approve »."
    ],
    mermaidDiagram: `sequenceDiagram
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
  Dev2->>GH: 6. git switch main && git pull origin main (reçoit le code de Dev A !)`,
    mermaidCaption: 'Vrai travail d’équipe sur un dépôt unique : 1 repo partagé, chacun clone, pousse sa branche, fait approuver sa PR, puis tout le monde fait git pull.',
    comparisonTable: [
      {
        methode: '1. Comment (Commentaire simple)',
        principe: 'Le Reviewer pose une question ou suggère une petite amélioration sans bloquer la fusion.',
        quand: 'Pour clarifier un choix technique ou discuter d’un détail mineur.'
      },
      {
        methode: '2. Request Changes (Demande de corrections)',
        principe: 'Le Reviewer bloque explicitement le bouton Merge tant que le problème signalé (bug, faille, test manquant) n’est pas corrigé.',
        quand: 'Le développeur ajoute un nouveau commit sur la MÊME branche (git push) : la PR se met à jour toute seule !'
      },
      {
        methode: '3. Approve (Approbation)',
        principe: 'Le Reviewer valide officiellement la qualité du code (badge vert « Approved ») et débloque la fusion dans main.',
        quand: 'Une fois que la CI est verte ET que le nombre requis d’approbations (souvent 1 ou 2) est atteint.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Rôle 1 — Ce que fait le Chef de Projet / Formateur (une seule fois sur GitHub)',
        text: "ATTENTION : Par défaut sur GitHub, AUCUNE branche main n'est protégée automatiquement (même sur un dépôt Public !). 1) Crée UN dépôt partagé (ex : pulse-order-team) en visibilité PUBLIC : sur un compte GitHub Gratuit (Free), seul un dépôt Public débloque le menu de protection (sur un dépôt Privé gratuit, le menu est grisé/payant), mais vous devez quand même activer la règle à la main à l'étape 3 !  2) Ajoute l'équipe dans Settings -> Collaborators -> Add people (rôle Write) ; chaque élève accepte l'invitation reçue par mail ou cloche GitHub.  3) Active manuellement la protection via Settings -> Rules -> Rulesets -> New branch ruleset (cible : Default branch, Enforcement : Active, cocher « Require a pull request before merging » + « Required approvals : 1 ») OU via l'ancien menu Settings -> Branches -> Add classic branch protection rule (pattern : main)."
      },
      {
        subtitle: 'Rôle 2 — Ce que fait chaque Développeur pour proposer son code (Pull Request)',
        text: "Le développeur fait git clone <url> (jamais git init), crée sa branche (git switch -c feature/prenom), commite et pousse (git push -u origin feature/prenom). Sur GitHub, il clique sur « Compare & pull request », vérifie que « base: main <- compare: feature/prenom », choisit le Chef de Projet dans « Reviewers » à droite, puis clique sur « Create pull request »."
      },
      {
        subtitle: 'Rôle 3 — Comment le Chef de Projet demande une correction puis approuve',
        text: "Dans la PR, le Chef de Projet ouvre l'onglet « Files changed », clique sur le « + » bleu d'une ligne pour commenter -> « Start a review » -> « Finish your review » -> « Request changes ». Le développeur corrige sur sa VM Ubuntu et fait simplement git add / git commit / git push sur la MÊME branche (on ne recrée JAMAIS une 2e PR !). Le Chef de Projet revient dans « Files changed » -> « Review changes » -> « Approve » -> puis onglet « Conversation » -> « Squash and merge » -> « Delete branch »."
      },
      {
        subtitle: 'Distinction essentielle : Commandes git (universelles) vs gh (GitHub CLI) vs glab / tea (et hg !)',
        text: "Sur Internet ou dans la documentation, vous croiserez souvent deux préfixes de commandes : « git ... » et « gh ... ». Ne les confondez jamais ! (1) git (créé par Linus Torvalds) est le moteur universel de contrôle de version : git clone, git switch, git add, git commit, git merge, git push fonctionnent PARTOUT (en local hors-ligne, sur un serveur git --bare, sur Gitea, GitLab, Bitbucket ou GitHub). En revanche, Git ne connaît ni les Pull Requests ni les pipelines CI ! (2) gh (GitHub CLI) est un logiciel séparé (non installé avec git) qui appelle l'API web de GitHub.com depuis le terminal (gh auth login, gh pr create, gh pr merge, gh run list) pour remplacer les clics dans le navigateur — il ne fonctionne QUE sur GitHub ! Sur GitLab, son équivalent s'appelle glab (glab mr create) ; sur Gitea, il s'appelle tea (tea pr create). Enfin, ne confondez pas gh avec hg (symbole chimique du mercure = Mercurial, un ancien gestionnaire de versions concurrent de Git)."
      }
    ],
    codeLabel: 'Comparatif concret : commandes git (universelles) vs gh (client API spécifique à GitHub.com)',
    codeExample: `# ==============================================================================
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
# gh pr merge --squash --delete-branch             # --squash : condense en 1 commit sur main ; --delete-branch : nettoie la branche`,
    callout: {
      title: 'Oups ! J’ai commité directement sur main et GitHub refuse mon push (protected branch hook declined)',
      body: "Pas de panique, ça arrive à tout le monde ! Sauvez votre commit sur une nouvelle branche avant d'ouvrir votre PR : (1) git switch -c feature/prenom-fix  (2) git push -u origin feature/prenom-fix  (3) Remettez votre main locale alignée sur le serveur : git switch main && git reset --hard origin/main."
    }
  },
  {
    id: 'ch11-branching',
    title: '12. Stratégies de Branches en Entreprise : Trunk-Based Development vs GitFlow vs GitHub Flow & Feature Flags',
    paragraphs: [
      "Savoir créer une branche avec git switch -c ne suffit pas en entreprise : encore faut-il décider COMBIEN de temps cette branche a le droit de vivre avant d'être fusionnée dans main. Lorsqu'une équipe laisse 6 développeurs coder chacun dans leur coin pendant trois semaines sur de longues branches isolées, elle fabrique une bombe à retardement appelée le « Merge Hell » (l'enfer de la fusion) : le vendredi de la livraison, des centaines de fichiers ont divergé, des conflits sémantiques invisibles cassent la logique métier de PulseOrder, et personne ne peut relire sérieusement une Pull Request de 3 500 lignes.",
      "Historiquement, trois grandes stratégies s'affrontent selon la nature du logiciel livré : GitFlow (conçu en 2010 pour les logiciels en boîte livrés tous les trimestres avec branches develop, release/* et hotfix/*), GitHub Flow (une seule branche main toujours déployable + branches courtes fusionnées par Pull Request), et le Trunk-Based Development (TBD), plébiscité par les études DORA, où toute l'équipe intègre son code dans le tronc commun main au moins une fois par jour via des branches de moins de 24 heures (< 200 lignes).",
      "Mais comment fusionner du code sur main tous les jours si une fonctionnalité métier complexe (par exemple un nouveau moteur de frais de port dynamiques dans PulseOrder) demande 8 jours de développement ? La réponse tient en un patron d'architecture fondamental : découpler le Déploiement technique (livrer le binaire en production) de la Mise en Service métier (Release commerciale) grâce aux Feature Flags (interrupteurs de fonctionnalités). Le nouveau code est fusionné, testé et déployé chaque jour en production, mais reste inactif derrière un drapeau booléen (FEATURE_DYNAMIC_SHIPPING=false) jusqu'au jour exact où le métier décide de l'ouvrir !"
    ],
    callout: {
      title: 'Déploiement != Release : le secret des équipes qui livrent 10 fois par jour sans stress',
      body: "Un Déploiement est un acte purement technique (poser la nouvelle image de PulseOrder en production, avec zéro changement visible si le Feature Flag est à false). Une Release est une décision métier (activer le Feature Flag pour 10 % puis 100 % des clients). En séparant les deux, vous supprimez à la fois les longues branches conflictuelles ET les nuits blanches de mise en production."
    },
    mermaidDiagram: `flowchart LR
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
  end`,
    mermaidCaption: 'Comparaison entre une branche longue génératrice de Merge Hell et l’intégration quotidienne Trunk-Based protégée par Feature Flag.',
    comparisonTable: [
      {
        methode: 'GitFlow\n(main + develop + release/*)',
        principe: 'Double tronc permanent (main et develop) entouré de branches feature/*, release/* et hotfix/* durant parfois plusieurs semaines.',
        quand: 'Logiciels embarqués, progiciels installés chez le client ou applications mobiles devant maintenir simultanément v1.4, v1.5 et v2.0.'
      },
      {
        methode: 'GitHub Flow\n(main + PR courtes)',
        principe: 'Une seule branche de référence main toujours prête pour la production ; chaque changement passe par une branche courte et une Pull Request.',
        quand: 'Excellent point de départ pour les équipes web et API souhaitant un flux simple, lisible et protégé par revue de code.'
      },
      {
        methode: 'Trunk-Based Development\n(Branches < 24h sur main)',
        principe: 'Tous les développeurs fusionnent sur main au moins une fois par jour par petits lots atomiques (< 200 lignes), validés en < 5 min par la CI.',
        quand: 'Standard haute performance (élite DORA) pour les APIs et microservices en Intégration et Livraison Continues.'
      },
      {
        methode: 'Feature Flags\n(Interrupteurs dynamiques)',
        principe: 'Condition if is_enabled("dynamic_shipping"): évaluée au runtime via variable d’environnement ou service de configuration sans recompiler.',
        quand: 'Indispensable en Trunk-Based pour livrer du code inachevé en toute sécurité, tester en interne et couper une fonction en 1 seconde (Kill Switch).'
      }
    ],
    misconceptionsTable: [
      {
        croyance: '« Trunk-Based Development veut dire pousser directement sur main sans revue ni test ! »',
        realite: 'En entreprise, Trunk-Based utilise des branches ultra-courtes (quelques heures, < 200 lignes) qui passent par une Pull Request rapide et l’intégralité du portail CI automatique avant un Squash & Merge dans main protégé.',
        reflexe: 'Gardez main verrouillée (Branch Protection), mais exigez des PR petites fusionnées en moins de 24 heures.'
      },
      {
        croyance: '« Tant que git merge n’affiche pas CONFLICT, ma branche de 3 semaines s’intègre sans bug »',
        realite: 'Git ne détecte que les collisions textuelles sur la même ligne ! Si un collègue a changé l’unité de tax_rate (0.20 -> 20.0) dans config.py pendant que votre vieille branche multiplie encore par 0.20 dans pricing.py, git merge réussit à 100 % mais la facturation explose (conflit sémantique).',
        reflexe: 'Fusionnez quotidiennement avec main pour que la suite Pytest détecte tout conflit sémantique dans l’heure.'
      },
      {
        croyance: '« Les Feature Flags peuvent rester éternellement dans le code Python une fois la fonction lancée »',
        realite: 'Accumuler 80 vieux if FEATURE_X: jamais nettoyés multiplie exponentiellement les chemins d’exécution à tester (dette technique mortelle : célèbre panne Knight Capital causée par un ancien flag réutilisé !).',
        reflexe: 'Associez chaque Feature Flag temporaire à une date d’expiration : dès que la fonction est stable à 100 % depuis 2 semaines, supprimez le if dans une PR dédiée.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Hygiène d’un Feature Flag dans PulseOrder : Valeur par défaut sûre (Fail-Safe OFF) & Kill Switch',
        text: "Un bon Feature Flag applicatif est toujours désactivé par défaut (os.getenv('FEATURE_VIP_TIER2', 'false').lower() == 'true') afin qu'un oubli de configuration n'expose jamais un chantier inachevé. En cas d'anomalie métier détectée en production, il agit aussi comme un disjoncteur d'urgence (Kill Switch) : repasser le flag à false désactive la nouveauté instantanément sans même revenir sur un commit Git."
      }
    ],
    codeLabel: 'Cycle Trunk-Based (< 24h) + Vérification d’un Feature Flag Python dans PulseOrder',
    codeExample: `# 1. Créer une branche courte ciblée (< 24h) à partir d'un main frais :
git switch main && git pull origin main
git switch -c feat/flag-vip-tier2

# 2. Vérifier en ligne de commande Python le comportement OFF (défaut sûr) puis ON du Feature Flag :
FEATURE_VIP_TIER2=false python3 -c "import os; flag = os.getenv('FEATURE_VIP_TIER2', 'false').lower() == 'true'; print('Remise VIP Tier-2 active :', flag)"
FEATURE_VIP_TIER2=true python3 -c "import os; flag = os.getenv('FEATURE_VIP_TIER2', 'false').lower() == 'true'; print('Remise VIP Tier-2 active :', flag)"

# 3. Fusionner proprement en Squash sur main puis supprimer immédiatement la branche courte terminée :
# git switch main && git merge --squash feat/flag-vip-tier2 && git commit -m "feat(pricing): code VIP Tier-2 sous Feature Flag (OFF par défaut)"
# git branch -d feat/flag-vip-tier2`
  },
  {
    id: 'ch10',
    title: '13. Passer à l’Échelle On-Premise : Votre Forge Git Souveraine (Gitea / GitLab CE)',
    paragraphs: [
      "Au début de ce Jour 1, vous créez un serveur Git bare local (~/serveur-git/pulse-order.git) pour travailler 100 % hors-ligne. Mais dès que votre équipe grandit en entreprise (banque, assurance, réseau privé où GitHub.com est interdit), un simple dossier bare ne fournit ni interface web, ni Pull Requests, ni revues de code, ni protection de branche main.",
      "• Gitea / Forgejo (recommandé sur VM Ubuntu — ~150 Mo RAM) : Un seul exécutable Linux léger (sans même avoir besoin de Docker, que nous découvrirons au Jour 3 !) vous donne instantanément votre propre GitHub interne sur http://127.0.0.1:3000 avec Pull Requests, protection gratuite de main sur dépôts privés et Webhooks automatiques vers Jenkins (Jour 4) !",
      "• GitLab CE Self-Managed (grandes entreprises — 4 à 8 Go RAM) : Alternative tout-en-un auto-hébergée combinant Forge Git, Merge Requests, GitLab CI et Registry."
    ],
    callout: {
      title: 'Continuité du Bootcamp & Atelier Dédié (3h00)',
      body: "À l'Étape 15 du TP Jour 1, vous démarrez Gitea directement en binaire natif sur votre VM Ubuntu. Une fois Docker maîtrisé au Jour 3, vous pourrez aussi le déployer en conteneur via l'atelier complet dans Addendum -> 5. Stack On-Premise -> 1. Gitea."
    }
  },
  {
    id: 'ch8',
    title: '14. Sous le Capot de Git : Objets (.git/objects), Index, Packfiles, Verrous & Purge (git gc)',
    paragraphs: [
      "Pour passer d'utilisateur occasionnel à vrai ingénieur DevOps, il faut comprendre ce qui se passe réellement dans le dossier caché .git/. Git n'est pas un outil qui enregistre des « diffs lettre par lettre » : c'est un système de stockage adressable par contenu (Content-Addressable Storage).",
      "À chaque fichier ajouté dans Git, le moteur calcule le hash cryptographique de « blob <taille>\\0<contenu> », compresse le fichier entier avec zlib, et le range dans .git/objects/<2 premiers caractères>/<38 suivants>. Deux conséquences majeures : (1) si deux dossiers contiennent un fichier identique, Git ne le stocke qu'UNE SEULE fois (déduplication automatique) ; (2) les lignes rouges/vertes de git diff et les conflits sont calculés à la volée ligne par ligne (algorithme Myers diff) entre deux Blobs."
    ],
    mermaidDiagram: `flowchart LR
  HEAD["HEAD\n(ref: refs/heads/main)"] --> REF["refs/heads/main\n(Fichier texte 41 octets\n= SHA du commit)"]
  REF --> COMMIT["Objet Commit\nAuteur + Message\n+ Parent + Tree"]
  COMMIT --> TREE["Objet Tree\n(Arborescence dossiers)"]
  TREE --> B1["Blob 1 (zlib)\nsrc/app.py"]
  TREE --> B2["Blob 2 (zlib)\nsrc/config.py"]`,
    mermaidCaption: 'Graphe immuable dans .git/objects/ : une branche n’est qu’un fichier de 41 octets pointant vers un Commit, qui pointe vers un Tree et des Blobs.',
    vocabTable: [
      {
        terme: '.git/objects/ (4 types)',
        analogie: 'La base de données immuable',
        role: 'Contient 4 types d’objets compressés en zlib : Blob (contenu brut d’un fichier, sans son nom), Tree (dossier associant noms + permissions + SHA), Commit (pointeur vers un Tree + parent + auteur + message) et Tag annoté.'
      },
      {
        terme: '.git/index (Staging)',
        analogie: 'Le cache binaire stat() + carton',
        role: 'Enregistre les fichiers préparés ET met en cache leurs métadonnées OS (inode, taille, mtime). Quand vous lancez git status, Git compare d’abord mtime/taille via stat() sans relire les 10 000 fichiers du projet !'
      },
      {
        terme: '.git/refs/ & .git/HEAD',
        analogie: 'Les pointeurs légers (41 octets)',
        role: 'Chaque branche (refs/heads/main) et tag (refs/tags/v1.0) est un minuscule fichier texte de 41 octets (40 caractères SHA + retour ligne). Créer une branche coûte 0 copie de fichier et 1 milliseconde.'
      },
      {
        terme: '.git/objects/pack/ & .git/logs/',
        analogie: 'Compression delta & boîte noire reflog',
        role: 'pack/*.pack regroupe les objets avec compression delta ; logs/ enregistre chaque mouvement de HEAD et de branche pendant 90 jours (source de git reflog).'
      }
    ],
    subTopics: [
      {
        subtitle: 'Cycle de vie du stockage : Objets libres (Loose) -> Packfiles (Delta) -> Purge (git gc / prune)',
        text: "Au début, chaque commit crée de petits fichiers individuels (« loose objects ») dans .git/objects/. Périodiquement (ou manuellement via git gc), Git déclenche son ramasse-miettes : (1) Il compacte les objets dans un Packfile (.pack + index .idx) en stockant la version la plus récente en entier et les anciennes versions sous forme de deltas binaires compressés (gain d'espace x5 à x10 !). (2) Il ne purge JAMAIS un commit encore relié à une branche ou un tag. Seuls les objets orphelins (ex : vieux commits abandonnés après rebase ou reset --hard) sont purgés par git prune après un délai de grâce (90 jours dans reflog, 14 jours par défaut pour gc.pruneExpire)."
      },
      {
        subtitle: 'Pourquoi un gros fichier supprimé fait-il quand même grossir .git/ — et comment fonctionne Git LFS ?',
        text: "Si vous commitez un fichier binaire de 300 Mo (.zip, modèle IA .onnx, vidéo .mp4, dataset) puis le supprimez au commit suivant, son Blob de 300 Mo reste gravé dans le commit précédent (chaque collègue qui fait git clone téléchargera ces 300 Mo inutilement !). La solution officielle est Git LFS (Large File Storage) : au lieu de stocker les 300 Mo dans .git/objects/, Git LFS stocke dans Git un minuscule fichier texte « pointeur » de 130 octets (contenant l'empreinte SHA-256 et la taille), et range le vrai fichier binaire sur un serveur de stockage LFS séparé (inclus dans GitHub/GitLab). Lors d'un git checkout, seul le binaire de la version active est téléchargé ! (Et si un gros fichier a déjà contaminé l'historique, on le réécrit avec git filter-repo --path fichier.zip --invert-paths puis git gc --prune=now.)"
      },
      {
        subtitle: 'Écritures atomiques & le fichier .git/index.lock',
        text: "Pour éviter toute corruption si votre VM plante au milieu d'un git add ou si deux commandes tournent en parallèle, Git crée un verrou .git/index.lock, écrit le nouvel index dedans, puis le renomme atomiquement en .git/index. Si un crash laisse l'erreur « Unable to create .git/index.lock: File exists », vérifiez qu'aucun processus git ne tourne (ps aux | grep git) puis supprimez simplement rm -f .git/index.lock."
      }
    ],
    codeLabel: 'Explorer l’intérieur réel de .git/ sur votre VM Ubuntu (avec explication de chaque drapeau)',
    codeExample: `# 1. Mesurer la taille de .git/ et distinguer objets libres vs Packfiles :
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
git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectsize) %(rest)' | awk '/^blob/ {print $2, $3}' | sort -nr | head -n 5`,
    secondaryCodeLabel: 'Installer et utiliser Git LFS sur Ubuntu 24.04 (pour gros fichiers binaires)',
    secondaryCodeExample: `# 1. Installer Git LFS sur Ubuntu (1 seule fois sur la VM)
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
git lfs ls-files`
  },
  {
    id: 'ch9',
    title: '15. Git et le Système de Fichiers : Comparatif Technique ext4 (Ubuntu/Linux) vs NTFS (Windows)',
    paragraphs: [
      "Git a été conçu à l'origine par Linus Torvalds pour le noyau Linux et son modèle POSIX (ext4). Lorsque votre équipe mêle des postes Windows (NTFS) et des serveurs/VMs Ubuntu (ext4), le système de fichiers sous-jacent influence directement le comportement, les permissions et la vitesse de Git.",
      "Comprendre ces 6 différences techniques évite 90 % des bugs « mystérieux » entre collègues Windows et serveurs CI/CD Linux :"
    ],
    comparisonTable: [
      {
        methode: '1. Sensibilité à la casse\n(Case Sensitivity)',
        principe: 'ext4 (Linux) : Config.py et config.py sont 2 fichiers distincts. NTFS (Windows) : insensible à la casse (Git active core.ignorecase=true) — les deux noms pointent sur le même fichier.',
        quand: 'Piège réel : si un collègue Linux crée les deux, Windows les écrase ! Pour renommer Config.py -> config.py sous Windows, utilisez toujours git mv Config.py config.py.'
      },
      {
        methode: '2. Bit exécutable\n(100755 vs 100644)',
        principe: 'ext4 stocke nativement le bit UNIX +x dans l’inode (Git suit core.filemode=true). NTFS n’a pas de bit UNIX +x (Git force core.filemode=false).',
        quand: 'Un script deploy.sh créé sous Windows arrive en 100644 sur Ubuntu -> Permission denied en CI ! Corrigez dans Git : git update-index --chmod=+x scripts/deploy.sh.'
      },
      {
        methode: '3. Fins de ligne\n(LF \\n vs CRLF \\r\\n)',
        principe: 'Linux/macOS terminent chaque ligne par LF (\\n). Windows utilise historiquement CRLF (\\r\\n).',
        quand: 'Un script Bash sauvegardé en CRLF sous Windows plante sur Ubuntu avec « /usr/bin/env: bash\\r: No such file or directory ». Solution universelle : ajouter .gitattributes à la racine du dépôt !'
      },
      {
        methode: '4. Performances I/O\n(stat() / inodes)',
        principe: 'Sur ext4, lstat() lit les métadonnées d’un inode en mémoire noyau ultra-rapidement. Sur NTFS, l’ouverture de descripteurs Win32 + antivirus (Windows Defender) rend git status 3x à 5x plus lent.',
        quand: 'Règle d’or WSL2 / VMware : clonez TOUJOURS dans le système ext4 Linux (~/bootcamp-cicd), JAMAIS dans un dossier partagé Windows (/mnt/c/...).'
      },
      {
        methode: '5. Liens symboliques\n(Symlinks 120000)',
        principe: 'ext4 crée des symlinks nativement sans privilège. Sous NTFS, créer un symlink exige le Mode Développeur Windows + core.symlinks=true, sinon Git écrit un simple fichier texte.',
        quand: 'Évitez les symlinks dans un dépôt multi-OS, ou documentez l’activation du Mode Développeur Windows pour l’équipe.'
      },
      {
        methode: '6. Longueur de chemin\n& Caractères interdits',
        principe: 'ext4 accepte des chemins jusqu’à 4096 octets et presque tous les caractères. NTFS a une limite historique MAX_PATH de 260 caractères et interdit : * ? " < > | ainsi que CON, AUX, NUL.',
        quand: 'Sous Windows, activez git config --global core.longpaths true et n’utilisez jamais de « : » ou de noms réservés dans vos fichiers.'
      }
    ],
    codeLabel: 'Fichier .gitattributes de référence pour éliminer 100 % des conflits Windows / Ubuntu',
    codeExample: `# À placer à la racine du dépôt Git (commité dans main pour toute l'équipe !)
# Ouvrir .gitattributes avec nano :
nano .gitattributes
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
# Normaliser automatiquement tous les fichiers texte en LF (\\n) dans le dépôt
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
git update-index --chmod=+x scripts/deploy-blue-green.sh`
  },
  {
    id: 'ch-accidents',
    title: '16. Les 8 Grands Accidents & Catastrophes Git d’Entreprise (Historique effacé, Rebase partagé, Fuite de secret...)',
    paragraphs: [
      "Tout ingénieur a déjà entendu ces histoires d'horreur du vendredi à 17h30 : « Un stagiaire a écrasé 3 ans d'historique sur main avec un force push ! », « Quelqu'un a fait un git rebase sur une branche d'équipe et tous nos commits apparaissent en double avec 40 conflits ! », ou encore « J'ai tapé git clean -fd et toute ma journée a disparu ! ».",
      "Comprendre COMMENT ces 8 accidents réels se produisent mécaniquement dans .git/ vous donne un double super-pouvoir : (1) savoir exactement comment sauver l'équipe en 2 minutes sans paniquer, et (2) verrouiller vos serveurs Git pour rendre ces accidents impossibles."
    ],
    mermaidDiagram: `flowchart TD
  subgraph AVANT["1. Avant le drame : Dev A et Dev B partagent la même branche"]
    M0["main"] --> C1["Commit C1 (SHA: a1b2)"] --> C2["Commit C2 (SHA: c3d4)"]
  end
  subgraph DRAME["2. L'erreur : Dev A fait git rebase + git push --force"]
    M1["main (avancé)"] --> C1P["Nouveau C1' (SHA: 99e1 !)"] --> C2P["Nouveau C2' (SHA: 88f2 !)"]
  end
  subgraph EXPLOSION["3. L'explosion : Dev B fait git pull (fusionne anciens + nouveaux SHA !)"]
    C2 --> MERGE["Commit de fusion monstrueux :\nC1 + C1' + C2 + C2' en DOUBLE\n+ conflits en boucle !"]
    C2P --> MERGE
  end`,
    mermaidCaption: 'Pourquoi un git rebase sur une branche partagée sème le chaos : réécrire les SHA duplique tout l’historique dès qu’un collègue fait git pull.',
    rulesTable: [
      {
        regle: '1. Historique de main écrasé\n(git push --force origin main)',
        risque: 'Un développeur fait un rebase malheureux ou un git init neuf et force le push : 3 ans et 4 000 commits disparaissent du serveur distant en 1 seconde !',
        bonnePratique: 'Git est DISTRIBUÉ : le PC d’un collègue (avant fetch) ou git reflog possède toujours le vrai SHA ! Poussez git push --force-with-lease origin <BON_SHA>:main'
      },
      {
        regle: '2. git rebase sur une\nbranche partagée à plusieurs',
        risque: 'Le rebase change les numéros SHA de tous les commits. Quand les collègues font git pull, Git fusionne les anciens SHA et les nouveaux SHA : commits doublés et conflits infinis !',
        bonnePratique: 'Règle absolue : rebase UNIQUEMENT sur sa branche solo. Si un collègue a rebasé : git fetch origin && git reset --hard origin/<branche> (ou rebase --onto)'
      },
      {
        regle: '3. Branche de 2 semaines\nsupprimée (git branch -D)',
        risque: 'On tape git branch -D feature/paiement (majuscule -D force sans vérifier la fusion !) avant de réaliser que la Pull Request n’avait jamais été fusionnée.',
        bonnePratique: 'Supprimer une branche n’efface qu’un pointeur de 41 octets ! Retrouvez le dernier SHA dans git reflog puis tapez : git branch feature/paiement <SHA>'
      },
      {
        regle: '4. La SEULE perte définitive :\ngit clean -fdx / restore .',
        risque: 'Contrairement aux commits (protégés par .git/objects/), un fichier JAMAIS passé par git add ni git commit est effacé DÉFINITIVEMENT du disque dur par git clean -fd ou git restore !',
        bonnePratique: 'Toujours simuler avec git clean -nd (--dry-run) avant -fd ! (Secret pro : si git add avait été fait une fois, git fsck --lost-found sauve le Blob !)'
      },
      {
        regle: '5. Supprimer .git/ (rm -rf .git)\nvs supprimer src/ (rm -rf src)',
        risque: 'rm -rf src/ n’est pas grave (.git/ restaure tout en 0,1s). En revanche, rm -rf .git détruit toute votre base locale (commits non poussés, stashs, reflog) !',
        bonnePratique: 'Si src/ est effacé : git restore . — Si .git/ est effacé : recloner origin à côté, copier vos fichiers modifiés dedans et vérifier avec git diff'
      },
      {
        regle: '6. Commits fantômes en\nmode « HEAD détaché »',
        risque: 'Vous inspectez un tag (git checkout v0.1.0), codez pendant 4 heures (5 commits), puis tapez git switch main : vos 5 commits disparaissent car aucune branche ne les retient !',
        bonnePratique: 'Ouvrez immédiatement git reflog, repérez le SHA de votre 5e commit et attachez-lui une vraie branche : git branch sauvetage-head <SHA>'
      },
      {
        regle: '7. Clé AWS / mot de passe DB\nou fichier 500 Mo déjà poussé',
        risque: 'Faire un 2e commit avec git rm .env NE SERT À RIEN : le mot de passe reste lisible en clair par tout le monde dans le commit précédent (git log -p) !',
        bonnePratique: '1) Révoquer/changer le secret en < 60 secondes !  2) Purger tout l’historique avec git filter-repo --path .env --invert-paths'
      },
      {
        regle: '8. Coincé à l’étape 7/24\nd’un rebase ou merge cassé',
        risque: 'Des dizaines de fichiers en conflit, le projet ne compile plus, et continuer à taper git add / commit à l’aveugle aggrave le carnage.',
        bonnePratique: 'Utilisez le siège éjectable d’urgence : git rebase --abort (ou git merge --abort / git cherry-pick --abort) -> retour instantané à l’état propre !'
      }
    ],
    callout: {
      title: 'Playbooks Complets d’Urgence dans l’Onglet 2 (« Conflits, Catastrophes Git & Guide de Survie »)',
      body: "Retrouvez dans le 2e onglet en haut de cette page les 8 fiches d'intervention complètes (avec les commandes exactes copiables en 1 clic) pour réparer chacune de ces catastrophes en situation réelle."
    },
    codeLabel: 'Commandes médico-légales (Forensics) & Verrouillage anti-catastrophe d’un serveur Git',
    codeExample: `# 1. Verrouiller un serveur Git bare / interne contre TOUT force-push destructeur :
git --git-dir=~/serveur-git/pulse-order.git config receive.denyNonFastForwards true
git --git-dir=~/serveur-git/pulse-order.git config receive.denyDeletes true

# 2. Sauver un fichier qui avait reçu "git add" mais JAMAIS "git commit" avant un reset --hard :
git fsck --lost-found
ls -la .git/lost-found/other/          # Liste tous les Blobs orphelins retrouvés dans .git/objects/ !
git cat-file -p <SHA_DU_BLOB> > fichier_ressuscite.py

# 3. Restaurer main sur le serveur après le force-push malheureux d'un collègue :
# (À lancer depuis un poste sain AVANT de faire git pull, ou via git reflog origin/main)
git reflog show origin/main -n 5
git push --force-with-lease origin <DERNIER_BON_SHA>:main`
  },
  {
    id: 'ch-blind',
    title: '17. Idées Reçues sur Git & Les 7 Erreurs Classiques de Débutant (Arrêter Git à l’aveugle)',
    paragraphs: [
      "Maintenant que vous connaissez les 4 zones, les branches, merge/rebase et .gitignore, clarifions d'abord les fausses croyances qui piègent même des développeurs expérimentés. Beaucoup apprennent Git comme une formule magique en trois lignes (git add . -> git commit -m \"fix\" -> git push) en s'imaginant un modèle mental erroné — puis paniquent au premier imprévu en copiant-collant une commande destructrice trouvée sur un forum.",
      "Déconstruire ces 8 idées reçues sur le fonctionnement réel de Git, puis éliminer les 7 réflexes à l'aveugle les plus répandus en entreprise, vous fait passer de la peur à la maîtrise totale :"
    ],
    misconceptionsTable: [
      {
        croyance: '« Git et GitHub, c’est la même chose (il faut Internet pour utiliser Git) »',
        realite: 'Git est un moteur 100 % local et décentralisé créé par Linus Torvalds : toute l’histoire vit dans le dossier caché .git/ sur votre disque Ubuntu. GitHub, GitLab ou Gitea ne sont que des serveurs d’hébergement optionnels pour synchroniser plusieurs machines.',
        reflexe: 'Travaillez, commitez, créez des branches et explorez git log 100 % hors-ligne ; poussez vers votre forge interne Gitea uniquement pour partager.'
      },
      {
        croyance: '« Git stocke les différences (diffs) ligne par ligne d’un commit à l’autre »',
        realite: 'Contrairement aux anciens outils (SVN/CVS), chaque commit Git est une photo complète (snapshot) de l’arbre du projet (Tree + Blobs). Si un fichier n’a pas changé, Git pointe simplement vers l’ancien Blob existant : 0 octet dupliqué !',
        reflexe: 'Changer de branche (git switch) est quasi instantané (< 5 ms) car Git n’a pas à rejouer 2 000 patches ligne par ligne.'
      },
      {
        croyance: '« Créer une branche copie tous les fichiers du projet dans un nouveau dossier »',
        realite: 'Une branche dans .git/refs/heads/ est un simple fichier texte de 41 octets contenant l’empreinte SHA d’un commit ! Créer 100 branches occupe à peine 4 Ko sur le disque.',
        reflexe: 'Créez une branche dédiée pour chaque tâche ou expérimentation sans jamais craindre d’alourdir le dépôt.'
      },
      {
        croyance: '« Ajouter un fichier dans .gitignore le retire automatiquement de Git »',
        realite: '.gitignore ne s’applique QU’AUX fichiers non suivis (Untracked). Si un fichier (.env, __pycache__/) a déjà été commité une seule fois dans l’Index, Git ignore .gitignore et continue de traquer toutes ses modifications !',
        reflexe: 'Détachez-le de l’Index sans l’effacer de votre disque avec : git rm --cached <fichier> puis commitez.'
      },
      {
        croyance: '« Un commit supprimé (reset --hard / branch -D / amend) est perdu à jamais »',
        realite: 'Les objets écrits dans .git/objects/ sont immuables : amender ou faire reset ne détruit pas l’ancien commit, cela déplace juste une étiquette vers un nouveau SHA. L’ancien SHA reste conservé ~90 jours dans le journal local.',
        reflexe: 'Ne réécrivez jamais votre journée dans la panique : ouvrez git reflog, repérez le SHA et restaurez-le en 3 secondes.'
      },
      {
        croyance: '« git clone et git pull servent tous les deux à mettre à jour son projet »',
        realite: 'git clone télécharge un dépôt entier UNE SEULE FOIS au départ (en créant le dossier et son .git/). Retaper git clone à l’intérieur d’un projet existant crée un sous-dossier Git imbriqué parasite !',
        reflexe: 'Clonez une seule fois le premier jour ; utilisez ensuite exclusivement git fetch / git pull dans ce dossier.'
      },
      {
        croyance: '« Un conflit de fusion (CONFLICT) signifie que Git a planté ou cassé mon code »',
        realite: 'Un conflit n’est pas une erreur : c’est un garde-fou vital. Deux personnes ont modifié exactement la même ligne du même fichier ; Git refuse de deviner à votre place pour ne jamais écraser le travail d’un collègue en silence.',
        reflexe: 'Lisez sereinement les balises <<<<<<< / ======= / >>>>>>> dans votre éditeur, tranchez humainement, puis git add + git commit.'
      },
      {
        croyance: '« Un Tag Git (v1.0.0) est identique à une branche nommée release-1.0 »',
        realite: 'Une branche est un pointeur mobile qui avance à chaque nouveau commit. Un Tag annoté (git tag -a v1.0.0) est une ancre scellée et immuable qui pointera éternellement vers le commit exact livré en production.',
        reflexe: 'Utilisez des branches pour développer, et des Tags annotés immuables pour marquer chaque version livrée en production.'
      },
      {
        croyance: '« Les commandes gh (gh pr create, gh repo clone, gh run list) font partie de Git »',
        realite: 'git est le moteur universel Open-Source de contrôle de version (commits, branches, push/pull, 100 % hors-ligne et compatible toutes forges). gh (GitHub CLI) est un programme séparé créé par GitHub pour piloter l’API spécifique de GitHub.com (Pull Requests, Issues, GitHub Actions) depuis le terminal — tout comme glab pilote GitLab et tea pilote Gitea ! (Et attention à la faute de frappe : hg est Mercurial, un ancien outil concurrent de Git.)',
        reflexe: 'Utilisez git pour 100 % des opérations universelles de code, et installez le paquet séparé gh (ou glab / tea) uniquement si vous voulez gérer les PR et pipelines de votre forge sans ouvrir le navigateur.'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'git add .\n(ou git commit -a)',
        danger: "Glisse AVEUGLÉMENT tous les fichiers du dossier dans le carton : mots de passe temporaires (.env), print(\"DEBUG\"), fichiers de test cassés ou deux sujets différents mélangés dans le même commit.",
        ingenieur: 'git status -s\ngit diff\ngit add -p\ngit diff --staged'
      },
      {
        aveugle: 'git pull\n(tapé machinalement)',
        danger: "git pull cache en réalité DEUX commandes d'un coup (git fetch + git merge ou git rebase) : il modifie immédiatement votre dossier de travail sans que vous ayez vu ce que vos collègues ont poussé.",
        ingenieur: 'git fetch origin\ngit log HEAD..origin/main --oneline\ngit merge origin/main'
      },
      {
        aveugle: 'git push --force\n(ou git push -f)',
        danger: "Écrase brutalement l'historique du serveur distant : si un collègue a poussé 3 commits sur la même branche il y a 2 minutes, vous les effacez du serveur sans aucun avertissement !",
        ingenieur: 'git push --force-with-lease\n(et JAMAIS sur main !)'
      },
      {
        aveugle: 'git checkout <tout>\n(couteau suisse ambigu)',
        danger: "Historiquement, git checkout servait à la fois à changer de branche ET à écraser un fichier local. Une faute de frappe suffit à perdre ses modifications non commitées ou à atterrir en HEAD détaché.",
        ingenieur: 'git switch <branche>\ngit restore <fichier>'
      },
      {
        aveugle: 'git reset --hard\n(puis paniquer et tout réécrire)',
        danger: "Croire que git reset --hard a détruit vos commits ! En réalité, il n'a déplacé qu'un fichier pointeur de 41 octets : vos objets Commit restent intacts 90 jours dans .git/objects/.",
        ingenieur: 'git reflog -n 10\ngit reset --hard <sha-retrouvé>'
      },
      {
        aveugle: 'git commit -m "fix"\n/ "wip" / "modifs"',
        danger: "Six mois plus tard, lors d'une panne critique en production à 3h du matin, personne ne sait pourquoi une ligne existe ni quel commit annuler sans casser autre chose.",
        ingenieur: 'Commits atomiques (feat:, fix:)\n+ git blame -L\n+ git bisect'
      },
      {
        aveugle: 'Ajouter .env dans .gitignore APRÈS coup',
        danger: ".gitignore n'ignore QUE les fichiers non suivis (Untracked). Si .env a déjà été commité une seule fois, Git continue d'envoyer vos nouvelles clés secrètes au serveur !",
        ingenieur: 'git rm --cached .env\ngit ls-files .env'
      }
    ],
    mermaidDiagram: `flowchart TD
  ERR["Oups ! Je veux annuler ou corriger quelque chose"] --> Q1{"Où se trouve l'erreur ?"}
  Q1 -->|"Fichier modifié dans l'éditeur\n(pas encore git add)"| R1["git restore mon_fichier\n(Remet le fichier propre)"]
  Q1 -->|"Mis dans le carton trop vite\n(git add fait, pas commité)"| R2["git restore --staged mon_fichier\n(Sort du carton, garde votre code)"]
  Q1 -->|"Commité en local uniquement\n(PAS encore git push)"| R3["git commit --amend\nou git reset --soft HEAD~1"]
  Q1 -->|"Déjà poussé sur main\ndevant toute l'équipe"| R4["git revert SHA_COMMIT --no-edit\n(Crée un commit inverse 100% sûr)"]
  Q1 -->|"Commit « disparu » après un\nreset --hard ou mauvais rebase"| R5["git reflog -> repérer le SHA\n-> git reset --hard SHA_COMMIT"]`,
    mermaidCaption: 'Arbre de décision d’un ingénieur qui comprend Git : à chaque zone correspond une commande précise et sans danger.',
    callout: {
      title: 'Pourquoi de bons commits changent votre vie : git blame & git bisect',
      body: "Quand chaque commit fait UNE seule chose logique avec un message clair, Git devient une machine d'enquête redoutable : git blame -L 10,25 src/pricing.py vous révèle instantanément qui a écrit ces lignes, quand et POURQUOI. Et si un bug mystérieux est apparu quelque part dans les 256 derniers commits, git bisect teste automatiquement le commit du milieu (128 -> 64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1) et démasque le commit coupable en seulement 8 étapes !"
    },
    codeLabel: 'Le rituel des 15 secondes avant chaque commit + Enquête pro (blame / force-with-lease)',
    codeExample: `# 1. Rituel conscient AVANT chaque commit (ne plus jamais commiter à l'aveugle) :
git status -s                  # Quels fichiers ont bougé ? (M = modifié, ?? = nouveau)
git diff                       # Relire ligne par ligne ce que j'ai changé
git add -p src/config.py       # Choisir bloc par bloc (y = oui, n = non) ce qui va dans le carton
git diff --staged              # Vérifier le contenu EXACT du carton ouvert avant de le sceller
git commit -m "fix(config): passage du timeout API de 2500ms à 5000ms"

# 2. Après un rebase sur VOTRE branche perso : pousser avec filet de sécurité
# Refuse le push si un collègue a poussé entre-temps (contrairement à --force qui écrase tout !)
git push --force-with-lease origin feature/ma-branche

# 3. Enquêter intelligemment sur un code existant :
git blame -L 1,10 src/config.py   # Affiche l'auteur, la date et le commit de chaque ligne`
  }
];

export const GIT_COMMAND_GROUPS_FR = [
  {
    category: '1. Démarrer, Cloner & Configurer Git (git config : --system, --global, --local & tous les drapeaux)',
    commands: [
      {
        cmd: 'git config --global user.name "Votre Nom"',
        description: '--global écrit dans ~/.gitconfig (pour tout votre compte Ubuntu). Définit le nom d’auteur obligatoire sur chaque commit.',
        example: 'git config --global user.name "Sarah Benali"',
        output: 'Écrit name = Sarah Benali dans ~/.gitconfig'
      },
      {
        cmd: 'git config --global user.email "vous@domaine.com"',
        description: '--global définit votre email par défaut dans ~/.gitconfig (sans user.name + user.email, Git bloque avec Author identity unknown).',
        example: 'git config --global user.email "sarah.benali@exemple.com"',
        output: 'Écrit email = sarah.benali@exemple.com dans ~/.gitconfig'
      },
      {
        cmd: 'git config --local user.email "vous@banque.interne"',
        description: '--local (portée par défaut si omise) écrit dans .git/config du projet courant uniquement : écrase --global et --system (/etc/gitconfig).',
        example: 'git config --local user.email "s.benali@banque-interne.fr"',
        output: 'Prioritaire dans ce seul dossier (.git/config)'
      },
      {
        cmd: 'git config --global init.defaultBranch main',
        description: 'Remplace le vieux nom par défaut "master" par "main" lors de tout futur git init.',
        example: 'git config --global init.defaultBranch main',
        output: 'Tout futur git init créera directement la branche main'
      },
      {
        cmd: 'git config --global core.editor "nano"',
        description: 'Remplace l’éditeur par défaut vi/vim par nano lors des commits, merges et rebases interactifs (-i).',
        example: 'git config --global core.editor "nano"',
        output: 'Ouvre nano (Ctrl+O / Ctrl+X) au lieu de vim'
      },
      {
        cmd: 'git config --global pull.rebase false',
        description: 'Choisit la fusion explicite (false) plutôt que le rebase (true) lors d’un git pull sans argument, évitant l’erreur divergent branches.',
        example: 'git config --global pull.rebase false',
        output: 'Supprime l’erreur jaune "Need to specify how to reconcile"'
      },
      {
        cmd: 'git config --global fetch.prune true && git config --global push.autoSetupRemote true',
        description: 'fetch.prune nettoie auto les branches distantes supprimées ; push.autoSetupRemote relie auto toute nouvelle branche au 1er git push.',
        example: 'git config --global fetch.prune true && git config --global push.autoSetupRemote true',
        output: 'Plus jamais d’erreur "has no upstream branch" au 1er git push'
      },
      {
        cmd: 'git config --list --show-origin --show-scope',
        description: '--list (-l) liste toutes les clés ; --show-scope affiche le niveau (system/global/local) ; --show-origin affiche le chemin exact du fichier.',
        example: 'git config --list --show-origin --show-scope',
        output: 'global  file:/home/ubuntu/.gitconfig  user.name=Sarah Benali'
      },
      {
        cmd: 'git config --get <clé> / --unset <clé> / --edit',
        description: '--get lit la valeur active d’une clé ; --unset supprime une clé erronée ; --edit (-e) ouvre le fichier config dans votre éditeur.',
        example: 'git config --get user.email && git config --local --unset user.email',
        output: 'Affiche l’email actif puis retire la surcharge locale'
      },
      {
        cmd: 'git init -b main [ / git init --bare <chemin.git> ]',
        description: '-b (--initial-branch) nomme d’emblée la branche initiale "main" ; --bare crée un dépôt serveur « nu » (sans dossier src/) apte à recevoir git push.',
        example: 'mkdir -p ~/pulse-order && cd ~/pulse-order && git init -b main',
        output: 'Initialized empty Git repository in /home/ubuntu/pulse-order/.git/'
      },
      {
        cmd: 'git clone <url> [dossier]',
        description: 'Télécharge une seule fois au départ tout le dépôt distant, configure automatiquement le remote "origin" et extrait la branche par défaut.',
        example: 'git clone ~/serveur-git/pulse-order.git pulse-order-copie',
        output: 'Cloning into \'pulse-order-copie\'... done.'
      },
      {
        cmd: 'git clone --depth 1 <url>',
        description: '--depth 1 (« shallow clone ») télécharge UNIQUEMENT le tout dernier commit sans les années d’historique (10x plus rapide dans les pipelines CI).',
        example: 'git clone --depth 1 http://127.0.0.1:3000/devops/pulse-order.git ci-build',
        output: 'Télécharge uniquement le dernier snapshot'
      },
      {
        cmd: 'ssh-keygen -t ed25519 -C "note" -f <fichier> -N ""',
        description: '-t choisit l’algorithme Ed25519 ; -C ajoute un commentaire dans .pub ; -f fixe le chemin du fichier ; -N définit la passphrase ("" = vide en TP).',
        example: 'ssh-keygen -t ed25519 -C "sarah@exemple.com" -f ~/.ssh/id_ed25519 -N ""',
        output: 'Crée ~/.ssh/id_ed25519 (privée, chmod 600) et ~/.ssh/id_ed25519.pub (publique)'
      }
    ],
    sessionTitle: 'Séparer son email personnel (--global) et son email d’entreprise (--local) sur un projet client',
    sessionCode: `# 1. Votre identité globale par défaut sur la VM Ubuntu :
git config --global user.email "sarah.perso@gmail.com"

# 2. Vous clonez le projet interne de la banque : surchargez l'email UNIQUEMENT dans ce dossier !
git clone ~/serveur-git/pulse-order.git ~/projets/banque-pulse && cd ~/projets/banque-pulse
git config --local user.email "sarah.benali@banque-interne.local"

# 3. Vérifier quel réglage gagne dans ce dossier et d'où il vient :
git config --show-origin --show-scope user.email
# -> local   file:.git/config   user.email=sarah.benali@banque-interne.local`
  },
  {
    category: '2. Observer (status -s), Comparer (diff .. vs ...), Enquêter (log -S/-L, blame, bisect)',
    commands: [
      {
        cmd: 'git status -s',
        description: '-s (--short) affiche 2 colonnes : 1re colonne = Carton/Staging, 2e colonne = Établi (M = modifié, A = ajouté, ?? = non suivi, UU = conflit).',
        example: 'git status -s',
        output: ' M src/config.py   ?? .env.local'
      },
      {
        cmd: 'git diff [-w] [--stat] [fichier]',
        description: 'Sans flag : diff de l’établi non préparé ; -w (--ignore-all-space) ignore les espaces/indentations ; --stat résume juste les fichiers (+lignes/-lignes).',
        example: 'git diff -w src/config.py',
        output: '-REQUEST_TIMEOUT_MS = 5000  /  +REQUEST_TIMEOUT_MS = 8000'
      },
      {
        cmd: 'git diff --staged   (synonyme : --cached)',
        description: '--staged (ou --cached) inspecte le contenu EXACT du carton ouvert (Staging Area) juste avant de lancer git commit.',
        example: 'git diff --staged',
        output: 'Montre uniquement les lignes validées par git add'
      },
      {
        cmd: 'git diff <A>..<B> (2 points) vs <A>...<B> (3 points)',
        description: 'A..B compare les 2 sommets bruts ; A...B (3 points) compare depuis l’ancêtre commun (merge-base) jusqu’à B = le diff EXACT d’une Pull Request !',
        example: 'git diff main...feature/promo-codes',
        output: 'Isole uniquement vos ajouts sur feature sans le bruit de main'
      },
      {
        cmd: 'git log --oneline --graph --decorate --all -n 10',
        description: '--oneline = 1 ligne/commit ; --graph = rails ASCII ; --decorate = badges branches/tags ; --all = toutes les branches ; -n 10 (--max-count) = 10 derniers.',
        example: 'git log --oneline --graph --decorate --all -n 5',
        output: '* 8f2c1a4 (HEAD -> main, tag: v0.1.0) feat(config): ajout codes promo'
      },
      {
        cmd: 'git log -p -S "texte"   /   git log -L <début>,<fin>:<fichier>',
        description: '-p (--patch) montre le diff ; -S "mot" (Pickaxe) trouve quel commit a ajouté/supprimé ce mot ; -L retrace toute l’histoire d’un bloc de lignes précis !',
        example: 'git log -S "DEFAULT_TAX_RATE" -p',
        output: 'Affiche uniquement les commits ayant créé, modifié ou supprimé ce symbole'
      },
      {
        cmd: 'git show [--stat] <sha_ou_tag_ou_HEAD:fichier>',
        description: 'Affiche auteur + date + message + patch complet d’un commit ou tag (--stat = résumé seul ; HEAD:src/config.py = contenu du fichier à ce commit).',
        example: 'git show --stat v0.1.0',
        output: 'Affiche les métadonnées du tag annoté v0.1.0 + résumé des fichiers'
      },
      {
        cmd: 'git blame -L <début>,<fin> <fichier>',
        description: '-L (--line-range) cible les lignes <début> à <fin> et révèle pour chacune le SHA du dernier commit, l’auteur et la date exacte.',
        example: 'git blame -L 1,5 src/config.py',
        output: '8f2c1a49 (Sarah Benali 2026-05-12 10:14) REQUEST_TIMEOUT_MS = 5000'
      },
      {
        cmd: 'git bisect start / bad / good / run <cmd> / reset',
        description: 'Coupe l’historique en 2 à chaque étape : run exécute un test automatique (exit 0 = good, 1..127 = bad, 125 = skip) ; reset ramène HEAD sur main.',
        example: 'git bisect start && git bisect bad HEAD && git bisect good v0.1.0',
        output: 'Bisecting: 4 revisions left to test -> démasque le commit coupable !'
      }
    ],
    sessionTitle: 'Trouver en 30 secondes quel commit a cassé les tests parmi 64 commits avec git bisect',
    sessionCode: `# Un bug de calcul vient d'être découvert sur HEAD, alors que le tag v0.1.0 marchait parfaitement :
git bisect start
git bisect bad HEAD                # On déclare la version actuelle cassée
git bisect good v0.1.0             # On déclare v0.1.0 saine

# Mode 100 % automatique : Git teste lui-même pytest (-q = quiet) à chaque milieu jusqu'au coupable !
git bisect run pytest -q
# -> a91d3f2 is the first bad commit (affiche l'auteur et la ligne fautive !)
git bisect reset                   # OBLIGATOIRE à la fin : quitte bisect et revient sur main`
  },
  {
    category: '3. Préparer (add -p / -u / -A), Commiter (-m / -v / --amend / --fixup) & Tags (-a)',
    commands: [
      {
        cmd: 'git add <fichier>   /   git add -u   /   git add -A',
        description: '<fichier> cible un chemin ; -u (--update) prépare tous les fichiers DÉJÀ suivis modifiés/supprimés (ignore les fichiers neufs !) ; -A prépare tout.',
        example: 'git add src/config.py tests/test_pricing.py',
        output: 'Prépare uniquement ces 2 fichiers sans embarquer de brouillon non suivi'
      },
      {
        cmd: 'git add -p <fichier>',
        description: '-p (--patch) découpe vos modifs bloc par bloc interactivement : y = oui, n = non, s = diviser le bloc, e = éditer, q = quitter en gardant les oui.',
        example: 'git add -p src/pricing.py',
        output: 'Stage this hunk [y,n,q,a,d,s,e,?]? -> commit chirurgical sans print DEBUG !'
      },
      {
        cmd: 'git commit -m "type(scope): résumé"   /   git commit -v',
        description: '-m (--message) passe le message en ligne sans ouvrir d’éditeur ; -v (--verbose) ouvre nano en affichant le diff complet en bas pour relecture finale.',
        example: 'git commit -m "feat(pricing): ajout remise automatique de 10% dès 200 EUR"',
        output: '[feature/remise 4b91e02] feat(pricing): ajout remise automatique...'
      },
      {
        cmd: 'git commit --amend [-m "..." | --no-edit]',
        description: '--amend remplace le dernier commit LOCAL (intègre vos nouveaux git add) ; -m change le titre ; --no-edit garde exactement l’ancien message sans ouvrir nano.',
        example: 'git add tests/test_pricing.py && git commit --amend --no-edit',
        output: 'Ajoute le fichier oublié dans le dernier commit sans créer de commit "oups"'
      },
      {
        cmd: 'git commit --fixup=<sha>   /   git commit --allow-empty',
        description: '--fixup marque ce commit pour être fusionné auto dans <sha> lors d’un rebase -i --autosquash ; --allow-empty crée un commit vide (ex: relancer la CI).',
        example: 'git commit --fixup=a4f92c1',
        output: '[feature/remise 9c12e04] fixup! feat(pricing): ajout remise automatique...'
      },
      {
        cmd: 'git mv <ancien> <nouveau>',
        description: 'Renomme ou déplace un fichier sur le disque ET prépare le renommage dans le Staging d’un seul coup (indispensable sous Windows/NTFS pour la casse).',
        example: 'git mv src/Config.py src/config.py',
        output: 'renamed: src/Config.py -> src/config.py (prêt dans le Staging)'
      },
      {
        cmd: 'git tag -a <version> -m "note"   [ -f ]',
        description: '-a (--annotated) crée un vrai objet Tag immuable (auteur + date + message -m), contrairement à un tag léger sans -a ; -f déplace un tag existant.',
        example: 'git tag -a v1.0.0 -m "Première version validée pour la production"',
        output: 'Crée l’objet tag annoté v1.0.0 dans .git/refs/tags/'
      },
      {
        cmd: 'git push origin <tag>   /   git push origin --tags',
        description: 'Par défaut git push N’ENVOIE PAS les tags ! origin v1.0.0 pousse un seul tag propre ; --tags pousse tous vos tags locaux d’un coup.',
        example: 'git push origin v1.0.0',
        output: ' * [new tag]         v1.0.0 -> v1.0.0'
      }
    ],
    sessionTitle: 'Oups, j’ai oublié un fichier dans mon commit local il y a 10 secondes (--amend --no-edit)',
    sessionCode: `# Vous venez de commiter src/pricing.py, mais vous avez oublié d'inclure tests/test_pricing.py !
git add src/pricing.py
git commit -m "feat(pricing): calcul TVA dynamique"

# Au lieu de faire un vilain 2e commit "oups oubli test", fusionnez-le dans le commit précédent :
git add tests/test_pricing.py
git commit --amend --no-edit       # --amend réécrit le dernier commit local ; --no-edit garde son message !
git show --stat HEAD               # -> Affiche bien src/pricing.py ET tests/test_pricing.py ensemble`
  },
  {
    category: '4. Branches (-a/-d/-D/-m), Merge (--ff-only / --no-ff / --squash), Rebase (-i / --onto) & Cherry-Pick (-x)',
    commands: [
      {
        cmd: 'git branch -a   /   git branch --show-current   /   git branch --merged main',
        description: '-a (--all) liste branches locales + distantes ; --show-current affiche la branche active ; --merged main liste les branches déjà intégrées dans main.',
        example: 'git branch -a',
        output: '* main   feature/promo-codes   remotes/origin/main'
      },
      {
        cmd: 'git branch -m <nouveau-nom>   /   git branch -d vs -D <branche>',
        description: '-m (--move) renomme votre branche active (corrige une faute de frappe !) ; -d (--delete) supprime si fusionnée ; -D (--delete --force) supprime même non fusionnée !',
        example: 'git branch -m feature/promo-codes && git branch -d ancienne-branche',
        output: 'Branche renommée proprement / branche fusionnée supprimée'
      },
      {
        cmd: 'git switch -c <nouvelle-branche>   /   git switch <branche>',
        description: '-c (--create) crée une nouvelle branche à partir de HEAD et bascule dessus ; sans -c, bascule simplement vers une branche existante (remplace checkout).',
        example: 'git switch -c feature/promo-codes',
        output: 'Switched to a new branch \'feature/promo-codes\''
      },
      {
        cmd: 'git merge --ff-only <b.>   vs   git merge --no-ff <b.> -m "..."',
        description: '--ff-only exige une Avance Rapide pure (0 commit de merge, échoue si divergence) ; --no-ff force toujours un commit de fusion explicite à 2 parents.',
        example: 'git switch main && git merge --no-ff feature/promo-codes -m "Merge promo-codes"',
        output: 'Merge made by the \'ort\' strategy.  src/config.py | 1 +'
      },
      {
        cmd: 'git merge --squash <branche>',
        description: '--squash rassemble les modifs de tous les commits de <branche> dans le Staging (sans créer de lien merge) pour n’en faire qu’1 seul commit atomique sur main.',
        example: 'git switch main && git merge --squash feat/flag-vip && git commit -m "feat(flags): FEATURE_VIP_TIER2"',
        output: 'Squash commit -- not updating HEAD -> [main 6c8a1f2] feat(flags): FEATURE_VIP_TIER2'
      },
      {
        cmd: 'git rebase [--autostash] main',
        description: 'Détache vos commits perso et les RECRÉE (nouveaux SHA !) au sommet de main ; --autostash met vos fichiers modifiés de côté avant et les remet après.',
        example: 'git switch feature/ma-tache-solo && git rebase --autostash main',
        output: 'Successfully rebased and updated refs/heads/feature/ma-tache-solo.'
      },
      {
        cmd: 'git rebase -i [--autosquash] HEAD~3',
        description: '-i (--interactive) ouvre la liste des 3 derniers commits (pick, reword, edit, squash, fixup, drop, exec) ; --autosquash range auto les commits --fixup.',
        example: 'git rebase -i --autosquash HEAD~3',
        output: 'Nettoie et condense vos brouillons locaux avant ouverture de la Pull Request'
      },
      {
        cmd: 'git rebase --onto <cible> <ancienne-base> <branche>',
        description: '--onto transplante chirurgicalement les commits compris entre <ancienne-base> et <branche> directement sur <cible> (ex: détacher une sous-branche vers main).',
        example: 'git rebase --onto main feature/parent-lent feature/sous-tache',
        output: 'Greffe feature/sous-tache directement sur main sans embarquer parent-lent'
      },
      {
        cmd: 'git rebase --continue / --skip / --abort   &   git merge --abort',
        description: 'Après résolution d’un conflit rebase (git add) : --continue poursuit (PAS git commit !) ; --skip saute un patch vide ; --abort annule tout et restaure ORIG_HEAD.',
        example: 'git merge --abort   # ou : git rebase --abort',
        output: 'Retour instantané à l’état exact d’avant la fusion ou le rebase'
      },
      {
        cmd: 'git cherry-pick [-x] [-n] <sha>',
        description: 'Copie un seul commit précis sur la branche active : -x inscrit "(cherry picked from commit <sha>)" dans le message (audit prod) ; -n (--no-commit) prépare sans commiter.',
        example: 'git switch main && git cherry-pick -x 9d3e12a',
        output: '[main 71c04f8] fix(api): correction crash /healthz (cherry picked from commit 9d3e12a)'
      }
    ],
    sessionTitle: 'Urgence en prod : récupérer UN seul correctif (cherry-pick -x) sans embarquer toute une branche en chantier',
    sessionCode: `# Sur feature/refonte-v2 (pas prête à livrer), le commit 9d3e12a corrige un bug critique de TVA :
git log feature/refonte-v2 --oneline -n 3
# f44a001 wip: nouveau design (inachevé)
# 9d3e12a fix(pricing): arrondi TVA à 2 décimales   <-- On ne veut QUE celui-ci !

git switch main
git switch -c hotfix/tva-arrondi
git cherry-pick -x 9d3e12a         # -x copie ce seul commit + trace le SHA source dans le message !
git push -u origin hotfix/tva-arrondi`
  },
  {
    category: '5. Travail en Équipe : Remote (add / -v / set-url), Fetch (-p), Pull (--ff-only / --rebase) & Push (-u / --force-with-lease)',
    commands: [
      {
        cmd: 'git remote add origin <url>   /   git remote -v',
        description: 'remote add enregistre l’adresse du serveur sous l’alias "origin" ; -v (--verbose) affiche les deux URL exactes (fetch = lecture, push = écriture).',
        example: 'git remote add origin ~/serveur-git/pulse-order.git && git remote -v',
        output: 'origin  /home/ubuntu/serveur-git/pulse-order.git (fetch / push)'
      },
      {
        cmd: 'git remote set-url origin <nouvelle-url>',
        description: 'Modifie l’adresse d’origin dans .git/config (ex: basculer d’un dépôt bare local vers Gitea, ou d’HTTPS vers SSH) sans jamais recloner.',
        example: 'git remote set-url origin http://127.0.0.1:3000/devops/pulse-order.git',
        output: 'Met à jour [remote "origin"] dans .git/config'
      },
      {
        cmd: 'git fetch origin --prune   (raccourci : git fetch -p)',
        description: 'Télécharge les nouveautés du serveur dans origin/* SANS modifier vos fichiers de travail ; --prune (-p) supprime les références distantes mortes.',
        example: 'git fetch origin --prune',
        output: 'From origin  - [deleted] (none) -> origin/feature/ancienne'
      },
      {
        cmd: 'git pull --ff-only   vs   git pull --rebase [--autostash] origin main',
        description: '--ff-only met à jour main uniquement si l’avance est droite ; --rebase rejoue vos petits commits locaux au-dessus du nouveau main (--autostash protège vos modifs).',
        example: 'git pull --rebase --autostash origin main',
        output: 'Successfully rebased and updated refs/heads/feature/ma-branche.'
      },
      {
        cmd: 'git push -u origin <branche>',
        description: '-u (--set-upstream) envoie votre branche (espace : serveur "origin", branche "<branche>") et mémorise le suivi pour les prochains git push / git pull.',
        example: 'git push -u origin feature/promo-codes',
        output: 'branch \'feature/promo-codes\' set up to track \'origin/feature/promo-codes\'.'
      },
      {
        cmd: 'git push --force-with-lease [--force-if-includes] origin <branche>',
        description: 'Remplace le dangereux --force après un rebase perso : refuse d’écraser la branche distante si un collègue a poussé un commit que vous n’avez pas encore vu !',
        example: 'git push --force-with-lease origin feature/ma-tache-solo',
        output: ' + 4a1b2c3...9f8e7d6 feature/ma-tache-solo -> origin (forced update safe)'
      },
      {
        cmd: 'git push origin --delete <branche>',
        description: '--delete supprime proprement une branche fonctionnalité sur le serveur distant une fois sa Pull Request fusionnée dans main.',
        example: 'git push origin --delete feature/promo-codes',
        output: ' - [deleted]         feature/promo-codes'
      }
    ],
    sessionTitle: 'Le rituel du matin sans jamais subir un git pull surprise (origin vs origin/main)',
    sessionCode: `# 1. Parler au réseau ("origin") pour télécharger ce que l'équipe a fait hier soir (0 modif sur vos fichiers) :
git fetch origin --prune

# 2. Comparer votre HEAD local au signet local mis à jour ("origin/main" avec slash) :
git log HEAD..origin/main --oneline
# -> c42f810 feat(api): ajout endpoint /metrics par Karim

# 3. Intégrer proprement en Avance Rapide stricte :
git merge --ff-only origin/main`
  },
  {
    category: '6. Stash (-u / show -p / apply / pop / branch), Restore (--source), Reset (--soft/--mixed/--hard), Revert (-m 1) & Reflog',
    commands: [
      {
        cmd: 'git stash push -u -m "note"   [ -a | -p | --keep-index ]',
        description: '-u (--include-untracked) inclut vos fichiers neufs (ignorés sans -u !) ; -m nomme le tiroir ; -a inclut .gitignore ; -p par bloc ; --keep-index garde le Staging.',
        example: 'git stash push -u -m "wip: formulaire paiement à moitié écrit"',
        output: 'Saved working directory and index state On feature/pay: wip...'
      },
      {
        cmd: 'git stash list   &   git stash show -p stash@{0}',
        description: 'list affiche la pile des tiroirs (stash@{0} = dernier créé) ; show -p (--patch) affiche le diff complet contenu dans le tiroir AVANT de l’appliquer.',
        example: 'git stash list && git stash show -p stash@{0}',
        output: 'Affiche toutes les lignes sauvegardées dans stash@{0} sans toucher à l’établi'
      },
      {
        cmd: 'git stash apply vs pop   /   git stash branch <nom>   /   drop',
        description: 'apply restaure en GARDANT le tiroir en secours ; pop restaure ET supprime le tiroir ; branch crée une branche sur le commit d’origine du stash ; drop supprime.',
        example: 'git stash apply stash@{0} && git stash drop stash@{0}',
        output: 'Restaure vos modifications en toute sécurité puis nettoie stash@{0}'
      },
      {
        cmd: 'git restore <f>   /   git restore --staged <f>   /   --source=<ref>',
        description: 'Sans flag : jette les modifs non préparées ; --staged sort du carton (annule git add, garde votre code) ; --source=v0.1.0 récupère le fichier tel qu’à v0.1.0.',
        example: 'git restore --source=v0.1.0 src/config.py',
        output: 'src/config.py reprend exactement son contenu du tag v0.1.0'
      },
      {
        cmd: 'git rm --cached <fichier>',
        description: '--cached détache un fichier suivi par erreur (ex: .env) de l’Index Git SANS l’effacer de votre disque dur Ubuntu (contrairement à git rm sans --cached !).',
        example: 'git rm --cached .env && git commit -m "chore: untrack .env"',
        output: 'rm \'.env\' (disparaît de Git, reste intact dans ls -la .env)'
      },
      {
        cmd: 'git reset --soft HEAD~1   vs   git reset [--mixed] HEAD~1',
        description: 'HEAD~1 recule d’1 génération : --soft défait le commit en gardant tout dans le Carton (--staged) ; --mixed (défaut) vide aussi le Carton mais garde vos fichiers.',
        example: 'git reset --soft HEAD~1',
        output: 'Commit défait, modifications prêtes à être re-commitées dans git diff --staged'
      },
      {
        cmd: 'git reset --hard <cible>   (ex: HEAD~1, ORIG_HEAD, origin/main)',
        description: '--hard recule HEAD, vide le Carton ET écrase les fichiers suivis sur le disque ! (ORIG_HEAD = signet auto avant un merge/rebase ; reflog sauve pendant 90j).',
        example: 'git fetch origin && git reset --hard origin/main',
        output: 'HEAD is now at 8f2c1a4 (clone exact de origin/main)'
      },
      {
        cmd: 'git revert <sha> --no-edit   [ -n | -m 1 <merge-sha> ]',
        description: 'Crée un commit inverse sûr sur main : --no-edit garde le message auto ; -n (--no-commit) cumule plusieurs reverts ; -m 1 désigne main lors du revert d’un Merge !',
        example: 'git revert 8f2c1a4 --no-edit && git push origin main',
        output: '[main d30a119] Revert "feat(config): ajout codes promo"'
      },
      {
        cmd: 'git reflog [-n 15]   /   git reflog show <branche>',
        description: 'Lit .git/logs/ (100 % local, gardé 90j) : -n limite le nombre de lignes ; supporte les sélecteurs HEAD@{2} ou main@{10.minutes.ago} pour tout ressusciter.',
        example: 'git reflog -n 5 && git branch sauvetage HEAD@{1}',
        output: '4b91e02 HEAD@{1}: commit: 4h de travail -> ressuscité !'
      },
      {
        cmd: 'git fsck --lost-found',
        description: '--lost-found scanne .git/objects/ et extrait dans .git/lost-found/other/ les commits orphelins et même les Blobs passés par git add sans jamais être commités !',
        example: 'git fsck --lost-found && ls .git/lost-found/other/',
        output: 'dangling blob 6e91a0... -> lisible via git cat-file -p !'
      },
      {
        cmd: 'git clean -nd   puis   git clean -fd   [ -x ]',
        description: '-n (--dry-run) simule sans rien effacer ; -f (--force) confirme la suppression irréversible des fichiers neufs ; -d inclut les dossiers ; -x inclut .gitignore !',
        example: 'git clean -nd',
        output: 'Would remove tmp_debug.log (vérifiez toujours -nd avant -fd !)'
      },
      {
        cmd: 'git filter-repo --path <fichier> --invert-paths [--force]',
        description: '--path cible le fichier sensible ; --invert-paths INVERSE le filtre (« garde tout le dépôt SAUF <fichier> ») pour le purger de 100 % des anciens commits.',
        example: 'git filter-repo --path .env --invert-paths --force',
        output: 'Parsed 42 commits... Completely removed .env from history'
      }
    ],
    sessionTitle: 'Interrompre son code à moitié écrit pour corriger une panne urgente sur main (git stash -u)',
    sessionCode: `# Vous êtes en plein milieu de src/pricing.py + un nouveau fichier neuf quand une alerte prod tombe :
git stash push -u -m "wip: refonte calcul panier"   # -u inclut le fichier neuf non suivi !
git status -s                                       # -> Vide ! Votre établi est 100 % propre.

# Vous basculez sur main, corrigez l'urgence, puis inspectez et reprenez votre tiroir :
git switch main
# ... (hotfix + commit + push) ...
git switch feature/panier
git stash show -p stash@{0}        # Vérifie le contenu du tiroir n°0
git stash pop                      # Ré-applique vos fichiers et vide stash@{0}`
  },
  {
    category: '7. Internes .git/ (cat-file -t/-p, count-objects -vH, gc), Exécution (-C, --git-dir) & Multi-OS (ls-files -s, --chmod)',
    commands: [
      {
        cmd: 'git count-objects -vH',
        description: '-v (--verbose) détaille objets libres (loose) vs Packfiles (.pack) ; -H (--human-readable) affiche les tailles en KiB / MiB lisibles.',
        example: 'git count-objects -vH',
        output: 'count: 18, size: 72.00 KiB, in-pack: 140, size-pack: 36.50 KiB'
      },
      {
        cmd: 'git cat-file -t <objet>   /   git cat-file -p <objet>',
        description: '-t affiche le TYPE interne (commit, tree, blob, tag) ; -p (pretty-print) décompresse zlib et affiche le texte brut (ex: HEAD, HEAD^{tree}, HEAD:src/config.py).',
        example: 'git cat-file -t HEAD && git cat-file -p HEAD',
        output: 'commit -> tree 3f2a19...  parent 1a8c04...  author Sarah Benali...'
      },
      {
        cmd: 'git gc --aggressive',
        description: 'Ramasse-miettes Git : --aggressive recalcule les deltas binaires optimaux pour compacter .git/objects/pack/ et purge les orphelins expirés (> 30/90j).',
        example: 'git gc --aggressive && du -sh .git/',
        output: 'Enumerating objects... pack-objects done (taille .git/ réduite)'
      },
      {
        cmd: 'git ls-files [-s] [fichier]   &   git update-index --chmod=+x <script>',
        description: 'ls-files vérifie si un fichier est dans l’Index (-s = --stage affiche le mode 100644/100755 + SHA) ; --chmod=+x force le bit exécutable Linux 100755 dans Git.',
        example: 'git update-index --chmod=+x scripts/ci-gate.sh && git ls-files -s scripts/ci-gate.sh',
        output: '100755 e69de29... 0   scripts/ci-gate.sh (exécutable en CI Linux !)'
      },
      {
        cmd: 'git -C <dossier> <commande>   /   git --git-dir=<chemin.git> <cmd>',
        description: '-C (majuscule) exécute Git comme si vous étiez dans <dossier> sans faire cd ; --git-dir cible directement la base .git d’un serveur --bare.',
        example: 'git -C /tmp/ci-build log --oneline -n 1',
        output: 'Exécute git log dans /tmp/ci-build sans quitter votre dossier courant'
      },
      {
        cmd: 'git config --global core.longpaths true',
        description: 'Autorise sous Windows (NTFS) les chemins dépassant la limite historique MAX_PATH de 260 caractères lors d’un git clone.',
        example: 'git config --global core.longpaths true',
        output: 'Évite l’erreur "Filename too long" en équipe mixte Windows/Linux'
      }
    ],
    sessionTitle: 'Ouvrir le capot de .git/ : suivre la chaîne HEAD -> Commit -> Tree -> Blob',
    sessionCode: `cat .git/HEAD                      # -> ref: refs/heads/main
cat .git/refs/heads/main           # -> 8f2c1a49e7b1... (le SHA de 40 caractères = 41 octets !)
git cat-file -t HEAD               # -> commit (type de l'objet)
git cat-file -p HEAD               # -> Affiche l'objet Commit (et le SHA de son Tree)
git cat-file -p HEAD^{tree}        # -> 100644 blob 5c1e82...   README.md
git cat-file -p HEAD:src/config.py # -> Affiche le contenu exact de src/config.py dans ce commit !`
  },
  {
    category: '8. Gros Fichiers Binaires avec Git LFS (Large File Storage)',
    commands: [
      {
        cmd: 'sudo apt install -y git-lfs && git lfs install',
        description: 'apt -y (--yes) installe le paquet Ubuntu git-lfs sans pause ; git lfs install active les filtres clean/smudge LFS dans ~/.gitconfig.',
        example: 'sudo apt install -y git-lfs && git lfs install',
        output: 'Git LFS initialized.'
      },
      {
        cmd: 'git lfs track "<motif>"',
        description: 'Inscrit dans .gitattributes que tout fichier correspondant au motif (ex: "*.onnx") doit être remplacé dans Git par un pointeur léger de ~130 octets.',
        example: 'git lfs track "*.onnx" "*.zip" && git add .gitattributes',
        output: 'Tracking "*.onnx"   Tracking "*.zip"'
      },
      {
        cmd: 'git lfs ls-files',
        description: 'Liste tous les fichiers binaires du commit actif réellement pris en charge par LFS (avec leur empreinte SHA-256 courte).',
        example: 'git lfs ls-files',
        output: 'b4e91c2a80 * models/fraud_detector.onnx'
      }
    ],
    sessionTitle: 'Versionner un modèle IA de 250 Mo sans faire exploser la taille de .git/',
    sessionCode: `git lfs install
git lfs track "*.onnx"
git add .gitattributes models/fraud_detector.onnx
git commit -m "feat(ml): ajout modèle ONNX via Git LFS"
# Preuve sous le capot : dans .git/objects/, le fichier ne pèse que 130 octets (pointeur SHA-256) !
git cat-file -p HEAD:models/fraud_detector.onnx
# -> version https://git-lfs.github.com/spec/v1  oid sha256:b4e91c...  size 262144000`
  },
  {
    category: '9. Commandes gh (GitHub CLI — Client API spécifique à GitHub.com, distinct de git !)',
    commands: [
      {
        cmd: 'gh auth login   /   gh auth status',
        description: 'Connecte le binaire séparé gh à l’API de GitHub.com (via navigateur ou Token PAT) ; auth status vérifie le compte et les permissions actives.',
        example: 'gh auth status',
        output: 'Logged in to github.com account sarah-devops (scopes: repo, workflow)'
      },
      {
        cmd: 'gh repo create <nom> --public --add-readme   [ --private ]',
        description: 'Crée un dépôt sur GitHub.com sans ouvrir le navigateur : --public (ou --private) règle la visibilité ; --add-readme initialise README.md.',
        example: 'gh repo create pulse-order-team --public --add-readme',
        output: 'Created repository sarah-devops/pulse-order-team on GitHub'
      },
      {
        cmd: 'gh pr create --base main --head <branche> --fill',
        description: 'Ouvre une Pull Request GitHub : --base = branche cible ; --head = votre branche ; --fill remplit auto titre/description depuis vos commits (ou --title / --body).',
        example: 'gh pr create --base main --head feature/promo-codes --fill',
        output: 'https://github.com/formateur/pulse-order-team/pull/12'
      },
      {
        cmd: 'gh pr list   /   gh pr checks   /   gh run list --limit 5',
        description: 'pr list liste les PR ouvertes ; pr checks affiche le verdict CI de la PR ; run list (--limit N) liste les N dernières exécutions GitHub Actions.',
        example: 'gh pr checks',
        output: 'All checks were successful (2 successful, 0 failing)'
      },
      {
        cmd: 'gh pr review <N> --approve   |   --request-changes -b "motif"',
        description: '--approve valide officiellement la PR #<N> ; --request-changes bloque la fusion en exigeant une correction expliquée dans -b (--body).',
        example: 'gh pr review 12 --request-changes -b "Ajoute un test cas vide STP"',
        output: 'Reviewed pull request #12 (Changes requested)'
      },
      {
        cmd: 'gh pr merge <N> --squash --delete-branch',
        description: 'Fusionne la PR #<N> : --squash condense tous les commits de la PR en 1 seul sur main ; --delete-branch nettoie automatiquement la branche feature.',
        example: 'gh pr merge 12 --squash --delete-branch',
        output: 'Squashed and merged pull request #12 + deleted branch feature/promo-codes'
      }
    ],
    sessionTitle: 'Rappel vital : git (universel, toutes forges & hors-ligne) vs gh (API GitHub) / glab (GitLab) / tea (Gitea)',
    sessionCode: `# 1. Le code et les branches se gèrent TOUJOURS avec "git" (universel) :
git switch -c feature/fix-tva
git add src/pricing.py && git commit -m "fix(tva): arrondi centime"
git push -u origin feature/fix-tva

# 2. La Pull Request et la CI GitHub.com se pilotent au choix dans le navigateur OU via "gh" :
gh pr create --base main --head feature/fix-tva --fill
gh pr checks`
  }
];

export const GIT_CONFLICT_COURSE_FR = {
  introTitle: "Comprendre les Conflits Git sans stress : ce n'est PAS une erreur !",
  introParagraphs: [
    "Quand le terminal affiche « CONFLICT (content): Merge conflict in src/config.py » — ou quand GitHub affiche « This branch has conflicts that must be resolved » sur votre Pull Request — le premier réflexe d'un débutant est de croire qu'il a tout cassé. Rassurez-vous : rien n'est cassé, et aucun travail n'est perdu.",
    "Dans 95 % des cas, même si deux développeurs modifient le même fichier (l'un en haut à la ligne 5, l'autre en bas à la ligne 60), Git est assez intelligent pour combiner les deux changements automatiquement.",
    "Le scénario classique en entreprise (sur un dépôt partagé) : Dev A et Dev B partent tous les deux de la même version de main et ouvrent chacun une Pull Request en modifiant LA MÊME LIGNE de src/config.py (ex : REQUEST_TIMEOUT_MS = 2500 vs 8000). La PR de Dev A est approuvée et fusionnée en premier dans main. Aussitôt, la PR de Dev B passe en conflit sur GitHub ! Dev B doit alors rapatrier le nouveau main sur sa branche (git fetch origin && git merge origin/main), trancher humainement, commiter et faire git push : sa PR repasse immédiatement au VERT pour approbation."
  ],
  markerExample: `<<<<<<< HEAD
REQUEST_TIMEOUT_MS = 8000
DEFAULT_TAX_RATE = 0.12
=======
REQUEST_TIMEOUT_MS = 2500
DEFAULT_TAX_RATE = 0.09
>>>>>>> origin/main`,
  markerLegend: [
    {
      marker: '<<<<<<< HEAD',
      meaning: 'Début de VOTRE version actuelle (celle présente sur votre branche feature au moment où vous lancez git merge origin/main).'
    },
    {
      marker: '=======',
      meaning: 'La ligne de séparation au milieu : au-dessus se trouve votre version, en dessous se trouve la version qui vient d’arriver sur origin/main.'
    },
    {
      marker: '>>>>>>> origin/main',
      meaning: "Fin de la version ENTRANTE (le travail du collègue qui vient d'être approuvé et fusionné dans main)."
    }
  ],
  steps: [
    "Si le conflit apparaît sur une Pull Request GitHub : sur votre VM Ubuntu, récupérez le nouveau main et fusionnez-le dans VOTRE branche (git fetch origin && git merge origin/main).",
    "Repérez les fichiers concernés avec git status (marqués « both modified » / UU), puis ouvrez le fichier dans nano ou VS Code et décidez avec votre collègue quelle valeur finale garder.",
    "Nettoyez complètement les 3 lignes de balises Git (<<<<<<< HEAD, ======= et >>>>>>> origin/main) pour qu'il ne reste que du code Python valide.",
    "Enregistrez puis tapez git add src/config.py : dans Git, git add sur un fichier en conflit signifie « J'ai résolu ce fichier, il est prêt ! ».",
    "Finalisez avec git commit -m \"fix: résolution du conflit avec main\" puis git push origin <votre-branche> : la Pull Request repasse aussitôt au VERT sur GitHub !"
  ],
  rescueMatrix: [
    {
      panic: "Ma Pull Request sur GitHub dit « This branch has conflicts that must be resolved » après la fusion d'un collègue !",
      fix: 'git fetch origin && git merge origin/main -> résoudre -> git add <fichier> && git commit && git push',
      note: 'Rapatrie le nouveau main dans votre branche, marque le fichier résolu (git add) et débloque la PR.'
    },
    {
      panic: "J'ai modifié un fichier dans mon éditeur, c'est n'importe quoi, je veux revenir au propre.",
      fix: 'git restore src/config.py',
      note: 'Annule vos modifications non préparées sur ce fichier.'
    },
    {
      panic: "J'ai fait git add trop vite sur un fichier que je ne voulais pas commiter.",
      fix: 'git restore --staged src/config.py',
      note: 'Sort le fichier du carton sans effacer votre code.'
    },
    {
      panic: "J'ai commité un fichier secret (.env) ou un fichier log par erreur !",
      fix: 'Ajoutez-le dans .gitignore puis : git rm --cached .env && git commit -m "chore: untrack env"',
      note: 'Le fichier disparaît de Git mais reste intact sur votre disque.'
    },
    {
      panic: "J'ai fait une faute dans le message de mon tout dernier commit (pas encore poussé).",
      fix: 'git commit --amend -m "feat: message corrigé"',
      note: "Remplace uniquement l'étiquette du dernier commit local."
    },
    {
      panic: 'Je dois changer de branche tout de suite, mais mon code actuel est à moitié écrit.',
      fix: 'git stash push -u -m "wip"   (puis plus tard : git stash pop)',
      note: 'Range votre brouillon (-u = inclut aussi vos fichiers neufs non suivis !) dans stash@{0} le temps de changer de branche.'
    },
    {
      panic: 'Je suis en plein conflit de merge et je panique, je veux juste annuler la fusion.',
      fix: 'git merge --abort',
      note: 'Remet instantanément votre dépôt dans son état exact avant le merge.'
    },
    {
      panic: 'Un commit contenant un bug a déjà été poussé sur main devant toute l’équipe.',
      fix: 'git revert <sha> --no-edit',
      note: "Crée un nouveau commit qui annule proprement l'effet du bug sans casser l'historique partagé."
    },
    {
      panic: 'Je vois « HEAD detached » (HEAD détaché), je ne suis plus sur aucune branche !',
      fix: 'git switch main   (ou git switch -c ma-branche pour garder vos essais)',
      note: 'Rattache immédiatement votre curseur à une vraie branche.'
    }
  ],
  forcePushRescueDiagram: `sequenceDiagram
  actor DevA as Dev A (Auteur de la gaffe)
  participant SRV as Serveur Git (origin/main)
  actor DevB as Dev B (Collègue / Agent Jenkins)
  DevA->>SRV: 1. OUPS : git push --force origin main (4 000 commits écrasés !)
  Note over SRV: main ne contient plus qu'1 commit... Panique générale !
  Note over DevB: STOP : Dev B ne fait PAS git pull ! Son .git/objects/ contient toujours les 4 000 commits intacts !
  DevB->>SRV: 2. git push --force-with-lease origin <DERNIER_BON_SHA>:main
  Note over SRV: 100 % des 3 ans d'historique sont restaurés en 10 secondes !`,
  catastrophes: [
    {
      id: 'cat-1-wipe-history',
      severity: 'CRITIQUE',
      title: 'Catastrophe N°1 — Tout l’historique du serveur écrasé (git push --force sur main)',
      story: "Un développeur initialise un nouveau dossier vide (git init), ajoute 1 fichier, relie origin et tape git push -f origin main (ou force un vieux rebase) : 3 ans et 4 000 commits de toute l'entreprise disparaissent instantanément de GitHub / GitLab / Gitea !",
      underTheHood: "Git est un système DISTRIBUÉ : le serveur distant n'est qu'une copie parmi d'autres ! Tant qu'un seul collègue (ou le dernier workspace Jenkins CI, ou le reflog de l'auteur) n'a pas purgé son .git/objects/, le graphe complet des 4 000 commits existe toujours intégralement.",
      rescueCommands: `# CAS A — Depuis le PC d'un collègue qui n'a PAS encore fait git fetch/pull :
# (Syntaxe <SHA>:main avec deux-points ":" = "envoie ce commit précis <SHA> pour qu'il devienne la branche main du serveur")
git log origin/main --oneline -n 5          # Vérifier le dernier bon SHA (ex: 7f3a91c)
git push --force-with-lease origin 7f3a91c:main

# CAS B — Depuis le PC même de celui qui a fait la bêtise (grâce au reflog local de origin/main) :
git reflog show origin/main -n 10           # Retrouver l'ancien SHA juste avant le force-push
git push --force-with-lease origin <ANCIEN_SHA_SAIN>:main`,
      prevention: 'Activez immédiatement Branch Protection sur main ( GitHub / Gitea ) ou git config receive.denyNonFastForwards true sur un serveur bare : le serveur rejettera catégoriquement tout --force !'
    },
    {
      id: 'cat-2-shared-rebase',
      severity: 'MAJEUR',
      title: 'Catastrophe N°2 — Le cauchemar du git rebase sur une branche partagée (Commits doublés !)',
      story: "Deux développeurs travaillent ensemble sur feature/panier. Dev A fait git rebase main puis git push -f. Dev B (qui possède encore les anciens commits sur sa VM) fait un simple git pull puis git push : soudain, 30 commits apparaissent EN DOUBLE dans l'historique et les mêmes conflits reviennent en boucle !",
      underTheHood: "Un rebase ne déplace pas les commits : il fabrique de NOUVEAUX commits avec de nouveaux numéros SHA (C1 -> C1'). Quand Dev B fait git pull (merge), Git croit que C1 et C1' sont deux travaux différents et fusionne les deux lignées !",
      rescueCommands: `# 1. Si vous êtes actuellement coincé au milieu d'un rebase infernal (étape 4/18) :
git rebase --abort

# 2. Si votre collègue a rebasé la branche partagée et que vous n'avez PAS de commit local inédit :
git fetch origin
git switch feature/panier
git reset --hard origin/feature/panier      # S'aligne proprement sur les nouveaux SHA sans fusionner !

# 3. Si vous aviez 1 commit personnel inédit au-dessus de l'ancienne branche :
git fetch origin
git rebase --onto origin/feature/panier <ANCIEN_SHA_PARTAGE> feature/panier`,
      prevention: "Règle d'Or absolue : on ne fait git rebase QUE sur une branche strictement personnelle. Dès que 2 humains poussent sur la même branche, utilisez uniquement git merge."
    },
    {
      id: 'cat-3-deleted-branch',
      severity: 'FRÉQUENT',
      title: 'Catastrophe N°3 — Branche de 2 semaines supprimée avant fusion (git branch -D)',
      story: "En voulant faire le ménage dans ses branches locales, un développeur tape git branch -D feature/facturation (avec un -D majuscule qui ignore l'alerte de sécurité), puis réalise avec horreur que sa branche n'avait jamais été poussée ni fusionnée dans main !",
      underTheHood: "Une branche dans Git n'est PAS un dossier contenant vos fichiers : ce n'est qu'un post-it texte de 41 octets (.git/refs/heads/feature/facturation). Le supprimer retire le post-it, mais tous vos commits restent intacts pendant 90 jours dans .git/objects/ !",
      rescueCommands: `# 1. Ouvrir la boîte noire reflog et repérer le dernier message de commit de la branche :
git reflog -n 20

# 2. Recréer la branche exactement sur ce numéro SHA :
git branch feature/facturation <SHA_RETROUVE>
git switch feature/facturation              # Vos 2 semaines de code sont de retour à 100 % !`,
      prevention: 'Utilisez toujours git branch -d (minuscule) au quotidien : Git refusera poliment de supprimer toute branche non fusionnée.'
    },
    {
      id: 'cat-4-clean-untracked',
      severity: 'IRRÉVERSIBLE',
      title: 'Catastrophe N°4 — La SEULE vraie perte définitive : git clean -fdx ou git restore . sans git add',
      story: "Vous codez toute la matinée sur 4 nouveaux fichiers sans faire aucun git add ni git commit. En voulant nettoyer des fichiers temporaires, vous copiez-collez git clean -fdx (ou git restore . sur un fichier modifié) : tout votre travail de la matinée est désintégré.",
      underTheHood: "C'est la frontière vitale à connaître : tant qu'un fichier n'a JAMAIS été passé par git add, aucun objet Blob n'existe dans .git/objects/ (ni dans reflog). En revanche, si vous aviez fait ne serait-ce qu'UN SEUL git add (même sans commit !), le Blob existe bel et bien dans .git/objects/ !",
      rescueCommands: `# 1. Si vous aviez fait au moins UN "git add" avant un reset --hard malheureux :
git fsck --lost-found                       # Extrait tous les Blobs orphelins dans .git/lost-found/other/ !
ls -la .git/lost-found/other/
git cat-file -p <SHA_DU_BLOB>               # Affiche le code source sauvé !

# 2. Si aucun git add n'avait jamais été fait :
# Git ne peut rien faire -> vérifiez immédiatement l'historique local de votre éditeur (VS Code Timeline) !

# 3. Réflexe préventif OBLIGATOIRE avant tout git clean : toujours lancer -nd (--dry-run) !
git clean -nd                               # Affiche la liste sans RIEN supprimer`,
      prevention: 'Ne tapez JAMAIS git clean -fd sans avoir d’abord vérifié la liste avec git clean -nd, et faites des commits de brouillon réguliers sur votre branche (ou git stash -u).'
    },
    {
      id: 'cat-5-rm-dot-git',
      severity: 'MAJEUR',
      title: 'Catastrophe N°5 — Supprimer le dossier .git/ (rm -rf .git) vs supprimer src/ (rm -rf src/)',
      story: "Deux erreurs opposées : (A) un script mal écrit fait rm -rf src/ et efface tout votre code Python ; (B) un débutant voulant « réinitialiser un conflit » tape rm -rf .git !",
      underTheHood: "Dans le cas A (rm -rf src/), votre code est intact dans .git/objects/ : réparation en 0,1s. Dans le cas B (rm -rf .git), vos fichiers .py sont toujours là sur l'établi, mais vous avez détruit tout l'historique, les branches et le lien avec origin !",
      rescueCommands: `# CAS A — Vous avez supprimé vos fichiers source (rm -rf src/), mais .git/ est toujours là :
git restore .                               # 100 % du projet réapparaît en un éclair !

# CAS B — Vous avez détruit .git/ (rm -rf .git), mais le dépôt existe sur origin :
cd ..
git clone <URL_ORIGIN> pulse-order-rescue   # Recloner l'historique propre à côté
cp -r pulse-order/src/* pulse-order-rescue/src/
cd pulse-order-rescue && git status && git diff`,
      prevention: "Ne touchez jamais manuellement à rm dans .git/ (à la seule exception d'un fichier verrou fantôme .git/index.lock après un crash avéré)."
    },
    {
      id: 'cat-6-detached-commits',
      severity: 'FRÉQUENT',
      title: 'Catastrophe N°6 — Commiter pendant 4 heures en « HEAD détaché » puis les voir disparaître',
      story: "Vous faites git checkout v0.1.0 pour tester une ancienne version, vous oubliez que vous êtes en Detached HEAD, vous codez et faites 4 commits, puis vous tapez git switch main : vos 4 commits se volatilisent instantanément !",
      underTheHood: "En mode HEAD détaché, HEAD avançait directement de commit en commit sans faire avancer aucun nom de branche. Dès que HEAD repart sur main, vos 4 commits deviennent « orphelins » (dangling commits) — mais restent protégés 90 jours par reflog !",
      rescueCommands: `# 1. Retrouver le SHA du dernier commit créé avant le "git switch main" :
git reflog -n 10

# 2. Poser immédiatement une vraie branche sur ce SHA pour le sauver :
git branch feature/sauvetage-detached <SHA_ORPHELIN>
git switch main
git merge feature/sauvetage-detached`,
      prevention: 'Pour repartir d’un tag ou d’un ancien commit afin de coder, créez toujours une branche dès la première seconde : git switch -c hotfix/v0.1.1 v0.1.0.'
    },
    {
      id: 'cat-7-leaked-secret',
      severity: 'SÉCURITÉ',
      title: 'Catastrophe N°7 — Clé secrète (.env / mot de passe DB / clé Cloud) ou fichier 500 Mo déjà poussé',
      story: "Un développeur pousse par erreur un fichier .env contenant le mot de passe de production (ou une archive vidéo de 500 Mo). Paniqué, il fait vite git rm .env && git commit -m \"suppression\" && git push en croyant avoir effacé sa trace.",
      underTheHood: "FAUX SENTIMENT DE SÉCURITÉ : le commit n°2 ne fait qu'enregistrer que .env n'est plus présent dans l'arbre actuel, mais le commit n°1 contenant le mot de passe en clair (ou le Blob de 500 Mo) reste téléchargeable par n'importe qui via git log -p !",
      rescueCommands: `# ÉTAPE 1 ABSOLUE (< 60 secondes) : RÉVOQUER / CHANGER LE MOT DE PASSE !
# Des robots scannent les dépôts publics en moins de 10 secondes : un secret poussé est grillé à vie.

# ÉTAPE 2 : Réécrire tout l'historique (--invert-paths = "garde tout le projet SAUF .env" !) :
sudo apt install -y git-filter-repo
git filter-repo --path .env --invert-paths

# ÉTAPE 3 : Rattacher origin (retiré par sécurité par filter-repo), ignorer .env et pousser toutes les branches (--all) :
git remote add origin <URL_ORIGIN>
echo ".env" >> .gitignore && git add .gitignore && git commit -m "chore: ignore .env"
git push --force origin --all`,
      prevention: 'Installez un hook pre-commit bloquant les motifs de secrets (pratiqué à l’Étape 12 du TP Jour 1 !) et injectez vos secrets via HashiCorp Vault au Jour 4.'
    },
    {
      id: 'cat-8-stuck-rebase-merge',
      severity: 'FRÉQUENT',
      title: 'Catastrophe N°8 — Coincé dans un champ de ruines au milieu d’un rebase ou merge géant',
      story: "Vous lancez un rebase ou un merge de 25 commits : des conflits éclatent partout, vous éditez à moitié 6 fichiers, rien ne marche plus, et Git refuse de changer de branche (« error: you need to resolve your current index first »).",
      underTheHood: "Tant que le dossier temporaire .git/rebase-merge/ ou le fichier .git/MERGE_HEAD existe, Git est dans un état transactionnel intermédiaire — et garde précieusement le SHA exact d'avant l'opération dans ORIG_HEAD !",
      rescueCommands: `# 1. Vérifier quelle opération exacte est bloquée :
git status

# 2. Appuyer sur le bouton d'annulation correspondant (retour 100 % propre garanti !) :
git merge --abort                           # Si un merge est en cours
git rebase --abort                          # Si un rebase est en cours
git cherry-pick --abort                     # Si un cherry-pick est en cours`,
      prevention: 'Avant une opération délicate (gros rebase), posez un tag ou une branche témoin gratuite en 1 seconde : git branch sauvegarde-avant-rebase.'
    }
  ]
};

export const CI_THEORY_CHAPTERS_FR = [
  {
    id: 'ci-ch1',
    title: "1. Pourquoi l’Intégration Continue (Ruff + Bandit + Pytest) si j’ai Déjà Testé à la Main ? — Les 5 Vrais « Pourquoi »",
    paragraphs: [
      "Question légitime au début du Jour 2 : « J'ai lancé mon serveur Python, j'ai cliqué sur mon navigateur, ça marche ! Pourquoi perdre du temps à écrire des tests Pytest, configurer Ruff, Bandit et un portail CI ? »",
      "• POURQUOI N°1 — Stopper les Régressions Silencieuses (« Je répare A, je casse B sans le voir ») : un humain ne peut pas re-tester manuellement 40 cas métier (codes promo, TVA, paniers vides, erreurs 400) après chaque petit changement. Pytest rejoue 500 vérifications en 0,2 seconde à chaque commit.",
      "• POURQUOI N°2 — Le Coût Exponentiel des Bugs (1x en dev vs 100x en production) : bloquer une division par zéro ou une TVA négative en 1 seconde avant la fusion coûte 1 minute ; la découvrir après facturation de 10 000 clients coûte des jours de crise.",
      "• POURQUOI N°3 — Éliminer l'Enfer de l'Intégration & le « Ça marche sur mon PC » : au lieu de fusionner 2 mois de travail de 5 équipes d'un coup, chaque petit commit est vérifié automatiquement sur un Runner vierge et neutre (VERT = fusion autorisée, ROUGE = fusion bloquée).",
      "• POURQUOI N°4 — La Sécurité Shift-Left Automatisée : aucun humain ne mémorise 200 000 failles CVE ni ne repère chaque eval() ou mot de passe oublié ; Ruff, Bandit (SAST), pip-audit (SCA) et SonarQube veillent en permanence.",
      "• POURQUOI N°5 — Spécial Ingénieurs Data & Forecast : prouver en 0,1 s sur des Mock Data synthétiques à graine fixe (seed=42) qu'un refactor ne casse ni le MAPE ni ne crée de Data Leakage (fuite du futur), sans jamais toucher au Data Warehouse de production."
    ],
    mermaidDiagram: `flowchart LR
  PUSH["git push / PR"] --> S1["1. Linter Statique"]
  S1 -->|"exit 0"| S2["2. Tests Unitaires"]
  S2 -->|"exit 0"| S3["3. Tests Intégration API"]
  S3 -->|"exit 0"| S4["4. Couverture >= 80%"]
  S4 -->|"exit 0"| OK["CI VERT : Fusion autorisée"]

  S1 -.->|"exit 1 (Fail-Fast)"| FAIL["CI BLOQUÉ"]
  S2 -.->|"exit 1 (Fail-Fast)"| FAIL
  S3 -.->|"exit 1 (Fail-Fast)"| FAIL`,
    mermaidCaption: 'Chaîne Fail-Fast du Jour 2 : le premier contrôle en échec (exit != 0) stoppe immédiatement le portail CI.',
    callout: {
      title: 'Notre application autonome du Jour 2 : PulseOrder (src/config.py + src/pricing.py + src/app.py)',
      body: "Ce Jour 2 est 100 % autonome : aucune dépendance à un fichier d'un autre jour ! Vous créez ces trois fichiers directement à l'Étape 1 du TP Ubuntu (et ils sont aussi disponibles dans l'onglet « 3. Fichiers & Scripts »). Voici le code exact que tous les tests de ce cours importent :"
    },
    codeLabel: 'Fichiers 1 & 2 — Configuration (src/config.py) & Cerveau métier pur (src/pricing.py)',
    codeExample: `# === src/config.py (Constantes partagées — inclus directement dans ce Jour 2) ===
SERVICE_NAME = "pulse-order"
REQUEST_TIMEOUT_MS = 5000
DEFAULT_TAX_RATE = 0.08
PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}

# === src/pricing.py (d'où vient calculate_order_summary !) ===
from src.config import DEFAULT_TAX_RATE, PROMO_CODES

FREE_SHIPPING_THRESHOLD = 100.0
STANDARD_SHIPPING_FEE = 12.0


def calculate_order_summary(items, promo_code=None, tax_rate=DEFAULT_TAX_RATE):
    # 1. Validation défensive : rejeter immédiatement toute entrée invalide (ValueError)
    if not isinstance(items, list) or len(items) == 0:
        raise ValueError("La commande doit contenir au moins un article.")
    if tax_rate < 0 or tax_rate > 0.5:
        raise ValueError("Le taux de TVA doit être compris entre 0 et 0.5.")

    # 2. Calcul du sous-total brut (prix >= 0, quantité > 0)
    subtotal = 0.0
    for item in items:
        price = item.get("price", -1)
        qty = item.get("quantity", 0)
        if not isinstance(price, int | float) or price < 0 or qty <= 0:
            raise ValueError(f"Article invalide : {item.get('name', 'inconnu')}")
        subtotal += price * qty

    # 3. Normalisation du code promo (" devops20 " -> "DEVOPS20") & remise
    normalized = promo_code.strip().upper() if promo_code else None
    discount_rate = PROMO_CODES.get(normalized, 0.0) if normalized else 0.0
    discount_amount = round(subtotal * discount_rate, 2)
    discounted_subtotal = round(subtotal - discount_amount, 2)

    # 4. Port offert dès 100 € APRÈS remise, puis TVA et total arrondis au centime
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
    }`,
    secondaryCodeLabel: 'Fichier 2 — Couche Web HTTP Tornado : src/app.py (d’où vient make_app !)',
    secondaryCodeExample: `import json, os
import tornado.ioloop, tornado.web
from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary

class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        self.set_status(200)
        self.write({"status": "ok", "service": SERVICE_NAME})

class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        try:
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"), payload.get("promo_code"), payload.get("tax_rate", 0.08)
            )
            self.set_status(200)
            self.write({"ok": True, "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})

def make_app():
    return tornado.web.Application([(r"/healthz", HealthHandler), (r"/api/quote", QuoteHandler)])

if __name__ == "__main__":
    app = make_app()
    app.listen(int(os.environ.get("PORT", "8888")), address="0.0.0.0")  # nosec B104
    tornado.ioloop.IOLoop.current().start()`
  },
  {
    id: 'ci-ch3',
    title: '2. Pourquoi Ruff vs Pourquoi Pytest ? (AST, Quand Utiliser Qui, .venv, Couverture Lignes vs Branches & Exit Codes)',
    paragraphs: [
      "Question essentielle des débutants : « Pourquoi installer Ruff ET Pytest ? Si mes tests Pytest passent, à quoi sert Ruff ? Et si Ruff ne trouve aucune erreur, pourquoi écrire des tests Pytest ? » — La réponse tient en une phrase : Ruff inspecte la FORME et la STRUCTURE du code SANS l'exécuter (en 20 ms via un AST — Arbre Syntaxique Abstrait), tandis que Pytest EXÉCUTE réellement votre code avec des données pour vérifier la LOGIQUE MÉTIER !",
      "• Pourquoi Ruff (et pas seulement Pytest) ? Si une faute de frappe (return len(crt)) se cache dans un bloc 'if erreur_rare:' qu'aucun test n'a encore exécuté, Pytest reste 100 % VERT mais la production plantera ! Ruff lit 100 % des lignes de tous vos fichiers en 0,02 s et bloque immédiatement F821 (variable inconnue), B006 (liste mutable par défaut partagée entre clients), F401 (import mort) et le formatage d'équipe.",
      "• Pourquoi Pytest (et pas seulement Ruff) ? Si vous écrivez 'discount = subtotal * 0.20' au lieu de '0.10', ou 'if total > 100' au lieu de '>= 100', votre Python est syntaxiquement parfait : Ruff affiche 100 % VERT ! Seul Pytest (en exécutant le calcul et en comparant le résultat avec assert) attrape les bugs métier.",
      "• Quand les DEUX ? TOUJOURS les deux, dans l'ordre Fail-Fast (1. Ruff en 0,02 s -> 2. Bandit SAST -> 3. Pytest + Couverture) : Ruff rejette les fautes triviales instantanément avant de dépenser des secondes à lancer les tests !",
      "• Couverture Lignes vs Branches & Exit Codes UNIX : la couverture de LIGNES vérifie si une ligne a tourné ; la couverture de BRANCHES (--cov-branch) vérifie que le Vrai ET le Faux de chaque 'if' ont été testés. Enfin, chaque outil communique son verdict au Runner CI via un entier appelé Exit Code ($?) : 0 = SUCCÈS, != 0 = ÉCHEC qui coupe immédiatement le pipeline (set -euo pipefail)."
    ],
    comparisonTable: [
      {
        methode: 'Ruff seul (Analyse Statique AST)\n~0,02 s · Sans exécuter le code',
        principe: 'Attrape : fautes de frappe dans branches non testées (F821), imports morts (F401), pièges Python (B006 cart=[]), style/formatage.',
        quand: 'EN PREMIER dans le portail CI (et à chaque sauvegarde dans l’éditeur) — mais AVEUGLE aux erreurs de calcul métier !'
      },
      {
        methode: 'Pytest seul (Analyse Dynamique)\n~0,1–2 s · Exécute le code réel',
        principe: 'Attrape : mauvaises formules (TVA, remises, arrondis), seuils off-by-one (> vs >=), contrats HTTP/JSON cassés, Data Leakage Forecast.',
        quand: 'Pour prouver le comportement métier réel — mais AVEUGLE au code mort, au formatage et aux branches non exécutées !'
      },
      {
        methode: 'Ruff + Bandit + Pytest + pip-audit\n(Combinaison Obligatoire Fail-Fast)',
        principe: '4 filets complémentaires : Forme/AST (Ruff) -> Failles code (Bandit) -> Logique métier (Pytest) -> CVE librairies (pip-audit).',
        quand: 'TOUJOURS ensemble dans ./scripts/ci-gate.sh et Jenkins : chaque outil couvre les angles morts exacts des trois autres.'
      }
    ],
    subTopics: [
      {
        subtitle: "Définition explicite : qu’est-ce que Ruff ? (Linter AST + Formateur Python écrit en Rust)",
        text: "Ruff est un outil open-source écrit en Rust qui réunit en un seul binaire ultra-rapide (quelques millisecondes, 10 à 100× plus rapide que les anciens outils Python Flake8 + isort + Black + pyupgrade) deux rôles bien distincts : (1) le Linter statique (ruff check .) qui parse l’Arbre Syntaxique Abstrait (AST) de tous vos fichiers SANS exécuter Python pour bloquer fautes de frappe (F821), imports morts (F401), imports mal triés (I001) et pièges Python comme une liste mutable par défaut (B006), avec correction automatique possible (--fix) ; (2) le Formateur (ruff format --check . / ruff format .) qui impose exactement les mêmes espaces, guillemets et longueurs de ligne à toute l’équipe. Limite assumée : Ruff contrôle la qualité et la forme du code, jamais la sécurité (rôle de Bandit) ni la justesse des calculs métier (rôle de Pytest)."
      },
      {
        subtitle: 'Isolation (.venv) & Épinglage des versions (requirements.txt avec ==)',
        text: "Sur Ubuntu 24.04, on n'installe JAMAIS de paquets avec pip install globalement (risque de casser l'OS). On crée un environnement virtuel isolé (python3 -m venv .venv) et on fige les versions exactes dans requirements.txt (ex : tornado==6.6.1, pytest==9.0.3). Sans ==, une mise à jour majeure d'une librairie 6 mois plus tard peut casser votre pipeline CI du jour au lendemain !"
      },
      {
        subtitle: 'La Couverture de Code (pytest-cov) — et son piège classique !',
        text: "L'option pytest --cov=src --cov-report=term-missing --cov-fail-under=80 mesure exactement quelles lignes de src/ ont été exécutées par vos tests et affiche les numéros de lignes non couvertes (Missing). ATTENTION AU PIÈGE : 100 % de couverture ne garantit pas 0 bug si vos tests oublient les assertions (assert) ! La couverture sert avant tout à repérer les branches if/else oubliées."
      }
    ],
    codeLabel: '3 vrais bugs de production bloqués en 20 ms par l’AST Ruff (sans même lancer Python !)',
    codeExample: `# === CODE BUGGÉ (soumis en Pull Request par un développeur pressé) ===
import os                                          # -> Ruff F401 : import mort qui pollue le module

def add_to_cart(item, cart=[]):                    # -> Ruff B006 : PIÈGE CRITIQUE ! La liste [] est partagée
    cart.append(item)                              #    entre TOUS les clients en mémoire (fuite de paniers !)
    return len(crt)                                # -> Ruff F821 : faute de frappe "crt" (NameError en prod !)

# === SORTIE RÉELLE DE "ruff check src/" (exit code 1 -> CI BLOQUÉE en 0.02s !) ===
# src/cart.py:1:8: F401 [*] 'os' imported but unused
# src/cart.py:3:27: B006 Do not use mutable data structures for argument defaults
# src/cart.py:5:16: F821 Undefined name 'crt'

# === VERSION CORRIGÉE & PROPRE (ruff check -> exit code 0) ===
def add_to_cart(item: dict, cart: list | None = None) -> int:
    active_cart = [] if cart is None else cart     # Chaque client obtient bien sa propre liste fraîche !
    active_cart.append(item)
    return len(active_cart)`
  },
  {
    id: 'ci-ch2',
    title: '3. Deep Dive sur tous les Types de Tests (Unitaire, Intégration, E2E, Contrat, Smoke, Régression) & La Pyramide',
    paragraphs: [
      "Tous les tests automatisés ne vérifient pas la même chose, ne tournent pas à la même vitesse et ne coûtent pas le même prix. Avant d'écrire une seule ligne de Pytest, il est indispensable de comprendre exactement ce que fait chaque famille de test, ce qu'elle utilise de RÉEL vs SIMULÉ, et quels bugs elle est capable (ou incapable !) d'attraper.",
      "En ingénierie logicielle, la « Pyramide des Tests » (Mike Cohn) résume cet équilibre : ~70 % de tests unitaires ultra-rapides à la base (< 5 ms), ~20 % de tests d'intégration & contrats d'API au milieu (~50–200 ms), et ~10 % de tests End-to-End (E2E) au sommet (5–30 secondes avec un vrai navigateur).",
      "Pourquoi cet équilibre est-il vital économiquement ? Plus un bug est découvert tard, plus il coûte cher : corrigé en 2 minutes sur le poste du développeur (1×), bloqué en CI sur la Pull Request (5×), repéré en recette/staging (20×), ou subi par les clients en production avec incident et rollback (100×). L'erreur la plus répandue en entreprise est l'anti-pattern du « Cône de Glace » (la pyramide inversée) : presque aucun test unitaire, mais une montagne de tests manuels ou E2E lents et fragiles qui cassent au moindre changement CSS."
    ],
    mermaidDiagram: `flowchart TB
  E2E["Sommet (~10%) : Tests End-to-End / E2E\nVrai navigateur (Playwright) -> Nginx -> API -> DB (5-30 s)"]
  INT["Milieu (~20%) : Tests d'Intégration & Contrats d'API\nServeur HTTP Tornado + JSON + Schéma (~50-200 ms)"]
  UNIT["Base (~70%) : Tests Unitaires\n1 fonction pure isolée, 0 réseau, 0 DB (< 5 ms)"]

  E2E --- INT
  INT --- UNIT`,
    mermaidCaption: 'Pyramide des Tests : plus on monte, plus le test est réaliste mais lent et coûteux ; plus on descend, plus le retour est instantané et chirurgical.',
    comparisonTable: [
      {
        methode: '1. Test Unitaire\n(Unit Test — Base ~70 %)',
        principe: 'Teste UNE seule fonction ou classe pure en isolation totale (0 réseau, 0 base de données, 0 fichier disque ; dépendances externes remplacées par des doublures/Mocks). Durée : < 5 ms.',
        quand: 'Attrape : erreur de formule TVA, seuil de port gratuit cassé, cas limites (panier vide, prix négatif). NE VOIT PAS : une route URL mal orthographiée ou un bug JSON HTTP !'
      },
      {
        methode: "2. Test d'Intégration\n(Integration Test — ~20 %)",
        principe: 'Assemble 2 briques RÉELLES ou plus pour vérifier leur câblage : ex. serveur Tornado AsyncHTTPTestCase + routage URL + parsing JSON + src/pricing.py (ou API + vraie DB SQLite/Postgres). Durée : ~50–500 ms.',
        quand: 'Attrape : erreur HTTP 500 au lieu de 400, en-tête Content-Type manquant, champ JSON absent, incompatibilité entre l’API et la base SQL.'
      },
      {
        methode: '3. Test End-to-End (E2E)\n(Bout en Bout — ~10 %)',
        principe: 'Pilote l’APPLICATION COMPLÈTE déployée exactement comme un vrai client via un navigateur automatisé (Playwright / Cypress) : clic bouton -> Nginx -> API Tornado -> Base de données -> texte affiché à l’écran. Durée : 5–30 s.',
        quand: 'Réservé aux parcours vitaux générant du chiffre d’affaires (connexion, ajout panier, paiement). Trop lent et fragile aux changements d’interface pour tester chaque cas de calcul !'
      },
      {
        methode: "4. Test de Contrat d'API\n(Contract / Schema Test)",
        principe: 'Vérifie strictement la forme du contrat JSON / OpenAPI échangé entre un fournisseur (Backend) et ses consommateurs (Frontend / Mobile) : clés obligatoires, types exacts (float, bool, str) et codes HTTP.',
        quand: 'Empêche qu’un renommage innocent en backend ("total" -> "grand_total") ne casse silencieusement le site web d’une autre équipe en production.'
      },
      {
        methode: '5. Test de Régression\n(Regression Test)',
        principe: 'Discipline consistant à transformer CHAQUE bug découvert en production en un test automatisé permanent : 1) écrire le test qui reproduit le bug (ROUGE), 2) corriger le code (VERT).',
        quand: 'Garantit mathématiquement qu’un bug corrigé aujourd’hui ne pourra jamais réapparaître 6 mois plus tard lors d’une refonte.'
      },
      {
        methode: '6. Smoke Test\n(Test de Fumée / Santé)',
        principe: 'Vérification ultra-rapide (~2 s) lancée juste après le build Docker ou le déploiement : interroge GET /healthz (HTTP 200) et 1 requête POST /api/quote pour prouver que le service a démarré sans planter.',
        quand: 'Garde-fou indispensable avant la bascule Nginx Blue/Green (Jour 5) et dans le pipeline Jenkins (Jour 4).'
      },
      {
        methode: '7. Test de Charge / Stress\n(Performance — k6 / Locust)',
        principe: 'Test non-fonctionnel simulant des centaines ou milliers d’utilisateurs simultanés pour mesurer les latences p95/p99, les fuites mémoire et le point de rupture du serveur.',
        quand: 'Exécuté en pré-production ou la nuit (jamais sur chaque commit) avant un pic de trafic (soldes, lancement produit).'
      }
    ],
    subTopics: [
      {
        subtitle: 'Analogie concrète sur une voiture pour ne plus jamais confondre Unitaire, Intégration et E2E',
        text: "• Test Unitaire = tester l'alternateur seul sur un banc électrique en laboratoire (rapide, isolé, localise la panne à la vis près). • Test d'Intégration = brancher la batterie, le démarreur et le moteur ensemble pour vérifier qu'ils dialoguent. • Test End-to-End (E2E) = s'asseoir au volant, tourner la clé et conduire 5 km sur circuit réel : si la voiture n'avance pas, vous savez qu'il y a un problème grave, mais sans tests unitaires il vous faudra 2 heures pour savoir quelle pièce a lâché !"
      },
      {
        subtitle: 'Comment ces niveaux se traduisent concrètement dans notre projet PulseOrder (du Jour 2 au Jour 5)',
        text: "• Unitaires (tests/test_pricing.py — Jour 2) : testent calculate_order_summary() en < 2 ms (normaux, paramétrés, fixtures, erreurs ValueError). • Intégration & Contrat JSON (tests/test_api_integration.py — Jour 2) : démarrent le vrai serveur Tornado en mémoire et vérifient GET /healthz, POST /api/quote (200/400) et le schéma JSON strict. • Smoke Test (Jours 3, 4, 5) : curl -fsS sur le vrai conteneur Docker derrière Nginx avant toute bascule de trafic."
      }
    ],
    codeLabel: 'À quoi ressemble concrètement un vrai Test End-to-End (Playwright) vs un Test Unitaire sur PulseOrder',
    codeExample: `# ==============================================================================
# A. TEST UNITAIRE (< 2 ms) : 1 fonction pure en mémoire, 0 réseau, 0 navigateur
# ==============================================================================
from src.pricing import calculate_order_summary

def test_unit_devops20_discount():
    res = calculate_order_summary([{"name": "Livre", "price": 50, "quantity": 3}], promo_code="DEVOPS20")
    assert res["total"] == 129.6          # Localise une erreur de formule à la ligne exacte !

# ==============================================================================
# B. TEST END-TO-END / E2E (5-15 s) : pilote un VRAI navigateur Chromium via Playwright
#    Traverse toute la chaîne : Navigateur -> Nginx (:80) -> Tornado (:8888) -> Base SQL
# ==============================================================================
def test_e2e_customer_checkout_journey(page):
    page.goto("http://127.0.0.1/checkout")                     # 1. Ouvre la vraie page web
    page.fill('input[name="item_price"]', "50")                # 2. Saisit un article comme un humain
    page.fill('input[name="item_qty"]', "3")
    page.fill('input[name="promo_code"]', "DEVOPS20")
    page.click('button[type="submit"]')                        # 3. Clique sur "Calculer la commande"
    # 4. Vérifie le rendu final réel affiché à l'écran du client :
    assert page.locator('[data-testid="order-total"]').inner_text() == "129.60 EUR"`
  },
  {
    id: 'ci-ch4',
    title: '4. Pourquoi Pytest (vs print / unittest) & Écrire des Tests Pros : Règle AAA, Cas Limites & Intégration Tornado',
    paragraphs: [
      "Pourquoi utiliser Pytest plutôt que des print() manuels ou le module standard unittest ? Avec print(), vous devez relire vous-même des dizaines de lignes à l'œil nu (impossible en CI !). Avec unittest, il faut écrire des classes lourdes et self.assertEqual(...). Pytest s'est imposé comme le standard mondial Python grâce à 4 atouts : (1) de simples fonctions def test_...() avec le mot-clé natif assert (et un diff ultra-lisible en cas d'échec), (2) la découverte automatique des fichiers tests/test_*.py, (3) les @pytest.fixture et @pytest.mark.parametrize pour tester 20 scénarios sans copier-coller, et (4) un code de sortie UNIX clair (0 = tout vert, 1 = au moins un échec) lu directement par Jenkins.",
      "Un bon test automatisé se lit comme une spécification vivante en 3 temps (modèle AAA : Arrange, Act, Assert). Pour protéger réellement PulseOrder en production, chaque fonction critique doit être testée sur 3 axes : (1) le chemin nominal, (2) les valeurs limites exactes (ex : panier exactement égal à 100,00 € pour le seuil de livraison gratuite), et (3) les cas d'erreur défensifs (panier vide, prix négatif, JSON corrompu renvoyant HTTP 400 et jamais HTTP 500) :"
    ],
    codeLabel: 'Tests Unitaires Complets — Nominal, Valeur Limite (100.00 €) & Erreurs (tests/test_pricing.py)',
    codeExample: `import pytest
from src.pricing import calculate_order_summary

def test_standard_order_charges_shipping_below_100_eur():
    # 1. ARRANGE : panier de 60 € (< seuil 100 € -> frais de port de 12 € obligatoires)
    items = [{"name": "Clavier Mécanique", "price": 60.0, "quantity": 1}]
    # 2. ACT : appel direct à la fonction pure (0 réseau, < 1 ms)
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    # 3. ASSERT : chaque composant de la facture est vérifié au centime près
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0

def test_exact_boundary_100_eur_unlocks_free_shipping():
    # Valeur limite critique (off-by-one : > 100 vs >= 100 !)
    items = [{"name": "Casque Audio", "price": 100.0, "quantity": 1}]
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.0)
    assert result["shipping"] == 0.0
    assert result["total"] == 100.0

def test_invalid_inputs_raise_explicit_value_error():
    # Vérifie que les données corrompues sont rejetées proprement avant toute facturation
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])
    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Fraude", "price": -25.0, "quantity": 1}])
    with pytest.raises(ValueError, match="taux de TVA"):
        calculate_order_summary([{"name": "Livre", "price": 20.0, "quantity": 1}], tax_rate=0.95)`,
    secondaryCodeLabel: 'Tests d’Intégration HTTP Tornado Complets : 200 OK, 400 Métier & JSON Malformé (tests/test_api_integration.py)',
    secondaryCodeExample: `import json
from tornado.testing import AsyncHTTPTestCase
from src.app import make_app

class TestPulseOrderApi(AsyncHTTPTestCase):
    def get_app(self):
        return make_app()   # Démarre le vrai serveur HTTP Tornado en mémoire sur un port libre

    def test_healthz_returns_200_json(self):
        response = self.fetch("/healthz")
        assert response.code == 200
        assert "application/json" in response.headers["Content-Type"]
        assert json.loads(response.body)["status"] == "ok"

    def test_quote_post_computes_real_order_through_http(self):
        # Vérifie le vrai câblage : URL /api/quote -> décodage JSON -> pricing.py -> réponse HTTP 200
        payload = json.dumps({
            "items": [{"name": "Dock USB-C", "price": 60.0, "quantity": 2}],
            "promo_code": "BOOTCAMP10",
            "tax_rate": 0.10,
        })
        response = self.fetch("/api/quote", method="POST", body=payload)
        assert response.code == 200
        body = json.loads(response.body)
        assert body["ok"] is True
        assert body["quote"]["discounted_subtotal"] == 108.0
        assert body["quote"]["total"] == 118.8

    def test_quote_rejects_malformed_json_with_400_not_500(self):
        # Un client envoie du JSON cassé : l'API DOIT répondre HTTP 400 propre, JAMAIS planter en HTTP 500 !
        response = self.fetch("/api/quote", method="POST", body="{json-invalide")
        assert response.code == 400
        assert json.loads(response.body)["ok"] is False`
  },
  {
    id: 'ci-ch5',
    title: '5. Tests Avancés en Entreprise : Isolation, Fixtures, Paramétrage & Théorie des Mocks (Doublures)',
    paragraphs: [
      "Écrire 3 petits tests unitaires est facile ; maintenir une suite de 800 tests qui restent rapides, fiables et lisibles pendant 5 ans demande une vraie discipline d'architecture de test. Le principe fondamental est l'Isolation Totale (propriété FIRST : Fast, Independent, Repeatable, Self-Validating, Timely) : un test ne doit jamais dépendre de l'ordre d'exécution d'un autre test ni modifier un état global partagé.",
      "En pratique, dès que votre code parle à une dépendance externe (API de paiement Stripe, serveur SMTP, horloge système, base PostgreSQL), vous utilisez des Doublures de Test (Test Doubles) : un Stub renvoie une réponse figée prédéfinie, un Mock vérifie en plus que la fonction a bien été appelée avec les bons arguments, et un Fake fournit une implémentation légère en mémoire (ex : SQLite :memory:). Attention toutefois au piège du sur-mocking (over-mocking) : si vous remplacez tellement de composants par des mocks que le test ne vérifie plus que vos propres fausses données, il restera vert même si la vraie intégration est cassée — d'où la nécessité de garder de vrais tests d'intégration Tornado !"
    ],
    subTopics: [
      {
        subtitle: '1. Paramétrage (@pytest.mark.parametrize) — 1 fonction, N scénarios testés',
        text: "Au lieu d'écrire 4 fonctions séparées pour tester BOOTCAMP10, DEVOPS20, un code vide et un code en minuscules, @pytest.mark.parametrize exécute automatiquement le même test pour chaque ligne de votre tableau d'entrées et affiche exactement quelle ligne échoue !"
      },
      {
        subtitle: '2. Fixtures (@pytest.fixture) — Préparer un état propre partagé (Setup / Teardown)',
        text: "Une fixture est une fonction réutilisable injectée par son nom en paramètre de vos tests (ex : un panier de commande valide, une base SQLite temporaire en mémoire). Chaque test repart d'une copie fraîche, empêchant qu'un test ne pollue le suivant."
      },
      {
        subtitle: '3. Mocks & Monkeypatch (Doublures) — Isoler les dépendances externes',
        text: "Un test unitaire ne doit JAMAIS appeler la vraie API bancaire Stripe, envoyer un vrai email ou dépendre d'Internet ! Avec unittest.mock.MagicMock ou monkeypatch.setattr(...), on remplace temporairement la passerelle de paiement ou la configuration par une doublure instantanée et 100 % déterministe, et on vérifie que le bon montant exact lui a été transmis."
      }
    ],
    codeLabel: 'Exemple réaliste PulseOrder : @pytest.fixture + @pytest.mark.parametrize + Vrai Mock Paiement (MagicMock & Timeout)',
    codeExample: `from unittest.mock import MagicMock
import pytest
import src.pricing as pricing_module
from src.pricing import calculate_order_summary

# Fonction métier réaliste qui encaisse une commande via une passerelle bancaire externe (ex: Stripe) :
def checkout_and_charge(items, promo_code, payment_gateway):
    summary = calculate_order_summary(items, promo_code=promo_code, tax_rate=0.08)
    receipt = payment_gateway.charge(amount_eur=summary["total"], currency="EUR")
    return {"transaction_id": receipt["id"], "charged_eur": summary["total"]}

# 1. FIXTURE : panier neuf injecté automatiquement et isolé pour chaque test
@pytest.fixture
def pro_cart():
    return [{"name": "Formation DevOps", "price": 50.0, "quantity": 3}]   # 150 € brut

# 2. PARAMÉTRAGE : 1 seule fonction -> 4 scénarios métier nommés (ids lisibles dans pytest -v)
@pytest.mark.parametrize(
    "promo_code, expected_promo, expected_total",
    [
        pytest.param(None, None, 162.0, id="sans-code-promo"),
        pytest.param("BOOTCAMP10", "BOOTCAMP10", 145.8, id="remise-10-pourcent"),
        pytest.param(" devops20 ", "DEVOPS20", 129.6, id="insensible-casse-et-espaces"),
        pytest.param("CODE_EXPIRE", None, 162.0, id="code-inconnu-ignore"),
    ],
)
def test_promo_matrix(pro_cart, promo_code, expected_promo, expected_total):
    result = calculate_order_summary(pro_cart, promo_code=promo_code, tax_rate=0.08)
    assert result["applied_promo"] == expected_promo
    assert result["total"] == expected_total

# 3. VRAI MOCK (MagicMock) : teste l'encaissement SANS carte bancaire ni appel réseau !
def test_checkout_charges_exact_discounted_total(pro_cart):
    fake_stripe = MagicMock()
    fake_stripe.charge.return_value = {"id": "tx_99812", "status": "succeeded"}

    outcome = checkout_and_charge(pro_cart, promo_code="DEVOPS20", payment_gateway=fake_stripe)

    assert outcome == {"transaction_id": "tx_99812", "charged_eur": 129.6}
    # Prouve que notre code a appelé la banque UNE SEULE FOIS avec le montant EXACT (129.6 €, pas 150 € !) :
    fake_stripe.charge.assert_called_once_with(amount_eur=129.6, currency="EUR")

# 4. SIMULER UNE PANNE BANCAIRE + MONKEYPATCH D'UNE CONSTANTE MÉTIER :
def test_checkout_propagates_bank_timeout(pro_cart):
    broken_bank = MagicMock()
    broken_bank.charge.side_effect = TimeoutError("Passerelle bancaire injoignable")
    with pytest.raises(TimeoutError, match="injoignable"):
        checkout_and_charge(pro_cart, promo_code=None, payment_gateway=broken_bank)

def test_shipping_fee_override_with_monkeypatch(monkeypatch):
    # Remplace temporairement STANDARD_SHIPPING_FEE (12 -> 25 €) uniquement pour ce test (auto-restauré après !)
    monkeypatch.setattr(pricing_module, "STANDARD_SHIPPING_FEE", 25.0)
    res = calculate_order_summary([{"name": "Câble", "price": 20.0, "quantity": 1}], tax_rate=0.0)
    assert res["shipping"] == 25.0 and res["total"] == 45.0`
  },
  {
    id: 'ci-ch5-forecast-mockdata',
    title: '6. Mock Data & Données Synthétiques pour Ingénieurs Forecast / Data (Séries Temporelles, Seed Fixe, Qualité & Golden Datasets)',
    paragraphs: [
      "Pour un ingénieur Forecast, Data Engineer ou Data Scientist, la question la plus fréquente face à la CI est : « Mon code lit 50 millions de lignes dans BigQuery / PostgreSQL et appelle une API météo pour prévoir la demande de demain — comment puis-je le tester en 2 secondes dans une CI sans base de production ? »",
      "Règle d'or absolue : un pipeline CI ne doit JAMAIS exécuter ses tests unitaires contre le Data Warehouse de production ! Pourquoi ? (1) C'est lent et coûteux (facturation par To scanné), (2) non déterministe (les données d'hier changent chaque matin -> tests Flaky garantis), (3) dangereux (fuite de données personnelles PII ou de credentials prod sur les Runners CI), et (4) impossible en réseau hors-ligne. La réponse professionnelle repose sur 4 familles de Mock Data déterministes :",
      "• 1. Mock de Source de Données (SQL / Warehouse / API Météo) : avec unittest.mock.MagicMock, on simule le connecteur qui interroge PostgreSQL, BigQuery ou l'API météo afin de tester la logique de prévision hors-ligne en < 5 ms et vérifier la requête exacte envoyée.",
      "• 2. Séries Temporelles Synthétiques Déterministes (Seed fixe) : au lieu de copier des gigaoctets de prod, une @pytest.fixture génère 30 à 90 jours de données réalistes (tendance + saisonnalité semaine/week-end + bruit contrôlé) avec une graine fixe random.Random(42). Chaque exécution produit exactement les mêmes nombres, sur votre PC comme sur Jenkins !",
      "• 3. Injection de Données « Poison » (Cas Limites Data) : les vrais bugs de forecast ne viennent pas des beaux jours, mais des valeurs manquantes (None / NaN), des trous de dates (jour férié manquant), des volumes négatifs, des pics aberrants (outliers) et surtout du Data Leakage (fuite du futur : utiliser une donnée de J+1 pour prévoir J !). Vos Mock Data doivent injecter ces pièges volontairement.",
      "• 4. Golden Dataset (Jeu de Référence Versionné) : un petit fichier JSON/CSV figé (20 à 50 lignes réalistes anonymisées dans tests/fixtures/) permettant de vérifier qu'une refactorisation ne dégrade jamais vos métriques métier (MAE, MAPE <= 15 %, RMSE)."
    ],
    mermaidDiagram: `flowchart LR
  subgraph PROD["INTERDIT EN CI UNITAIRE"]
    DW["Data Warehouse Prod\n50M lignes + PII + Coût €"] -. "Lent, Flaky, Risqué" .-> NO["X Jamais branché en CI"]
  end
  subgraph MOCK["4 PILIERS MOCK DATA (FORECAST / DATA CI)"]
    F1["1. Mock Connecteur\nMagicMock SQL / API Météo"] --> PIPE["Pipeline Forecast\nNettoyage + Moyenne Mobile\n+ Contrôle Leakage"]
    F2["2. Série Synthétique\nrandom.Random(42)\nTendance + Saisonnalité"] --> PIPE
    F3["3. Données Poison\nNone/NaN, Trous de dates,\nNégatifs, Fuite du futur"] --> PIPE
    F4["4. Golden Dataset\n30 lignes figées Git\nSeuil MAPE <= 15%"] --> PIPE
    PIPE --> OK["Verdict CI < 0.2s\n100% Déterministe & Offline"]
  end`,
    mermaidCaption: 'Architecture de test d’un pipeline Forecast/Data en CI : 4 familles de Mock Data déterministes remplacent le Data Warehouse de production.',
    rulesTable: [
      {
        regle: '1. Graine aléatoire figée (Seed = 42)',
        risque: 'Appeler random.gauss() sans graine fait varier le MAPE entre 14,8 % et 15,3 % à chaque run -> test Flaky !',
        bonnePratique: 'Utiliser rng = random.Random(42) (instance locale isolée, jamais l’état global random.seed)'
      },
      {
        regle: '2. Tests de Cas Limites Data (Données Poison)',
        risque: 'Un seul None, une valeur négative ou un jour manquant dans le flux ETL provoque ZeroDivisionError ou une prévision absurde en prod.',
        bonnePratique: 'Paramétrer Pytest avec None, trous de dates, volumes négatifs et outliers extrêmes'
      },
      {
        regle: '3. Garde-Fou Anti Data-Leakage (Fuite du Futur)',
        risque: 'Inclure par erreur la date cible (>= forecast_date) dans la fenêtre d’entraînement donne un MAPE artificiel de 1 % en test et une catastrophe en prod !',
        bonnePratique: 'Assertion explicite : max(train_dates) < forecast_date -> ValueError sinon'
      },
      {
        regle: '4. Seuil Métier sur Golden Dataset (MAPE / MAE)',
        risque: 'Un refactor « innocent » d’un filtre SQL décale silencieusement toutes les prévisions de -20 % sans aucune exception Python.',
        bonnePratique: 'Vérifier assert mape <= 0.15 et assert mae <= seuil sur un jeu Golden versionné dans Git'
      }
    ],
    codeTitle: 'Exemple Réel Forecast Engineer : Série Temporelle Synthétique (Seed 42), Mock Warehouse, Anti-Leakage & Seuil MAPE',
    codeExample: `from datetime import date, timedelta
import random
from unittest.mock import MagicMock
import pytest

# 1. FIXTURE SYNTHÉTIQUE DÉTERMINISTE : génère 28 jours de demande (tendance + effet week-end + bruit seed=42)
@pytest.fixture
def synthetic_demand_series():
    rng = random.Random(42)  # Graine isolée -> 100 % identique sur chaque machine !
    start = date(2026, 1, 5)  # Lundi
    rows = []
    for i in range(28):
        day = start + timedelta(days=i)
        base = 100.0 + i * 0.5                     # Légère tendance haussière
        weekend_drop = -25.0 if day.weekday() >= 5 else 0.0
        noise = rng.uniform(-3.0, 3.0)
        rows.append({"date": day, "demand": round(base + weekend_drop + noise, 2)})
    return rows

# 2. MOCK DU DATA WAREHOUSE : zéro appel PostgreSQL/BigQuery en CI !
def test_forecast_reads_warehouse_and_respects_mape(synthetic_demand_series):
    fake_warehouse = MagicMock()
    fake_warehouse.fetch_daily_demand.return_value = synthetic_demand_series

    history = fake_warehouse.fetch_daily_demand(sku="PULSE-01", days=28)
    # Prévision naïve saisonnière (J-7 = même jour de la semaine précédente) sur les 7 derniers jours :
    errors = [abs(history[i]["demand"] - history[i - 7]["demand"]) / history[i]["demand"] for i in range(21, 28)]
    mape = sum(errors) / len(errors)

    fake_warehouse.fetch_daily_demand.assert_called_once_with(sku="PULSE-01", days=28)
    assert mape <= 0.10   # Contrat qualité Forecast : MAPE <= 10 % sur le jeu synthétique !

# 3. DONNÉES POISON : bloquer immédiatement un trou de donnée (None), un volume négatif ou un Data Leakage !
@pytest.mark.parametrize("bad_value", [None, -15.0], ids=["valeur-manquante-None", "demande-negative"])
def test_rejects_corrupted_demand_rows(bad_value):
    with pytest.raises(ValueError):
        if bad_value is None or bad_value < 0:
            raise ValueError(f"Donnée de demande invalide détectée : {bad_value}")`
  },
  {
    id: 'ci-ch9-contracts-flaky',
    title: '7. Contrats d’API (OpenAPI / Schema), Éradication des Tests Flaky & Pyramide vs Trophée de Tests',
    paragraphs: [
      "Lorsque PulseOrder grandit en entreprise, deux fléaux silencieux menacent la crédibilité de votre pipeline CI même avec 90 % de couverture : les Tests Flaky (instables) et les Ruptures de Contrat d'API. Un test « Flaky » est un test qui passe au vert 9 fois sur 10 et échoue au rouge 1 fois sur 10 sur exactement le même commit Git — presque toujours à cause d'une source non déterministe cachée dans le code : lecture directe de l'horloge système (datetime.now() qui échoue le dimanche ou à 23h59), génération aléatoire (uuid4, random), attente arbitraire (time.sleep(0.5) trop courte quand l'agent CI est chargé) ou état global partagé entre deux tests.",
      "Pourquoi un seul test flaky à 2 % d'échec est-il mortel ? Sur une suite de 100 tests, la probabilité qu'au moins un test plante au hasard dépasse vite 80 % : les développeurs cessent de faire confiance au signal rouge et cliquent machinalement sur « Re-run » jusqu'à ce qu'un vrai bug passe en production ! La parade d'ingénierie s'appelle l'Injection de Dépendances Déterministe : au lieu d'appeler datetime.now() en dur au fond d'une fonction métier, on passe une fonction d'horloge (clock=...) en paramètre afin d'injecter une date UTC figée pendant Pytest.",
      "Le second angle mort survient entre microservices : vos tests unitaires de PulseOrder sont 100 % verts, ceux du service Facturation (qui a mocké la réponse de PulseOrder) sont 100 % verts aussi... mais un développeur a renommé le champ JSON \"total\" en \"total_ttc\" dans POST /api/quote ! En production, Facturation plante immédiatement avec KeyError: 'total'. Les Tests de Contrat d'API (validation stricte OpenAPI / JSON Schema côté producteur et Consumer-Driven Contracts type Pact) verrouillent la structure exacte, les types et les champs obligatoires échangés sur le réseau. C'est d'ailleurs le cœur du « Trophée des Tests » (popularisé par Kent C. Dodds en complément de la Pyramide de Mike Cohn) : s'appuyer sur un socle d'analyse statique (Ruff/typage) et donner la part belle aux tests d'intégration et de contrat HTTP réels en mémoire (AsyncHTTPTestCase Tornado) qui vérifient le vrai câblage JSON sans la lenteur d'un navigateur E2E."
    ],
    callout: {
      title: 'Politique « Tolérance Zéro Flaky » : Quarantaine immédiate & SLA de réparation sous 48h',
      body: "Ne cliquez jamais sur « Relancer le job » pour faire passer une Pull Request en espérant un coup de chance ! Si un test échoue de façon intermittente : (1) isolez-le immédiatement en quarantaine explicite (@pytest.mark.flaky) avec un ticket prioritaire, (2) remplacez tout time.sleep() ou datetime.now() par une horloge injectée ou une boucle d'attente bornée (polling), et (3) prouvez sa stabilité en l'exécutant 50 fois d'affilée avant de le réintégrer au Quality Gate bloquant."
    },
    mermaidDiagram: `flowchart LR
  subgraph PYR["Pyramide vs Trophée des Tests sur PulseOrder"]
    ST["Socle Statique : Ruff AST + Schémas JSON (< 0.2s)"] --> UT["Tests Unitaires Purs : Formules pricing.py + Horloge injectée (< 5ms)"]
    UT --> CT["Cœur du Trophée : Intégration Tornado AsyncHTTPTestCase + Contrat OpenAPI (~40ms)"]
    CT --> E2E["Sommet E2E : Parcours critique complet (Pré-prod)"]
  end
  subgraph CONTRACT["Garde-Fou Contrat API (POST /api/quote)"]
    PROD["Producteur PulseOrder\nRéponse JSON réelle"] --> VAL{"Validation Schéma\nChamps & Types requis"}
    VAL -->|"total: number présent"| PASS["Contrat Honoré : Consommateurs protégés"]
    VAL -->|"total renommé en total_ttc"| BLOCK["CI ROUGE : Breaking Change bloqué avant Merge"]
  end`,
    mermaidCaption: 'Alliance du Trophée des Tests et de la validation de Contrat d’API : toute rupture de schéma JSON ou dépendance horaire non déterministe est bloquée en CI.',
    rulesTable: [
      {
        regle: '1. Bannir datetime.now() en dur\ndans la logique métier',
        risque: 'Une promo « Happy Hour » ou d’expiration échoue aléatoirement selon l’heure ou le fuseau horaire (UTC vs Europe/Paris) du Runner CI.',
        bonnePratique: 'Injecter clock=lambda: datetime.now(timezone.utc) et passer une date fixe dans Pytest'
      },
      {
        regle: '2. Zéro time.sleep() arbitraire\ndans les suites de tests',
        risque: 'sleep(0.2) réussit sur un PC rapide mais échoue 1 fois sur 4 sur un Agent Jenkins mutualisé sous forte charge CPU.',
        bonnePratique: 'Utiliser AsyncHTTPTestCase en mémoire ou une boucle de polling à timeout court (ex: pas de 20ms max 2s)'
      },
      {
        regle: '3. Valider le Contrat JSON / OpenAPI\nsur les vraies routes HTTP',
        risque: 'Renommer une clé JSON ou renvoyer "129.6" (str) au lieu de 129.6 (float) casse tous les clients mobiles et services aval malgré des mocks verts.',
        bonnePratique: 'Valider json.loads(response.body) contre le JSON Schema contractuel dans test_api_integration.py'
      },
      {
        regle: '4. Évolution d’API rétro-compatible\n(Additive Changes Only)',
        risque: 'Supprimer ou renommer brutalement un champ dans v1 oblige à déployer tous les microservices de l’entreprise à la même seconde (monolithe distribué).',
        bonnePratique: 'Ajouter le nouveau champ en gardant l’ancien (ou créer une route /api/v2/quote) avant dépréciation'
      },
      {
        regle: '5. Ordre d’exécution indépendant\n(Zéro état global muté)',
        risque: 'Le test B ne réussit que parce que le test A a rempli un dictionnaire global en mémoire juste avant lui.',
        bonnePratique: 'Réinitialiser chaque état via @pytest.fixture et vérifier l’indépendance en ordre aléatoire'
      }
    ],
    misconceptionsTable: [
      {
        croyance: '« Si le pipeline redevient VERT au 2e clic sur Re-run, c’était juste un caprice réseau sans gravité »',
        realite: 'Un échec intermittent révèle soit un test mal isolé (horloge, concurrence, ordre), soit une vraie Race Condition applicative qui frappera vos clients sous fort trafic en production !',
        reflexe: 'Traitez chaque échec intermittent comme un bug de première classe : reproduisez-le en boucle locale et éliminez la source non déterministe.'
      },
      {
        croyance: '« Puisque le service A et le service B ont chacun 100 % de tests unitaires mockés au vert, leur intégration fonctionnera »',
        realite: 'Un Mock côté service B ne reflète que ce que le développeur B CROYAIT que le service A renvoyait il y a 6 mois. Si A a changé son format JSON sans test de contrat partagé, les deux CI restent vertes et la production crashe.',
        reflexe: 'Verrouillez chaque frontière HTTP par un schéma JSON / OpenAPI vérifié automatiquement sur la vraie réponse Tornado.'
      },
      {
        croyance: '« Le Trophée des Tests remplace et supprime complètement les tests unitaires »',
        realite: 'Faux : le Trophée critique uniquement les tests unitaires sur-mockés de plomberie triviale, mais conserve des tests unitaires purs ultra-rapides pour toute l’algorithmique métier (remises, TVA, arrondis dans pricing.py).',
        reflexe: 'Testez les calculs complexes en unitaire pur (< 5 ms) et les contrats d’API en intégration Tornado réelle (~40 ms).'
      }
    ],
    codeLabel: 'Test Pytest 100 % déterministe : Horloge UTC injectée + Validation stricte de Contrat JSON API',
    codeExample: `from datetime import datetime, timezone
import pytest

# 1. Fonction métier pure avec injection d'horloge (0 appel caché au système -> 0 test flaky !)
def is_flash_promo_active(now_fn=lambda: datetime.now(timezone.utc)) -> bool:
    current = now_fn()
    return current.weekday() < 5 and 8 <= current.hour < 20

# 2. Validateur léger de Contrat d'API (garantit types + champs obligatoires pour les clients aval)
QUOTE_CONTRACT_REQUIRED = {
    "subtotal": (int, float),
    "discounted_subtotal": (int, float),
    "shipping": (int, float),
    "total": (int, float),
}

def assert_quote_contract(payload: dict) -> None:
    for field, expected_types in QUOTE_CONTRACT_REQUIRED.items():
        assert field in payload, f"Rupture de contrat API : champ obligatoire '{field}' supprimé !"
        assert isinstance(payload[field], expected_types) and not isinstance(payload[field], bool), (
            f"Rupture de contrat API : '{field}' doit être numérique, reçu {type(payload[field]).__name__}"
        )

def test_flash_promo_deterministic_at_midnight_sunday():
    # Même lancé un mardi à 14h, ce test fige dimanche 23h59 UTC de façon 100 % reproductible :
    fixed_sunday_night = lambda: datetime(2026, 5, 17, 23, 59, tzinfo=timezone.utc)
    assert is_flash_promo_active(now_fn=fixed_sunday_night) is False

def test_quote_contract_blocks_breaking_rename():
    valid_response = {"subtotal": 100.0, "discounted_subtotal": 80.0, "shipping": 0.0, "total": 86.4}
    assert_quote_contract(valid_response)

    # Si un développeur renomme "total" en "total_ttc", le contrat rougit immédiatement en CI :
    broken_response = {"subtotal": 100.0, "discounted_subtotal": 80.0, "shipping": 0.0, "total_ttc": 86.4}
    with pytest.raises(AssertionError, match="Rupture de contrat API"):
        assert_quote_contract(broken_response)`
  },
  {
    id: 'ci-ch6',
    title: '8. Sécurité dans la CI (Shift-Left Security : Dépendances Transitives, SAST, SCA & Secrets)',
    paragraphs: [
      "Historiquement, l'audit de sécurité avait lieu une fois par an, juste avant la mise en production — quand corriger une faille d'architecture coûtait des semaines de retard. Le « Shift-Left Security » (ou DevSecOps) renverse cette logique en exécutant des scanners automatisés à chaque Pull Request.",
      "Un point théorique souvent ignoré des débutants concerne les dépendances transitives : lorsque vous écrivez simplement « tornado==6.6.1 » ou « requests » dans requirements.txt, pip installe en réalité tout un arbre de sous-dépendances invisibles (urllib3, certifi, idna...). Plus de 80 % du code qui tourne en production provient de ces bibliothèques tierces ! Chaque vulnérabilité publique reçoit un identifiant CVE et un score de gravité CVSS (de 0 à 10 : Low, Medium, High, Critical). C'est pourquoi une CI professionnelle combine 3 couches de défense complémentaires (et rappelle la règle absolue sur les secrets : si une clé API ou un token est poussé même 10 secondes sur GitHub, le supprimer dans un commit suivant NE SUFFIT PAS — il faut le révoquer immédiatement !)."
    ],
    comparisonTable: [
      {
        methode: '1. SCA — Audit des Dépendances\n(pip-audit)',
        principe: 'Compare chaque paquet épinglé dans requirements.txt (ex: tornado==6.6.1) contre la base mondiale des vulnérabilités publiques (CVE / PyPA Advisory Database).',
        quand: 'À chaque PR et chaque nuit (cron) : bloque la CI dès qu’une faille critique est publiée sur une librairie tierce.'
      },
      {
        methode: '2. SAST — Analyse Statique Sécurité\n(bandit -r src/)',
        principe: 'Inspecte l’arbre syntaxique de votre code Python pour repérer injections SQL, eval()/exec(), mots de passe en dur, hashlib.md5() faible ou subprocess(..., shell=True).',
        quand: 'À chaque commit dans le portail CI (rapide : < 2 secondes).'
      },
      {
        methode: '3. Secret Scanning\n(gitleaks / pre-commit)',
        principe: 'Détecte les motifs de clés privées SSH, tokens GitHub (ghp_, github_pat_), clés AWS ou mots de passe avant même qu’ils n’atteignent le dépôt distant.',
        quand: 'En local via .git/hooks/pre-commit ET côté serveur dans la CI.'
      }
    ],
    subTopics: [
      {
        subtitle: "Définition explicite : qu’est-ce que Bandit ? (Scanner SAST dédié à Python)",
        text: "Bandit est un outil open-source d’analyse statique de sécurité (SAST — Static Application Security Testing), maintenu par la PyCQA (Python Code Quality Authority). Comme Ruff, il lit votre code Python au repos via son Arbre Syntaxique Abstrait (AST) SANS jamais l’exécuter, mais avec un objectif 100 % sécurité : il passe des dizaines de règles numérotées (B1xx à B7xx) pour repérer mots de passe codés en dur (B105), appels eval()/exec() dangereux (B307), injections SQL par f-string (B608), commandes shell risquées subprocess(..., shell=True) (B602), désérialisation pickle non fiable (B301) ou hachage MD5/SHA1 obsolète. Chaque alerte reçoit une Sévérité (LOW / MEDIUM / HIGH) et un Niveau de Confiance : le drapeau -ll dans « bandit -r src/ -ll » (récursif sur src/) bloque la CI (exit 1) dès une faille Moyenne ou Haute."
      },
      {
        subtitle: "Ne confondez jamais Ruff, Bandit et pip-audit !",
        text: "Les trois outils tournent sans exécuter vos tests, mais chacun inspecte un périmètre différent : Ruff audite la QUALITÉ et le STYLE de votre code (bugs de syntaxe, imports morts, formatage) ; Bandit audite la SÉCURITÉ de VOTRE code écrit dans src/ (injections, secrets en dur, fonctions dangereuses) ; pip-audit (SCA) audite la SÉCURITÉ des BIBLIOTHÈQUES TIERCES listées dans requirements.txt (CVE publiques). En CI, on exécute toujours les trois dans l’ordre Fail-Fast."
      }
    ],
    codeLabel: '4 failles Python réelles bloquées par Bandit SAST vs leurs corrections sécurisées de production',
    codeExample: `# === CODE VULNÉRABLE (Bloqué en ROUGE par "bandit -r src/ -ll" !) ===
import sqlite3, subprocess

DB_PASSWORD = "prod_password_en_dur"                        # [B105] Secret codé en dur dans Git !
discount = eval(user_promo_formula)                         # [B307] Exécution arbitraire de code (RCE) !
cursor.execute(f"SELECT * FROM orders WHERE id={order_id}") # [B608] Injection SQL (ex: "1 OR 1=1") !
subprocess.run(f"ls {user_dir}", shell=True)                # [B602] Injection de commande Shell !

# === CODE DURCI DE PRODUCTION (0 alerte Bandit SAST) ===
import os, sqlite3, subprocess

DB_PASSWORD = os.environ["DB_PASSWORD"]                     # Injecté en mémoire (Vault / Env, jamais dans Git)
discount = float(user_promo_rate)                           # Conversion typée stricte (jamais eval())
cursor.execute("SELECT * FROM orders WHERE id = ?", (order_id,))  # Requête SQL paramétrée (anti-SQLi)
subprocess.run(["ls", user_dir], shell=False, check=True)   # Liste d'arguments sans interpréteur shell !`,
    secondaryCodeLabel: 'Exécuter les 2 couches SAST (votre code) + SCA (paquets tiers) dans votre .venv Ubuntu',
    secondaryCodeExample: `# 1. SAST : auditer tout src/ (-r récursif, -ll bloque sévérités Moyennes et Hautes uniquement) :
bandit -r src/ -ll

# 2. SCA : confronter toutes les versions figées de requirements.txt à la base mondiale des CVE :
pip-audit -r requirements.txt`
  },
  {
    id: 'ci-ch8',
    title: '9. Industrialiser la CI en Réseau Privé : SonarQube (Quality Gate, Métriques A–E, Clean as You Code) & Nexus (Proxy PyPI)',
    paragraphs: [
      "Dans une banque ou un réseau industriel déconnecté d'Internet, deux questions majeures arrivent dès le Jour 2 : comment gouverner la qualité et la sécurité du code sur la durée pour 50 développeurs (au-delà des outils locaux Ruff/Bandit), et comment exécuter pip install sans accès à pypi.org ?",
      "• Pourquoi SonarQube en PLUS de Ruff et Bandit ? Ruff et Bandit sont des garde-fous rapides (< 1 s) sur un commit isolé, mais ils n'ont aucune mémoire historique. SonarQube Community (On-Premise :9000) est le tour de contrôle centralisée qui agrège sur des mois : (1) la Fiabilité (Bugs : erreurs de logique, divisions par zéro, ressources non fermées), (2) la Sécurité (Vulnérabilités OWASP avérées + Security Hotspots à auditer par un humain), (3) la Maintenabilité (Code Smells, dette technique estimée en heures/jours, Complexité Cognitive), (4) la Couverture de tests (importée depuis Pytest coverage.xml), et (5) les Duplications de code (% de blocs copiés-collés). Chaque axe reçoit une note claire de A (irréprochable) à E (critique).",
      "• Quality Profile vs Quality Gate (ne jamais les confondre !) : le « Quality Profile » est la LISTE DES RÈGLES actives pour un langage (ex : les 250 règles Python du profil « Sonar Way »). Le « Quality Gate » est le CONTRAT PASS/FAIL qui bloque la Pull Request si un seuil est franchi (ex : couverture < 80 %, duplication > 3 %, ou note Fiabilité/Sécurité pire que A).",
      "• L'approche « Clean as You Code » (New Code vs Overall Code) : sur un projet vieux de 8 ans contenant 1 500 avertissements hérités, exiger 0 avertissement partout bloquerait toute l'entreprise. SonarQube distingue l'Overall Code (tout l'historique) du New Code (uniquement les lignes ajoutées ou modifiées depuis la dernière release ou sur la Pull Request) et applique le Quality Gate strictement sur le New Code : chaque sprint laisse la base de code plus propre qu'il ne l'a trouvée !",
      "• Sonatype Nexus OSS / Artifactory (Proxy PyPI :8081) & Bundles Air-Gap : met en cache interne tous vos paquets Python (.whl) via /etc/pip.conf et protège contre la Dependency Confusion. En mode Air-Gap strict (zéro réseau), pip download + pip install --no-index permet d'installer requirements.txt 100 % hors-ligne !"
    ],
    mermaidDiagram: `flowchart LR
  DEV["1. Code Python +\npytest --cov-report=xml"] --> SCAN["2. SonarScanner CLI\n(lit sonar-project.properties\n+ coverage.xml)"]
  SCAN -->|"Upload rapport"| SQ["3. SonarQube Server :9000\n(Compute Engine +\nElasticsearch / DB)"]
  SQ -->|"Quality Gate\n(-Dsonar.qualitygate.wait=true)"| GATE{"4. Verdict New Code\n0 Bug, 0 Faille,\nCov >= 80%, Dup < 3%"}
  GATE -->|"PASSED (Exit 0)"| OK["CI VERTE :\nMerge PR autorisé"]
  GATE -->|"FAILED (Exit != 0)"| KO["CI ROUGE :\nMerge PR bloqué"]`,
    mermaidCaption: 'Cycle complet SonarQube en CI : Pytest génère coverage.xml, SonarScanner envoie l’analyse au serveur (:9000) et attend le verdict bloquant du Quality Gate.',
    rulesTable: [
      {
        regle: 'Reliability (Bugs) — Note A à E',
        risque: 'Code qui va planter ou produire un résultat faux en production (NoneType, boucle infinie, fuite de descripteur).',
        bonnePratique: 'Seuil Sonar Way (New Code) : 0 nouveau Bug (Note A obligatoire)'
      },
      {
        regle: 'Security (Vulnerabilities & Hotspots)',
        risque: 'Failles OWASP Top 10 exploitables (injection SQL, eval(), secret en dur) ou zones sensibles (regex ReDoS, crypto, subprocess).',
        bonnePratique: '0 Vulnérabilité (Note A) + 100 % des Security Hotspots audités sur le New Code'
      },
      {
        regle: 'Maintainability (Code Smells & Complexité Cognitive)',
        risque: 'Fonctions « plat de spaghettis » impossibles à relire (if/for imbriqués sur 6 niveaux) faisant exploser le temps de maintenance.',
        bonnePratique: 'Ratio de Dette Technique <= 5 % (Note A) et découpage des fonctions > 15 de complexité cognitive'
      },
      {
        regle: 'Coverage (Pytest coverage.xml) & Duplications',
        risque: 'Nouveau code livré sans filet de tests ou logique métier copiée-collée dans 4 fichiers (un correctif oublie les 3 autres copies).',
        bonnePratique: 'Couverture >= 80 % et Duplications <= 3 % sur le New Code'
      },
      {
        regle: 'Piège n°1 : Oublier -Dsonar.qualitygate.wait=true',
        risque: 'Par défaut, sonar-scanner envoie le rapport et rend la main avec Exit 0 AVANT que SonarQube ait calculé le verdict : la CI reste VERTE sur un Quality Gate ROUGE !',
        bonnePratique: 'Toujours passer -Dsonar.qualitygate.wait=true (ou waitForQualityGate dans Jenkins)'
      },
      {
        regle: 'Piège n°2 : Shallow Clone (fetch-depth: 1) en CI',
        risque: 'Sans historique Git complet, SonarQube ne peut pas lancer git blame ni identifier quelles lignes font partie du « New Code » !',
        bonnePratique: 'Toujours cloner avec fetch-depth: 0 (historique complet) dans le job SonarQube'
      }
    ],
    codeTitle: 'Configuration réelle sonar-project.properties + Scan bloquant & Audit API REST SonarQube',
    code: `# 1. Fichier sonar-project.properties (à la racine du dépôt PulseOrder) :
sonar.projectKey=pulse-order
sonar.projectName=PulseOrder API (Python + Tornado)
sonar.sources=src
sonar.tests=tests
sonar.python.version=3.12
sonar.python.coverage.reportPaths=coverage.xml
sonar.python.xunit.reportPath=junit-report.xml
sonar.exclusions=**/.venv/**,**/__pycache__/**,**/tests/**

# 2. En CI : générer coverage.xml + junit-report.xml puis lancer un scan BLOQUANT :
pytest --cov=src --cov-branch --cov-report=xml:coverage.xml --junitxml=junit-report.xml

# -Dsonar.qualitygate.wait=true : ATTEND le verdict du serveur et échoue (exit != 0) si Quality Gate ROUGE !
# SONAR_TOKEN : Project Token dédié (sqp_...) — JAMAIS le mot de passe admin !
sonar-scanner \\
  -Dsonar.host.url=http://127.0.0.1:9000 \\
  -Dsonar.token="$SONAR_TOKEN" \\
  -Dsonar.qualitygate.wait=true

# 3. Interroger le verdict du Quality Gate en script (API REST officielle SonarQube) :
curl -fsS -u "$SONAR_TOKEN:" \\
  "http://127.0.0.1:9000/api/qualitygates/project_status?projectKey=pulse-order" | jq '.projectStatus.status'`,
    callout: {
      title: 'Pratique immédiate & Ateliers Dédiés (3h30)',
      body: "L'Étape 8 du TP Jour 2 vous fait créer votre premier bundle Python 100 % hors-ligne (pip download / --no-index) et générer les rapports coverage.xml + junit-report.xml attendus par SonarQube. Pour déployer le serveur SonarQube (:9000), provoquer un vrai Quality Gate ROUGE puis repasser au VERT, ouvrez Addendum -> 5. Stack On-Premise -> 3. SonarQube & Trivy."
    }
  },
  {
    id: 'ci-ch7',
    title: '10. Culture CI d’Entreprise : Trunk-Based Development, « Stop the Line », Tests Flaky & Quality Gate',
    paragraphs: [
      "L'Intégration Continue n'est pas seulement un outil technique (Pytest ou GitHub Actions) : c'est d'abord une discipline d'équipe héritée du Lean Manufacturing (Toyota). Deux principes culturels font toute la différence entre une équipe qui livre sereinement 10 fois par jour et une équipe bloquée en permanence :",
      "• Trunk-Based Development (petits lots fréquents) : Plutôt que de travailler 3 semaines sur une branche géante de 4 000 lignes (qui provoquera des conflits massifs et des revues impossibles), chaque développeur découpe son travail en petites Pull Requests fusionnées chaque jour sur main (le « tronc »). Si une fonctionnalité n'est pas finie, on la masque derrière un Feature Flag (variable booléenne) plutôt que de la laisser diverger hors de main.",
      "• Le principe « Stop the Line » (la corde Andon) & Tolérance zéro aux tests Flaky : Si un build casse sur main, réparer la CI (ou faire git revert) devient la priorité N°1 de toute l'équipe avant d'ajouter la moindre nouvelle fonctionnalité. De même, un test « flaky » (qui échoue 1 fois sur 5 sans raison apparente) détruit la confiance dans la CI car les développeurs prennent l'habitude d'ignorer le rouge et de cliquer sur « Re-run » : un test flaky doit être immédiatement mis en quarantaine et rendu déterministe.",
      "• Budgets de temps (< 5 minutes) : En plaçant les contrôles par ordre croissant de lenteur (Ruff 0.2s -> Bandit 1s -> Unitaires 0.5s -> Intégration Tornado 2s) dans un script strict (set -euo pipefail) relié aux Branch Protection Rules de main, le Quality Gate protège la production sans jamais ralentir les développeurs."
    ],
    mermaidDiagram: `flowchart LR
  PR["Pull Request"] --> G1["1. Ruff Lint\n(0.2s)"]
  G1 -->|"exit 0"| G2["2. Sécurité\nBandit + pip-audit"]
  G2 -->|"exit 0"| G3["3. Tests Unitaires\nPytest (< 1s)"]
  G3 -->|"exit 0"| G4["4. Intégration Tornado\n+ Couverture >= 80%"]
  G4 -->|"exit 0"| MERGE["Quality Gate VERT\nPR fusionnable !"]
  G1 -.->|"exit != 0"| RED["BLOQUÉ (Fail-Fast)"]
  G2 -.->|"exit != 0"| RED
  G3 -.->|"exit != 0"| RED
  G4 -.->|"exit != 0"| RED`,
    mermaidCaption: 'Portail CI complet (Quality Gate) : les vérifications les plus rapides tournent en premier pour un retour immédiat.'
  },
  {
    id: 'ci-ch-traps',
    title: '11. Idées Reçues & Erreurs Classiques de Débutant en CI, Tests, Mocks & Couverture',
    paragraphs: [
      "En Intégration Continue, le piège le plus dangereux n'est pas un pipeline ROUGE (qui vous avertit honnêtement d'un problème), mais un pipeline « FAUX VERT » : tous les voyants sont verts alors que la logique métier, les dépendances ou la sécurité sont percées de toutes parts.",
      "Clarifions les 8 grandes idées reçues conceptuelles sur la CI, les tests, les mocks et la couverture de code, puis les 8 erreurs pratiques de débutant à bannir dès aujourd'hui :"
    ],
    misconceptionsTable: [
      {
        croyance: '« Faire de la CI, c’est simplement avoir installé Jenkins ou GitHub Actions »',
        realite: 'La CI est d’abord une pratique d’équipe : fusionner son travail sur main au moins une fois par jour. Faire tourner Jenkins sur une branche isolée pendant 3 semaines, c’est de l’isolation continue — le carnage des conflits aura quand même lieu à la fin !',
        reflexe: 'Découpez vos tâches en petites Pull Requests quotidiennes (< 200 lignes) protégées par des Feature Flags.'
      },
      {
        croyance: '« Pytest affiche 100 % de tests VERTS, donc mon application n’a pas de bug »',
        realite: 'Comme l’a formulé Dijkstra : « Les tests prouvent la présence de bugs, jamais leur absence ». Si vos tests ne vérifient que le cas idéal (2 + 2 == 4), votre code plantera dès le premier panier vide, prix négatif ou timeout réseau.',
        reflexe: 'Pour chaque fonction, testez systématiquement : cas nominal + valeurs limites (0, vide) + cas d’erreur attendus (pytest.raises).'
      },
      {
        croyance: '« 90 % de couverture de code (coverage) prouve que 90 % des fonctionnalités sont justes »',
        realite: 'La couverture de lignes mesure uniquement quelles lignes Python ont été traversées, PAS si leur résultat a été vérifié par un assert ! Une fonction exécutée sans assert (ou un if sans else testé) gonfle le score artificiellement.',
        reflexe: 'Activez la couverture de branches (--cov-branch), inspectez les lignes manquantes (term-missing) et exigez de vraies assertions métier.'
      },
      {
        croyance: '« Plus on met de Mocks partout, plus les tests sont professionnels »',
        realite: 'Abuser des Mocks finit par tester que vos Mocks renvoient bien ce que vous leur avez programmé de renvoyer ! Si la vraie route HTTP Tornado ou le vrai schéma SQL change, 100 % des tests mockés restent VERTS alors que la prod crashe.',
        reflexe: 'Mockez uniquement l’extérieur imprévisible (API bancaire tierce, horloge), mais gardez de vrais tests d’intégration AsyncHTTPTestCase.'
      },
      {
        croyance: '« Les tests End-to-End (navigateur complet) suffisent puisqu’ils testent comme un vrai client »',
        realite: 'C’est l’anti-pattern du Cône de Glace : une suite composée à 90 % de tests E2E met 45 minutes, casse au moindre changement de texte CSS et dit « échec » sans indiquer quelle fonction Python est fautive.',
        reflexe: 'Respectez la Pyramide : ~70 % d’unitaires (< 5 ms), ~20 % d’intégration API (~100 ms), ~10 % d’E2E sur les parcours vitaux.'
      },
      {
        croyance: '« Un Linter (Ruff) ne sert qu’à faire joli sur les espaces et les guillemets »',
        realite: 'Le formatage (ruff format) est esthétique, mais l’analyse statique AST (ruff check + bandit) parse l’arbre syntaxique pour attraper de vrais crashes avant exécution : variable non définie (F821), argument mutable piégé (B006) ou eval() dangereux.',
        reflexe: 'Placez ruff check et bandit en toute première étape Fail-Fast (0,2 seconde) avant même de lancer Pytest.'
      },
      {
        croyance: '« Bandit (SAST) est vert, donc notre application Python n’a aucune faille de sécurité »',
        realite: 'Bandit (SAST) ne lit que VOTRE code dans src/. Or 80 à 90 % du code réellement exécuté en mémoire provient des bibliothèques tierces installées via pip, qui peuvent contenir une CVE critique publiée hier !',
        reflexe: 'Combinez toujours les deux : SAST sur votre code (bandit -r src/) + SCA sur vos dépendances (pip-audit -r requirements.txt).'
      },
      {
        croyance: '« Un environnement virtuel .venv est une mini machine virtuelle qui ralentit Python »',
        realite: '.venv n’émule aucun matériel ni système d’exploitation (0 % de surcoût CPU ou RAM). C’est un simple dossier contenant un lien vers python3 et son propre répertoire site-packages/ isolé du système Ubuntu.',
        reflexe: 'Un projet = un .venv dédié hors de Git (listé dans .gitignore), alimenté par un requirements.txt aux versions figées (==).'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'pip install tornado\n(globalement hors .venv)',
        danger: "Pollue le Python système d'Ubuntu (bloqué par PEP 668 sur Ubuntu 24.04) et installe des versions flottantes impossibles à reproduire sur l'agent CI.",
        ingenieur: 'python3 -m venv .venv\nsource .venv/bin/activate\npip install -r requirements.txt'
      },
      {
        aveugle: 'requirements.txt sans ==\n(ex: tornado au lieu de ==6.4.2)',
        danger: "Vendredi tout passe en v6.4 ; dimanche soir une v7.0 incompatible sort sur PyPI : lundi matin votre pipeline CI casse alors que personne n'a touché au code !",
        ingenieur: 'Épingler toutes les versions :\ntornado==6.6.1\npytest==9.0.3'
      },
      {
        aveugle: 'Script Bash CI sans\nset -euo pipefail',
        danger: "En Bash par défaut, seul le code retour de la DERNIÈRE ligne compte : si ruff échoue à la ligne 3 mais qu'un echo réussit à la ligne 10, le script renvoie exit 0 (FAUX VERT) !",
        ingenieur: '#!/usr/bin/env bash\nset -euo pipefail'
      },
      {
        aveugle: 'Test sans assert ou avec\ntry / except: pass',
        danger: "Exécute la fonction (ce qui monte la couverture à 100 % !) mais avale les erreurs sans jamais faire échouer Pytest : un test fantôme qui ne protège rien.",
        ingenieur: 'Assertions explicites (assert ...)\n+ with pytest.raises(ValueError):'
      },
      {
        aveugle: 'Tests dépendant de l’ordre,\nde datetime.now() ou du Web',
        danger: "Crée des tests « Flaky » (verts à 14h, rouges à minuit ou quand le Wi-Fi coupe). L'équipe finit par ne plus croire au rouge et clique sur Re-run à l'aveugle.",
        ingenieur: 'Fixtures isolées (tmp_path),\nhorloge/taux injectés en paramètres'
      },
      {
        aveugle: 'Commiter le dossier .venv/\nou __pycache__/ dans Git',
        danger: "Envoie 4 000 fichiers binaires compilés pour votre chemin local (/home/alice/...) dans Git : alourdit le dépôt de 150 Mo et casse chez tous vos collègues.",
        ingenieur: 'Mettre .venv/ et __pycache__/\ndans .gitignore dès la minute 1'
      },
      {
        aveugle: 'Ajouter # noqa ou # nosec\npour faire taire le linter',
        danger: "Débrancher le détecteur de fumée n'éteint pas l'incendie : vous masquez une variable non initialisée ou un mot de passe en dur qui explosera en production.",
        ingenieur: 'Lire la règle exacte (ruff rule F821)\net corriger le vrai défaut'
      },
      {
        aveugle: 'Corriger un bug sans écrire\nde Test de Régression',
        danger: "Vous réparez le bug à la main aujourd'hui ; trois semaines plus tard, un refactoring réintroduit exactement le même bug en production sans que la CI ne bronche.",
        ingenieur: '1) Écrire le test qui reproduit (ROUGE)\n2) Corriger le code (VERT garanti à vie)'
      }
    ],
    mermaidDiagram: `flowchart LR
  TRAP["Pourquoi un build « FAUX VERT » arrive en prod ?"] --> C1["Piège 1 : Bash sans set -euo pipefail\n(ruff échoue -> script renvoie quand même exit 0)"]
  TRAP --> C2["Piège 2 : Fonction appelée sans assert\n(couverture 95% mais 0 vérification métier)"]
  TRAP --> C3["Piège 3 : Tout est Mocké\n(le vrai serveur HTTP Tornado n'a jamais démarré)"]
  C1 --> FIX["Parade : set -euo pipefail + --cov-branch + Tests d'intégration réels AsyncHTTPTestCase"]
  C2 --> FIX
  C3 --> FIX`,
    mermaidCaption: 'Les 3 causes majeures d’un pipeline « Faux Vert » en entreprise et la triple parade appliquée sur PulseOrder.',
    callout: {
      title: 'Règle d’Or d’un Test Automatisé Fiable : « Si je casse le code, le test DOIT rougir »',
      body: "Vous doutez de l'efficacité d'un test unitaire que vous venez d'écrire ? Faites l'expérience du saboteur pendant 10 secondes : inversez volontairement un signe (+ au lieu de -) dans src/pricing.py et relancez pytest. Si pytest reste VERT malgré votre sabotage, votre test est une coquille vide !"
    },
    codeLabel: 'Vérifier qu’un portail CI ne laisse passer aucun « Faux Vert » (Branches + Sabotage + Dépendances)',
    codeExample: `# 1. Mesurer la vraie couverture de BRANCHES (if/else) et afficher les lignes non testées :
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80

# 2. Vérifier que votre script CI propage bien un code de sortie non-nul (exit != 0) en cas d'erreur :
bash -n scripts/ci-gate.sh                 # Vérifie la syntaxe Bash
head -n 3 scripts/ci-gate.sh               # Doit contenir : set -euo pipefail

# 3. Combiner analyse de VOTRE code (SAST) + analyse des PAQUETS TIERS (SCA) :
bandit -r src/ -ll && pip-audit -r requirements.txt`
  }
];

export const CI_COMMAND_GROUPS_FR = [
  {
    category: '1. Environnement Virtuel Python (.venv), Dépendances & Cache Offline (Wheels / Nexus)',
    commands: [
      {
        cmd: 'python3 -m venv .venv && source .venv/bin/activate',
        description: '-m venv exécute le module standard Python créant un bac à sable isolé (obligatoire sur Ubuntu 24.04 PEP 668) ; source activate bascule PATH sur .venv.',
        example: 'python3 -m venv .venv && source .venv/bin/activate && which python',
        output: '/home/ubuntu/bootcamp-cicd/pulse-order/.venv/bin/python'
      },
      {
        cmd: 'pip install -r requirements.txt',
        description: '-r (--requirement) lit le fichier listant les versions figées (==) exactes utilisées par toute l’équipe et par le Runner CI.',
        example: 'pip install -r requirements.txt',
        output: 'Successfully installed tornado-6.6.1 pytest-9.0.3 ruff-0.9.6 bandit-1.8.3'
      },
      {
        cmd: 'pip download -r requirements.txt -d ./wheels',
        description: '-r lit requirements.txt ; -d (--dest) télécharge toutes les archives binaires .whl (y compris dépendances transitives) dans ./wheels pour le mode Air-Gap.',
        example: 'pip download -r requirements.txt -d ./wheels && ls ./wheels | head -n 3',
        output: 'tornado-6.6.1-cp38-abi3-manylinux.whl  pytest-9.0.3-py3-none-any.whl'
      },
      {
        cmd: 'pip install --no-index --find-links=./wheels -r requirements.txt',
        description: '--no-index interdit TOUT appel réseau vers PyPI.org ; --find-links pointe vers le dossier local (ou miroir Nexus) pour une installation 100 % hors-ligne.',
        example: 'pip install --no-index --find-links=./wheels -r requirements.txt',
        output: 'Looking in links: ./wheels -> Installation hors-ligne réussie en 0,8s'
      },
      {
        cmd: 'pip freeze > requirements.txt',
        description: 'Liste tous les paquets installés dans .venv au format exact paquet==version et redirige (>) la sortie vers requirements.txt.',
        example: 'pip freeze | grep -E "tornado|pytest|ruff|bandit"',
        output: 'bandit==1.8.3   pytest==9.0.3   ruff==0.9.6   tornado==6.6.1'
      }
    ],
    sessionTitle: 'Préparer une installation Python 100 % Air-Gapped (sans Internet) sur Ubuntu',
    sessionCode: `python3 -m venv .venv && source .venv/bin/activate
pip download -r requirements.txt -d ./wheels
# Même câble réseau débranché, n'importe quel Runner CI installe tout instantanément :
pip install --no-index --find-links=./wheels -r requirements.txt`
  },
  {
    category: '2. Analyse Statique & Formatage Ultra-Rapide (Ruff)',
    commands: [
      {
        cmd: 'ruff check .',
        description: 'Analyse l’arbre syntaxique (AST) de tout le dossier courant (".") en < 50 ms : imports morts (F401), variables inconnues (F821), bugs PEP8/Bugbear (E/W/B).',
        example: 'ruff check src/ tests/',
        output: 'All checks passed! (exit code 0)'
      },
      {
        cmd: 'ruff check --fix .',
        description: '--fix corrige automatiquement sur disque les erreurs mécaniques sûres (ex : suppression d’imports inutilisés ou espaces superflus).',
        example: 'ruff check --fix src/pricing.py',
        output: 'Found 1 error (1 fixed, 0 remaining).'
      },
      {
        cmd: 'ruff format --check .   /   ruff format .',
        description: '--check vérifie le formatage en lecture seule (renvoie exit 1 en CI si un fichier n’est pas formaté) ; sans --check, reformate automatiquement vos fichiers.',
        example: 'ruff format --check src/ tests/',
        output: '5 files already formatted'
      }
    ],
    sessionTitle: 'Corriger une alerte Ruff avant de commiter',
    sessionCode: `ruff check src/pricing.py          # -> src/pricing.py:2:8: F401 'os' imported but unused
ruff check --fix src/pricing.py    # -> Supprime proprement l'import inutile
ruff format src/ && ruff check .   # -> All checks passed!`
  },
  {
    category: '3. Tests Unitaires, Intégration Tornado & Débogage Rapide (Pytest)',
    commands: [
      {
        cmd: 'pytest -v   /   pytest -q',
        description: '-v (--verbose) affiche le nom complet et PASSED/FAILED de chaque fonction de test ; -q (--quiet) condense la sortie (pratique avec git bisect run).',
        example: 'pytest -v',
        output: 'tests/test_pricing.py::test_vip_discount PASSED [100%]'
      },
      {
        cmd: 'pytest -k "<expression>" -v',
        description: '-k (--keyword) filtre et exécute UNIQUEMENT les tests dont le nom correspond à l’expression (supporte "promo or shipping", "not slow").',
        example: 'pytest -k "promo" -v',
        output: '4 passed, 5 deselected in 0.04s'
      },
      {
        cmd: 'pytest -x --lf',
        description: '-x (--exitfirst) stoppe dès la 1re erreur ; --lf (--last-failed) ne relance au tour suivant que les tests qui venaient d’échouer.',
        example: 'pytest -x --lf',
        output: 'run-last-failure: rerun previous 1 failure first'
      },
      {
        cmd: 'pytest -v tests/test_api_integration.py',
        description: 'Exécute uniquement le fichier d’intégration Tornado (AsyncHTTPTestCase démarre un vrai serveur HTTP local sur un port libre) + test de contrat JSON.',
        example: 'pytest -v tests/test_api_integration.py',
        output: 'test_healthz_returns_200 PASSED  /  test_quote_contract PASSED'
      },
      {
        cmd: 'pytest --durations=5 -v',
        description: '--durations=5 affiche le top 5 des tests les plus lents en secondes pour traquer les time.sleep() ou appels réseau qui ralentissent la CI.',
        example: 'pytest --durations=5 -v tests/',
        output: '0.04s call tests/test_api_integration.py::TestPulseOrderApi::test_quote_valid'
      },
      {
        cmd: 'pytest --strict-markers -m "not flaky"',
        description: '--strict-markers refuse tout décorateur @pytest.mark mal orthographié ; -m filtre les marqueurs (ex: exclut temporairement les tests en quarantaine).',
        example: 'pytest --strict-markers -m "not flaky" -v',
        output: '14 passed, 1 deselected in 0.16s (exit code 0)'
      }
    ],
    sessionTitle: 'Cycle TDD / Régression : isoler et réparer un test précis en 5 secondes',
    sessionCode: `pytest -k "shipping" -v            # -> FAILED AssertionError: assert 12.0 == 0.0
nano src/pricing.py                # -> Correction du seuil de livraison gratuite (>= 100)
pytest --lf -v                     # -> Relance uniquement le test en échec : PASSED !`
  },
  {
    category: '4. Couverture Lignes/Branches (--cov-branch), Sécurité SAST/SCA (Bandit / pip-audit), Rapports & Portail CI',
    commands: [
      {
        cmd: 'pytest --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80',
        description: '--cov=src cible src/ ; --cov-branch vérifie aussi les 2 branches Vrai/Faux de chaque if ; term-missing liste les lignes oubliées ; --cov-fail-under=80 bloque si < 80 %.',
        example: 'pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80',
        output: 'TOTAL coverage: 94.12% — Required test coverage of 80% reached.'
      },
      {
        cmd: 'pytest --cov=src --cov-report=xml:coverage.xml --junitxml=junit-report.xml',
        description: '--cov-report=xml exporte la couverture Cobertura pour SonarQube ; --junitxml exporte les résultats détaillés lus par Jenkins, GitLab CI et GitHub Actions.',
        example: 'pytest --cov=src --cov-report=xml:coverage.xml --junitxml=junit-report.xml',
        output: 'Génère coverage.xml et junit-report.xml à la racine du dépôt'
      },
      {
        cmd: 'bandit -r src/ -ll',
        description: 'Scanner SAST Python : -r (--recursive) inspecte tout src/ ; -ll (--level medium+) signale uniquement les failles Moyennes et Hautes (évite le bruit Low).',
        example: 'bandit -r src/ -ll',
        output: 'No issues identified. (0 High / 0 Medium)'
      },
      {
        cmd: 'pip-audit -r requirements.txt',
        description: 'Scanner SCA : -r lit requirements.txt et confronte chaque version Python épinglée à la base mondiale des failles CVE (OSV / PyPI Advisory).',
        example: 'pip-audit -r requirements.txt',
        output: 'No known vulnerabilities found'
      },
      {
        cmd: 'sonar-scanner -Dsonar.projectKey=pulse-order -Dsonar.host.url=http://127.0.0.1:9000 -Dsonar.python.coverage.reportPaths=coverage.xml -Dsonar.qualitygate.wait=true',
        description: '-D passe des propriétés Java : identifiant projet (projectKey), serveur (:9000), rapport Pytest XML et -Dsonar.qualitygate.wait=true (OBLIGATOIRE pour faire échouer la CI si le Quality Gate est ROUGE !).',
        example: 'pytest --cov=src --cov-report=xml:coverage.xml && sonar-scanner -Dsonar.qualitygate.wait=true',
        output: 'QUALITY GATE STATUS: PASSED (0 Bugs, 0 Vulnerabilities, Cov 80.25%)'
      },
      {
        cmd: './scripts/ci-gate.sh && echo $?',
        description: 'Exécute le portail Fail-Fast complet (set -euo pipefail) ; $? affiche le code de sortie UNIX de la dernière commande (0 = VERT, != 0 = ROUGE).',
        example: './scripts/ci-gate.sh && echo "Code sortie : $?"',
        output: '[CI VERT] -> Code sortie : 0'
      }
    ],
    sessionTitle: 'Lancer tout le Portail Qualité DevSecOps local exactement comme le Runner CI',
    sessionCode: `set -euo pipefail
ruff check . && ruff format --check .
bandit -r src/ -ll
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80
echo "Verdict final CI : $?"       # -> 0 (prêt pour git push !)`
  }
];

export const CI_DIAGNOSTIC_MATRIX_FR = [
  {
    symptome: 'ruff check . échoue (exit 1 — Étape 1 rouge, Pytest ignoré)',
    cause: 'Erreur de syntaxe Python, import inutilisé (F401) ou variable non définie (F821) détectée avant les tests.',
    action: "Lisez le fichier et la ligne affichés par Ruff (ex: src/pricing.py:1:8), corrigez (ou testez ruff check --fix) et relancez."
  },
  {
    symptome: 'AssertionError : assert 0.0 == 12.0 (Étape 2 rouge)',
    cause: 'Régression métier ! Une formule de calcul (seuil de port gratuit, remise promo ou TVA) ne respecte plus le contrat.',
    action: 'Comparez la valeur obtenue vs attendue dans la sortie Pytest et corrigez src/pricing.py.'
  },
  {
    symptome: "Unitaires VERTS, mais Test d'Intégration Tornado ROUGE (HTTP 500 au lieu de 200)",
    cause: 'La fonction de calcul est juste, mais la plomberie HTTP (route, désérialisation JSON ou statut dans src/app.py) est cassée.',
    action: "Inspectez les handlers Tornado dans src/app.py : c'est la preuve concrète qu'il faut combiner tests unitaires ET intégration !"
  },
  {
    symptome: 'FAIL Required test coverage of 80% not reached (Étape 4 rouge)',
    cause: 'De nouvelles branches if/else ont été ajoutées sans écrire les tests correspondants.',
    action: 'Regardez la colonne "Missing" de pytest --cov-report=term-missing et ajoutez un test pour ces lignes exactes.'
  },
  {
    symptome: 'Test « Flaky » (passe parfois au vert, échoue parfois au rouge sans rien changer)',
    cause: "Le test dépend d'une donnée imprévisible : l'heure système (datetime.now()), random ou une API Internet externe.",
    action: 'Rendez le test 100 % déterministe en passant des valeurs fixes en paramètres (comme tax_rate=0.08).'
  }
];

export const DAY3_THEORY_CHAPTERS_FR = [
  {
    id: 'd3-ch1',
    title: '1. Pourquoi Docker si je peux juste copier mes fichiers .py sur le serveur et lancer pip install ? — Les 4 Vrais « Pourquoi »',
    paragraphs: [
      "Maintenant que votre code est versionné (Jour 1) et testé (Jour 2), posons la question que tout le monde a en tête au Jour 3 : « Pourquoi apprendre Docker au lieu de simplement copier mes fichiers src/*.py en SSH sur le serveur de production et taper pip install -r requirements.txt ? »",
      "• POURQUOI N°1 — Tuer définitivement « Ça marche sur ma VM, pas sur le serveur ! » : le serveur de prod a souvent un autre Python (3.10 au lieu de 3.12), d'autres librairies C système (glibc, libssl) ou des conflits avec une autre appli déjà installée dessus. Un conteneur embarque votre code ET son environnement exact (Python 3.12.8 + Tornado 6.6.1) dans une boîte scellée.",
      "• POURQUOI N°2 — « Build Once, Deploy Anywhere » (Zéro Reconstruction en Prod) : relancer pip install sur le serveur de prod peut planter si Internet coupe ou si une dépendance change entre-temps. Avec Docker, on fabrique UNE SEULE image immuable scellée en SHA-256 : les mêmes octets exacts passent de votre PC au Staging puis à la Production (seules les variables d'environnement changent).",
      "• POURQUOI N°3 — Isolation & Densité (10x plus léger qu'une Machine Virtuelle) : faire cohabiter 15 services différents (Python 3.12, Redis, PostgreSQL, Nginx) sur un seul serveur avec des quotas CPU/RAM stricts (cgroups) et un démarrage en 0,3 seconde.",
      "• POURQUOI N°4 — Sécurité & Chaîne Logistique Vérifiable : exécution non-root, scan CVE avant déploiement (Trivy), inventaire permanent des ~90 paquets OS + Python (SBOM CycloneDX) et signature cryptographique (Cosign)."
    ],
    mermaidDiagram: `flowchart LR
  SRC["Code validé (CI Verte)"] --> AUDIT["1. Audit Sécurité\nDockerfile (6 règles)"]
  AUDIT --> PKG["2. Build Image Immuable\npulse-order-tornado:1.0.0"]
  PKG --> SHA["3. Scellé SHA-256\n+ SBOM (sbom.json)"]
  SHA --> STG["Pré-production\n(ENV=staging)"]
  SHA --> PRD["Production\n(ENV=production)"]`,
    mermaidCaption: 'Principe Build Once, Deploy Anywhere : les mêmes octets vérifiés sont déployés partout.'
  },
  {
    id: 'd3-ch5',
    title: '2. Sous le Capot de Docker : Conteneur vs VM, Namespaces, cgroups, OverlayFS & Volumes',
    paragraphs: [
      "Beaucoup de débutants pensent qu'un conteneur Docker est « une petite machine virtuelle ». C'est faux — et comprendre la vraie différence change tout pour le débogage sur Ubuntu ! Un conteneur est en réalité un simple processus Linux normal (ici python -m src.app) isolé par deux mécanismes du noyau Linux :",
      "• Linux Namespaces (l'isolation) : donne au conteneur l'illusion d'avoir sa propre table de processus (PID 1), son propre réseau IP virtuel (NET) et son propre système de fichiers racine / (MNT) — il ne peut ni voir ni tuer les processus de votre VM Ubuntu.",
      "• Linux cgroups (les limites matérielles) : empêche un conteneur buggé de consommer 100 % du CPU ou toute la RAM de la VM (ex : docker run --memory=256m --cpus=0.5 ...).",
      "• OverlayFS & Persistance (Volumes vs Bind Mounts) : une Image Docker est un empilement de couches en lecture seule. Quand vous lancez un conteneur, Docker pose une fine couche d'écriture éphémère par-dessus — dès que vous faites docker rm, cette couche disparaît ! Pour conserver des données (base de données, uploads) ou partager un dossier local, utilisez un Volume géré par Docker (-v pgdata:/var/lib/postgresql/data) ou un Bind Mount (-v $(pwd):/app)."
    ],
    comparisonTable: [
      {
        methode: 'Machine Virtuelle (VMware / Hyper-V)',
        principe: 'Émule du matériel complet et démarre un noyau OS invité entier (Ubuntu/Windows) par VM.',
        quand: 'Isolation maximale (multi-OS, noyau différent), mais lourd (2–4 Go RAM, 30s de boot).'
      },
      {
        methode: 'Conteneur Docker (Namespaces + cgroups)',
        principe: 'Partage le noyau Linux de l’hôte ; isole uniquement processus, réseau et fichiers.',
        quand: 'Microservices et CI/CD : démarre en < 0,5s, consomme ~30 Mo RAM, identique du laptop à la prod.'
      },
      {
        methode: 'Volume Docker (-v nom:/chemin)',
        principe: 'Stockage persistant géré par Docker dans /var/lib/docker/volumes/ (survit à docker rm).',
        quand: 'Indispensable en production pour toute base de données (PostgreSQL, Redis, fichiers clients).'
      },
      {
        methode: 'Bind Mount (-v ./dossier:/app)',
        principe: 'Monte directement un dossier de votre VM Ubuntu à l’intérieur du conteneur en temps réel.',
        quand: 'Uniquement en développement local (hot-reload) ou pour injecter un fichier de config / modèle ML en lecture seule (:ro).'
      },
      {
        methode: 'Docker Compose (compose.yaml)',
        principe: 'Déclare et démarre en 1 commande (docker compose up -d) plusieurs conteneurs (API + Redis/PostgreSQL) sur un réseau virtuel privé.',
        quand: 'Indispensable dès que votre app parle à une base ou un cache : les services se joignent par leur NOM DNS (ex: redis:6379, jamais localhost !).'
      }
    ]
  },
  {
    id: 'd3-ch2',
    title: '3. Conteneurs Docker, Images, Réseau (-p), Multi-Stage & Cache par Couches',
    paragraphs: [
      "Avant les années 1950, charger un cargo prenait une semaine car les sacs de blé, les caisses en bois et les tonneaux avaient tous des tailles différentes. L'invention du conteneur maritime standardisé a révolutionné le commerce mondial : peu importe ce qu'il y a à l'intérieur, n'importe quel bateau, train ou camion sait le transporter.",
      "Un Conteneur Docker applique exactement cette idée au logiciel : il enferme dans une boîte standardisée votre application + Python 3.12.8 exact + Tornado + ses dépendances système. Que vous lanciez ce conteneur sur votre VM Ubuntu, sur un serveur d'entreprise ou sur Kubernetes/Cloud Run, il se comporte au millimètre près de la même façon."
    ],
    mermaidDiagram: `flowchart TB
  L1["Couche 1 (En cache) : FROM python:3.12.8-slim\nSystème léger + Python 3.12 figé"]
  L2["Couche 2 (En cache) : COPY requirements.txt + pip install\nDépendances Tornado en cache"]
  L3["Couche 3 (Reconstruite en 1s) : COPY src/ ./src/ + USER appuser\nVotre code applicatif isolé"]
  L4["Couche 4 : HEALTHCHECK + CMD [python, -m, src.app]\nSonde santé et démarrage propre"]

  L1 --> L2 --> L3 --> L4`,
    mermaidCaption: 'Empilement en couches Docker : on place ce qui change rarement en haut (en cache) et le code en bas.',
    subTopics: [
      {
        subtitle: 'Le piège réseau classique : 0.0.0.0 dans le conteneur vs -p 127.0.0.1:8888:8888 sur l’hôte',
        text: "Dans un conteneur Docker, votre serveur Tornado DOIT écouter sur address='0.0.0.0' (toutes les interfaces du conteneur) — s'il écoute sur 127.0.0.1 à l'intérieur, aucun trafic venant de l'extérieur du conteneur ne pourra l'atteindre ! Côté hôte Ubuntu, -p 127.0.0.1:8881:8888 relie le port local 8881 de la VM (accessible uniquement à Nginx) au port 8888 du conteneur."
      },
      {
        subtitle: 'Aller plus loin en production : le Multi-Stage Build (Build en 2 étapes)',
        text: "Si votre projet Python ou Go/Rust a besoin de compilateurs lourds (gcc, build-essential, 400 Mo) uniquement pour compiler les paquets, utilisez un Multi-Stage Build : une étape 'FROM python:3.12.8 AS builder' compile les roues (.whl), puis l'image finale 'FROM python:3.12.8-slim' copie uniquement les paquets compilés sans aucun compilateur — image 3x plus petite et surface d'attaque minimale !"
      },
      {
        subtitle: 'Décoder les 3 paires de mots-clés qui piègent tous les débutants (COPY vs ADD, ARG vs ENV, CMD vs ENTRYPOINT)',
        text: "• COPY vs ADD : utilisez TOUJOURS COPY ! ADD décompresse silencieusement les .tar.gz et télécharge des URLs externes (risque sécurité). • ARG vs ENV : ARG n'existe QUE pendant le 'docker build' (invisible au runtime) ; ENV persiste dans le conteneur vivant (et reste lisible dans 'docker history' -> jamais de secret !). • ENTRYPOINT vs CMD : ENTRYPOINT fixe l'exécutable principal (ex: [\"python\", \"-m\", \"src.app\"]) ; CMD fournit les arguments par défaut facilement remplaçables lors du 'docker run'."
      },
      {
        subtitle: 'Spécial Ingénieurs Data & Forecast : Ne JAMAIS copier 2 Go de CSV/Modèles dans l’image !',
        text: "Une image Docker doit contenir le CODE et les DÉPENDANCES (~150 Mo), jamais vos jeux de données historiques (CSV/Parquet) ni vos gros modèles entraînés (.onnx/.pkl). Montez-les en volume lecture seule (-v /data/models:/app/models:ro) au démarrage : votre image reste légère, le build prend 2 secondes et vous mettez à jour le modèle sans rebuilder l'image !"
      }
    ]
  },
  {
    id: 'd3-ch3',
    title: '4. Les 6 Règles d’Or d’un Dockerfile de Production',
    paragraphs: [
      "Un Dockerfile mal écrit peut transformer une petite faille applicative en prise de contrôle totale du serveur ou faire fuiter vos mots de passe dans le Registry. Voici les 6 règles vérifiées en entreprise (et dans notre pipeline du Jour 4) :"
    ],
    rulesTable: [
      {
        regle: '1. Image épinglée (jamais :latest)',
        risque: 'FROM python:latest change silencieusement de version majeure et casse vos builds du jour au lendemain.',
        bonnePratique: 'FROM python:3.12.8-slim'
      },
      {
        regle: '2. Utilisateur non-root (USER)',
        risque: "Par défaut, un conteneur tourne en super-administrateur root ! Si un attaquant compromet l'API, il a tous les droits.",
        bonnePratique: 'groupadd --system appgroup && useradd --system --gid appgroup appuser puis USER appuser'
      },
      {
        regle: '3. Sonde de santé (HEALTHCHECK)',
        risque: "Si l'application gèle sans planter, Docker ou l'orchestrateur continue de lui envoyer des utilisateurs.",
        bonnePratique: 'HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen(\'http://127.0.0.1:8888/healthz\')" || exit 1'
      },
      {
        regle: '4. CMD au format tableau JSON',
        risque: 'Écrire CMD python -m src.app passe par un shell /bin/sh qui avale le signal d’arrêt propre SIGTERM (arrêt brutal au bout de 10s).',
        bonnePratique: 'CMD ["python", "-m", "src.app"]'
      },
      {
        regle: '5. Fichier .dockerignore complet',
        risque: 'Sans .dockerignore, COPY . embarque votre fichier .env (secrets), .venv/ et tout votre dossier .git/ dans l’image !',
        bonnePratique: 'Lister .git, .env, .venv et __pycache__ dans .dockerignore'
      },
      {
        regle: '6. Zéro secret dans ENV ou ARG',
        risque: 'Toute personne qui inspecte l’image (docker history) peut lire en clair les variables ENV gravées dans le Dockerfile.',
        bonnePratique: 'Injecter les secrets uniquement au démarrage (docker run -e ... ou --env-file)'
      }
    ]
  },
  {
    id: 'd3-ch4',
    title: '5. Empreinte SHA-256, Deep Dive SBOM (CycloneDX / SPDX : Pourquoi requirements.txt Ne Suffit Pas !) & Cycle Registry',
    paragraphs: [
      "Comment prouver qu'une image téléchargée sur un serveur de production est bien exactement celle construite par votre pipeline CI 5 minutes plus tôt, ET savoir instantanément ce qu'elle contient quand une faille mondiale est annoncée un vendredi soir à 22h ?",
      "• 1. L'Empreinte SHA-256 (sha256sums.txt / Docker Digest) : c'est une signature mathématique de 64 caractères calculée sur tous les octets de l'artefact. Si un seul bit change, l'empreinte change totalement et sha256sum -c bloque le déploiement.",
      "• 2. La vraie question : « POURQUOI créer un SBOM si j'ai DÉJÀ scanné mon image avec Trivy au build ? » — Voici les 3 vraies raisons métier qui changent tout :",
      "  (a) POURQUOI N°1 — LES FAILLES FUTURES (Zéro-Day 6 mois plus tard) : le 10 janvier, vous buildez pulse-order:1.0.0 et Trivy affiche 0 CVE (VERT) car aucune faille n'est encore connue dans openssl 3.0.15. Le 15 juin (5 mois plus tard !), une faille critique mondiale est découverte dans openssl 3.0.15 ! Personne ne rebuilde vos 150 services en production ce soir-là : sans SBOM archivé, personne ne sait quels conteneurs tournent avec cette vieille version ! Avec le SBOM (radiographie permanente), votre plateforme (Dependency-Track / Harbor) croise la nouvelle CVE avec tous vos SBOM en 2 secondes et vous donne la liste exacte des 7 services à patcher SANS toucher aux serveurs de prod.",
      "  (b) POURQUOI N°2 — CONFORMITÉ LÉGALE & LICENCES (Banques, Santé, EU CRA) : avant d'accepter un logiciel en production, un client bancaire ou un régulateur (directive européenne Cyber Resilience Act, US EO 14028) exige la preuve vérifiable qu'aucune bibliothèque sous licence virale interdite (ex : AGPL/GPL dans un produit propriétaire) ni composant compromis n'a été embarqué par erreur.",
      "  (c) POURQUOI N°3 — ÉCLAIRER LES BOÎTES NOIRES (90 paquets invisibles) : requirements.txt ne liste que vos 5 paquets Python directs, mais cache ~90 paquets système Debian (openssl, glibc, zlib, ca-certificates) et toutes les sous-dépendances transitives. Un SBOM standard CycloneDX / SPDX recense 100 % de cette matière invisible avec un identifiant universel PURL (pkg:pypi/tornado@6.6.1, pkg:deb/debian/openssl@3.0.15), et se ré-analyse hors-ligne des mois plus tard avec 'trivy sbom dist/sbom.cdx.json' !"
    ],
    mermaidDiagram: `flowchart LR
  IMG["Image Docker\npulse-order-tornado:1.0.0\n(OS Debian + Python)"] --> GEN["1. Génération SBOM\ntrivy image --format cyclonedx\n-> sbom.cdx.json"]
  GEN --> CAT["2. Inventaire Complet\n~90 paquets OS (openssl, glibc)\n+ Paquets Python + Licences + PURL"]
  CAT --> STORE["3. Archivage\nHarbor / Dependency-Track"]
  CVE["4. Vendredi 22h :\nNouvelle CVE Mondiale !"] --> SCAN["trivy sbom sbom.cdx.json\n(Sans rebuilder l'image !)"]
  STORE --> SCAN
  SCAN --> LIST["En 2s : liste exacte\ndes 7 services à patcher !"]`,
    mermaidCaption: 'Cycle de vie d’un SBOM standardisé (CycloneDX) : de l’inventaire complet OS + Python au build jusqu’à la réponse en 2 secondes lors d’une alerte CVE.',
    comparisonTable: [
      {
        methode: 'requirements.txt\n(Liste dev directe)',
        principe: 'Ne contient que les 5 paquets Python écrits à la main par le développeur.',
        quand: 'Indispensable pour pip install, mais aveugle sur les 90 paquets OS Debian et les licences.'
      },
      {
        methode: 'SBOM Python artisanal\n(pip freeze -> JSON)',
        principe: 'Capture les dépendances Python directes + transitives à l’intérieur du conteneur.',
        quand: 'Bon 1er exercice pédagogique (Étape 4 du TP), mais ne couvre pas les couches OS Debian/Alpine.'
      },
      {
        methode: 'SBOM Standard CycloneDX / SPDX\n(trivy image --format cyclonedx)',
        principe: 'Format ISO/OWASP recensant 100 % des paquets OS + Python + PURL + licences + empreintes.',
        quand: 'Obligatoire en entreprise (banque, santé, réglementation EU CRA) et ré-analysable hors-ligne via trivy sbom.'
      }
    ],
    codeLabel: 'Cycle Registry + Génération d’un vrai SBOM CycloneDX (OS + Python) & Ré-audit CVE instantané',
    codeExample: `# === 1. GÉNÉRER UN VRAI SBOM STANDARD CYCLONEDX (paquets OS Debian + Python + PURL + Licences) ===
trivy image --format cyclonedx --output dist/sbom.cdx.json pulse-order-tornado:1.0.0
# Compter le nombre réel de composants recensés (~95 composants OS + Python !) :
jq '.components | length' dist/sbom.cdx.json
# Afficher quelques identifiants universels PURL (pkg:deb/... et pkg:pypi/...) :
jq -r '.components[] | .purl' dist/sbom.cdx.json | grep -E 'tornado|openssl'

# === 2. SCÉNARIO VENDREDI 22H : Ré-auditer le SBOM sans toucher au conteneur ===
trivy sbom --severity HIGH,CRITICAL dist/sbom.cdx.json

# === 3. CYCLE REGISTRY 100 % ON-PREMISE (localhost:5000 / Harbor) ===
docker run -d -p 5000:5000 --restart=always --name registry-local registry:2
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0
docker pull localhost:5000/pulse-order-tornado:1.0.0`
  },
  {
    id: 'd3-ch6',
    title: '6. Souveraineté des Conteneurs : Registry Privé (Harbor / :5000) & Scan CVE Trivy Offline',
    paragraphs: [
      "Construire une image Docker sécurisée ne suffit pas : avant de la déployer en production dans un réseau privé, deux verrous souverains sont indispensables :",
      "• Registry Docker Privé (Harbor en entreprise, registry:2 sur localhost:5000 en labo) : Héberge vos images versionnées en interne sans jamais rien pousser sur Docker Hub ni GHCR. Harbor ajoute le contrôle d'accès RBAC et la signature des images.",
      "• Trivy (Scan CVE OS & Python — mode Air-Gap inclus) : Inspecte chaque couche Debian/Alpine et chaque paquet Python de pulse-order-tornado:1.0.0 pour bloquer les failles CRITICAL/HIGH (exit 1). Sa base CVE peut être pré-téléchargée une fois puis utilisée 100 % hors-ligne (--skip-db-update --offline-scan)."
    ],
    callout: {
      title: 'Pratique immédiate & Ateliers Dédiés',
      body: "L'Étape 7 du TP Jour 3 déploie votre Registry Docker privé (localhost:5000) et scanne votre image Tornado avec Trivy. Pour les sessions approfondies (Harbor, Nexus, SonarQube + Trivy dans Jenkins), ouvrez Addendum -> 5. Stack On-Premise."
    }
  },
  {
    id: 'd3-ch7-supply-chain',
    title: '7. Sécurité Supply-Chain Conteneurs : Images Distroless, Multi-Architecture, Signatures Cryptographiques (Cosign) & Niveaux SLSA',
    paragraphs: [
      "Depuis les grandes attaques mondiales sur la chaîne logistique logicielle (SolarWinds, Codecov, paquets piégés sur PyPI/npm), les attaquants ne cherchent plus seulement à pirater votre pare-feu de production : ils cherchent à empoisonner une brique en amont de votre build ! Trois menaces ciblent directement un pipeline Python/Docker : le Typosquatting (installer par faute de frappe un paquet malveillant reqeusts au lieu de requests), la Dependency Confusion (un attaquant publie sur PyPI public un paquet portant le même nom que votre librairie interne avec un numéro de version supérieur 99.0.0 pour tromper pip), et la Mutation de Tag Registry (remplacer silencieusement l'image pulse-order:1.2.0 dans un Registry mal protégé par une image piégée).",
      "Pour réduire drastiquement la surface d'attaque à l'exécution, les architectures modernes vont encore plus loin que python:3.12.8-slim grâce aux images Minimales / Distroless (popularisées par Google Distroless et Chainguard Wolfi). Dans un Multi-Stage Build, l'étape 1 compile les dépendances, puis l'image finale Distroless n'embarque QUE l'interpréteur Python, vos fichiers src/ et les certificats TLS — sans gestionnaire de paquets apt/apk, sans curl/wget, et surtout SANS aucun shell (/bin/sh ni /bin/bash) ! Si un attaquant découvre une faille d'exécution de code à distance (RCE) dans une route web et tente de lancer un reverse-shell /bin/sh, l'appel système échoue instantanément (No such file or directory) et Trivy remonte quasi zéro CVE système.",
      "Enfin, comment garantir mathématiquement au serveur de production que l'image qu'il s'apprête à démarrer a bien été construite par VOTRE pipeline officiel et n'a subi aucune modification d'un seul bit ? On associe l'adressage par Digest immuable (@sha256:...), la signature cryptographique asymétrique avec Sigstore Cosign (utilisable 100 % hors-ligne par paire de clés cosign.key / cosign.pub en réseau bancaire souverain), le build Multi-Architecture (docker buildx pour servir nativement linux/amd64 et linux/arm64 sous un même manifeste OCI) et le référentiel international SLSA (Supply-chain Levels for Software Artifacts, niveaux 1 à 3) qui normalise l'attestation de provenance infalsifiable de chaque artefact."
    ],
    callout: {
      title: 'Comment déboguer un conteneur Distroless en production s’il n’a pas de /bin/sh ?',
      body: "L'absence de /bin/sh est une protection voulue en production : on ne débogue jamais en bricolant dans un conteneur vivant ! En cas d'incident, appuyez-vous d'abord sur les logs JSON stdout (docker logs) et les métriques /metrics. Et si une inspection système bas niveau est indispensable en pré-production, attachez un conteneur éphémère de diagnostic partageant l'espace de processus (docker run --rm -it --pid=container:pulse-api --net=container:pulse-api busybox) ou kubectl debug sur Kubernetes !"
    },
    mermaidDiagram: `flowchart LR
  SRC["Code Git Audité\n+ Dépendances Nexus"] --> BLD["Build Multi-Stage Isolé\n(SLSA Niveau 2 / 3)"]
  BLD --> IMG["Image Distroless Non-Root\n(Zéro /bin/sh · Zéro apt)"]
  IMG --> DIG["Digest Immuable OCI\npulse-order@sha256:4e91c8..."]
  DIG --> SIGN["Signature Cosign + SBOM\n(Clé privée CI cosign.key)"]
  SIGN --> VER{"Portail Admission Prod\ncosign verify (cosign.pub)"}
  VER -->|"Signature & Digest Valides"| RUN["Déploiement Autorisé"]
  VER -->|"Tag muté ou non signé"| REJECT["REJET IMMÉDIAT (Alerte Sécurité)"]`,
    mermaidCaption: 'Chaîne d’intégrité Supply-Chain de bout en bout : construction multi-stage Distroless, scellement par digest SHA-256, signature Cosign et vérification avant exécution.',
    comparisonTable: [
      {
        methode: 'Debian Standard\n(python:3.12.8)',
        principe: 'Image complète (~1 Go) embarquant compilateurs C, utilitaires réseau, shell bash, apt et des centaines de librairies système.',
        quand: 'Uniquement comme étape temporaire de compilation (AS builder) ; à proscrire en image finale de production (trop lourde, trop de CVE).'
      },
      {
        methode: 'Alpine Linux\n(python:3.12.8-alpine)',
        principe: 'Très légère (~50 Mo) basée sur musl libc et BusyBox (/bin/sh inclus), mais incompatible avec les roues Python binaires manylinux (glibc).',
        quand: 'Excellente pour des binaires statiques Go/Rust ou outils réseau, mais ralentit souvent les builds Python utilisant cryptography/numpy.'
      },
      {
        methode: 'Debian-Slim\n(python:3.12.8-slim)',
        principe: 'Debian épurée (~130 Mo décompressé) conservant la vraie glibc officielle pour les wheels Python tout en retirant les compilateurs lourds.',
        quand: 'Standard polyvalent en entreprise pour Python 3.12 + Tornado (excellent compromis compatibilité, légèreté et simplicité).'
      },
      {
        methode: 'Distroless / Wolfi Minimal\n(Sans shell ni gestionnaire)',
        principe: 'Contient strictement le runtime applicatif, glibc, tzdata et certificats CA : aucun /bin/sh, aucun apt/apk, surface CVE minimale.',
        quand: 'Environnements critiques haute sécurité (banque, santé, paiement, SLSA 3) exigeant une neutralisation maximale des attaques post-exploitation.'
      }
    ],
    misconceptionsTable: [
      {
        croyance: '« Un scan Trivy à 0 CVE garantit que l’image vient bien de notre équipe et n’a pas de backdoor »',
        realite: 'Trivy compare les versions des bibliothèques connues contre la base publique des CVE : si un attaquant injecte son propre script malveillant inédit dans votre image et écrase le tag :1.2.0, Trivy affichera 0 CVE connue !',
        reflexe: 'Complétez toujours le scan CVE (Trivy) par la vérification de signature cryptographique (cosign verify) sur le digest @sha256.'
      },
      {
        croyance: '« Configurer --extra-index-url vers notre Nexus privé protège contre les paquets PyPI malveillants »',
        realite: 'Piège majeur de Dependency Confusion : avec --extra-index-url, pip interroge à la fois Nexus ET PyPI public, puis installe le numéro de version le plus élevé ! Un paquet pirate v99.0.0 sur PyPI public écrasera votre paquet interne v1.2.0.',
        reflexe: 'En réseau d’entreprise, utilisez exclusivement --index-url pointant vers votre groupe proxy Nexus interne (ou --no-index en Air-Gap).'
      },
      {
        croyance: '« Construire une image Docker sur mon PC Intel/AMD64 garantit qu’elle tournera sur un serveur ARM64 »',
        realite: 'Les instructions machine compilées dans une image linux/amd64 ne s’exécutent pas nativement sur un processeur ARM64 (Graviton, Apple Silicon, Raspberry) : le conteneur échoue avec « exec format error ».',
        reflexe: 'Publiez un manifeste multi-architecture propre avec docker buildx build --platform linux/amd64,linux/arm64.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Comprendre les 3 premiers niveaux SLSA (Supply-chain Levels for Software Artifacts) sans jargon',
        text: "SLSA est une échelle progressive de maturité sécurité : au Niveau 1, le build est 100 % scripté et génère automatiquement une fiche de provenance + SBOM (plus aucun build manuel sur le laptop d'un dev). Au Niveau 2, le build tourne sur un orchestrateur CI dédié qui signe cryptographiquement la provenance. Au Niveau 3, les agents de build sont éphémères, isolés entre chaque exécution, et la clé privée de signature est protégée hors de portée des scripts utilisateurs."
      }
    ],
    codeLabel: 'Signature & Vérification Cryptographique 100 % Offline d’une Image par Digest avec Cosign',
    codeExample: `# 1. Générer une paire de clés cryptographiques locale (cosign.key privée en Vault CI / cosign.pub publique sur les serveurs Prod) :
COSIGN_PASSWORD="" cosign generate-key-pair

# 2. Pousser l'image dans le Registry privé local (:5000) et récupérer son Digest SHA-256 immuable :
docker push 127.0.0.1:5000/pulse-order:1.2.0
DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' 127.0.0.1:5000/pulse-order:1.2.0)
echo "Artefact scellé : $DIGEST"

# 3. Signer mathématiquement le Digest immuable (et JAMAIS un simple tag mutable !) :
COSIGN_PASSWORD="" cosign sign --key cosign.key "$DIGEST"

# 4. Côté Production : bloquer tout déploiement si la signature cryptographique est absente ou invalide (set -e) :
cosign verify --key cosign.pub "$DIGEST"
docker run -d --name pulse-verified -p 127.0.0.1:8881:8888 "$DIGEST"`
  },
  {
    id: 'd3-ch-traps',
    title: '8. Idées Reçues & Erreurs Classiques de Débutant sur Docker, Images, Réseau & Sécurité',
    paragraphs: [
      "Docker paraît magique au premier abord (« je lance docker run et ça marche ! »), ce qui engendre énormément de fausses croyances : confondre un conteneur avec une VM, croire que EXPOSE ouvre un port, penser que supprimer un secret à la ligne suivante du Dockerfile l'efface de l'image, ou ignorer que Docker contourne le pare-feu UFW d'Ubuntu !",
      "Voici les 8 idées reçues fondamentales à déconstruire sur les conteneurs et les 8 erreurs classiques de débutant à éviter absolument avant la production :"
    ],
    misconceptionsTable: [
      {
        croyance: '« Un conteneur Docker est une petite Machine Virtuelle (VM) légère »',
        realite: 'Une VM démarre un noyau d’OS complet émulant du matériel (2 Go RAM, 30s de boot). Un conteneur Docker n’a AUCUN noyau : c’est un simple processus Linux ordinaire tournant sur le noyau de votre VM Ubuntu, isolé par namespaces (vue privée) et cgroups (quotas CPU/RAM).',
        reflexe: 'Un conteneur démarre en 200 ms, mais attention : une image Linux ARM/x86 ne peut pas utiliser un noyau Windows natif sans VM Linux intermédiaire.'
      },
      {
        croyance: '« Le tag :latest télécharge et met à jour automatiquement mes conteneurs vers la dernière version »',
        realite: ':latest n’a aucun pouvoir automatique : c’est juste une étiquette texte par défaut si vous omettez le tag ! Pire, elle est mutable : deux serveurs exécutant docker pull app:latest à 15 minutes d’écart peuvent récupérer deux versions différentes.',
        reflexe: 'Bannissez :latest en production ; utilisez toujours un tag sémantique explicite (1.0.0) ou un digest immuable (@sha256:...).'
      },
      {
        croyance: '« Écrire EXPOSE 8888 dans le Dockerfile ouvre le port 8888 sur ma VM Ubuntu »',
        realite: 'EXPOSE 8888 n’ouvre strictement AUCUN port réseau ! C’est une simple métadonnée documentaire destinée aux humains lisant docker inspect. Sans l’option -p au lancement, le conteneur reste injoignable depuis l’hôte.',
        reflexe: 'Publiez explicitement le port au runtime en le liant à localhost : docker run -p 127.0.0.1:8881:8888 ...'
      },
      {
        croyance: '« Faire RUN rm /tmp/cle_secrete (ou nettoyer le cache apt) à la ligne suivante allège et sécurise l’image »',
        realite: 'Chaque instruction RUN/COPY grave une couche OverlayFS immuable en lecture seule ! Un rm dans la couche N+1 ajoute seulement un marqueur de masquage (whiteout) : le fichier secret ou les 200 Mo de cache restent stockés et extractibles dans la couche N !',
        reflexe: 'Installez et nettoyez dans le MÊME RUN (apt-get install ... && rm -rf /var/lib/apt/lists/*), et n’écrivez jamais de secret lors du build.'
      },
      {
        croyance: '« Les images Alpine (python:alpine) sont toujours meilleures et plus rapides pour Python »',
        realite: 'Alpine utilise musl libc au lieu de la bibliothèque standard glibc. Or les paquets Python précompilés (wheels manylinux : cryptography, numpy, psycopg2) exigent glibc : sur Alpine, pip doit installer gcc et tout recompiler pendant 10 minutes !',
        reflexe: 'Pour Python en entreprise, préférez python:3.12.8-slim (Debian minimal avec glibc officielle, rapide, stable et ~45 Mo compressé).'
      },
      {
        croyance: '« Les données écrites dans un conteneur sont conservées tant qu’on ne désinstalle pas Docker »',
        realite: 'La fine couche d’écriture d’un conteneur est éphémère : dès que vous mettez à jour l’image (docker rm + nouveau docker run), 100 % des fichiers écrits dans le conteneur (SQLite, uploads clients, logs locaux) disparaissent définitivement.',
        reflexe: 'Un conteneur applicatif doit être Stateless (sans état) ; montez toujours un Volume Docker (-v data:/var/lib/...) pour toute donnée persistante.'
      },
      {
        croyance: '« Tourner en root dans un conteneur est sans risque puisque le conteneur est isolé »',
        realite: 'Le conteneur partage le noyau Linux de l’hôte ! Sans User Namespaces rootless, uid=0 (root) dans le conteneur correspond au vrai uid=0 du noyau : en cas de faille noyau ou de volume mal monté, l’attaquant prend le contrôle total du serveur Ubuntu.',
        reflexe: 'Créez systématiquement un compte dédié non-privilégié (useradd -u 10001 appuser && USER appuser) dans chaque Dockerfile.'
      },
      {
        croyance: '« Refaire docker build sur le serveur de Prod à partir du même commit Git donne la même image »',
        realite: 'Faux : refaire un build 4 jours plus tard ré-exécute apt-get ou télécharge des sous-dépendances qui ont pu changer entre-temps. Ce n’est plus l’artefact exact qui a passé vos tests de recette !',
        reflexe: 'Construisez l’image UNE SEULE FOIS en CI, poussez-la dans votre Registry privé, et déployez exactement ce digest SHA-256 partout.'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'COPY . . tout en haut\n+ aucun .dockerignore',
        danger: "Chaque caractère modifié dans src/app.py invalide le cache Docker et relance pip install au complet ! De plus, COPY . . embarque .git/, .venv/ et votre .env secret dans l'image.",
        ingenieur: 'Créer .dockerignore (.git, .venv, .env)\n+ COPY requirements.txt AVANT COPY src/'
      },
      {
        aveugle: 'Écouter sur 127.0.0.1\nà l’intérieur du conteneur',
        danger: "Chaque conteneur a sa propre boucle locale 127.0.0.1 isolée : écouter dessus rejette toutes les requêtes venant du pont Docker de l'hôte (curl: (52) Empty reply from server).",
        ingenieur: "Écouter sur 0.0.0.0 dans l'app,\nmais restreindre sur l'hôte (-p 127.0.0.1:...)"
      },
      {
        aveugle: 'docker run -p 8888:8888\nen comptant sur le pare-feu UFW',
        danger: "Piège réseau majeur sur Ubuntu : -p 8888:8888 écrit directement dans iptables NAT et CONTOURNE UFW ! Votre port interne devient ouvert à tout le réseau sur 0.0.0.0:8888.",
        ingenieur: 'Toujours préfixer par 127.0.0.1 :\n-p 127.0.0.1:8881:8888 (derrière Nginx)'
      },
      {
        aveugle: 'CMD "python -m src.app"\n(forme shell entre guillemets)',
        danger: "Lance /bin/sh -c en PID 1 au lieu de Python : lors d'un docker stop, sh ne transmet pas le signal SIGTERM, les requêtes en cours ne se ferment pas proprement et Docker tue brutalement (SIGKILL) après 10s.",
        ingenieur: 'Forme JSON exec obligatoire :\nCMD ["python", "-m", "src.app"]'
      },
      {
        aveugle: 'ARG SECRET_KEY=...\nou ENV DB_PASSWORD=...',
        danger: "Les valeurs ARG et ENV du Dockerfile restent gravées en clair dans les métadonnées de l'image : n'importe qui ayant l'image les lit en 1 seconde avec docker history --no-trunc !",
        ingenieur: 'Zéro secret au build ; injecter au\nruntime (--env-file ou HashiCorp Vault)'
      },
      {
        aveugle: 'RUN apt-get update\nRUN apt-get install -y curl',
        danger: "Séparer update et install sur 2 lignes fige un index apt vieux de 3 mois dans le cache Docker (erreur 404 Not Found lors de l'ajout d'un paquet) et alourdit l'image de 40 Mo.",
        ingenieur: 'Un seul RUN chaîné :\napt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*'
      },
      {
        aveugle: 'Oublier PYTHONUNBUFFERED=1\npour une app Python',
        danger: "Sans terminal interactif, Python retient stdout en mémoire tampon (buffer) : quand le conteneur plante, docker logs reste désespérément vide !",
        ingenieur: 'ENV PYTHONDONTWRITEBYTECODE=1 \\\n    PYTHONUNBUFFERED=1'
      },
      {
        aveugle: 'docker run sans limite RAM\nni politique --restart',
        danger: "En cas de fuite mémoire, un seul conteneur dévore 100 % de la RAM du serveur Ubuntu jusqu'au crash global ; et au redémarrage de la VM, le conteneur reste éteint.",
        ingenieur: 'docker run -d --restart unless-stopped\n--memory=256m --cpus=1.0 ...'
      }
    ],
    mermaidDiagram: `flowchart LR
  subgraph BAD["FAUX : 2 lignes RUN séparées (le fichier reste dans la Couche 1 !)"]
    L1["Couche 1 : RUN cp token.txt /tmp/\n(+1 Ko gravé à vie en lecture seule)"] --> L2["Couche 2 : RUN rm /tmp/token.txt\n(Masqué en surface, mais lisible dans Couche 1 !)"]
  end
  subgraph NET["PIÈGE RÉSEAU : Où écoute 127.0.0.1 vs 0.0.0.0 ?"]
    HOST["Hôte Ubuntu : -p 127.0.0.1:8881:8888\n(Protégé : seul Nginx local peut entrer)"] -->|"Pont veth Docker"| CONT["Dans le conteneur : HOST=0.0.0.0:8888\n(Accepte le trafic venant du pont Docker)"]
  end`,
    mermaidCaption: 'Deux réalités sous le capot de Docker : l’immuabilité des couches OverlayFS et la double règle réseau hôte (127.0.0.1) vs conteneur (0.0.0.0).',
    callout: {
      title: 'Audit de sécurité en 10 secondes sur n’importe quelle image Docker',
      body: "Avant de pousser une image vers votre Registry interne, prenez l'habitude d'inspecter ses couches réelles (docker history), son utilisateur effectif (whoami != root) et la table des ports réellement exposés sur l'hôte Ubuntu (ss -tulpn)."
    },
    codeLabel: 'Commandes d’audit pour démasquer les erreurs cachées d’une image ou d’un conteneur Docker',
    codeExample: `# 1. Inspecter chaque couche et vérifier qu'aucun secret ARG/ENV ni cache apt géant ne traîne :
docker history --no-trunc pulse-order-tornado:1.0.0

# 2. Prouver que le processus ne tourne PAS en root (doit afficher uid=10001(appuser), jamais uid=0) :
docker run --rm pulse-order-tornado:1.0.0 id

# 3. Vérifier sur la VM Ubuntu que le port est bien lié à 127.0.0.1 et NON exposé sur 0.0.0.0 :
ss -tulpn | grep 8881`
  }
];

export const DAY3_COMMAND_GROUPS_FR = [
  {
    category: '1. Construire & Inspecter des Images Docker Durcies',
    commands: [
      {
        cmd: 'docker build -t <nom>:<version> .',
        description: 'Construit une image immuable à partir du Dockerfile courant avec un tag sémantique explicite.',
        example: 'docker build -t pulse-order-tornado:1.0.0 .',
        output: 'Successfully tagged pulse-order-tornado:1.0.0'
      },
      {
        cmd: 'docker build --no-cache -t <nom>:<version> .',
        description: 'Force la reconstruction intégrale de toutes les couches sans utiliser le cache local.',
        example: 'docker build --no-cache -t pulse-order-tornado:1.0.0 .',
        output: 'Reconstruit chaque étape RUN/COPY depuis zéro'
      },
      {
        cmd: 'docker images [filtre]',
        description: 'Liste les images présentes sur la VM Ubuntu avec leur tag, ID unique et poids réel sur disque.',
        example: 'docker images pulse-order-tornado',
        output: 'pulse-order-tornado   1.0.0   9c4a1f2e8b10   148MB'
      },
      {
        cmd: 'docker history <image>',
        description: 'Inspecte chaque couche empilée de l’image, sa taille et la commande qui l’a produite.',
        example: 'docker history pulse-order-tornado:1.0.0',
        output: 'Affiche l’empilement python:3.12.8-slim -> pip install -> COPY src/'
      }
    ],
    sessionTitle: 'Vérifier l’efficacité du cache par couches lors d’une modification de code',
    sessionCode: `docker build -t pulse-order-tornado:1.0.0 .   # 1er build : télécharge + pip install (~12s)
# Modifiez une ligne dans src/app.py puis reconstruisez :
docker build -t pulse-order-tornado:1.0.1 .   # 2e build : CACHED sur pip install -> terminé en 0,6s !`
  },
  {
    category: '2. Lancer, Surveiller & Déboguer un Conteneur Non-Root',
    commands: [
      {
        cmd: 'docker run -d --name <nom> -p 127.0.0.1:<hôte>:<conteneur> <image>',
        description: 'Démarre le conteneur en arrière-plan en n’exposant le port qu’en local sur la VM Ubuntu.',
        example: 'docker run -d --name pulse-api -p 127.0.0.1:8888:8888 pulse-order-tornado:1.0.0',
        output: 'Démarre le conteneur et écoute sur http://127.0.0.1:8888'
      },
      {
        cmd: 'docker ps -a',
        description: 'Liste les conteneurs actifs ou arrêtés ainsi que l’état temps réel de leur sonde HEALTHCHECK.',
        example: 'docker ps -a --filter "name=pulse-api"',
        output: 'Up 24 seconds (healthy)   127.0.0.1:8888->8888/tcp'
      },
      {
        cmd: 'docker logs -f <conteneur>',
        description: 'Suit en direct les journaux stdout/stderr émis par l’application Tornado.',
        example: 'docker logs --tail 20 pulse-api',
        output: 'PulseOrder Tornado listening on 0.0.0.0:8888 (version=1.0.0)'
      },
      {
        cmd: 'docker exec <conteneur> <commande>',
        description: 'Exécute une commande de diagnostic dans le conteneur (ex : prouver qu’il ne tourne pas en root !).',
        example: 'docker exec pulse-api id',
        output: 'uid=10001(appuser) gid=10001(appuser) -> Zéro privilège root !'
      },
      {
        cmd: 'docker inspect --format "{{.State.Health.Status}}" <conteneur>',
        description: 'Extrait proprement le statut exact de santé du conteneur pour un script d’automatisation.',
        example: 'docker inspect --format "{{.State.Health.Status}}" pulse-api',
        output: 'healthy'
      },
      {
        cmd: 'docker stats --no-stream',
        description: 'Mesure instantanément la consommation réelle RAM et CPU de vos conteneurs.',
        example: 'docker stats --no-stream pulse-api',
        output: 'CPU %: 0.08%   MEM USAGE: 28.4MiB / 3.8GiB'
      }
    ],
    sessionTitle: 'Smoke Test complet d’une image fraîchement construite',
    sessionCode: `docker run -d --name smoke-test -p 127.0.0.1:8888:8888 pulse-order-tornado:1.0.0
docker exec smoke-test whoami                  # -> appuser
curl -fsS http://127.0.0.1:8888/healthz        # -> {"status":"ok","service":"pulse-order"}
docker rm -f smoke-test`
  },
  {
    category: '3. Registry Privé (:5000 / Harbor), Scan CVE Trivy Offline & SBOM SHA-256',
    commands: [
      {
        cmd: 'trivy image --severity CRITICAL,HIGH --exit-code 1 <image>',
        description: 'Bloque le pipeline (exit 1) si l’image embarque une vulnérabilité système ou Python critique.',
        example: 'trivy image --severity CRITICAL --exit-code 1 pulse-order-tornado:1.0.0',
        output: 'Total: 0 (CRITICAL: 0) -> Image autorisée !'
      },
      {
        cmd: 'trivy image --offline-scan --skip-db-update <image>',
        description: 'Exécute le scan CVE Trivy en réseau 100 % isolé (Air-Gapped) à partir de la base CVE locale.',
        example: 'trivy image --offline-scan --skip-db-update --format cyclonedx -o sbom.json pulse-order-tornado:1.0.0',
        output: 'Génère l’inventaire réglementaire sbom.json hors-ligne'
      },
      {
        cmd: 'docker tag <src> localhost:5000/<img:tag> && docker push ...',
        description: 'Publie l’image validée dans votre Registry Docker privé interne (:5000 ou Harbor) sans passer par Internet.',
        example: 'docker tag pulse-order-tornado:1.0.0 127.0.0.1:5000/pulse-order:1.0.0 && docker push 127.0.0.1:5000/pulse-order:1.0.0',
        output: '1.0.0: digest: sha256:4e91c8b2... size: 948'
      },
      {
        cmd: 'docker save <image> -o <archive.tar> && docker load -i <archive.tar>',
        description: 'Exporte une image complète en fichier .tar scellé pour la transférer vers une zone haute sécurité.',
        example: 'docker save pulse-order-tornado:1.0.0 -o dist/pulse-1.0.0.tar && sha256sum dist/pulse-1.0.0.tar',
        output: '7f83b165...  dist/pulse-1.0.0.tar'
      },
      {
        cmd: 'docker rm -f <nom> && docker system prune -f',
        description: 'Supprime un conteneur de test et nettoie les couches orphelines pour garder le disque propre.',
        example: 'docker rm -f pulse-api && docker image prune -f',
        output: 'Total reclaimed space: 64.2MB'
      },
      {
        cmd: 'cosign generate-key-pair && cosign sign --key cosign.key <img@sha256>',
        description: 'Génère une paire de clés hors-ligne et signe cryptographiquement le digest SHA-256 immuable dans votre Registry privé.',
        example: 'COSIGN_PASSWORD="" cosign sign --key cosign.key 127.0.0.1:5000/pulse-order@sha256:4e91c8b2...',
        output: 'Pushing signature to: 127.0.0.1:5000/pulse-order:sha256-4e91c8b2.sig'
      },
      {
        cmd: 'cosign verify --key cosign.pub <img@sha256>',
        description: 'Vérifie avec la clé publique que l’image correspond bit pour bit à l’artefact signé par la CI avant tout lancement en production.',
        example: 'cosign verify --key cosign.pub 127.0.0.1:5000/pulse-order@sha256:4e91c8b2...',
        output: 'The cosign claims were validated -> Signature authentique (exit code 0)'
      }
    ],
    sessionTitle: 'Publier et vérifier son image sur le Registry Privé local (:5000)',
    sessionCode: `docker run -d --name local-registry -p 127.0.0.1:5000:5000 registry:2
docker tag pulse-order-tornado:1.0.0 127.0.0.1:5000/pulse-order:1.0.0
docker push 127.0.0.1:5000/pulse-order:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog    # -> {"repositories":["pulse-order"]}`
  }
];

export const DAY3_DIAGNOSTIC_MATRIX_FR = [
  {
    symptome: 'ÉCHEC : Image de base non figée (FROM python:latest)',
    cause: 'Le tag :latest est un tag flottant non reproductible interdit en production.',
    action: 'Remplacez :latest par une version précise et légère, ex : FROM python:3.12.8-slim.'
  },
  {
    symptome: 'ÉCHEC : Abandon des droits root via USER dédié',
    cause: 'Aucune instruction USER non-root détectée avant CMD (docker exec ... whoami renvoie root).',
    action: 'Créez appuser et ajoutez USER appuser avant CMD dans Dockerfile.'
  },
  {
    symptome: 'curl: (56) Recv failure / Connection reset sur le conteneur',
    cause: "Tornado écoute sur 127.0.0.1 à l'intérieur du conteneur au lieu de 0.0.0.0, ou le port exposé (-p) ne correspond pas à PORT=8888.",
    action: 'Vérifiez app.listen(port, address="0.0.0.0") dans src/app.py et le mapping -p 8888:8888.'
  },
  {
    symptome: 'pulse-order-tornado-1.0.0.tar.gz: FAILED (sha256sum -c)',
    cause: "L'archive a été modifiée ou corrompue après la génération de sha256sums.txt.",
    action: 'Ne déployez jamais un artefact corrompu ! Reconstruisez proprement à partir du commit Git validé.'
  }
];

export const DAY4_THEORY_CHAPTERS_FR = [
  {
    id: 'd4-ch1',
    title: '1. Pourquoi Jenkins si j’ai Déjà Mes Scripts Pytest (Jour 2) & Docker (Jour 3) ? — Les 5 Vrais « Pourquoi » & Définitions Profondes',
    paragraphs: [
      "Avant de toucher à la moindre ligne de Jenkinsfile, posons LA question légitime que tout ingénieur se pose au Jour 4 : « Au Jour 2 j'ai déjà écrit ./scripts/ci-gate.sh (Ruff + Bandit + Pytest), et au Jour 3 j'ai déjà lancé docker build + trivy + docker push sur ma VM Ubuntu — POURQUOI ajouter un serveur Jenkins en plus ? Pourquoi ne pas simplement demander aux développeurs de lancer leurs scripts en local ? »",
      "Clarification capitale : Jenkins (ou GitLab CI / GitHub Actions) NE REMPLACE PAS pytest, ruff, trivy ni docker ! Il exécute EXACTEMENT les mêmes commandes que vous avez apprises aux Jours 1, 2 et 3 — mais il résout 5 failles critiques qu'un script local sur votre PC ne pourra JAMAIS résoudre :",
      "• POURQUOI N°1 — Le Facteur Humain & le Juge Impartial : un script local repose sur la bonne volonté de chaque développeur. Un vendredi à 18h55 en urgence, quelqu'un pousse sans lancer pytest (ou tape git commit --no-verify pour contourner les hooks locaux !). Jenkins est un arbitre automatique côté serveur qu'AUCUN humain ne peut contourner.",
      "• POURQUOI N°2 — L'Environnement Vierge (Tuer « Ça marche sur ma machine ») : sur votre PC, pytest peut réussir grâce à un paquet oublié installé il y a 6 mois ou un fichier .env local. Jenkins clone votre dépôt dans un Agent neuf et vide, recrée .venv depuis zéro, lance pytest, construit le conteneur Docker et le teste : si c'est VERT sur Jenkins, c'est prouvé reproductible !",
      "• POURQUOI N°3 — La Séparation des Pouvoirs (Zéro Clé de Prod sur les PC des Développeurs !) : si les développeurs poussaient vers la prod depuis leurs laptops, il faudrait distribuer les mots de passe DB, les clés Cosign et les tokens Registry à 30 personnes (un laptop volé = toute la prod compromise !). Avec Jenkins + HashiCorp Vault, aucun humain ne détient les secrets de prod : seul le pipeline audité reçoit un jeton éphémère de 15 minutes après validation des tests.",
      "• POURQUOI N°4 — La Traçabilité Médico-Légale & l'Audit : un script lancé dans un terminal personnel ne laisse aucune preuve. Jenkins archive avec date et heure pour chaque build (#42) : le SHA Git exact, l'auteur, les logs complets, le rapport JUnit, le SBOM CycloneDX et le digest Docker exact livré en prod.",
      "• POURQUOI N°5 — L'Échelle & le Parallélisme (Git → Tests → Conteneur → Registry) : quand 20 développeurs poussent en même temps, un orchestrateur distribue les étapes en parallèle sur plusieurs Agents (Ruff + Bandit + Matrice Python 3.11/3.12 + Build Docker + Trivy) et verrouille automatiquement la Pull Request tant que tout n'est pas VERT.",
      "• Stratégie Offline-First de ce Bootcamp : dans une banque ou un réseau privé fermé, on déploie Jenkins LTS en interne (relié au dépôt Git local ou Gitea) sans jamais envoyer le code sur Internet — et nous voyons aussi son équivalent YAML (GitHub Actions / GitLab CI) qui applique strictement les mêmes principes !"
    ],
    mermaidDiagram: `flowchart LR
  J1["Jour 1 : Git\n(git push / PR)"] -->|"Webhook HTTP\n(Automatique)"| CTRL["Jour 4 : Orchestrateur\nJenkins Controller (:8090)\n(Juge impartial + Audit)"]
  CTRL -->|"Délègue à un\nAgent vierge"| J2["Jour 2 : Qualité CI\nRuff + Bandit + Pytest\n(Couverture >= 80%)"]
  J2 -->|"Exit 0 (VERT)"| J3["Jour 3 : Conteneur\ndocker build + Trivy\n+ SBOM + Cosign"]
  VAULT["HashiCorp Vault\n(Token éphémère 15m)"] -. "Injecte secrets\nen RAM" .-> J3
  J3 -->|"Push vérifié"| REG["Registry Privé\n(localhost:5000 / Harbor)"]`,
    mermaidCaption: 'Le fil conducteur complet du Bootcamp : Jenkins ne remplace pas Git, Pytest ni Docker — il les enchaîne automatiquement dans un environnement vierge, audité et sécurisé.',
    comparisonTable: [
      {
        methode: 'Script local sur le PC\n(./scripts/ci-gate.sh)',
        principe: 'Lancé à la main par le développeur sur son propre environnement (avec son .env, ses paquets locaux et ses droits).',
        quand: 'Excellent en boucle rapide AVANT de faire git push, mais impossible à utiliser comme garantie d’entreprise (contournable, non audité, non reproductible).'
      },
      {
        methode: 'Orchestrateur CI/CD\n(Jenkins / GitLab CI / GitHub Actions)',
        principe: 'Déclenché automatiquement par Git sur un Agent vierge, avec secrets Vault éphémères, logs archivés et blocage serveur de la PR.',
        quand: 'Obligatoire dès qu’il y a une équipe ou une production : garantit 100 % que chaque image dans le Registry a passé tous les tests.'
      }
    ],
    rulesTable: [
      {
        regle: 'Définition 1 : Orchestrateur CI/CD',
        risque: 'Croire que Jenkins est un « compilateur » ou qu’il remplace pytest/docker.',
        bonnePratique: 'C’est le chef d’orchestre neutre qui enchaîne automatiquement vos outils (git -> ruff -> pytest -> docker -> trivy) dans un ordre strict.'
      },
      {
        regle: 'Définition 2 : Pipeline-as-Code (Jenkinsfile / YAML)',
        risque: 'Configurer un job en cliquant dans une interface web (Freestyle) -> impossible à versionner ni restaurer si le serveur plante.',
        bonnePratique: 'Décrire toute la chaîne dans un fichier texte (Jenkinsfile) commité dans Git et relu en Pull Request comme du code.'
      },
      {
        regle: 'Définition 3 : Trigger / Webhook',
        risque: 'Devoir cliquer manuellement sur « Build Now » après chaque commit.',
        bonnePratique: 'Signal HTTP automatique envoyé par la forge Git (ou hook post-receive) dès qu’un push arrive pour réveiller Jenkins.'
      },
      {
        regle: 'Définition 4 : Controller vs Agent (Runner)',
        risque: 'Confondre le serveur web central (Controller) avec la machine ouvrière (Agent) qui exécute pytest et docker build.',
        bonnePratique: 'Le Controller gère l’UI, les webhooks et les droits ; l’Agent vierge exécute le code dans un Workspace isolé.'
      },
      {
        regle: 'Définition 5 : Stage vs Step & Workspace vs Artefact',
        risque: 'Croire que les fichiers créés dans le Workspace survivent après le build.',
        bonnePratique: 'Un Stage regroupe des Steps (commandes) ; le Workspace est détruit après le build, seuls les Artefacts archivés (image Docker, JUnit, SBOM) sont conservés.'
      }
    ]
  },
  {
    id: 'd4-ch2',
    title: '2. Comprendre l’Anatomie d’un Jenkinsfile en 5 Blocs Simples (& Architecture Controller / Agent)',
    paragraphs: [
      "Au premier coup d'œil, les accolades imbriquées d'un Jenkinsfile impressionnent les débutants. En réalité, TOUT Jenkinsfile déclaratif suit toujours exactement le même plan en 5 boîtes simples (comme une recette de cuisine versionnée dans Git) :",
      "• 1. pipeline { ... } et agent any (OÙ tourner ?) : le cadre principal du fichier ; « agent any » indique à Jenkins de confier le travail à n'importe quelle machine ouvrière (Agent) disponible, séparée du serveur web principal (Controller :8090).",
      "• 2. options { ... } (LES GARDE-FOUS) : coupe automatiquement le build s'il bloque plus de 10 minutes (timeout), empêche deux builds de tourner en même temps sur le même port (disableConcurrentBuilds) et affiche l'heure sur chaque ligne (timestamps).",
      "• 3. environment { ... } (LES VARIABLES COMMUNES) : définit une seule fois des noms réutilisés dans toutes les étapes (ex : APP_NAME, IMAGE_TAG) — jamais de secret en clair ici (pour les secrets, on utilise withCredentials ou Vault).",
      "• 4. stages { stage(...) { steps { sh '...' } } } (LES ÉTAPES DANS L'ORDRE) : chaque « stage » est une colonne dans l'interface Jenkins (1. Qualité -> 2. Tests -> 3. Docker), et « steps » contient les commandes bash réelles. Si le stage 1 échoue, les stages 2 et 3 ne démarrent jamais (Fail-Fast) ; « when { branch 'main' } » restreint une étape à la seule branche main.",
      "• 5. post { always { ... } } (LE MÉNAGE GARANTI À LA FIN) : s'exécute TOUJOURS à la fin du pipeline — même si un test a planté en plein milieu — pour supprimer le conteneur temporaire (docker rm -f) et libérer le disque (cleanWs)."
    ],
    mermaidDiagram: `flowchart TB
  subgraph P["pipeline { ... } — Le fichier Jenkinsfile complet"]
    A["1. agent any\nOÙ exécuter ? (machine ouvrière isolée)"]
    O["2. options { ... }\nGarde-fous : timeout 10 min · 1 build à la fois · date/heure"]
    E["3. environment { ... }\nVariables partagées : APP_NAME · IMAGE_TAG"]
    subgraph S["4. stages { ... } — Les étapes exécutées dans l'ordre (Fail-Fast)"]
      S1["stage('1. Qualité')\nsteps { sh 'ruff + bandit' }"] -->|"Exit 0"| S2["stage('2. Tests')\nsteps { sh 'pytest >= 80%' }"]
      S2 -->|"Exit 0"| S3["stage('3. Docker')\nwhen { branch 'main' }\nsteps { sh 'docker build + curl /healthz' }"]
    end
    POST["5. post { always { ... } }\nMénage GARANTI (VERT ou ROUGE) : docker rm -f + cleanWs()"]
  end
  A --> O --> E --> S --> POST`,
    mermaidCaption: 'Anatomie visuelle d’un Jenkinsfile déclaratif : 5 blocs toujours dans le même ordre, du choix de la machine ouvrière jusqu’au nettoyage garanti.',
    rulesTable: [
      {
        regle: 'agent any / agent { docker ... }',
        risque: 'Oublier que le build tourne sur une machine ouvrière vierge (workspace différent de votre /home).',
        bonnePratique: 'Toujours installer ses outils dans .venv ou un conteneur Docker isolé au lieu de supposer qu’ils sont sur l’hôte'
      },
      {
        regle: 'sh \'\'\'...\'\'\' (simples) vs sh """...""" (doubles)',
        risque: 'PIÈGE N°1 JENKINS : avec triples guillemets DOUBLES ("""), Groovy interprète ${SECRET} AVANT Bash et expose parfois le secret en clair ou casse les variables Bash !',
        bonnePratique: 'Toujours utiliser sh \'\'\'...\'\'\' (triples guillemets simples) pour que Bash lise lui-même "$SECRET" de façon sûre'
      },
      {
        regle: 'Chaque bloc sh / run: = un NOUVEAU sous-shell',
        risque: 'Écrire "cd subdir" ou "export FOO=1" dans un premier sh, puis croire qu’on est encore dans subdir au sh suivant : FAUX !',
        bonnePratique: 'Chaîner dans un même bloc sh \'\'\'...\'\'\' ou déclarer les variables dans le bloc environment { ... }'
      },
      {
        regle: 'post { always { ... } } (Nettoyage garanti)',
        risque: 'Si le test échoue au milieu, le conteneur ci-smoke reste actif et bloque le port 18888 pour TOUS les builds suivants !',
        bonnePratique: 'Toujours mettre docker rm -f ... et cleanWs() dans post { always { ... } }'
      }
    ],
    codeLabel: 'Jenkinsfile complet et commenté pour PulseOrder (Python 3.12 + Tornado + Docker)',
    codeExample: `// Jenkinsfile — Pipeline Déclaratif versionné à la racine du dépôt Git
pipeline {
    agent any   // Exécute sur un Agent Jenkins disponible (Linux / Docker)

    options {
        timeout(time: 10, unit: 'MINUTES')   // Coupe tout blocage interactif > 10 min
        disableConcurrentBuilds()            // Évite deux builds concurrents sur la même branche
    }

    environment {
        APP_NAME = 'pulse-order-tornado'
        IMAGE_TAG = "\${env.BUILD_NUMBER}"   // Numéro unique auto-incrémenté (#1, #2, #3...)
    }

    stages {
        stage('1. Lint Ruff & Audit Dockerfile') {
            steps {
                sh '''
                    set -euo pipefail
                    python3 -m venv .venv && . .venv/bin/activate
                    pip install --quiet -r requirements.txt
                    ruff check .
                    grep -qE '^USER appuser' Dockerfile
                '''
            }
        }

        stage('2. Tests Pytest + Couverture >= 80%') {
            steps {
                sh '.venv/bin/pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80'
            }
        }

        stage('3. Build Docker & Smoke Test') {
            when { branch 'main' }   // Jamais de build prod sur une simple Pull Request
            steps {
                sh '''
                    set -euo pipefail
                    docker build -t "\${APP_NAME}:\${IMAGE_TAG}" .
                    docker run -d --name "jk-smoke-\${BUILD_NUMBER}" -p 127.0.0.1:8889:8888 "\${APP_NAME}:\${IMAGE_TAG}"
                    sleep 2 && curl -fsS http://127.0.0.1:8889/healthz
                '''
            }
        }
    }

    post {
        always {
            // Nettoyage garanti même si un stage échoue !
            sh 'docker rm -f "jk-smoke-\${BUILD_NUMBER}" 2>/dev/null || true'
            cleanWs()
        }
    }
}`
  },
  {
    id: 'd4-ch3',
    title: '3. Sécurité & Déclenchement On-Premise : Coffre-Fort HashiCorp Vault & Webhooks Gitea -> Jenkins',
    paragraphs: [
      "Pour passer d'un Jenkins de laboratoire à une vraie chaîne CI/CD bancaire, deux briques complètent votre orchestrateur :",
      "• Webhooks Gitea -> Jenkins : Au lieu de cliquer manuellement sur « Build Now », votre forge interne Gitea (découverte au Jour 1) envoie un HTTP POST à Jenkins dès qu'un commit ou une Pull Request arrive.",
      "• HashiCorp Vault / OpenBao (Port 8200) : Remplace les fichiers .env en clair et les secrets cloud (AWS Secrets Manager / GitHub Secrets). Vault chiffre vos mots de passe DB et clés API en KV v2 (avec historique de versions : v1, v2, rollback instantané !), applique des Policies HCL de moindre privilège (un pipeline ne peut LIRE que son propre chemin, jamais celui d'une autre équipe), authentifie Jenkins via AppRole (token éphémère 15 min) et journalise chaque lecture pour l'audit bancaire."
    ],
    comparisonTable: [
      {
        methode: 'KV v2 (Key-Value Versionné)',
        principe: 'Stocke vos secrets chiffrés avec historique (v1, v2, v3) : si une rotation casse la prod, vous relisez v1 en 1 seconde.',
        quand: 'Mots de passe DB, clés API externes, tokens Registry (vault kv put / vault kv get).'
      },
      {
        methode: 'Policy HCL (Moindre Privilège)',
        principe: 'Fichier de règles déclarant exactement quels chemins un token a le droit de lire (capabilities = ["read"]).',
        quand: 'Obligatoire en entreprise : ne JAMAIS donner le root token à Jenkins ou à une application !'
      },
      {
        methode: 'AppRole + Token Éphémère (TTL 15m)',
        principe: 'Jenkins s’authentifie avec role_id + secret_id pour recevoir un jeton jetable qui expire automatiquement après 15 min.',
        quand: 'Authentification machine-à-machine sécurisée (remplace les mots de passe statiques éternels).'
      }
    ],
    callout: {
      title: 'Pratique immédiate & Atelier Dédié (3h30)',
      body: "Les Étapes 0 à 3 du TP Jour 4 déploient Jenkins LTS + HashiCorp Vault sur votre VM Ubuntu. Pour la session complète (AppRole, API REST, PKI HTTPS), consultez Addendum -> 5. Stack On-Premise -> 4. HashiCorp Vault."
    }
  },
  {
    id: 'd4-ch4',
    title: '4. Option Équivalent YAML (GitLab CI / GitHub Actions) : Comprendre YAML en 3 minutes',
    paragraphs: [
      "Si votre entreprise utilise GitLab CI (en interne ou SaaS) ou GitHub Actions, votre pipeline s'écrit en YAML plutôt qu'en Groovy. Beaucoup de débutants bloquent non pas sur la logique DevOps, mais sur une simple erreur d'espace ! YAML signifie « Yet Another Markup Language » — retenez seulement ces 4 règles :"
    ],
    subTopics: [
      {
        subtitle: 'Règle 1 : Indentation stricte par 2 espaces (JAMAIS de touche Tab !)',
        text: "En YAML, c'est le décalage vers la droite (2 espaces par niveau) qui indique ce qui appartient à quoi. Une seule tabulation cachée fait rejeter tout le fichier par le parseur."
      },
      {
        subtitle: 'Règle 2 : Les paires « clé: valeur » (toujours un espace après les deux-points)',
        text: "Écrivez python-version: '3.12' et jamais python-version:'3.12'. Les commentaires commencent par le symbole #."
      },
      {
        subtitle: 'Règle 3 : Les listes commencent par un tiret suivi d’un espace (- )',
        text: "Chaque étape sous steps: commence par - name: ... ou - run: ..., exactement comme une liste à puces."
      },
      {
        subtitle: 'Règle 4 : Le symbole barre verticale (|) pour plusieurs commandes bash',
        text: "Si une étape doit exécuter 3 commandes d'affilée, écrivez run: | puis passez à la ligne avec 2 espaces supplémentaires pour chaque commande."
      }
    ],
    codeLabel: 'Mini-exemple YAML commenté',
    codeExample: `# Ceci est un commentaire ignoré par le robot CI
name: Mon Premier Pipeline Python/Tornado

on: [push, pull_request]   # Liste courte sur une ligne

jobs:
  verification:            # Indenté de 2 espaces sous jobs
    runs-on: ubuntu-latest # Indenté de 4 espaces
    steps:
      - name: Vérifier Python, Ruff et Pytest
        run: |             # Bloc multi-lignes
          python3 --version
          ruff check .
          pytest -v`
  },
  {
    id: 'd4-ch5',
    title: '5. Anatomie d’un Pipeline YAML & Runners (Auto-Hébergé sur VM Ubuntu vs Cloud)',
    paragraphs: [
      "Comme pour les Agents Jenkins, un pipeline YAML s'exécute sur une machine Linux appelée un Runner. Il existe deux façons de fournir cette machine :",
      "• Le Runner Auto-Hébergé (Self-Hosted Runner — ex : sur votre VM Ubuntu VMware) : Vous installez un agent sur votre serveur interne. Cet agent contacte GitLab interne ou GitHub en HTTPS sortant (port 443) pour demander « Y a-t-il un job pour moi ? » — zéro port entrant ouvert sur votre pare-feu !",
      "• Le Runner Cloud (ex : runs-on: ubuntu-latest sur GitHub) : GitHub démarre une VM éphémère dans le cloud, exécute les commandes, puis la détruit. Aucune maintenance, mais inutilisable si votre politique sécurité interdit de sortir du réseau d'entreprise."
    ],
    mermaidDiagram: `flowchart LR
  DEV["Développeur\n(git push)"] --> GIT["GitLab Interne / GitHub\n(Dépôt & File d'attente)"]
  RUNNER["Runner Auto-Hébergé\n(Votre VM Ubuntu VMware)"] -->|"HTTPS sortant (443)\nRécupère les jobs"| GIT
  RUNNER --> EXEC["Exécute Lint, Tests\n& Docker Build localement"]
  EXEC -->|"Renvoie Logs\n& Statut Vert/Rouge"| GIT`,
    mermaidCaption: 'Fonctionnement d’un Runner auto-hébergé sur VM Ubuntu : connexion sortante sécurisée sans ouvrir de pare-feu.',
    vocabTable: [
      {
        terme: 'Déclencheurs (on: / rules:)',
        analogie: 'L’interrupteur automatique',
        role: 'Indique quel événement Git lance le pipeline : un push sur main, une Pull Request, un tag v1.0.0 ou une tâche planifiée (cron).'
      },
      {
        terme: 'Jobs & needs: (DAG)',
        analogie: 'Les postes de la chaîne',
        role: 'Permet de lancer des tâches en parallèle (vitesse) ou en séquence stricte grâce à needs: (Fail-Fast).'
      },
      {
        terme: 'Artefacts & Cache',
        analogie: 'Le tapis roulant entre postes',
        role: 'Les artefacts (actions/upload-artifact@v4) transmettent un fichier construit (rapport de tests, archive) d’un job à l’autre ; cache: "pip" évite de retélécharger Tornado/Pytest à chaque run.'
      },
      {
        terme: 'Secrets (${{ secrets.TOKEN }})',
        analogie: 'Le coffre-fort chiffré',
        role: 'Configurés dans Settings -> Secrets and variables (ou injectés depuis Vault). Masqués automatiquement (***) dans les logs.'
      }
    ],
    callout: {
      title: 'Relier le Pipeline du Jour 4 à la Protection de Branche du Jour 1 (Quality Gate obligatoire)',
      body: "Dans Gitea, GitLab ou GitHub, activez « Require status checks to pass before merging » sur la branche main : désormais, même un administrateur ne pourra plus fusionner une Pull Request dont le build Jenkins ou YAML est ROUGE !"
    }
  },
  {
    id: 'd4-ch6',
    title: '6. Parallélisme, Matrices (matrix), Conditions (if:) : GitLab CI vs GitHub Actions',
    paragraphs: [
      "Pour passer d'un pipeline basique à un pipeline d'entreprise rapide et sûr, trois mécanismes sont essentiels :",
      "• Parallélisme : Deux jobs qui n'ont pas de lien needs: entre eux démarrent exactement en même temps. Si Ruff/Docker-Audit prend 20s et Pytest prend 25s, les lancer en parallèle divise l'attente par deux.",
      "• Matrice (strategy.matrix) : Permet de tester automatiquement votre application Tornado sur Python 3.11 ET Python 3.12 sans copier-coller votre fichier YAML.",
      "• Conditions (if: / rules:) : On veut que les tests tournent sur TOUTES les Pull Requests, mais on veut interdire le build/déploiement final depuis une PR ! Grâce à if: github.event_name == 'push' && github.ref == 'refs/heads/main', seule la branche principale déclenche le packaging final."
    ],
    codeLabel: 'Exemple A — GitLab CI Auto-Hébergé ou SaaS (.gitlab-ci.yml)',
    codeExample: `stages:
  - test
  - package

tests-tornado:
  stage: test
  image: python:3.12.8-slim
  script:
    - pip install -r requirements.txt
    - ruff check .
    - pytest -v --cov=src --cov-fail-under=80

package-release:
  stage: package
  needs: [tests-tornado]
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
  script:
    - docker build -t pulse-order-tornado:1.0.0 .`,
    secondaryCodeLabel: 'Exemple B — Équivalent sur GitHub Actions (.github/workflows/ci-pipeline.yml)',
    secondaryCodeExample: `name: PulseOrder Tornado CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  tests-matrix:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ['3.11', '3.12']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: \${{ matrix.python-version }}
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest -v --cov=src --cov-fail-under=80

  package-release:
    needs: [tests-matrix]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t pulse-order-tornado:1.0.0 .`
  },
  {
    id: 'd4-ch7',
    title: '7. Comparatif Jenkins vs GitLab CI vs GitHub Actions & Règles de Sécurité Supply Chain',
    paragraphs: [
      "Une fois les concepts compris, passer de Jenkins à GitLab CI ou GitHub Actions ne demande que quelques minutes d'adaptation :"
    ],
    comparisonTable: [
      {
        methode: 'Jenkins LTS (On-Premise)',
        principe: 'Serveur open-source 100 % souverain piloté par un Jenkinsfile (Groovy) et son écosystème de plugins.',
        quand: 'Choix N°1 dans les banques, télécoms, industries et réseaux fermés sans cloud externe.'
      },
      {
        methode: 'GitLab CI/CD (Self-Managed / SaaS)',
        principe: 'Un fichier .gitlab-ci.yml unique à la racine, nativement couplé à la forge GitLab et son Registry.',
        quand: 'Très répandu dans les entreprises européennes voulant une plateforme auto-hébergée tout-en-un.'
      },
      {
        methode: 'GitHub Actions (Cloud)',
        principe: 'Fichiers YAML dans .github/workflows/ avec une vaste marketplace d’actions communautaires.',
        quand: 'Pertinent lorsque le code est autorisé à résider sur GitHub.com (open-source, startups cloud).'
      }
    ],
    subTopics: [
      {
        subtitle: 'Sécurité #1 : Toujours épingler les actions et images externes (@v4 ou hash SHA complet)',
        text: "N'utilisez jamais uses: actions/checkout@main ni FROM python:latest. Si le dépôt externe change demain ou est compromis, votre pipeline exécutera du code inconnu sans prévenir."
      },
      {
        subtitle: 'Sécurité #2 : Appliquer le moindre privilège (AppRole Vault / permissions: contents: read)',
        text: "Un job de tests n'a besoin que de lire le code ; ne lui donnez jamais un token root ni les droits d'écriture en production."
      },
      {
        subtitle: 'Sécurité #3 : Ne jamais imprimer un secret dans la console (et préférer les tokens éphémères)',
        text: "Évitez tout echo $DEPLOY_TOKEN ou printenv dans un script CI : les logs de pipeline sont souvent lisibles par toute l'équipe. Utilisez HashiCorp Vault AppRole (on-premise) ou OIDC (cloud) pour générer des jetons éphémères de 5 à 15 minutes."
      }
    ]
  },
  {
    id: 'd4-ch7-gitops-promotion',
    title: '8. Du Pipeline Push au GitOps Pull, Matrices Parallèles & Promotion d’Artefact Unique (Dev -> Staging -> Prod)',
    paragraphs: [
      "L'anti-pattern le plus répandu dans les pipelines d'entreprise consiste à relancer un nouveau docker build sur chaque branche d'environnement : un build pour dev, un deuxième build trois jours plus tard pour staging, puis un troisième build le vendredi pour prod. Pourquoi est-ce dangereux ? Parce qu'entre lundi et vendredi, un paquet système apt, une sous-dépendance transitive non figée ou une couche de base a pu changer : le binaire qui atterrit en production le vendredi n'est PLUS bit pour bit celui que votre équipe QA a certifié en Staging toute la semaine !",
      "La règle d'architecture moderne est la Promotion d'Artefact Immuable Unique : le pipeline CI (après avoir exécuté ses Matrices Parallèles sur Python 3.11 / 3.12 et ses lots de tests découpés en shards) construit l'image OCI UNE SEULE FOIS, calcule son empreinte cryptographique immuable (pulse-order@sha256:4e91c8b2...), la signe avec Cosign, puis promeut exactement ce MÊME digest SHA-256 de Dev vers Staging puis vers Prod. Seules les variables d'environnement externes et les baux dynamiques HashiCorp Vault changent d'un environnement à l'autre.",
      "Reste une question décisive de sécurité réseau : QUI applique ce nouveau digest sur les serveurs de production ? Dans le modèle historique CI Push, c'est l'agent Jenkins ou GitLab qui détient les clés SSH root ou le kubeconfig administrateur de la production et pousse la mise à jour de l'extérieur — ce qui signifie qu'une compromission de la CI compromet instantanément toute la production, et qu'une modification manuelle faite en SSH sur la prod (Configuration Drift) passe totalement inaperçue. Le modèle GitOps Pull (ArgoCD, Flux) inverse le flux : la CI n'a AUCUN accès réseau ni secret vers la production ; elle ouvre simplement un commit mettant à jour le digest @sha256 dans un dépôt Git d'infrastructure (pulse-order-gitops). À l'intérieur du cluster de production, l'agent GitOps tire (Pull) cet état désiré en boucle continue, l'applique, et annule automatiquement toute dérive manuelle non autorisée (Self-Heal) !"
    ],
    callout: {
      title: 'Séparer le dépôt Code Applicatif (pulse-order) et le dépôt État GitOps (pulse-order-gitops)',
      body: "Ne commitez jamais la mise à jour du digest d'image dans le même dépôt Git que votre code Python : sinon, ce commit déclencherait un nouveau pipeline CI qui construirait un nouveau digest dans une boucle infinie ! Séparez toujours le dépôt applicatif (code source + tests + Dockerfile) et le dépôt déclaratif d'environnement (manifests Kubernetes / inventaires Ansible versionnant quel digest SHA-256 tourne en Staging et en Prod)."
    },
    mermaidDiagram: `flowchart LR
  subgraph CI["1. Usine CI (Matrices Parallèles & Build Unique)"]
    MAT["Matrice Parallèle\n(Py 3.11 + Py 3.12 + SAST)"] --> ONCE["Build OCI Unique\n+ Signature Cosign"]
    ONCE --> REG["Registry Privé Interne\npulse-order@sha256:4e91c8..."]
  end
  subgraph PROMO["2. Promotion du Même Digest SHA-256 (Zéro Rebuild)"]
    REG --> STG["Env Staging\nMême @sha256 + Config Staging"]
    STG -->|"Smoke & Contrat OK"| GITOPS["Dépôt GitOps (main)\nMet à jour le digest Prod"]
  end
  subgraph PULL["3. Boucle de Réconciliation GitOps Pull (Prod Isolée)"]
    AGENT["Agent ArgoCD en Prod\n(0 port entrant · 0 clé en CI)"] -->|"Pull Git + Pull Image"| GITOPS
    AGENT -->|"Corrige tout Drift manuel"| LIVE["Production Réconciliée\nExactement @sha256:4e91c8..."]
  end`,
    mermaidCaption: 'Promotion d’un artefact unique par son digest SHA-256 et boucle de réconciliation GitOps Pull protégeant la production contre les accès externes et la dérive (Drift).',
    comparisonTable: [
      {
        methode: 'Anti-Pattern : Rebuild par Env\n(docker build dev / stg / prod)',
        principe: 'Recompile une nouvelle image à chaque étape du cycle de livraison ; les couches et sous-dépendances dérivent dans le temps.',
        quand: 'À bannir en production : brise la garantie « ce qui est déployé en Prod est exactement ce qui a été testé en Staging ».'
      },
      {
        methode: 'Promotion d’Artefact Unique\n(Digest @sha256 immuable)',
        principe: 'Un seul build signé traverse Dev -> Staging -> Prod par référence SHA-256 ; la configuration 12-Factor est injectée au runtime.',
        quand: 'Règle universelle en entreprise (Docker, archives signées, wheels Python), que le déploiement soit piloté par Ansible ou Kubernetes.'
      },
      {
        methode: 'Déploiement CI Push\n(Jenkins -> SSH / kubectl apply)',
        principe: 'L’orchestrateur CI se connecte activement aux serveurs cibles pour exécuter le déploiement une seule fois au moment du pipeline.',
        quand: 'Simple et efficace sur un parc de VMs Ubuntu via Ansible, mais exige de blinder les secrets CI et de relancer Ansible pour corriger un Drift.'
      },
      {
        methode: 'Déploiement GitOps Pull\n(ArgoCD / Flux en boucle)',
        principe: 'Un contrôleur interne à la production compare toutes les 3 minutes l’état réel à Git et répare automatiquement toute dérive (Drift).',
        quand: 'Standard de sécurité souverain sur Kubernetes / k3s : zéro secret prod dans la CI, piste d’audit Git totale et rollback par simple git revert.'
      }
    ],
    misconceptionsTable: [
      {
        croyance: '« Promouvoir le tag pulse-order:staging vers pulse-order:prod nécessite de reconstruire l’image avec ENV=prod »',
        realite: 'Graver ENV=prod dans le Dockerfile viole la règle 12-Factor ! Un simple retag (ou mieux, référencer le même digest @sha256:...) réutilise 100 % des couches existantes en 0,1 seconde ; ENV=prod est passé au démarrage du conteneur.',
        reflexe: 'Construisez une image agnostique de l’environnement une seule fois, puis injectez APP_ENV et les secrets Vault au runtime.'
      },
      {
        croyance: '« Avec GitOps (ArgoCD), un ingénieur peut toujours dépanner vite en faisant kubectl edit en direct sur la prod »',
        realite: 'En mode Self-Heal actif, la boucle de réconciliation ArgoCD détecte en quelques secondes que le cluster a divergé de Git (OutOfSync) et écrase immédiatement la modification manuelle pour restaurer la vérité Git !',
        reflexe: 'En GitOps, Git est l’unique source de vérité : toute modification urgente passe par un commit / git revert dans le dépôt GitOps.'
      },
      {
        croyance: '« Une matrice CI de 4 versions Python x 3 OS ralentit le pipeline par 12 »',
        realite: 'Les 12 jobs d’une strategy.matrix sont indépendants dans le DAG : si votre ferme d’agents dispose d’exécuteurs suffisants, ils tournent en simultané et se terminent dans le temps d’un seul job !',
        reflexe: 'Utilisez les matrices pour valider les versions supportées en parallèle, tout en gardant fail-fast: true sur les Pull Requests.'
      }
    ],
    codeLabel: 'Pipeline Déclaratif (.gitlab-ci.yml) : Matrice Parallèle -> Build Unique -> Promotion du Digest SHA-256 vers GitOps',
    codeExample: `stages:
  - test-matrix
  - build-once
  - promote-staging
  - promote-prod-gitops

pytest-matrix:
  stage: test-matrix
  parallel:
    matrix:
      - PYTHON_IMG: ["python:3.11-slim", "python:3.12.8-slim"]
  image: $PYTHON_IMG
  script:
    - pip install -r requirements.txt
    - ruff check .
    - pytest -v --cov=src --cov-fail-under=80

build-and-sign-once:
  stage: build-once
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
  script:
    - docker build -t 127.0.0.1:5000/pulse-order:$CI_COMMIT_SHORT_SHA .
    - docker push 127.0.0.1:5000/pulse-order:$CI_COMMIT_SHORT_SHA
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' 127.0.0.1:5000/pulse-order:$CI_COMMIT_SHORT_SHA)
    - COSIGN_PASSWORD="" cosign sign --key "$COSIGN_PRIVATE_KEY" "$DIGEST"
    - printf "IMAGE_DIGEST=%s\\n" "$DIGEST" > build.env
  artifacts:
    reports:
      dotenv: build.env

deploy-staging-same-digest:
  stage: promote-staging
  needs: [build-and-sign-once]
  script:
    - cosign verify --key cosign.pub "$IMAGE_DIGEST"
    - ./scripts/deploy-staging.sh "$IMAGE_DIGEST"

promote-prod-via-gitops-pull:
  stage: promote-prod-gitops
  needs: [deploy-staging-same-digest]
  when: manual
  script:
    - echo "Promotion GitOps Pull sans aucun rebuild : mise à jour de k8s/prod/deployment.yaml vers $IMAGE_DIGEST"`
  },
  {
    id: 'd4-ch-traps',
    title: '9. Idées Reçues & Erreurs Classiques de Débutant dans les Pipelines (Jenkins, YAML, Runners & Secrets)',
    paragraphs: [
      "Quand on passe d'un script local exécuté dans son terminal à un orchestrateur distribué (Jenkins, GitLab CI, GitHub Actions), les règles du jeu changent complètement : chaque étape lance un sous-shell éphémère, chaque job peut s'exécuter sur une machine différente, et le moindre accès à docker.sock ou à un secret mal protégé engage la sécurité de toute l'entreprise.",
      "Déconstruisons les 8 idées reçues majeures sur l'orchestration CI/CD et les 8 erreurs classiques de débutant à éviter dans vos Jenkinsfile et pipelines YAML :"
    ],
    misconceptionsTable: [
      {
        croyance: '« Le serveur Jenkins Controller (:8090) est fait pour compiler et exécuter tous les builds »',
        realite: 'Exécuter des jobs lourds directement sur le Controller sature sa mémoire JVM et — pire — permet à n’importe quel script de build d’accéder aux fichiers internes /var/lib/jenkins/secrets/ ! En production, le Controller orchestre uniquement (0 exécuteur local) et délègue tout aux Agents.',
        reflexe: 'Configurez des Agents dédiés (VM Linux, conteneurs éphémères) avec des droits limités au strict nécessaire.'
      },
      {
        croyance: '« Les fichiers créés au Job 1 sont automatiquement présents sur le disque au Job 2 »',
        realite: 'Dans un pipeline moderne (GitLab CI, GitHub Actions ou Jenkins multi-agents), chaque Job démarre dans un espace de travail propre, souvent sur un autre conteneur ou un autre serveur ! Tout fichier non exporté est détruit à la fin du Job 1.',
        reflexe: 'Transmettez explicitement les livrables entre jobs via stash/unstash (Jenkins), artifacts: (YAML) ou un Registry interne.'
      },
      {
        croyance: '« Faire export VERSION=1.2.0 dans un bloc sh / run: garde la variable pour l’étape suivante »',
        realite: 'Chaque bloc sh "..." (Jenkins) ou - run: (GitHub Actions) démarre un processus Bash tout neuf qui meurt dès la fin du bloc ! Toutes les variables exportées en mémoire dans ce sous-shell s’évaporent instantanément.',
        reflexe: 'Déclarez les variables partagées dans le bloc environment {} du Jenkinsfile (ou écrivez dans $GITHUB_ENV en YAML).'
      },
      {
        croyance: '« Comme Jenkins / GitHub masque les secrets avec ***, aucun développeur ne peut les lire »',
        realite: 'Le masquage *** n’est qu’un filtre texte appliqué à l’affichage console ! Si une Pull Request non vérifiée a le droit d’exécuter echo "$SECRET" | base64 sur un agent connecté aux secrets de prod, la valeur est exfiltrée trivialement.',
        reflexe: 'Isoler les secrets de Production (Protected Branches / Environments + approbation humaine + tokens Vault à durée de vie 5 min).'
      },
      {
        croyance: '« En YAML, Tab et Espaces sont équivalents, et écrire NO ou on donne toujours du texte »',
        realite: 'La spécification YAML interdit formellement le caractère Tabulation (\\t) pour l’indentation (erreur immédiate). De plus, en YAML 1.1, les mots non entourés de guillemets comme on, off, yes, no, NO sont convertis en booléens true/false !',
        reflexe: 'Réglez votre éditeur sur 2 espaces (zéro Tab), entourez les chaînes ambiguës de guillemets ("on":, "NO") et validez avec python3 -c "import yaml...".'
      },
      {
        croyance: '« Monter /var/run/docker.sock dans un Agent CI est un simple réglage sans conséquence sécurité »',
        realite: 'Parler à /var/run/docker.sock revient exactement à posséder les droits root complets sur la machine hôte (un simple docker run -v /:/host permet de lire et modifier tout le système hôte) !',
        reflexe: 'Réservez les agents Docker aux dépôts internes de confiance, nettoyez les conteneurs en post { always } ou utilisez BuildKit rootless / Kaniko.'
      },
      {
        croyance: '« Écrire uses: actions/outil@main (ou image: outil:latest) est idéal pour profiter des correctifs »',
        realite: 'C’est le vecteur N°1 des attaques Supply Chain : si le dépôt tiers @main est piraté cette nuit, votre pipeline exécutera demain matin le code malveillant de l’attaquant avec accès à votre code et vos jetons CI !',
        reflexe: 'Épinglez toujours un SHA de commit complet immuable (ou hébergez une copie auditée de l’outil dans votre Gitea / Nexus interne).'
      },
      {
        croyance: '« Plus un pipeline aligne d’étapes longues (45 min), plus la qualité est élevée »',
        realite: 'Au-delà de 10 minutes d’attente, les développeurs cessent de pousser de petits commits fréquents : ils accumulent 3 jours de code d’un bloc, ce qui multiplie les conflits et ralentit toute l’entreprise.',
        reflexe: 'Parallélisez le DAG (Lint + SAST + Audit en simultané < 3 min) en Fail-Fast, et réservez les tests de charge lourds aux builds nocturnes.'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'Cliquer 4 fois sur\n« Relancer le build »',
        danger: "Espérer qu'un pipeline ROUGE devienne VERT par hasard gaspille les agents CI et dissimule un test non déterministe (flaky) ou une vraie régression.",
        ingenieur: 'Ouvrir le 1er stage rouge,\nlire la trace exacte et reproduire en local'
      },
      {
        aveugle: 'pytest || true\nou continue-on-error: true',
        danger: "Force le code de sortie à 0 même si 40 tests ou Trivy échouent : l'orchestrateur croit que tout est valide et pousse une image vulnérable ou cassée en production !",
        ingenieur: 'Ne JAMAIS étouffer exit != 0 ;\nréparer la cause ou faire git revert'
      },
      {
        aveugle: 'Mot de passe ou token écrit\nen dur dans Jenkinsfile / YAML',
        danger: "Le secret est répliqué sur le disque (.git/objects/) de chaque personne qui clone le dépôt et reste lisible dans l'historique même après suppression.",
        ingenieur: 'withCredentials(...) Jenkins\nou injection dynamique HashiCorp Vault'
      },
      {
        aveugle: 'Créer ses jobs à la souris\ndans l’UI (« Freestyle »)',
        danger: "Aucune trace de qui a changé quoi, aucune revue en Pull Request, et perte totale de la configuration si le serveur Jenkins crashe sans backup XML.",
        ingenieur: '100 % Pipeline-as-Code :\nJenkinsfile versionné dans Git'
      },
      {
        aveugle: 'Oublier le nettoyage\npost { always { ... } }',
        danger: "Si le smoke-test plante à mi-chemin, le conteneur de test reste vivant sur le port 18888 : tous les builds suivants échouent avec « Bind: address already in use » et le disque sature !",
        ingenieur: 'Bloc post { always { sh "docker rm -f ..." } }\nexécuté même en cas de crash'
      },
      {
        aveugle: 'Pipeline sans timeout global\n(commande interactive bloquée)',
        danger: "Un script qui attend une confirmation clavier [y/N] (faute de -y / --quiet) gèle l'exécuteur Jenkins pendant toute la nuit et bloque toute la file d'attente de l'équipe.",
        ingenieur: 'options { timeout(time: 10, unit: "MINUTES") }\n+ drapeaux non-interactifs (-y)'
      },
      {
        aveugle: 'Ignorer le Shallow Clone\n(fetch-depth: 1 par défaut)',
        danger: "Les orchestrateurs ne clonent souvent que le dernier commit pour aller vite : SonarQube (blame), git describe ou les comparaisons git diff main...HEAD échouent alors mystérieusement.",
        ingenieur: 'Configurer fetch-depth: 0\nquand l’analyse d’historique est requise'
      },
      {
        aveugle: 'Déclencher le stage Deploy\nsur toutes les branches push',
        danger: "Un développeur pousse une branche brouillon feature/test-wip et écrase accidentellement l'environnement de Staging ou de Production avec du code non relu !",
        ingenieur: 'Verrouiller Deploy via when { branch "main" }\nou rules: if $CI_COMMIT_TAG'
      }
    ],
    mermaidDiagram: `flowchart LR
  subgraph S1["Stage 1 (Agent A · Sous-shell Bash #1)"]
    E1["sh 'export TMP_VAR=ok'\nCrée build/rapport.xml"] --> END1["Fin du bloc sh :\nTMP_VAR disparaît !\nDisque Agent A isolé"]
  end
  subgraph S2["Stage 2 (Agent B · Sous-shell Bash #2)"]
    START2["Espace vierge :\nTMP_VAR est vide\nrapport.xml absent !"]
  end
  END1 -.->|"Solution : environment {} + stash / artifacts / Registry"| START2`,
    mermaidCaption: 'Pourquoi les variables locales (export) et les fichiers non archivés disparaissent d’une étape ou d’un agent CI à l’autre.',
    callout: {
      title: 'Les 3 Garde-Fous Obligatoires de tout Jenkinsfile de Production',
      body: "Avant de valider un Jenkinsfile en revue de code, vérifiez systématiquement la présence : (1) d'un bloc options { timeout(time: 10, unit: 'MINUTES') ; disableConcurrentBuilds() }, (2) d'aucun secret hors de withCredentials / Vault, et (3) d'un bloc post { always { ... } } garantissant le nettoyage des conteneurs temporaires."
    },
    codeLabel: 'Squelette défensif anti-pièges pour Jenkinsfile & Validation syntaxique YAML avant commit',
    codeExample: `# 1. Valider un fichier YAML localement en 0,1s AVANT tout git commit (détecte Tabs et erreurs d'indentation) :
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/ci-pipeline.yml')); print('YAML 100% valide')"

# 2. Vérifier qu'aucun secret ni '|| true' dangereux ne s'est glissé dans vos fichiers de pipeline :
grep -rnE "(\\|\\| true|continue-on-error:\\s*true|PASSWORD\\s*=)" Jenkinsfile .gitlab-ci.yml .github/ || echo "Aucun anti-pattern détecté"`
  }
];

export const DAY4_COMMAND_GROUPS_FR = [
  {
    category: '1. (On-Premise) Administrer Jenkins LTS Natif sur Ubuntu (systemd :8090)',
    commands: [
      {
        cmd: 'sudo systemctl status jenkins --no-pager',
        description: 'Vérifie que le Controller Jenkins LTS tourne sur la VM Ubuntu et écoute sur le port 8090.',
        example: 'sudo systemctl status jenkins --no-pager | head -n 5',
        output: 'Active: active (running) — listening on :8090'
      },
      {
        cmd: 'sudo cat /var/lib/jenkins/secrets/initialAdminPassword',
        description: 'Lit le jeton d’initialisation unique demandé lors de l’ouverture initiale de http://127.0.0.1:8090.',
        example: 'sudo cat /var/lib/jenkins/secrets/initialAdminPassword',
        output: '9f4b2c8e1a704d3b8e110c92a4f5e6d7'
      },
      {
        cmd: 'sudo usermod -aG docker jenkins && sudo systemctl restart jenkins',
        description: 'Autorise l’utilisateur système jenkins à construire et tester des conteneurs Docker lors des builds.',
        example: 'id jenkins',
        output: 'uid=114(jenkins) groups=119(jenkins),998(docker)'
      },
      {
        cmd: 'sudo journalctl -u jenkins -n 30 --no-pager',
        description: 'Inspecte les journaux du démon Jenkins en cas d’erreur de port ou de plugin.',
        example: 'sudo journalctl -u jenkins -n 10 --no-pager',
        output: 'Jenkins is fully up and running'
      }
    ],
    sessionTitle: 'Vérifier que Jenkins LTS répond en HTTP local sur :8090',
    sessionCode: `sudo systemctl is-active jenkins               # -> active
curl -sI http://127.0.0.1:8090/login | head -n 1
# -> HTTP/1.1 200 OK`
  },
  {
    category: '2. (On-Premise) Coffre-Fort de Secrets HashiCorp Vault (:8200)',
    commands: [
      {
        cmd: 'vault status',
        description: 'Vérifie l’état de santé et de scellement (Sealed: false) du coffre-fort Vault local.',
        example: 'VAULT_ADDR=http://127.0.0.1:8200 vault status',
        output: 'Initialized: true   Sealed: false'
      },
      {
        cmd: 'vault kv put secret/<app> <CLE>=<VALEUR>',
        description: 'Chiffre et versionne (v1, v2...) un secret applicatif dans le moteur KV v2 de Vault.',
        example: 'vault kv put secret/pulse-order API_KEY="sk_prod_99481" DB_PASS="P@ssInterne"',
        output: '======= Metadata =======  version: 1   destroyed: false'
      },
      {
        cmd: 'vault kv get -field=<CLE> secret/<app>',
        description: 'Récupère uniquement la valeur d’un champ secret en mémoire vive (pour l’injecter dans un stage CI).',
        example: 'vault kv get -field=API_KEY secret/pulse-order',
        output: 'sk_prod_99481'
      },
      {
        cmd: 'vault kv rollback -version=1 secret/<app>',
        description: 'Revient instantanément à la version précédente d’un secret après une rotation erronée.',
        example: 'vault kv rollback -version=1 secret/pulse-order',
        output: 'Key version 3 restored from version 1'
      }
    ],
    sessionTitle: 'Injecter un secret Vault en mémoire vive dans un test sans jamais l’écrire sur disque',
    sessionCode: `export VAULT_ADDR="http://127.0.0.1:8200"
vault kv put secret/pulse-order PAYMENT_TOKEN="tok_live_banque_42"
# Injection éphémère uniquement pour ce processus :
PAYMENT_TOKEN="$(vault kv get -field=PAYMENT_TOKEN secret/pulse-order)" pytest -q`
  },
  {
    category: '3. Valider la Syntaxe YAML & Piloter l’Option Cloud / Hybride',
    commands: [
      {
        cmd: 'yamllint .github/workflows/ci-pipeline.yml',
        description: 'Valide hors-ligne l’indentation YAML (2 espaces stricts, zéro tabulation) avant tout commit.',
        example: 'yamllint -d relaxed .github/workflows/ci-pipeline.yml',
        output: '0 erreur de syntaxe ni d’indentation détectée'
      },
      {
        cmd: 'python3 -c "import yaml; yaml.safe_load(open(\'...\'))"',
        description: 'Vérifie avec Python que la structure du pipeline YAML se charge sans erreur.',
        example: 'python3 -c "import yaml; print(list(yaml.safe_load(open(\'.github/workflows/ci-pipeline.yml\'))[\'jobs\']))"',
        output: "['lint-and-security', 'unit-and-integration-tests', 'build-docker']"
      },
      {
        cmd: 'gh run list --limit 5 / gh run view --log-failed',
        description: '(Option GitHub Cloud uniquement — paquet séparé gh = GitHub CLI, distinct de git !) Interroge l’API GitHub Actions depuis le terminal.',
        example: 'gh run list --limit 3',
        output: 'completed  success  feat: promo codes  ci-pipeline.yml  38s'
      },
      {
        cmd: 'sudo ./svc.sh status',
        description: '(Option Runner Hybride) Vérifie le démon systemd d’un Self-Hosted Runner installé sur la VM Ubuntu.',
        example: 'sudo ./svc.sh status',
        output: 'active (running) — Listening for Jobs'
      },
      {
        cmd: 'docker inspect --format "{{index .RepoDigests 0}}" <image>',
        description: 'Extrait l’identifiant immuable complet (@sha256:...) de l’artefact unique afin de le promouvoir sans rebuild vers Staging et Prod.',
        example: 'docker inspect --format "{{index .RepoDigests 0}}" 127.0.0.1:5000/pulse-order:1.2.0',
        output: '127.0.0.1:5000/pulse-order@sha256:4e91c8b2a7d0f1e3...'
      },
      {
        cmd: 'argocd app diff <app> && argocd app sync <app>',
        description: 'Détecte toute dérive manuelle (Configuration Drift) entre la production et Git, puis déclenche la réconciliation GitOps Pull.',
        example: 'argocd app diff pulse-order-prod && argocd app sync pulse-order-prod',
        output: 'Phase: Succeeded -> Synced & Healthy sur le digest exact commité dans Git'
      }
    ],
    sessionTitle: 'Contrôler localement un fichier pipeline YAML avant de le commiter',
    sessionCode: `python3 -c "import yaml, sys; data = yaml.safe_load(open('.github/workflows/ci-pipeline.yml')); print('Jobs détectés :', list(data['jobs'].keys()))"
# -> Jobs détectés : ['lint-and-security', 'unit-and-integration-tests', 'build-docker']`
  }
];

export const DAY4_DIAGNOSTIC_MATRIX_FR = [
  {
    symptome: 'YAML Syntax Error / Mapping values are not allowed here',
    cause: "Problème d'indentation dans le fichier YAML (tabulation utilisée au lieu d'espaces, ou niveau mal aligné).",
    action: 'Utilisez strictement 2 espaces par niveau (zéro Tab) et vérifiez les espaces après chaque « : ».'
  },
  {
    symptome: "Job 'package-release' depends on unknown job 'test'",
    cause: 'Faute de frappe dans needs: — le nom du job parent ne correspond pas à la clé déclarée sous jobs:.',
    action: 'Alignez exactement l’identifiant dans needs: avec le nom du job parent.'
  },
  {
    symptome: 'Unpinned action @main detected',
    cause: 'Une action tierce pointe sur une branche mobile (@main ou @master) au lieu d’une version figée.',
    action: 'Remplacez par un tag de version précis (@v4) ou un SHA de commit.'
  },
  {
    symptome: 'Job bloqué en attente « Waiting for a runner to pick up this job »',
    cause: 'Le Runner auto-hébergé sur la VM Ubuntu est arrêté ou son étiquette (tag) ne correspond pas à runs-on:.',
    action: 'Vérifiez le service du runner sur la VM Ubuntu (systemctl status) et les labels configurés.'
  },
  {
    symptome: 'Secret vide ou 401 Unauthorized lors du push Registry',
    cause: 'Le secret référencé par ${{ secrets.REGISTRY_TOKEN }} n’a pas été configuré dans les paramètres du dépôt (ou est bloqué sur une PR externe).',
    action: 'Créez le secret dans Settings -> Secrets & Variables du dépôt GitHub/GitLab.'
  }
];

export const DAY5_THEORY_CHAPTERS_FR = [
  {
    id: 'd5-ch1',
    title: '1. Pourquoi Blue/Green, Nginx & Observabilité si je peux juste faire docker stop puis docker run en Prod ? — Les 4 Vrais « Pourquoi »',
    paragraphs: [
      "Arrivé au Jour 5, votre image Docker est construite, signée et prête dans le Registry. Question directe : « Pourquoi installer Nginx en Blue/Green, un Auto-Rollback et Prometheus/Grafana au lieu de simplement taper docker stop app && docker run app:2.0.0 sur le serveur de prod ? »",
      "• POURQUOI N°1 — Zéro Coupure Utilisateur (Zero-Downtime) : faire docker stop puis docker run coupe votre service pendant 10 à 60 secondes (erreurs 502 Bad Gateway, paniers perdus, paiements interrompus). Avec Blue/Green + nginx -s reload, la bascule se fait sans perdre une seule requête HTTP !",
      "• POURQUOI N°2 — Valider la v2 EN PRODUCTION Avant d'y Envoyer les Clients : le slot Vert (:8882) démarre et subit les vraies sondes /healthz et Smoke Tests pendant que 100 % des utilisateurs restent sereinement sur le slot Bleu (:8881). Si la v2 échoue ses sondes, aucun client ne l'aura jamais vue !",
      "• POURQUOI N°3 — Revenir en Arrière en 1 Seconde (Rollback Instantané) : si un bug critique surgit 30 secondes après la bascule, rebuilder l'ancienne version prend 10 minutes de panique. Avec Blue/Green, l'ancien slot Bleu est déjà chaud en veille : 1 commande remet tout le trafic dessus en < 1 seconde !",
      "• POURQUOI N°4 — Voir les Pannes AVANT vos Clients (Observabilité) : sans logs structurés, métriques Prometheus ni alertes Grafana, ce sont vos clients en colère qui vous apprennent que le site est lent ou saturé. En pratique, on distingue aussi Continuous Delivery (validation humaine avant bascule) et Continuous Deployment (bascule 100 % automatique), en séparant toujours Développement, Pré-production (Staging) et Production."
    ]
  },
  {
    id: 'd5-ch2',
    title: '2. Architecture Réelle d’un Serveur Ubuntu de Production (Nginx + TLS + systemd/Docker)',
    paragraphs: [
      "Comment une vraie application web tourne-t-elle sur un serveur Ubuntu en production ? On n'expose presque jamais Python/Tornado directement sur le port 80/443 d'Internet. On place toujours un Reverse Proxy (comme Nginx) devant l'application :",
      "• Nginx (ports 80 / 443) : C'est l'hôtesse d'accueil sécurisée. Elle chiffre la connexion HTTPS (certificat TLS Let's Encrypt), absorbe les attaques réseau, sert les fichiers statiques très vite, et redirige le trafic vers le port interne local de votre application (ex : 127.0.0.1:8881 pour le Slot Bleu ou 127.0.0.1:8882 pour le Slot Vert).",
      "• Gestionnaire de processus (systemd ou Docker --restart unless-stopped) : Si vous lancez simplement python -m src.app dans un terminal, l'application meurt dès que vous fermez le terminal ou si la VM redémarre ! systemd (ou Docker) garantit que le service démarre automatiquement avec Ubuntu et redémarre tout seul en cas de crash."
    ],
    mermaidDiagram: `flowchart LR
  CLIENT["Navigateur Client\n(HTTPS :443)"] --> NGINX["Nginx Reverse Proxy\n(TLS / Routage)"]
  NGINX -->|"Trafic Actif\n(127.0.0.1:8881)"| BLUE["Conteneur Tornado Bleu\nv1.1.0 (Docker)"]
  NGINX -.->|"Bascule Blue/Green\n(127.0.0.1:8882)"| GREEN["Conteneur Tornado Vert\nv2.0.0 (Candidate / Standby)"]
  BLUE --> DB[("Base de Données\n& Cache")]
  GREEN --> DB`,
    mermaidCaption: 'Architecture type sur VM Ubuntu : Nginx gère le HTTPS et aiguille le trafic entre les slots applicatifs.',
    subTopics: [
      {
        subtitle: 'Pourquoi sudo systemctl reload nginx (et JAMAIS restart) en production ?',
        text: "systemctl restart nginx coupe brutalement le processus maître et interrompt toutes les connexions HTTP en cours (les utilisateurs voient une erreur réseau). Au contraire, sudo nginx -t && sudo systemctl reload nginx vérifie d'abord la syntaxe, lance de nouveaux workers avec la nouvelle configuration (ex: port 8882), et laisse les anciens workers finir proprement leurs requêtes en cours : 0 requête perdue !"
      },
      {
        subtitle: 'Activer HTTPS : Certificat Interne / PKI Entreprise (On-Premise Offline) vs Let’s Encrypt (Serveur Public)',
        text: "En réseau interne / banque (Offline-First sans exposition Internet), on génère un certificat TLS signé par la PKI interne de l'entreprise (ou auto-signé en labo avec openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/pulse.key -out /etc/ssl/certs/pulse.crt). Sur un serveur Ubuntu exposé sur Internet avec un nom de domaine public (ex: api.mon-entreprise.com), Let's Encrypt automatise le renouvellement tous les 90 jours : sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d api.mon-entreprise.com."
      }
    ]
  },
  {
    id: 'd5-ch3',
    title: '3. Les 4 Stratégies de Déploiement sans coupure (Zero-Downtime)',
    paragraphs: [
      "Éteindre le serveur de production pendant 2 minutes pour copier la nouvelle version affiche une page d'erreur à vos clients. Les équipes DevOps choisissent l'une de ces 4 stratégies selon leur criticité :"
    ],
    comparisonTable: [
      {
        methode: '1. Recreate (Arrêt / Relance)',
        principe: 'On arrête complètement la v1, puis on démarre la v2 sur le même serveur.',
        quand: 'Environnements de test/dev ou applications internes tolérant une courte coupure.'
      },
      {
        methode: '2. Rolling Update (Progressif)',
        principe: 'On met à jour les serveurs un par un (serveur 1 -> v2, puis serveur 2 -> v2, etc.).',
        quand: 'Stratégie par défaut sur Kubernetes / Cloud Run : zéro coupure et coût serveur constant.'
      },
      {
        methode: '3. Blue / Green (Bleu / Vert)',
        principe: 'On démarre la v2 (Vert) en parallèle de la v1 (Bleu). Une fois vérifiée, Nginx bascule 100 % du trafic sur Vert instantanément.',
        quand: 'Applications critiques (et déploiements sur VM Ubuntu + Nginx) nécessitant un rollback en 1 seconde.'
      },
      {
        methode: '4. Canary Release (Canari)',
        principe: 'On redirige d’abord 5 % des utilisateurs vers la v2, puis 25 %, 50 % et 100 % si les taux d’erreur restent à 0 %.',
        quand: 'Plateformes à fort trafic voulant limiter le rayon d’impact d’un bug imprévu.'
      }
    ],
    mermaidDiagram: `flowchart LR
  USERS["Utilisateurs (100% Trafic)"] --> LB["Load Balancer / Nginx"]
  LB -->|"95% (Stable)"| BLUE["Slot Bleu : v1.1.0\n(Version saine active)"]
  LB -->|"5% (Canary / Test)"| GREEN["Slot Vert : v2.0.0\n(Nouvelle candidate)"]
  GREEN --> PROBE{"Sondes /healthz\n& Métriques 5xx"}
  PROBE -->|"HTTP 200 & 0% erreur"| PROMOTE["Bascule 100% sur v2.0.0"]
  PROBE -->|"HTTP 503 ou pic d'erreurs"| ROLLBACK["Auto-Rollback : 100% reste sur v1.1.0"]`,
    mermaidCaption: 'Déploiement progressif (Blue/Green & Canary) protégé par des sondes de santé et un retour arrière automatique.',
    subTopics: [
      {
        subtitle: 'Rollback Blue/Green #1 — Auto-Rollback AVANT la bascule (Sondes rouges)',
        text: "Le script démarre la nouvelle version sur le slot inactif (ex : Vert :8882) et appelle GET /healthz + un Smoke Test POST /api/quote. Si la sonde renvoie HTTP 503 ou échoue, Nginx ne bascule jamais : le conteneur Vert défectueux est supprimé et 100 % des clients restent sereinement sur Bleu."
      },
      {
        subtitle: 'Rollback Blue/Green #2 — Rollback Manuel INSTANTANÉ APRÈS la bascule (< 1 seconde)',
        text: "Que faire si v2.0.0 passe les sondes /healthz, passe en production sur Vert, mais qu'un bug métier apparaît 5 minutes plus tard ? En vrai Blue/Green, on NE supprime PAS l'ancien slot Bleu tout de suite : on le garde actif en veille (« Warm Standby »). Un simple script ./scripts/rollback-blue-green.sh rebasculera Nginx vers Bleu en moins d'une seconde, sans rien reconstruire ni redémarrer."
      }
    ]
  },
  {
    id: 'd5-ch4',
    title: '4. Sondes (/healthz), Migrations SQL sans coupure & Configuration 12-Factor',
    paragraphs: [
      "Trois détails techniques font la différence entre un déploiement amateur et une mise en production professionnelle :"
    ],
    subTopics: [
      {
        subtitle: 'Sondes Readiness (/readyz ou /healthz), Liveness & Smoke Tests',
        text: "Avant d'envoyer le moindre utilisateur, le script de déploiement interroge GET /healthz (Readiness : base et cache prêts -> HTTP 200) puis lance 2 ou 3 Smoke Tests critiques. Si une sonde renvoie HTTP 503, la bascule est annulée automatiquement (Auto-Rollback)."
      },
      {
        subtitle: 'Le piège des Migrations de Base de Données (Règle « Expand-and-Contract »)',
        text: "Pendant un déploiement Blue/Green ou Rolling Update, v1 et v2 tournent EN MÊME TEMPS sur la même base de données ! Si la v2 supprime ou renomme immédiatement une colonne SQL encore lue par la v1, tous les utilisateurs sur la v1 plantent. La règle d'or : (1) Ajoutez la nouvelle colonne sans toucher à l'ancienne (Expand), (2) Déployez la v2, (3) Supprimez l'ancienne colonne dans un déploiement ultérieur une fois la v1 éteinte (Contract)."
      },
      {
        subtitle: 'Configuration & Secrets en Production (Méthode 12-Factor App)',
        text: "Le code source ne contient jamais d'adresse IP de production ni de mot de passe. Sur Ubuntu, la configuration vit dans des variables d'environnement ou un fichier .env protégé par des permissions Linux strictes (chmod 600 .env, lisible uniquement par l'utilisateur du service) ou dans un coffre-fort dédié."
      }
    ]
  },
  {
    id: 'd5-ch5',
    title: '5. Les 3 Piliers de l’Observabilité, SLI/SLO & Culture Post-Mortem sans Blâme',
    paragraphs: [
      "Conduire une voiture sans compteur de vitesse ni voyant moteur serait imprudent. En production, l'observabilité est votre tableau de bord et repose sur 3 piliers complémentaires :"
    ],
    vocabTable: [
      {
        terme: '1. Logs (Journaux)',
        analogie: 'La boîte noire / journal de bord',
        role: 'Lignes datées et structurées (JSON) décrivant chaque erreur précise (consultées via journalctl ou docker logs).'
      },
      {
        terme: '2. Métriques (Indicateurs)',
        analogie: 'Les compteurs du tableau de bord',
        role: 'Courbes chiffrées mesurées en continu : CPU %, RAM %, requêtes/sec, taux d’erreur HTTP 5xx et temps de réponse p95 (ex : Prometheus / Grafana).'
      },
      {
        terme: '3. Traces distribuées',
        analogie: 'Le suivi GPS d’un colis',
        role: 'Suit une seule requête de bout en bout (Nginx -> API -> Service Paiement -> PostgreSQL) pour voir exactement où elle perd 800 ms.'
      }
    ],
    subTopics: [
      {
        subtitle: 'SLI, SLO et Alerting intelligent',
        text: "Un SLI (Indicator) est la mesure réelle (ex : 99,94 % de requêtes HTTP réussies ce mois-ci). Un SLO (Objective) est la promesse interne de l'équipe (ex : >= 99,9 %). On configure les alertes sur les symptômes vécus par les clients (taux d'erreur 5xx > 1 % pendant 2 min) plutôt que de réveiller l'équipe pour un pic CPU temporaire sans impact."
      },
      {
        subtitle: 'Culture DevOps : le Post-Mortem sans blâme (Blameless Post-Mortem)',
        text: "Quand une panne survient en production, une équipe DevOps mature ne cherche jamais « qui est le coupable ? ». Elle rédige un Post-Mortem factuel (chronologie, cause racine, impact) pour répondre à une seule question : « Quel test automatique, quelle sonde ou quelle protection manquait dans notre pipeline pour rendre cette erreur humaine impossible à l'avenir ? »."
      }
    ]
  },
  {
    id: 'd5-ch7-progressive-dora',
    title: '6. Progressive Delivery (Blue/Green, Canary, Rolling, Shadow), les 4 Métriques DORA, Golden Signals & Chaos Engineering',
    paragraphs: [
      "Comment les plateformes critiques livrent-elles plusieurs fois par jour tout en réduisant leur nombre de pannes ? Elles pratiquent le Progressive Delivery (livraison progressive pilotée par les métriques) en choisissant la stratégie adaptée au rayon d'impact (Blast Radius) acceptable : le Rolling Update remplace les instances une par une à coût matériel constant ; le Blue/Green double temporairement la capacité pour une bascule atomique et un rollback en moins d'une seconde ; le Canary pondéré expose d'abord la nouvelle version à 5 % puis 25 % et 100 % du trafic réel sous surveillance automatique ; et le Shadow Traffic (Traffic Mirroring / Dark Launch) duplique silencieusement en arrière-plan une copie du trafic réel de v1 vers v2 sans jamais renvoyer la réponse de v2 au client — idéal pour mesurer la tenue en charge d'un nouveau moteur de calcul PulseOrder avec zéro risque client !",
      "Pour mesurer objectivement la performance d'une organisation DevOps sans tomber dans des indicateurs vaniteux (comme le nombre de lignes de code), le programme de recherche DORA (DevOps Research and Assessment) a établi les 4 métriques scientifiques de référence mondiale : deux métriques de vélocité — (1) Deployment Frequency (fréquence de mise en production) et (2) Lead Time for Changes (délai entre un commit et son exécution en production) — équilibrées par deux métriques de stabilité — (3) Change Failure Rate (CFR : pourcentage de déploiements causant un incident ou rollback) et (4) Mean Time To Restore / Failed Deployment Recovery Time (MTTR : temps moyen pour restaurer le service). En parallèle, en exploitation temps réel, l'ingénierie SRE Google surveille chaque service à travers les 4 Signaux d'Or (Golden Signals) : Latency (temps de réponse p95/p99 en séparant succès et erreurs !), Traffic (requêtes/seconde), Errors (taux HTTP 5xx ou réponses métier invalides) et Saturation (taux de remplissage RAM, CPU, pool de connexions SQL ou file d'attente Tornado).",
      "Enfin, un système distribué robuste ne suppose jamais que le réseau est parfait : si un service partenaire ralentit pendant un Canary et que chaque worker Tornado réessaie 5 fois immédiatement à 0 ms d'intervalle, vous déclenchez vous-même une Tempête de Retries (Retry Storm / Thundering Herd) qui achève tout le système ! On protège donc chaque appel externe par trois mécanismes : un Timeout strict, un Backoff Exponentiel avec Jitter aléatoire (étaler les réessais : 200ms + aléa, 400ms + aléa, 800ms + aléa) et un Circuit Breaker (Disjoncteur qui s'ouvre immédiatement en échec rapide Fail-Fast dès que l'aval dépasse un seuil d'erreur, puis teste sa guérison en Half-Open). Et pour vérifier que ces protections fonctionnent AVANT une vraie crise, le Chaos Engineering organise des Game Days encadrés (en Staging d'abord, avec hypothèse d'état stable et bouton d'arrêt immédiat) où l'on injecte volontairement 250 ms de latence ou la perte d'un conteneur."
    ],
    callout: {
      title: 'Gouvernance par le Budget d’Erreur SLO : quand accélérer vs quand geler les nouvelles fonctionnalités',
      body: "Si votre objectif SLO est de 99,9 % de requêtes réussies sur 30 jours (43 200 minutes), votre équipe dispose d'un « Budget d'Erreur » mensuel de 0,1 % (soit l'équivalent de 43,2 minutes d'indisponibilité). Tant que le budget est positif, l'équipe déploie fréquemment en Canary. Si deux incidents consomment 100 % du budget avant la fin du mois, la règle SRE est mathématique et sans dispute : gel temporaire des nouvelles fonctionnalités (hors sécurité) jusqu'à ce que les tests de contrat, le Circuit Breaker et l'auto-rollback soient renforcés !"
    },
    mermaidDiagram: `flowchart LR
  TRAF["Trafic Clients (100%)"] --> NGX["Nginx Canary (split_clients / weight)"]
  NGX -->|"90% Stable"| BLUE["PulseOrder v1.1 (Bleu :8881)"]
  NGX -->|"10% Canary"| GREEN["PulseOrder v2.0 (Vert :8882)"]
  NGX -.->|"Copie asynchrone (0 impact client)"| SHAD["Shadow / Mirror (Test charge lecture)"]
  GREEN --> GOLD{"4 Golden Signals\nLatence p99 · Trafic · Erreurs 5xx · Saturation"}
  GOLD -->|"SLO respecté (0% 5xx, p99 < 150ms)"| FULL["Promotion Progressive : 10% -> 50% -> 100%"]
  GOLD -->|"Pic 5xx ou Saturation : Circuit Breaker"| ZERO["Poids Canary = 0% + Reload Nginx (< 1s -> MTTR Élite)"]`,
    mermaidCaption: 'Architecture Progressive Delivery combinant routage Canary pondéré, Traffic Mirroring, surveillance des 4 Golden Signals et coupure instantanée préservant le MTTR DORA.',
    comparisonTable: [
      {
        methode: 'Rolling Update\n(Remplacement Nœud par Nœud)',
        principe: 'Remplace progressivement les réplicas v1 par v2 (ex: maxUnavailable=0, maxSurge=1 sur Kubernetes) sans doubler tout le parc.',
        quand: 'Mises à jour courantes rétro-compatibles sur cluster Kubernetes, mais rollback plus lent qu’un switch Blue/Green.'
      },
      {
        methode: 'Blue / Green\n(Double Environnement Actif/Veille)',
        principe: 'Démarre 100 % de la capacité v2 à côté de v1, valide les Smoke Tests en privé, puis bascule tout le routeur d’un coup.',
        quand: 'Quand on exige zéro coexistence prolongée v1/v2 pour les clients et un retour arrière garanti en moins d’une seconde.'
      },
      {
        methode: 'Canary Release Pondéré\n(1% -> 10% -> 50% -> 100%)',
        principe: 'Expose uniquement une petite fraction du trafic réel à v2 et compare ses Golden Signals (p99, 5xx) à la ligne de base v1.',
        quand: 'Changements à fort enjeu sur API à haut trafic : limite le Blast Radius d’une régression imprévue à quelques pourcents.'
      },
      {
        methode: 'Shadow / Traffic Mirroring\n(Duplication silencieuse)',
        principe: 'Le proxy envoie une copie asynchrone des requêtes réelles vers v2 et ignore la réponse de v2 côté client.',
        quand: 'Idéal pour valider la performance réelle d’un nouvel algorithme en lecture (attention : désactiver écritures/paiements réels en Shadow !).'
      }
    ],
    misconceptionsTable: [
      {
        croyance: '« Pour baisser notre taux d’échec (Change Failure Rate DORA), il suffit de déployer moins souvent (une fois par mois) »',
        realite: 'Les données DORA sur des milliers d’équipes prouvent l’exact opposé : retenir 1 mois de changements crée un déploiement géant à très haut risque qui explose le Change Failure Rate ET allonge le MTTR car on ne sait plus quel commit parmi 300 est coupable !',
        reflexe: 'Livrez de petits lots quotidiens en Canary : un petit changement isolé est trivial à diagnostiquer et à annuler en < 1 seconde.'
      },
      {
        croyance: '« Ajouter 5 réessais immédiats (retries sans délai) rend automatiquement un appel HTTP plus fiable »',
        realite: 'Si le service aval est saturé (CPU 100 %), 5 retries synchrones immédiats multiplient instantanément sa charge entrante par 5 (Retry Storm) : vous empêchez le service de récupérer et saturez vos propres workers Tornado !',
        reflexe: 'Associez toujours : Timeout court + max 2 ou 3 retries avec Backoff Exponentiel + Jitter aléatoire + Circuit Breaker.'
      },
      {
        croyance: '« Le Chaos Engineering consiste à éteindre des serveurs au hasard le vendredi en production sans prévenir »',
        realite: 'Tuer des machines à l’aveugle sans observabilité ni filet d’arrêt n’est pas de l’ingénierie, c’est du sabotage ! Le Chaos Engineering suit une méthode scientifique stricte : hypothèse mesurable, rayon d’impact minimal (Staging d’abord) et arrêt automatique.',
        reflexe: 'Commencez vos Game Days en Staging avec des métriques Prometheus sous les yeux et une commande d’annulation immédiate prête.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Les 4 Repères DORA Niveau Élite / Haute Performance à retenir',
        text: "Une équipe de niveau Élite/Haute Performance atteint simultanément : (1) Deployment Frequency : à la demande (plusieurs déploiements par jour), (2) Lead Time for Changes : moins d'une journée (voire moins d'une heure du commit à la prod), (3) Change Failure Rate : inférieur à 5–15 %, et (4) Recovery Time (MTTR) : moins d'une heure (et moins d'une minute grâce à l'auto-rollback Blue/Green ou Canary)."
      }
    ],
    codeLabel: 'Configuration Nginx de Canary Pondéré (90 % Stable Blue :8881 / 10 % Canary Green :8882) avec Upstream Weights',
    codeExample: `upstream pulse_order_canary_pool {
    # 90% des requêtes vont sur la version stable v1.1 (Slot Bleu)
    server 127.0.0.1:8881 weight=90 max_fails=2 fail_timeout=5s;
    # 10% des requêtes testent la candidate v2.0 (Slot Vert) + éjection auto si 2 échecs !
    server 127.0.0.1:8882 weight=10 max_fails=2 fail_timeout=5s;
    keepalive 32;
}

# Alternative déterministe par client/requête avec split_clients (même utilisateur = même version) :
split_clients "\${remote_addr}\${http_x_user_session}" $pulse_target_slot {
    10%     127.0.0.1:8882;
    *       127.0.0.1:8881;
}

server {
    listen 80;
    server_name pulse.interne;

    location / {
        proxy_http_version 1.1;
        proxy_connect_timeout 2s;
        proxy_read_timeout 5s;
        proxy_set_header Host $host;
        proxy_set_header X-Request-ID $request_id;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_pass http://pulse_order_canary_pool;
    }
}`,
    secondaryCodeLabel: 'Échantillonner la répartition Canary en ligne de commande & Couper le Canary en < 1 seconde',
    secondaryCodeExample: `# 1. Valider la configuration Nginx Canary et recharger les workers à chaud (0 coupure) :
sudo nginx -t && sudo systemctl reload nginx

# 2. Envoyer 20 requêtes sur /healthz et compter la répartition réelle Blue (v1.1.0) vs Green (v2.0.0) :
for i in $(seq 1 20); do curl -fsS http://127.0.0.1/healthz; echo ""; done | sort | uniq -c

# 3. Coupure d'urgence Canary (< 1s) si le Golden Signal d'erreurs 5xx dépasse le seuil SLO :
./scripts/rollback-blue-green.sh`
  },
  {
    id: 'd5-ch6',
    title: '7. Passer de 1 à 100 Serveurs On-Premise : Ansible, ArgoCD (GitOps) & Prometheus / Grafana',
    paragraphs: [
      "Votre script Bash deploy-blue-green.sh fonctionne parfaitement sur 1 serveur Ubuntu. En entreprise, trois outils souverains prennent le relais pour industrialiser la production :",
      "• Ansible (Déploiement SSH sans agent) : Exécute vos déploiements Nginx/Docker en parallèle sur 50 serveurs Ubuntu via SSH de façon idempotente (Templates Jinja2 + Handlers Nginx + chiffrement ansible-vault).",
      "• ArgoCD (GitOps sur Kubernetes / k3s / Minikube) : Surveille votre dépôt Git interne et synchronise automatiquement vos manifests k8s/ avec auto-réparation (Self-Heal).",
      "• Prometheus + Grafana + Loki (Observabilité 100 % locale) : Remplace Datadog/CloudWatch en collectant les métriques (/metrics), déclenchant de vraies alertes (alerts.yml) et centralisant tous les logs conteneurs."
    ],
    callout: {
      title: 'Bouquet Final du TP Jour 5 & Ateliers Dédiés',
      body: "Les Étapes 6 et 7 du TP Jour 5 couronnent le bootcamp en lançant votre supervision Prometheus + Grafana (:9090 / :3001) et votre premier déploiement Ansible. Retrouvez les sessions complètes 4h00 dans Addendum -> 5. Stack On-Premise -> 5. Ansible & ArgoCD et 6. Prometheus & Grafana."
    }
  },
  {
    id: 'd5-ch-traps',
    title: '8. Idées Reçues & Erreurs Classiques de Débutant en Mise en Production, SQL, Rollback & Observabilité',
    paragraphs: [
      "La mise en production est le moment de vérité où chaque fausse croyance se paie immédiatement devant de vrais utilisateurs : croire qu'un conteneur « Up » est sain, penser que Blue/Green isole magiquement la base de données SQL, se fier à une latence moyenne flatteuse ou dépanner à la main en SSH directement sur le serveur.",
      "Clarifions les 8 idées reçues les plus répandues sur le Déploiement Continu et l'Observabilité SRE, ainsi que les 8 erreurs classiques de débutant en production :"
    ],
    misconceptionsTable: [
      {
        croyance: '« Continuous Delivery et Continuous Deployment veulent dire exactement la même chose (CD) »',
        realite: 'En Continuous Delivery (Livraison Continue), chaque version validée est prête à partir, mais un humain décide du moment de la bascule en production (standard bancaire/industriel). En Continuous Deployment, 100 % des commits verts sur main partent automatiquement en production sans clic humain.',
        reflexe: 'Maîtrisez d’abord le Continuous Delivery (déploiement automatisé en 1 commande fiable + rollback < 1s) avant d’automatiser le déclenchement.'
      },
      {
        croyance: '« Une route /healthz qui renvoie return {"status": "ok"} suffit à prouver que l’app fonctionne »',
        realite: 'Une sonde superficielle prouve seulement que Python n’a pas crashé (Liveness). Si la connexion PostgreSQL est rompue ou le disque plein, /healthz renvoie quand même 200 OK : Nginx route alors 100 % des clients vers une instance qui leur renvoie HTTP 500 !',
        reflexe: 'Distinguez Liveness (processus vivant) et Readiness (/readyz ou /healthz vérifiant la connectivité réelle aux dépendances critiques).'
      },
      {
        croyance: '« Avec le déploiement Blue/Green, je peux modifier librement mes colonnes SQL sans coupure »',
        realite: 'Blue (v1) et Green (v2) sont deux conteneurs applicatifs distincts, mais ils lisent et écrivent dans LA MÊME base de données SQL ! Si Green supprime ou renomme une colonne encore utilisée par Blue, Blue plante immédiatement et tout Rollback devient impossible.',
        reflexe: 'Appliquez toujours le patron Expand & Contract en 3 déploiements : 1) Ajouter la colonne compatible, 2) Basculer le code v2, 3) Nettoyer plus tard.'
      },
      {
        croyance: '« Un Rollback Blue/Green en 1 seconde annule 100 % des effets d’une mauvaise mise en production »',
        realite: 'Rebasculer Nginx vers Blue remet instantanément l’ancien CODE en service, mais ne rembobine PAS les lignes SQL corrompues écrites par Green pendant 4 minutes, ni les e-mails ou paiements déjà déclenchés !',
        reflexe: 'Combinez un Smoke Test métier avant bascule, un Canary progressif (5 % du trafic) et des migrations de données non destructrices.'
      },
      {
        croyance: '« Garantir 99 % de disponibilité (SLA/SLO), c’est déjà l’excellence opérationnelle ! »',
        realite: 'Faites le calcul : 99 % de disponibilité autorise 3,65 jours complets de panne totale par an (plus de 7 heures par mois) ! En ingénierie SRE, 99,9 % = 43 min/mois, et 99,99 % ne tolère que 4 minutes et 22 secondes d’indisponibilité par mois.',
        reflexe: 'Mesurez votre vrai SLI (taux de requêtes réussies hors 5xx) et éliminez toute coupure planifiée grâce au Blue/Green.'
      },
      {
        croyance: '« Notre temps de réponse moyen est de 45 ms, donc tous nos utilisateurs ont un site rapide »',
        realite: 'La moyenne écrase les extrêmes : si 95 % des requêtes répondent en 10 ms mais que les 5 % de clients validant un gros panier subissent un timeout de 10 000 ms, la moyenne affiche un rassurant ~500 ms alors que vos meilleurs clients abandonnent leur achat !',
        reflexe: 'En observabilité Prometheus/Grafana, pilotez toujours les centiles p95 et p99 (histogram_quantile), jamais la simple moyenne.'
      },
      {
        croyance: '« Générer des gigaoctets de logs texte dans un fichier, c’est faire de l’Observabilité »',
        realite: 'À 3h du matin pendant un incident critique, fouiller 40 Go de texte libre non structuré ralentit le diagnostic (MTTR). Les logs seuls ne donnent ni la tendance globale ni la latence inter-services.',
        reflexe: 'Unissez les 3 piliers : Métriques Prometheus (alerter sur le symptôme), Logs JSON structurés avec request_id (comprendre la cause) et Traces.'
      },
      {
        croyance: '« Corriger vite un fichier de config en SSH direct sur la prod fait gagner du temps »',
        realite: 'C’est le piège du serveur « Flocon de Neige » (Configuration Drift) : la rustine manuelle n’existe pas dans Git. Deux semaines plus tard, le prochain playbook Ansible ou déploiement écrase votre rustine et rallume exactement la même panne !',
        reflexe: 'En urgence : Rollback < 1s d’abord, puis toute modification passe exclusivement par Git -> Pipeline CI -> Ansible / ArgoCD.'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'sudo systemctl restart nginx\nen pleine journée',
        danger: "Tue immédiatement les workers Nginx actifs et coupe au milieu les connexions HTTPS, paiements et téléchargements des clients présents.",
        ingenieur: 'sudo nginx -t &&\nsudo systemctl reload nginx'
      },
      {
        aveugle: 'docker stop app &&\ndocker run app:v2',
        danger: "Crée un trou noir de 5 à 30 secondes à chaque livraison : tous les clients voient une erreur 502 Bad Gateway pendant que Python redémarre.",
        ingenieur: 'Démarrer le slot inactif (:8882),\ntester /healthz, puis reload Nginx'
      },
      {
        aveugle: '« docker ps affiche Up,\ndonc la mise en prod est réussie ! »',
        danger: "Un conteneur peut être « Up 10 minutes » dans docker ps alors que l'event-loop Tornado est gelée ou renvoie HTTP 500 sur chaque appel métier.",
        ingenieur: 'curl -fsS http://127.0.0.1:8882/healthz\n+ Smoke Test POST /api/quote'
      },
      {
        aveugle: 'Basculer Nginx sur Green\nET détruire Blue à la même seconde',
        danger: "Si un bug subtil n'apparaît que sous le trafic réel 3 minutes après la bascule, vous avez détruit votre canot de sauvetage : il faut reconstruire en panique !",
        ingenieur: 'Garder l’ancien slot Blue en veille\n(Warm Standby) pour un Rollback < 1s'
      },
      {
        aveugle: 'DROP COLUMN / RENAME COLUMN\nen même temps que le déploiement v2',
        danger: "Casse instantanément les instances v1 encore actives et empêche tout retour arrière vers v1 car la colonne attendue par v1 n'existe plus !",
        ingenieur: 'Migration SQL Expand & Contract :\najouter d’abord, supprimer au sprint suivant'
      },
      {
        aveugle: 'Stocker une base SQLite ou\ndes factures PDF dans le conteneur Blue',
        danger: "À la bascule Blue -> Green, le conteneur Green repart d'un système de fichiers neuf : toutes les commandes enregistrées dans Blue semblent avoir disparu !",
        ingenieur: 'Applications Stateless + base externe\nou Volume partagé hors conteneur'
      },
      {
        aveugle: 'proxy_pass Nginx sans en-têtes\nX-Forwarded-For / X-Real-IP',
        danger: "Tornado croit que 100 % des visiteurs ont l'adresse IP 127.0.0.1 (celle de Nginx) : vos journaux d'audit sécurité et votre anti-brute-force deviennent aveugles.",
        ingenieur: 'proxy_set_header Host $host;\nproxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;'
      },
      {
        aveugle: 'Chercher « qui a cassé la prod »\naprès un incident',
        danger: "La culture de la peur pousse les ingénieurs à cacher les alertes et à ne plus oser déployer le vendredi ni le lundi (gel permanent).",
        ingenieur: 'Post-Mortem sans blâme (Blameless) :\najouter le test/sonde qui manquait au pipeline'
      }
    ],
    mermaidDiagram: `flowchart TD
  subgraph DANGER["PIÈGE CLASSIQUE : Blue/Green avec migration SQL destructrice"]
    B1["Slot Bleu (v1.0 active)\nLit la colonne price_ht"] --> DB1[("Base SQL UNIQUE\nSi v2 renomme price_ht -> amount_ht :\nBleu CRASHE & Rollback IMPOSSIBLE !")]
    G1["Slot Vert (v2.0)\nExécute RENAME COLUMN"] --> DB1
  end
  subgraph SAFE["MÉTHODE SÛRE : Expand & Contract en 3 étapes sans coupure"]
    E1["1. Expand : Ajouter amount_ht\n(garder price_ht synchronisée)"] --> E2["2. Basculer trafic vers v2.0\n(Rollback vers v1.0 reste 100% possible !)"] --> E3["3. Contract (J+7) : Supprimer price_ht\nune fois v1.0 définitivement retirée"]
  end`,
    mermaidCaption: 'Pourquoi Blue/Green ne dispense jamais d’une stratégie SQL rétro-compatible (Expand & Contract) sur une base de données partagée.',
    callout: {
      title: 'La Checklist Pré-Bascule en 4 Points d’un Ingénieur SRE',
      body: "Avant que votre script ne recharge Nginx vers le nouveau slot : (1) le nouveau conteneur répond HTTP 200 sur sa sonde Readiness interne, (2) un Smoke Test métier réel (calcul de panier) renvoie le JSON attendu, (3) nginx -t valide la configuration à 100 %, et (4) l'ancien slot reste chaud (Warm Standby) prêt pour un rollback en moins d'une seconde."
    },
    codeLabel: 'Vérifications SRE avant et après bascule en production (Sonde + Syntaxe Nginx + Rollback < 1s)',
    codeExample: `# 1. Tester le nouveau slot Vert en interne AVANT d'exposer le moindre client réel :
curl -fsS http://127.0.0.1:8882/healthz && echo " -> Slot Vert SAIN"

# 2. Vérifier la syntaxe Nginx puis recharger les workers avec ZÉRO connexion coupée :
sudo nginx -t && sudo systemctl reload nginx

# 3. En cas d'alerte 5xx sur Prometheus/Grafana : Rollback instantané (< 1s) vers le slot Bleu resté en veille :
./scripts/rollback-blue-green.sh`
  }
];

export const DAY5_COMMAND_GROUPS_FR = [
  {
    category: '1. Piloter Nginx en Production (Zero-Downtime & TLS Souverain)',
    commands: [
      {
        cmd: 'sudo nginx -t && sudo systemctl reload nginx',
        description: 'Teste d’abord la syntaxe de configuration, puis recharge les workers SANS couper un seul client connecté.',
        example: 'sudo nginx -t && sudo systemctl reload nginx',
        output: 'configuration file /etc/nginx/nginx.conf test is successful -> Reload 0ms'
      },
      {
        cmd: 'sudo tail -f /var/log/nginx/access.log /var/log/nginx/error.log',
        description: 'Suit en direct le trafic HTTP entrant et détecte immédiatement toute erreur 502/503.',
        example: 'sudo tail -n 5 /var/log/nginx/access.log',
        output: '127.0.0.1 - "GET /healthz HTTP/1.1" 200 64'
      },
      {
        cmd: 'sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 ...',
        description: 'Génère un certificat HTTPS interne pour chiffrer les flux sur un réseau privé d’entreprise.',
        example: 'sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/pulse.key -out /etc/ssl/certs/pulse.crt -subj "/CN=pulse.interne"',
        output: 'Crée la clé privée et le certificat X.509 local valable 1 an'
      },
      {
        cmd: 'sudo certbot --nginx -d <domaine>',
        description: '(Option serveur Internet public) Provisionne et renouvelle un certificat Let’s Encrypt public.',
        example: 'sudo certbot --nginx -d api.pulse-order.fr',
        output: 'Successfully deployed certificate for api.pulse-order.fr'
      }
    ],
    sessionTitle: 'Modifier l’aiguillage amont de Nginx en toute sécurité sans jamais risquer une coupure',
    sessionCode: `cat /etc/nginx/conf.d/pulse-upstream.inc       # -> proxy_pass http://127.0.0.1:8881;
sudo nginx -t                                  # -> Toujours tester AVANT de recharger !
sudo systemctl reload nginx                    # -> Bascule gracieuse des workers`
  },
  {
    category: '2. Déploiement Blue/Green, Rollback < 1s & Automatisation Ansible',
    commands: [
      {
        cmd: './scripts/deploy-blue-green.sh <version> true',
        description: 'Démarre la nouvelle version sur le slot inactif (:8881 ou :8882), valide /healthz, puis bascule Nginx.',
        example: './scripts/deploy-blue-green.sh 2.0.0 true',
        output: '[OK] Slot green (:8882) healthy -> Trafic basculé vers v2.0.0 (blue en veille)'
      },
      {
        cmd: './scripts/rollback-blue-green.sh',
        description: 'Retour arrière d’urgence en < 1 seconde vers le slot précédent gardé chaud en Warm Standby.',
        example: './scripts/rollback-blue-green.sh',
        output: '[ROLLBACK OK] Trafic restauré sur slot blue (v1.0.0) en 0.2s !'
      },
      {
        cmd: 'ansible-playbook -i inventory.ini deploy-pulse.yml',
        description: 'Déploie de manière idempotente la nouvelle version sur 1 ou 50 serveurs Ubuntu en SSH sans agent.',
        example: 'ansible-playbook -i ansible/inventory.ini ansible/deploy-pulse.yml',
        output: 'PLAY RECAP : ok=5  changed=1  unreachable=0  failed=0'
      },
      {
        cmd: 'ansible-playbook --check --diff -i inventory.ini deploy-pulse.yml',
        description: 'Mode simulation Ansible (--check) : montre exactement ce qui changerait sur la prod sans rien modifier.',
        example: 'ansible-playbook --check --diff -i ansible/inventory.ini ansible/deploy-pulse.yml',
        output: 'Affiche le diff exact avant d’autoriser la mise en production'
      }
    ],
    sessionTitle: 'Vivre une bascule v1.0.0 -> v2.0.0 suivie d’un Rollback instantané',
    sessionCode: `./scripts/deploy-blue-green.sh 2.0.0 true
curl -fsS http://127.0.0.1/healthz             # -> {"status":"ok","version":"2.0.0"}
./scripts/rollback-blue-green.sh               # -> Retour immédiat en < 1s !
curl -fsS http://127.0.0.1/healthz             # -> {"status":"ok","version":"1.0.0"}`
  },
  {
    category: '3. Observabilité Temps Réel (Prometheus :9090 / Grafana :3001) & Sondes',
    commands: [
      {
        cmd: 'curl -fsS http://127.0.0.1/healthz',
        description: 'Interroge la sonde Readiness de production derrière Nginx (200 OK = prêt ; 503 = isolé du trafic).',
        example: 'curl -fsS http://127.0.0.1/healthz | jq .',
        output: '{ "status": "ok", "version": "2.0.0", "slot": "green" }'
      },
      {
        cmd: 'curl -fsS http://127.0.0.1:8881/metrics',
        description: 'Lit les compteurs temps réel exposés au format Prometheus (requêtes totales, erreurs 5xx, latence).',
        example: 'curl -fsS http://127.0.0.1:8881/metrics | grep pulse_',
        output: 'pulse_http_requests_total{status="200"} 142   pulse_errors_total 0'
      },
      {
        cmd: 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
        description: 'Vue synthétique immédiate des deux slots Blue (:8881) et Green (:8882) sur le serveur.',
        example: 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
        output: 'pulse-green  Up 4m (healthy)  127.0.0.1:8882->8888/tcp'
      },
      {
        cmd: 'chmod 600 .env && ls -la .env',
        description: 'Restreint la lecture du fichier de configuration sensible au seul propriétaire du service.',
        example: 'chmod 600 .env && ls -la .env',
        output: '-rw------- 1 ubuntu ubuntu 84 .env'
      },
      {
        cmd: 'curl -fsSG http://127.0.0.1:9090/api/v1/query --data-urlencode "query=..."',
        description: 'Interroge l’API PromQL de Prometheus pour évaluer automatiquement les Golden Signals (taux 5xx, centile p95) d’un Canary.',
        example: 'curl -fsSG http://127.0.0.1:9090/api/v1/query --data-urlencode \'query=rate(pulse_errors_total[5m])\'',
        output: '{"status":"success","data":{"result":[{"value":[1733500200,"0"]}]}}'
      },
      {
        cmd: 'sudo tc qdisc add dev lo root netem delay 250ms && sudo tc qdisc del dev lo root',
        description: 'Injecte puis retire proprement 250 ms de latence réseau lors d’un Game Day Chaos Engineering en Staging pour tester vos timeouts.',
        example: 'sudo tc qdisc show dev lo',
        output: 'qdisc netem 8001: root refcnt 2 limit 1000 delay 250ms (puis retour normal après del)'
      }
    ],
    sessionTitle: 'Interroger Prometheus (:9090) en ligne de commande (PromQL) pour vérifier le taux d’erreur',
    sessionCode: `curl -fsSG http://127.0.0.1:9090/api/v1/query --data-urlencode 'query=up{job="pulse-order"}' | jq '.data.result[0].value'
# -> [ 1733500000, "1" ]  (1 = cible vivante et scrutée avec succès par Prometheus !)`
  }
];

export const DAY5_DIAGNOSTIC_MATRIX_FR = [
  {
    symptome: 'HTTP 503 Service Unavailable sur /healthz au déploiement',
    cause: "La nouvelle version a démarré, mais une dépendance critique (base de données, cache ou variable d'environnement) n'est pas prête.",
    action: 'Laissez le Rollback automatique protéger la prod, puis consultez les logs applicatifs (docker logs / journalctl) pour corriger le démarrage.'
  },
  {
    symptome: 'HTTP 502 Bad Gateway renvoyé par Nginx / Reverse Proxy',
    cause: "Le serveur applicatif écoute sur le mauvais port (ou sur 127.0.0.1 au lieu de 0.0.0.0 dans un conteneur) ou a crashé immédiatement.",
    action: 'Vérifiez la variable PORT, le bind réseau dans Nginx (proxy_pass) et les logs de démarrage.'
  },
  {
    symptome: 'Erreurs SQL « column does not exist » sur la v1 pendant la mise à jour',
    cause: 'Une migration destructive a renommé ou supprimé une colonne alors que des instances v1 servaient encore des requêtes.',
    action: 'Appliquez toujours la méthode Expand-and-Contract (migrations rétrocompatibles en deux temps).'
  },
  {
    symptome: 'Faut-il faire un Rollback ou un Hotfix en cas d’incident actif ?',
    cause: 'Un bug critique touche déjà les utilisateurs en production.',
    action: 'Règle DevOps : faites d’abord un Rollback immédiat pour rétablir le service en quelques secondes, puis prenez le temps de coder, tester et redéployer le correctif (Hotfix) sereinement.'
  }
];

