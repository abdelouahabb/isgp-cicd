// Cours théoriques complets en français (langage simple et analogies concrètes) pour les 5 jours du Bootcamp CI/CD

export const GIT_THEORY_CHAPTERS_FR = [
  {
    id: 'ch1',
    title: "1. C'est quoi Git ? (Et pourquoi on ne peut plus s'en passer)",
    paragraphs: [
      "Imaginez que vous rédigiez un dossier important ou une application à plusieurs sans outil dédié. Au bout de trois jours, votre ordinateur déborde de fichiers nommés projet_v1.zip, projet_modifs_sarah.zip, projet_FINAL.zip et projet_VRAIMENT_FINAL_mardi_soir.zip. Puis survient l'inévitable : deux personnes modifient le même fichier en même temps, l'une écrase le travail de l'autre, plus rien ne marche, et impossible de savoir quelle ligne a causé la panne.",
      "Git résout ce problème à la racine. Créé en 2005 par Linus Torvalds (le créateur de Linux), Git est une machine à remonter le temps pour votre code, comparable aux points de sauvegarde d'un jeu vidéo. À chaque étape clé, vous prenez une photo instantanée complète du projet appelée un « commit ». Chaque photo reçoit une empreinte unique (un code court comme a4f92c1, appelé hash SHA) et enregistre qui a fait le changement, quand, et pourquoi.",
      "Mieux encore, Git est dit « distribué » : chaque développeur possède l'intégralité de l'historique sur son propre ordinateur. Vous pouvez coder dans le train sans Internet, tester une idée risquée à part, et revenir en arrière en une seconde si l'idée était mauvaise."
    ],
    callout: {
      title: 'Ne confondez pas Git et GitHub / GitLab !',
      body: "Git est le logiciel gratuit installé sur votre machine (la commande git dans le terminal). GitHub, GitLab ou Bitbucket sont des sites web qui hébergent vos dépôts Git en ligne pour partager le code avec l'équipe et déclencher les robots d'automatisation CI/CD. En bref : Git est à GitHub ce que la photo numérique est à Instagram."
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
  RM["4. Dépôt distant\n(origin : GitHub/GitLab)"]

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
        explication: "C'est la copie hébergée sur le serveur commun (GitHub, GitLab). git push expédie vos nouveaux cartons scellés vers l'équipe ; git fetch et git pull récupèrent ceux de vos collègues.",
        commandes: 'git remote -v, git fetch origin, git pull, git push'
      }
    ]
  },
  {
    id: 'ch3',
    title: '3. Branches, Pull Requests (PR) et travail en équipe DevOps',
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
    title: '4. Fusionner son travail : git merge vs git rebase (et la Règle d’Or)',
    paragraphs: [
      "Pendant que vous travailliez sur votre branche pendant deux jours, vos collègues ont peut-être fait avancer main. Comment réunir les deux pistes ? Il existe deux écoles :"
    ],
    comparisonTable: [
      {
        methode: 'git merge (La fusion classique)',
        principe: "Git relie les deux branches en créant un nouveau « commit de fusion » à deux parents. Toute l'histoire réelle est conservée intacte.",
        quand: 'Le choix le plus sûr et le plus simple pour les débutants, et pour fusionner une branche terminée dans main.'
      },
      {
        methode: 'git rebase (Réaligner en ligne droite)',
        principe: "Git soulève vos commits personnels et les repose proprement tout au bout de la dernière version de main, donnant un historique parfaitement linéaire sans embranchements.",
        quand: "Uniquement sur votre branche personnelle avant partage. RÈGLE D'OR : ne faites jamais git rebase sur une branche partagée comme main (car cela change les numéros SHA et sème la pagaille chez les collègues)."
      },
      {
        methode: 'Squash & Merge (Sur GitHub / GitLab)',
        principe: 'Écrase vos 12 petits commits de brouillon (« essai 1 », « oups faute », « ça marche ») en un seul commit propre au moment d’accepter la Pull Request.',
        quand: 'Très populaire en entreprise pour garder un historique de main ultra-propre.'
      }
    ]
  },
  {
    id: 'ch5',
    title: '5. Fichier .gitignore, HEAD détaché, Commits conventionnels et Tags',
    paragraphs: [
      "Quatre notions pratiques reviennent tous les jours dès votre première semaine en entreprise :"
    ],
    subTopics: [
      {
        subtitle: 'Le fichier .gitignore (et le piège du fichier .env déjà commité !)',
        text: "On ne met jamais dans Git les mots de passe (.env), les dossiers géants téléchargés automatiquement (node_modules/) ni les fichiers temporaires (*.log). On liste leurs noms dans un fichier .gitignore. ATTENTION AU PIÈGE N°1 : si vous avez déjà commité .env par erreur avant de créer .gitignore, Git continuera quand même à le suivre ! Pour dire à Git « oublie ce fichier du dépôt mais laisse-le sur mon disque dur », il faut exécuter : git rm --cached .env puis faire un commit. (Vous pouvez pratiquer ce piège exact en 1 clic dans le laboratoire !)"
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
  }
];

export const GIT_COMMAND_GROUPS_FR = [
  {
    category: '1. Créer ou récupérer un dépôt & configurer son identité',
    commands: [
      { cmd: 'git init -b main', description: 'Transforme le dossier actuel en nouveau dépôt Git avec une branche principale nommée main.', example: 'git status' },
      { cmd: 'git clone <url>', description: "Télécharge sur votre machine une copie complète d'un dépôt distant (avec tout son historique).", example: 'git remote -v' },
      { cmd: 'git config user.name "Votre Nom"', description: 'Définit votre nom tel qu’il apparaîtra sur chacune de vos sauvegardes (commits).', example: 'git config --list --local' }
    ]
  },
  {
    category: "2. Observer ce qui a changé et lire l'historique",
    commands: [
      { cmd: 'git status', description: 'La commande boussole (à taper tout le temps !) : indique la branche actuelle, les fichiers modifiés, préparés ou en conflit.', example: 'git status' },
      { cmd: 'git diff', description: 'Affiche ligne par ligne (- en rouge supprimé, + en vert ajouté) ce que vous avez modifié mais pas encore mis dans le carton.', example: 'git diff' },
      { cmd: 'git diff --staged', description: 'Montre exactement ce qui se trouve dans le carton (Zone de préparation) prêt à être commité.', example: 'git diff --staged' },
      { cmd: 'git log --oneline --graph --decorate --all', description: "Dessine l'arbre généalogique complet des commits et de toutes les branches en une ligne par sauvegarde.", example: 'git log --oneline --graph --decorate --all' },
      { cmd: 'git show HEAD', description: 'Ouvre le dernier commit et affiche qui l’a fait, quand, et quelles lignes exactes ont changé.', example: 'git show HEAD' }
    ]
  },
  {
    category: '3. Préparer le carton et enregistrer des sauvegardes (Commits)',
    commands: [
      { cmd: 'git add <fichier>', description: 'Place un fichier précis (nouveau, modifié ou dont le conflit vient d’être résolu) dans la Zone de préparation.', example: 'git add src/config.js' },
      { cmd: 'git add .', description: 'Place d’un seul coup toutes les modifications du dossier dans la Zone de préparation.', example: 'git add .' },
      { cmd: 'git commit -m "feat: message clair"', description: 'Scelle le carton préparé dans votre historique local avec un message expliquant la modification.', example: 'git commit -m "feat: ajustement de la configuration"' },
      { cmd: 'git tag v0.2.0', description: 'Pose une étiquette de version officielle (ex: v0.2.0) sur le commit actuel.', example: 'git tag -l' }
    ]
  },
  {
    category: '4. Manipuler les branches et fusionner',
    commands: [
      { cmd: 'git branch -a', description: 'Liste toutes les branches locales ainsi que les branches connues sur le serveur distant.', example: 'git branch -a' },
      { cmd: 'git switch -c <nom-branche>', description: 'Crée une nouvelle piste de travail isolée et bascule immédiatement dessus.', example: 'git switch -c feature/panier' },
      { cmd: 'git switch main', description: 'Revient sur la branche principale main.', example: 'git switch main' },
      { cmd: 'git merge <nom-branche>', description: 'Intègre le travail de <nom-branche> à l’intérieur de la branche sur laquelle vous vous trouvez.', example: 'git merge feature/panier' },
      { cmd: 'git merge --abort', description: 'Bouton d’annulation d’urgence : stoppe une fusion en conflit et remet tout exactement comme avant.', example: 'git merge --abort' },
      { cmd: 'git branch -d <nom-branche>', description: 'Supprime proprement une branche une fois que son travail a bien été fusionné.', example: 'git branch -a' }
    ]
  },
  {
    category: "5. Synchroniser avec le serveur d'équipe (Remote origin)",
    commands: [
      { cmd: 'git remote -v', description: "Affiche l'adresse du serveur distant (appelé origin) relié à votre dépôt.", example: 'git remote -v' },
      { cmd: 'git fetch origin', description: 'Vérifie et télécharge les nouveautés du serveur SANS toucher à vos fichiers de travail actuels (100 % sans risque).', example: 'git fetch origin' },
      { cmd: 'git pull origin main', description: 'Télécharge les nouveaux commits des collègues sur main et les fusionne immédiatement dans votre branche.', example: 'git pull origin main' },
      { cmd: 'git push -u origin <branche>', description: 'Envoie vos commits locaux vers le serveur partagé pour l’équipe et les pipelines CI/CD.', example: 'git push -u origin main' }
    ]
  },
  {
    category: '6. Mettre de côté (Stash), annuler et réparer ses erreurs',
    commands: [
      { cmd: 'git restore <fichier>', description: 'Jette vos modifications brouillon non préparées et remet le fichier propre tel qu’au dernier commit.', example: 'git status -s' },
      { cmd: 'git restore --staged <fichier>', description: 'Sort un fichier de la Zone de préparation (annule git add) tout en gardant votre code écrit.', example: 'git status -s' },
      { cmd: 'git rm --cached <fichier>', description: 'Arrête de suivre dans Git un fichier commité par erreur (ex: .env) SANS le supprimer de votre ordinateur.', example: 'git status -s' },
      { cmd: 'git stash push -m "en cours"', description: 'Range vos modifications inachevées dans un tiroir temporaire pour libérer votre établi proprement.', example: 'git stash list' },
      { cmd: 'git stash pop', description: 'Ressort et réapplique le travail rangé dans le tiroir temporaire.', example: 'git stash list' },
      { cmd: 'git revert HEAD --no-edit', description: 'Annule proprement le dernier commit en créant un nouveau commit inverse (méthode sûre sur main).', example: 'git log --oneline -n 5' },
      { cmd: 'git reflog', description: 'Ouvre le journal secret de tous vos déplacements locaux : permet de retrouver un commit qu’on croyait perdu !', example: 'git reflog -n 10' }
    ]
  }
];

export const GIT_CONFLICT_COURSE_FR = {
  introTitle: "Comprendre les Conflits Git sans stress : ce n'est PAS une erreur !",
  introParagraphs: [
    "Quand le terminal affiche « CONFLICT (content): Merge conflict in src/config.js », le premier réflexe d'un débutant est de croire qu'il a tout cassé. Rassurez-vous : rien n'est cassé, et aucun travail n'est perdu.",
    "Dans 95 % des cas, même si deux développeurs modifient le même fichier (l'un en haut à la ligne 5, l'autre en bas à la ligne 60), Git est assez intelligent pour combiner les deux changements automatiquement.",
    "Le conflit survient uniquement dans un cas précis : deux branches ont modifié exactement LA MÊME LIGNE différemment depuis qu'elles se sont séparées. Par exemple, sur main le délai maximum a été réglé à 2500 ms, tandis que sur la branche feature/regional-tax un collègue l'a réglé à 8000 ms. Git refuse de choisir au hasard à votre place : il met la fusion en pause et vous demande de décider humainement."
  ],
  markerExample: `<<<<<<< HEAD
export const REQUEST_TIMEOUT_MS = 2500;
export const DEFAULT_TAX_RATE = 0.09;
=======
export const REQUEST_TIMEOUT_MS = 8000;
export const DEFAULT_TAX_RATE = 0.12;
>>>>>>> feature/regional-tax`,
  markerLegend: [
    {
      marker: '<<<<<<< HEAD',
      meaning: 'Début de VOTRE version actuelle (celle présente sur la branche où vous étiez quand vous avez lancé git merge, ici main).'
    },
    {
      marker: '=======',
      meaning: 'La ligne de séparation au milieu : au-dessus se trouve votre version, en dessous se trouve la version entrante.'
    },
    {
      marker: '>>>>>>> feature/regional-tax',
      meaning: "Fin de la version ENTRANTE (celle qui provient de l'autre branche que vous cherchez à fusionner)."
    }
  ],
  steps: [
    "Repérer les fichiers concernés : tapez git status. Tout fichier marqué « both modified » (ou UU en affichage court) contient un conflit à trancher.",
    "Ouvrir le fichier dans l'éditeur de code et discuter au besoin avec son collègue : faut-il garder 2500, garder 8000, ou mettre une nouvelle valeur convenue ensemble comme 5000 ?",
    "Nettoyer complètement les balises Git : supprimez les lignes <<<<<<< HEAD, ======= et >>>>>>> feature/... pour qu'il ne reste que du code JavaScript valide.",
    "Enregistrer le fichier puis taper git add src/config.js : dans Git, faire git add sur un fichier en conflit veut dire « J'ai résolu ce fichier, il est prêt ! ».",
    "Terminer la fusion avec git commit -m \"fix: résolution du conflit de configuration\" (ou si vous préférez tout annuler avant le commit : git merge --abort)."
  ],
  rescueMatrix: [
    {
      panic: "J'ai modifié un fichier dans mon éditeur, c'est n'importe quoi, je veux revenir au propre.",
      fix: 'git restore src/config.js',
      note: 'Annule vos modifications non préparées sur ce fichier.'
    },
    {
      panic: "J'ai fait git add trop vite sur un fichier que je ne voulais pas commiter.",
      fix: 'git restore --staged src/config.js',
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
      fix: 'git stash   (puis plus tard : git stash pop)',
      note: 'Met votre brouillon dans un tiroir temporaire le temps de changer de branche.'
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
  ]
};

export const CI_THEORY_CHAPTERS_FR = [
  {
    id: 'ci-ch1',
    title: "1. C'est quoi l'Intégration Continue (CI) ? (La fin du « ça marche sur mon PC »)",
    paragraphs: [
      "Imaginez une usine automobile où 5 équipes fabriquent chacune une pièce dans leur atelier fermé pendant deux mois (moteur, freins, direction, phares, électronique). La veille du salon de l'auto, on essaie d'assembler la voiture pour la première fois : rien ne s'emboîte, les câbles sont trop courts, les freins bloquent le moteur. En informatique, on appelle ce cauchemar « l'enfer de l'intégration ».",
      "L'Intégration Continue (CI) applique exactement l'inverse : dès qu'un développeur propose un petit changement sur Git, un robot démarre automatiquement dans une machine vierge et neutre (le Runner CI). Il télécharge le code, vérifie la qualité d'écriture, lance toute la batterie de tests et rend un verdict indiscutable en quelques secondes : VERT (fusion autorisée) ou ROUGE (fusion bloquée).",
      "Grâce à ce banc d'essai neutre, l'excuse « pourtant ça marchait sur mon ordinateur ! » disparaît : si un fichier manque ou qu'un réglage local était oublié, le Runner CI le détecte immédiatement."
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
  },
  {
    id: 'ci-ch2',
    title: '2. La Pyramide des Tests expliquée simplement',
    paragraphs: [
      "Tous les tests ne se ressemblent pas : certains tournent en 1 milliseconde, d'autres prennent 30 secondes. En ingénierie DevOps, on équilibre ses tests selon la « Pyramide des Tests » : beaucoup de petits tests rapides à la base, quelques tests d'assemblage au milieu, et très peu de tests lourds au sommet."
    ],
    mermaidDiagram: `flowchart TB
  E2E["Sommet (~10%) : Tests End-to-End (E2E)\nNavigateur complet · Lents"]
  INT["Milieu (~20%) : Tests d'Intégration\nAPI HTTP + Logique métier (~100 ms)"]
  UNIT["Base (~70%) : Tests Unitaires\nFonctions pures isolées (< 5 ms)"]

  E2E --- INT
  INT --- UNIT`,
    mermaidCaption: 'Pyramide des Tests : une base large de tests unitaires rapides complétée par des tests d’intégration API.',
    pyramidTable: [
      {
        niveau: '1. Tests Unitaires (Base)',
        vitesse: 'Ultra-rapides (< 5 ms)',
        role: 'Testent une seule fonction isolée (ex: calculateOrderSummary) avec des cas normaux et des cas pièges (panier vide, prix négatif).',
        fichier: 'tests/orderPricing.test.js'
      },
      {
        niveau: "2. Tests d'Intégration (Milieu)",
        vitesse: 'Rapides (~50-200 ms)',
        role: "Vérifient l'assemblage réel entre plusieurs composants : ici, démarrer notre vrai serveur HTTP et appeler POST /api/quote et GET /healthz.",
        fichier: 'tests/api.integration.test.js'
      },
      {
        niveau: '3. Tests End-to-End / E2E (Sommet)',
        vitesse: 'Plus lents (secondes)',
        role: "Pilotent un vrai navigateur complet du clic « Ajouter au panier » jusqu'à la confirmation de paiement.",
        fichier: '(Utilisés en pré-production / Jour 5)'
      }
    ]
  },
  {
    id: 'ci-ch3',
    title: '3. Linter, Couverture de Code et Codes de sortie UNIX (exit 0 vs exit 1)',
    paragraphs: [
      "Comment le serveur CI sait-il si une étape a réussi ou échoué ? Il ne lit pas le français dans vos logs : il regarde uniquement le « code de sortie » (exit code) renvoyé par le programme à la fin de son exécution. Par convention universelle sous Linux/UNIX : 0 signifie SUCCÈS, tout autre nombre (1, 2, 127...) signifie ÉCHEC et déclenche l'arrêt immédiat (Fail-Fast)."
    ],
    subTopics: [
      {
        subtitle: "L'Analyse Statique (Linter) — le correcteur orthographique du code",
        text: "Le Linter relit votre code SANS même l'exécuter. Il vérifie la syntaxe (node --check) et bloque les mauvaises pratiques dangereuses comme un point d'arrêt oublié (debugger;), un appel eval() faillible ou l'ancien mot-clé var."
      },
      {
        subtitle: 'La Couverture de Code (Code Coverage) — et son piège classique !',
        text: "La couverture indique quel pourcentage de vos lignes et conditions (if / else) ont effectivement été traversées pendant l'exécution des tests (notre portail exige >= 80 %). ATTENTION AU PIÈGE : 100 % de couverture ne garantit pas 0 bug si vos tests oublient de vérifier le résultat calculé ! La couverture sert surtout à repérer les morceaux de code que personne n'a jamais testés."
      }
    ]
  },
  {
    id: 'ci-ch4',
    title: '4. Comment écrire un test propre : la règle des 3 A (Arrange, Act, Assert)',
    paragraphs: [
      "Un bon test automatisé se lit comme une petite histoire en 3 temps, appelée le modèle AAA :"
    ],
    codeExample: `def test_promo_devops20_and_free_shipping():
    # 1. ARRANGE (Préparer les données d'entrée)
    items = [{"name": "Livre Cloud", "price": 50, "quantity": 3}]

    # 2. ACT (Exécuter exactement la fonction à tester)
    result = calculate_order_summary(items, promo_code="devops20", tax_rate=0.08)

    # 3. ASSERT (Vérifier que le résultat réel correspond au résultat attendu)
    assert result["discounted_subtotal"] == 120.0
    assert result["shipping"] == 0.0
    assert result["total"] == 129.6`
  }
];

export const CI_DIAGNOSTIC_MATRIX_FR = [
  {
    symptome: 'LINT ÉCHOUÉ (Étape 1 rouge, étapes 2-4 ignorées)',
    cause: 'Faute de syntaxe JavaScript ou instruction interdite (debugger, eval, var) détectée avant les tests.',
    action: "Ouvrez le fichier et la ligne indiqués par le linter, corrigez l'instruction et relancez."
  },
  {
    symptome: 'AssertionError : Expected 0 to strictly equal 12 (Étape 2 rouge)',
    cause: 'Régression métier ! Une formule de calcul (ex: seuil de port gratuit ou TVA) ne respecte plus le contrat.',
    action: 'Comparez la valeur attendue (Expected) vs obtenue (Actual) et corrigez src/orderPricing.js.'
  },
  {
    symptome: "Unitaires VERTS, mais Test d'Intégration ROUGE (HTTP 500 au lieu de 200)",
    cause: 'La fonction de calcul est juste, mais la plomberie HTTP (route, statut ou format JSON dans apiServer.js) est cassée.',
    action: "Inspectez src/apiServer.js : c'est la preuve concrète qu'il faut combiner tests unitaires ET intégration !"
  },
  {
    symptome: 'SEUIL NON ATTEINT : Couverture lignes < 80% (Étape 4 rouge)',
    cause: 'De nouvelles branches if/else ont été ajoutées sans écrire les tests correspondants.',
    action: 'Ajoutez un test couvrant le nouveau cas dans tests/orderPricing.test.js ou tests/api.integration.test.js.'
  },
  {
    symptome: 'Test « Flaky » (passe parfois au vert, échoue parfois au rouge sans rien changer)',
    cause: "Le test dépend d'une donnée imprévisible : l'heure actuelle (Date.now()), Math.random() ou une API externe.",
    action: 'Rendez le test déterministe en passant des valeurs fixes en paramètres (comme notre taxRate).'
  }
];

export const DAY3_THEORY_CHAPTERS_FR = [
  {
    id: 'd3-ch1',
    title: '1. Le principe « Build Once, Deploy Anywhere » (Construire une fois, déployer partout)',
    paragraphs: [
      "Maintenant que votre code est proprement versionné (Jour 1) et validé par des tests automatisés (Jour 2), une question cruciale se pose : comment transporter cette application jusqu'aux serveurs de pré-production puis de production sans mauvaise surprise ?",
      "L'erreur classique consiste à copier les fichiers source bruts sur chaque serveur puis à relancer npm install sur place. Si un serveur a une version différente de Node.js, si une librairie a changé entre-temps ou si un transfert réseau échoue à moitié, la production tombe en panne.",
      "En DevOps, on fabrique un seul paquet scellé, numéroté et immuable appelé un Artefact (une archive .tar.gz signée ou une Image de Conteneur Docker). Ce paquet exact traverse tous les environnements sans jamais être reconstruit : seules les variables d'environnement (URL de base de données, port, clés API) changent selon qu'il tourne en test ou en production."
    ],
    mermaidDiagram: `flowchart LR
  SRC["Code validé (CI Verte)"] --> AUDIT["1. Audit Sécurité\nDockerfile (6 règles)"]
  AUDIT --> PKG["2. Build Artefact Immuable\npulse-order-api-1.0.0.tar.gz"]
  PKG --> SHA["3. Scellé SHA-256\n+ SBOM (sbom.json)"]
  SHA --> STG["Pré-production\n(ENV=staging)"]
  SHA --> PRD["Production\n(ENV=production)"]`,
    mermaidCaption: 'Principe Build Once, Deploy Anywhere : les mêmes octets vérifiés sont déployés partout.'
  },
  {
    id: 'd3-ch2',
    title: '2. Conteneurs Docker, Images, Dockerfile et Cache par Couches',
    paragraphs: [
      "Avant les années 1950, charger un cargo prenait une semaine car les sacs de blé, les caisses en bois et les tonneaux avaient tous des tailles différentes. L'invention du conteneur maritime standardisé a révolutionné le commerce mondial : peu importe ce qu'il y a à l'intérieur, n'importe quel bateau, train ou camion sait le transporter.",
      "Un Conteneur Docker applique exactement cette idée au logiciel : il enferme dans une boîte standardisée votre application + la version exacte de Node.js + ses dépendances système. Que vous lanciez ce conteneur sur votre ordinateur portable, sur un serveur Linux d'entreprise ou sur Google Cloud Run, il se comporte au millimètre près de la même façon."
    ],
    vocabTable: [
      {
        terme: 'Dockerfile',
        analogie: 'La recette de cuisine écrite',
        role: "Fichier texte versionné dans Git listant étape par étape comment assembler l'image (FROM, COPY, USER, HEALTHCHECK, CMD)."
      },
      {
        terme: 'Image Docker',
        analogie: 'Le moule figé / l’instantané en lecture seule',
        role: "Paquet immuable généré à partir du Dockerfile (ex: pulse-order-api:1.0.0). Ne change jamais une fois créé."
      },
      {
        terme: 'Conteneur',
        analogie: 'Le plat en train de tourner en mémoire',
        role: "Une instance vivante d'une Image. On peut lancer 1, 10 ou 100 conteneurs identiques à partir d'une seule Image."
      },
      {
        terme: 'Registry',
        analogie: 'La bibliothèque centrale (Docker Hub, Artifact Registry)',
        role: 'Serveur sécurisé où la CI pousse les Images construites et où la production vient les télécharger.'
      }
    ],
    mermaidDiagram: `flowchart TB
  L1["Couche 1 (En cache) : FROM python:3.12.8-slim\nSystème léger + Python 3.12 figé"]
  L2["Couche 2 (En cache) : COPY requirements.txt + pip install\nDépendances Tornado en cache"]
  L3["Couche 3 (Reconstruite en 1s) : COPY src/ ./src/ + USER appuser\nVotre code applicatif isolé"]
  L4["Couche 4 : HEALTHCHECK + CMD [python, -m, src.app]\nSonde santé et démarrage propre"]

  L1 --> L2 --> L3 --> L4`,
    mermaidCaption: 'Empilement en couches Docker : on place ce qui change rarement en haut (en cache) et le code en bas.'
  },
  {
    id: 'd3-ch3',
    title: '3. Les 6 Règles d’Or d’un Dockerfile de Production',
    paragraphs: [
      "Un Dockerfile mal écrit peut transformer une petite faille applicative en prise de contrôle totale du serveur ou faire fuiter vos mots de passe dans le Registry. Notre auditeur automatisé (scripts/audit-dockerfile.js) vérifie ces 6 règles réelles :"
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
        bonnePratique: 'adduser -S appuser puis USER appuser'
      },
      {
        regle: '3. Sonde de santé (HEALTHCHECK)',
        risque: "Si l'application gèle sans planter, Docker ou l'orchestrateur continue de lui envoyer des utilisateurs.",
        bonnePratique: 'HEALTHCHECK CMD wget -qO- .../healthz || exit 1'
      },
      {
        regle: '4. CMD au format tableau JSON',
        risque: 'Écrire CMD python -m src.app passe par un shell intermédiaire qui avale le signal d’arrêt propre SIGTERM.',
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
        bonnePratique: 'Injecter les secrets uniquement au démarrage (runtime)'
      }
    ]
  },
  {
    id: 'd3-ch4',
    title: '4. Empreinte Cryptographique SHA-256 & SBOM (Sécurité de la Chaîne Logistique)',
    paragraphs: [
      "Comment prouver qu'une archive téléchargée sur un serveur de production est bien exactement celle construite par votre pipeline CI 5 minutes plus tôt, sans aucune altération ni virus injecté en route ?",
      "• L'Empreinte SHA-256 (sha256sums.txt) : C'est une signature mathématique de 64 caractères calculée sur tous les octets du fichier. Si un seul bit (même un espace ou un retour à la ligne !) change dans l'archive .tar.gz, l'empreinte change totalement et la commande sha256sum -c bloque le déploiement.",
      "• Le SBOM (Software Bill of Materials — sbom.json) : Voyez-le comme la liste des ingrédients sur un paquet alimentaire. Il recense automatiquement la version exacte de Node.js et chaque librairie embarquée (express, yaml, etc.). Si une faille de sécurité publique (CVE) est annoncée demain sur une dépendance, votre équipe sait en 2 secondes quels services mettre à jour."
    ]
  }
];

export const DAY3_DIAGNOSTIC_MATRIX_FR = [
  {
    symptome: 'ÉCHEC : Image de base avec version figée (FROM node:latest)',
    cause: 'Le tag :latest est un tag flottant non reproductible interdit en production.',
    action: 'Remplacez :latest par une version précise et légère, ex : FROM node:22.14.0-alpine.'
  },
  {
    symptome: 'ÉCHEC : Abandon des droits root via USER dédié',
    cause: 'Aucune instruction USER non-root détectée avant CMD.',
    action: 'Décommentez ou ajoutez USER appuser avant CMD dans Dockerfile.'
  },
  {
    symptome: 'ÉCHEC : Aucun secret en clair dans ENV ou ARG',
    cause: 'Une variable contenant PASSWORD, SECRET, TOKEN ou API_KEY est écrite en dur dans le Dockerfile.',
    action: 'Supprimez la ligne ENV secrète du Dockerfile et passez-la via le gestionnaire de secrets au démarrage.'
  },
  {
    symptome: 'pulse-order-api-1.0.0.tar.gz: FAILED (sha256sum -c)',
    cause: "L'archive a été modifiée ou corrompue après la génération de sha256sums.txt.",
    action: 'Ne déployez jamais un artefact corrompu ! Reconstruisez proprement via "2. Construire l\'Artefact + SBOM".'
  }
];

export const DAY4_THEORY_CHAPTERS_FR = [
  {
    id: 'd4-ch1',
    title: '1. De l’artisanat à la chaîne de montage : « Pipeline as Code »',
    paragraphs: [
      "Aux Jours 1, 2 et 3, nous avons découvert trois disciplines clés : versionner son code avec Git, vérifier automatiquement la qualité avec la CI (Linter, tests, couverture) et fabriquer un artefact/conteneur sécurisé.",
      "Mais si un développeur doit penser à lancer ces 5 commandes à la main dans le bon ordre avant chaque livraison, tôt ou tard — un vendredi soir pressé — une étape sera oubliée. Un Pipeline CI/CD joue le rôle du chef d'orchestre automatique : dès qu'un commit arrive dans Git, la chaîne de montage démarre toute seule, exécute chaque étape dans l'ordre exact et garantit qu'aucun humain ne peut sauter un contrôle.",
      "La recette complète de ce pipeline est écrite dans un fichier texte au format YAML (par exemple .github/workflows/ci-pipeline.yml ou .gitlab-ci.yml) rangé dans Git aux côtés du code : c'est le principe « Pipeline as Code »."
    ],
    mermaidDiagram: `flowchart LR
  EVT["Événement Git\n(push / Pull Request)"] --> J1["Job 1a : Linter\n& Secrets"]
  EVT --> J1B["Job 1b : Audit\nDockerfile"]
  J1 -->|"needs (exit 0)"| J2["Job 2 : Tests Unitaires\n& Intégration"]
  J1B -->|"needs (exit 0)"| J2
  J2 -->|"needs (exit 0)"| J3["Job 3 : Build Artefact\n& Push Registry"]`,
    mermaidCaption: 'Graphe de dépendances (DAG) : les contrôles rapides tournent en parallèle, puis le build attend que tout soit vert.'
  },
  {
    id: 'd4-ch2',
    title: '2. Comprendre la syntaxe YAML en 3 minutes (Zéro prérequis)',
    paragraphs: [
      "Beaucoup de débutants bloquent le Jour 4 non pas sur la logique DevOps, mais sur une simple erreur d'espace dans un fichier YAML ! YAML signifie « Yet Another Markup Language » : c'est un format de configuration conçu pour être lu facilement par des humains. Retenez seulement ces 4 règles :"
    ],
    subTopics: [
      {
        subtitle: 'Règle 1 : Indentation stricte par 2 espaces (JAMAIS de touche Tab !)',
        text: "En YAML, c'est le décalage vers la droite (2 espaces par niveau) qui indique ce qui appartient à quoi. Une seule tabulation cachée fait rejeter tout le fichier par le parseur."
      },
      {
        subtitle: 'Règle 2 : Les paires « clé: valeur » (toujours un espace après les deux-points)',
        text: "Écrivez node-version: '22' et jamais node-version:'22'. Les commentaires commencent par le symbole #."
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
    id: 'd4-ch3',
    title: '3. Anatomie d’un Pipeline & Runners (Cloud vs Auto-Hébergé sur VM Ubuntu)',
    paragraphs: [
      "Un pipeline ne tourne pas par magie dans le vide : il s'exécute sur une vraie machine Linux appelée un Runner. Il existe deux façons de fournir cette machine :",
      "• Le Runner Cloud (ex : runs-on: ubuntu-latest sur GitHub) : GitHub ou GitLab démarre pour vous une VM Ubuntu neuve dans le cloud, exécute vos commandes, puis la détruit immédiatement. Aucune maintenance, mais temps gratuit limité par mois et pas d'accès direct à votre réseau local d'entreprise.",
      "• Le Runner Auto-Hébergé (Self-Hosted Runner — ex : installé sur votre propre VM Ubuntu VMware Workstation) : Vous installez un petit agent sur votre VM Ubuntu. Cet agent contacte GitHub/GitLab en HTTPS sortant (port 443) pour demander « Y a-t-il un job pour moi ? » — nul besoin d'ouvrir de port entrant dangereux sur votre pare-feu !"
    ],
    mermaidDiagram: `flowchart LR
  DEV["Développeur\n(git push)"] --> GIT["GitHub / GitLab\n(Dépôt & File d'attente)"]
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
        role: 'Les artefacts transmettent un fichier construit (.tar.gz, rapport) d’un job à l’autre ; le cache évite de retélécharger node_modules.'
      },
      {
        terme: 'Secrets (${{ secrets.TOKEN }})',
        analogie: 'Le coffre-fort chiffré',
        role: 'Stocke mots de passe, clés SSH et tokens hors de Git, injectés en mémoire uniquement pendant l’exécution.'
      }
    ]
  },
  {
    id: 'd4-ch4',
    title: '4. Parallélisme, Matrices (matrix), Conditions (if:) & Équivalent GitLab CI',
    paragraphs: [
      "Pour passer d'un pipeline basique à un pipeline d'entreprise rapide et sûr, trois mécanismes sont essentiels :",
      "• Parallélisme : Deux jobs qui n'ont pas de lien needs: entre eux démarrent exactement en même temps. Si le Linter prend 30s et l'audit Docker prend 30s, les lancer en parallèle divise l'attente par deux.",
      "• Matrice (strategy.matrix) : Permet de tester automatiquement votre application sur Node 20 ET Node 22 sans copier-coller votre fichier YAML.",
      "• Conditions (if: / rules:) : On veut que les tests tournent sur TOUTES les Pull Requests, mais on veut interdire le déploiement depuis une PR ! Grâce à if: github.ref == 'refs/heads/main', seule la branche principale déclenche le packaging final."
    ],
    codeLabel: 'Exemple A — GitHub Actions (.github/workflows/ci-pipeline.yml)',
    codeExample: `name: PulseOrder Tornado CI/CD Pipeline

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
    env:
      REGISTRY_TOKEN: \${{ secrets.REGISTRY_TOKEN }}
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t pulse-order-tornado:1.0.0 .`,
    secondaryCodeLabel: 'Exemple B — Exact équivalent sur GitLab CI (.gitlab-ci.yml)',
    secondaryCodeExample: `stages:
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
    - docker build -t pulse-order-tornado:1.0.0 .`
  },
  {
    id: 'd4-ch5',
    title: '5. GitHub Actions vs GitLab CI vs Jenkins & Sécurité de la Chaîne CI',
    paragraphs: [
      "Comme vous venez de le voir dans les deux exemples ci-dessus, une fois les concepts compris, passer de GitHub Actions à GitLab CI ou Jenkins ne demande que quelques minutes d'adaptation :"
    ],
    comparisonTable: [
      {
        methode: 'GitHub Actions',
        principe: 'Fichiers YAML dans .github/workflows/. Immense marketplace d’actions prêtes à l’emploi.',
        quand: 'Idéal si votre code est hébergé sur GitHub (startups, open-source, cloud moderne).'
      },
      {
        methode: 'GitLab CI/CD',
        principe: 'Un fichier .gitlab-ci.yml unique à la racine, nativement couplé au Container Registry GitLab et aux environnements.',
        quand: 'Très répandu dans les entreprises européennes et les plateformes auto-hébergées.'
      },
      {
        methode: 'Jenkins',
        principe: 'Serveur open-source auto-hébergé piloté par un Jenkinsfile (Groovy) et des centaines de plugins.',
        quand: 'Très présent dans les grandes banques, télécoms et infrastructures historiques sur site.'
      }
    ],
    subTopics: [
      {
        subtitle: 'Sécurité #1 : Toujours épingler les actions externes (@v4 ou hash SHA complet)',
        text: "N'utilisez jamais uses: actions/checkout@main. Si le dépôt externe change demain ou est compromis, votre pipeline exécutera du code inconnu sans prévenir."
      },
      {
        subtitle: 'Sécurité #2 : Appliquer le moindre privilège (permissions: contents: read)',
        text: "Un job de tests n'a besoin que de lire le code ; ne lui donnez jamais les droits d'écriture ou de déploiement en production."
      },
      {
        subtitle: 'Sécurité #3 : Ne jamais imprimer un secret dans la console',
        text: "Évitez tout echo $DEPLOY_TOKEN ou printenv dans un script CI : les logs de pipeline sont souvent lisibles par toute l'équipe."
      }
    ]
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
    title: '1. Livraison Continue vs Déploiement Continu & Les 3 Environnements',
    paragraphs: [
      "Arrivé au Jour 5, le code est testé et empaqueté automatiquement. Il reste l'étape la plus sensible : mettre l'application entre les mains des vrais utilisateurs sans jamais provoquer de panne visible.",
      "Le sigle « CD » regroupe deux pratiques complémentaires : en Continuous Delivery (Livraison Continue), chaque version verte est prête à être livrée à tout moment mais un humain clique sur le bouton final de mise en production ; en Continuous Deployment (Déploiement Continu), même ce clic disparaît et chaque changement validé part automatiquement en production.",
      "Pour sécuriser ce voyage, les équipes séparent toujours 3 environnements : Développement (la VM Ubuntu locale du développeur), Pré-production / Staging (le sosie exact de la production pour tester en conditions réelles) et Production (les vrais clients)."
    ]
  },
  {
    id: 'd5-ch2',
    title: '2. Architecture Réelle d’un Serveur Ubuntu de Production (Nginx + TLS + systemd/Docker)',
    paragraphs: [
      "Comment une vraie application web tourne-t-elle sur un serveur Ubuntu en production ? On n'expose presque jamais Node.js (ou Python/Java) directement sur le port 80/443 d'Internet. On place toujours un Reverse Proxy (comme Nginx) devant l'application :",
      "• Nginx (ports 80 / 443) : C'est l'hôtesse d'accueil sécurisée. Elle chiffre la connexion HTTPS (certificat TLS Let's Encrypt), absorbe les attaques réseau, sert les fichiers statiques très vite, et redirige le trafic vers le port interne local de votre application (ex : 127.0.0.1:3001 pour le Slot Bleu ou 127.0.0.1:3002 pour le Slot Vert).",
      "• Gestionnaire de processus (systemd ou Docker --restart unless-stopped) : Si vous lancez simplement node server.js dans un terminal, l'application meurt dès que vous fermez le terminal ou si la VM redémarre ! systemd (ou Docker) garantit que le service démarre automatiquement avec Ubuntu et redémarre tout seul en cas de crash."
    ],
    mermaidDiagram: `flowchart LR
  CLIENT["Navigateur Client\n(HTTPS :443)"] --> NGINX["Nginx Reverse Proxy\n(TLS / Routage)"]
  NGINX -->|"Trafic Actif\n(127.0.0.1:3001)"| BLUE["Conteneur / Service Bleu\nv1.1.0 (systemd/Docker)"]
  NGINX -.->|"Bascule Blue/Green\n(127.0.0.1:3002)"| GREEN["Conteneur / Service Vert\nv2.0.0 (Candidate)"]
  BLUE --> DB[("Base de Données\n& Cache")]
  GREEN --> DB`,
    mermaidCaption: 'Architecture type sur VM Ubuntu : Nginx gère le HTTPS et aiguille le trafic entre les slots applicatifs.'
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
    mermaidCaption: 'Déploiement progressif (Blue/Green & Canary) protégé par des sondes de santé et un retour arrière automatique.'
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

export const OTHER_DAYS_THEORY_FR = {
  'day-02': {
    phaseFr: 'Intégration Continue (CI)',
    titleFr: 'Jour 2 : Intégration Continue — Pourquoi les robots vérifient chaque changement',
    subtitleFr: "Fini le célèbre « Pourtant ça marchait sur mon ordinateur ! » grâce au Linting et aux Tests Unitaires automatisés.",
    theorySections: [
      {
        heading: "1. C'est quoi l'Intégration Continue (CI), en langage simple ?",
        paragraphs: [
          "Autrefois, cinq développeurs codaient chacun dans leur coin pendant un mois, puis le vendredi soir précédant la livraison, on essayait d'assembler le tout. Résultat : rien ne s'emboîtait, un calcul cassait celui du voisin, et l'équipe passait le week-end à chercher les bugs. On appelait cela « l'enfer de l'intégration ».",
          "L'Intégration Continue (CI) est une habitude simple : chaque développeur fusionne son code très souvent (plusieurs fois par jour), mais à chaque fois qu'un bout de code est proposé, un robot démarre dans une salle blanche neutre et vérifie automatiquement que rien n'est cassé avant d'accepter le changement."
        ]
      },
      {
        heading: '2. Les deux gardes du corps du code : Linter + Tests Unitaires',
        paragraphs: [
          "Comment un robot peut-il savoir en 2 secondes si votre code est fiable ? Il fait passer deux contrôles complémentaires :",
          "• L'Analyse Statique (le « Linter ») : C'est comme le correcteur orthographique et grammatical de Word, mais pour le code. Sans même lancer l'application, il lit vos fichiers pour vérifier qu'il n'y a aucune faute de syntaxe, aucune fonction dangereuse (comme eval()), ni d'instruction d'arrêt oubliée (debugger).",
          "• Les Tests Unitaires : Ce sont de minuscules programmes qui vérifient vos règles métier mathématiques. Par exemple : « Si un client achète pour 150 € avec un code promo de -20 %, le total hors livraison DOIT valoir exactement 120 € et les frais de port DOIVENT tomber à 0 € ». Si demain quelqu'un modifie une formule par mégarde et que le total donne 132 €, le test passe immédiatement au ROUGE et bloque la fusion !"
        ]
      }
    ],
    exercisesFr: [
      "Cliquez sur « Lancer le Portail CI Complet (Jour 2) » à droite : observez l'étape 1 (Linter) puis l'étape 2 (Tests Unitaires) passer au vert.",
      "Ouvrez l'onglet Éditeur de Code sur src/orderPricing.js : remplacez FREE_SHIPPING_THRESHOLD = 100 par 500 (ou ajoutez le mot debugger; sur une ligne), cliquez sur Enregistrer, puis relancez le Portail CI pour voir le robot bloquer immédiatement la régression !",
      "Corrigez l'erreur (ou cliquez sur Réinitialiser à gauche) et relancez le Portail CI pour revenir au vert."
    ]
  },
  'day-03': {
    phaseFr: 'Build & Conteneurs',
    titleFr: 'Jour 3 : Construire une fois, livrer partout — Artefacts immuables & Conteneurs',
    subtitleFr: "Transformer du code vérifié en un paquet scellé (empreinte SHA-256) et sécuriser une recette Docker.",
    mermaidDiagram: `flowchart LR
  SRC["Code vérifié (CI)"] --> AUDIT["Audit Dockerfile\n(USER non-root, tag figé)"]
  AUDIT --> PKG["Build Artefact\npulse-order-api-1.0.0.tar.gz"]
  PKG --> SHA["Empreinte SHA-256\n+ build-manifest.json"]
  SHA --> STG["Pré-production"]
  SHA --> PRD["Production"]`,
    mermaidCaption: 'Principe Build Once, Deploy Anywhere : un seul paquet scellé et vérifié par SHA-256.',
    theorySections: [
      {
        heading: '1. Pourquoi on ne copie jamais ses fichiers en vrac sur le serveur ?',
        paragraphs: [
          "Un débutant se dit souvent : « Mes tests sont verts, je n'ai qu'à copier mes fichiers sur le serveur de production ! ». Mauvaise idée : si votre ordinateur utilise Node.js 26 et que le serveur utilise une vieille version Node.js 18, ou qu'un fichier a été corrompu pendant le transfert, tout plante en production.",
          "En DevOps, on applique le principe « Build Once, Deploy Anywhere » (Construire une seule fois, déployer partout) : l'usine CI fabrique un paquet unique, numéroté et scellé appelé un Artefact (une archive .tar.gz signée ou une image de conteneur Docker). C'est exactement CE MÊME paquet binaire qui est testé en pré-production puis mis en production."
        ]
      },
      {
        heading: "2. C'est quoi un Conteneur (Docker) et une empreinte SHA-256 ?",
        paragraphs: [
          "• L'analogie du conteneur maritime : Avant les années 1950, charger un bateau prenait des jours car les sacs de blé, tonneaux et meubles avaient tous des tailles différentes. Le conteneur métallique standard a révolutionné le transport : peu importe ce qu'il y a dedans, n'importe quelle grue ou camion au monde sait le déplacer. Un conteneur logiciel (décrit par un fichier Dockerfile) embarque votre code AVEC la version exacte de Node.js et ses réglages : il tournera à l'identique partout.",
          "• La sécurité d'un bon Dockerfile : On fige toujours la version exacte du système (jamais :latest qui change par surprise !), on interdit de tourner en super-administrateur (root) grâce à une instruction USER dédiée, on exclut les secrets via .dockerignore, et on déclare une sonde de santé HEALTHCHECK.",
          "• L'empreinte SHA-256 : C'est le scellé infalsifiable du colis. Si un seul octet de l'archive change en route, l'empreinte change du tout au tout et le déploiement est refusé."
        ]
      }
    ],
    exercisesFr: [
      "Lancez « Auditer la sécurité du Dockerfile » pour vérifier les 5 règles d'or d'un conteneur de production.",
      "Ouvrez Dockerfile dans l'Éditeur de Code : remplacez FROM node:22.14.0-alpine par FROM node:latest (ou supprimez la ligne USER appuser), enregistrez, et relancez l'audit pour comprendre pourquoi la sécurité bloque ce conteneur.",
      "Remettez la version propre puis cliquez sur « Construire & Vérifier l'Artefact » pour générer une vraie archive .tar.gz et son certificat SHA-256 visible ci-dessous !"
    ]
  },
  'day-04': {
    phaseFr: 'Orchestration Pipeline',
    titleFr: 'Jour 4 : Les Pipelines en Code (YAML) — Le chef d’orchestre automatique',
    subtitleFr: "Relier toutes les étapes (sécurité, tests, audit conteneur, packaging) dans une chaîne de montage automatisée.",
    mermaidDiagram: `flowchart LR
  EVT["git push / PR\n(ci-pipeline.yml)"] --> J1["1. Pre-Commit & Secrets"]
  J1 -->|"needs"| J2["2. Lint & Tests CI"]
  J2 -->|"needs"| J3["3. Audit Dockerfile"]
  J3 -->|"needs"| J4["4. Build & Checksum"]`,
    mermaidCaption: 'Graphe de dépendances (DAG) piloté par le fichier YAML du Jour 4.',
    theorySections: [
      {
        heading: "1. De l'artisanat à la chaîne de montage automatisée",
        paragraphs: [
          "Aux Jours 1, 2 et 3, nous avons créé d'excellents contrôles : détection de secrets, linter, tests unitaires, audit Docker et création d'artefact. Mais si un humain doit penser à lancer ces 5 commandes à la main dans le bon ordre à chaque modification, un jour il sera pressé et en oubliera une !",
          "Un Pipeline CI/CD est le chef d'orchestre automatique. On écrit la recette complète de la chaîne de montage dans un simple fichier texte au format YAML (comme .github/workflows/ci-pipeline.yml sur GitHub Actions ou .gitlab-ci.yml sur GitLab) rangé directement dans Git avec le code : c'est ce qu'on appelle « Pipeline as Code »."
        ]
      },
      {
        heading: '2. Déclencheurs, étapes dépendantes (DAG) et principe du « Fail-Fast »',
        paragraphs: [
          "• Les Déclencheurs (on: push / pull_request) : Dès que Git reçoit un nouveau commit, le pipeline démarre tout seul, sans intervention humaine.",
          "• Les Étapes ordonnées (needs:) et le Fail-Fast (Échouer vite) : Comme sur une chaîne automobile, on ne peint pas la carrosserie si le moteur vient d'être recalé au contrôle ! Grâce au mot-clé needs:, l'étape d'empaquetage attend que les tests unitaires soient 100 % verts. Si la première étape échoue en 40 millisecondes, tout le pipeline s'arrête immédiatement pour économiser du temps et alerter le développeur.",
          "• La gestion des secrets (${{ secrets.TOKEN }}) : Les mots de passe de déploiement ne sont jamais écrits en clair dans le fichier YAML ; ils sont stockés dans un coffre-fort chiffré et injectés uniquement à la seconde où l'étape autorisée en a besoin."
        ]
      }
    ],
    exercisesFr: [
      "Lancez « Valider les fichiers YAML du Pipeline » pour vérifier la structure, l'ordre des étapes et la sécurité des secrets.",
      "Ouvrez .github/workflows/ci-pipeline.yml dans l'Éditeur : remplacez actions/checkout@v4 par actions/checkout@main, enregistrez, et relancez la validation pour voir comment on prévient les attaques sur la chaîne logistique.",
      "Lancez « Exécuter le Pipeline complet en 4 étapes » pour voir s'enchaîner en direct : Sécurité -> Tests Unitaires -> Audit Conteneur -> Création d'Artefact, avec le chronométrage réel de chaque étape !"
    ]
  },
  'day-05': {
    phaseFr: 'Déploiement & Rollback',
    titleFr: 'Jour 5 : Déploiement Continu (CD), Sondes de Santé & Retour Arrière Automatique',
    subtitleFr: "Livrer en production sans coupure de service et revenir automatiquement à la version stable si une panne survient.",
    mermaidDiagram: `flowchart LR
  CAND["Démarrer Candidate\n(ex: v2.0.0-canary)"] --> PROBE{"Sondes HTTP\n/healthz & /api/orders"}
  PROBE -->|"HTTP 200 OK"| PROMOTE["Bascule Trafic Prod\n(Promue)"]
  PROBE -->|"HTTP 503 / Erreur"| ROLLBACK["Auto-Rollback\nMaintien sur v1.1.0 saine"]`,
    mermaidCaption: 'Déploiement sécurisé avec sondes HTTP réelles et retour arrière automatique en cas d’échec.',
    theorySections: [
      {
        heading: '1. Livraison Continue vs Déploiement Continu : quelle nuance ?',
        paragraphs: [
          "Le sigle « CD » veut dire deux choses très proches selon le niveau de maturité de l'entreprise :",
          "• Continuous Delivery (Livraison Continue) : Toute la chaîne est automatique jusqu'au paquet prêt à livrer, mais un humain appuie sur un dernier bouton « Mettre en production » au moment choisi.",
          "• Continuous Deployment (Déploiement Continu) : Même ce bouton disparaît ! Chaque modification qui réussit tous les tests part automatiquement en production quelques minutes plus tard (chez les géants du web, cela représente des centaines de mises en production par jour)."
        ]
      },
      {
        heading: '2. Comment livrer sans jamais couper le site des utilisateurs ? (Blue/Green, Sondes & Auto-Rollback)',
        paragraphs: [
          "Si vous éteignez le serveur actuel pour installer la nouvelle version, vos clients tombent sur une page d'erreur pendant la mise à jour. En DevOps, on procède beaucoup plus intelligemment :",
          "1. Démarrage à côté (Slot Vert / Canary) : Pendant que la version actuelle v1.1.0 continue de servir les clients tranquillement, le contrôleur démarre la nouvelle version v2.0.0 à côté, en coulisses.",
          "2. Sondes de santé (/healthz) et Smoke Tests (Tests de fumée) : Avant d'envoyer le moindre vrai client dessus, le robot interroge la nouvelle version sur son adresse de santé /healthz (« Es-tu réveillée ? Tes bases et ton cache sont-ils prêts ? ») et teste une vraie commande sur /api/orders.",
          "3. Bascule ou Retour Arrière Automatique (Auto-Rollback) : Si tout répond HTTP 200 OK, l'aiguillage bascule les clients sur la v2.0.0 en une milliseconde. Mais si la v2.0.0 répond une erreur HTTP 503, le robot coupe immédiatement la candidate défectueuse et laisse 100 % des clients sur la v1.1.0 qui n'a jamais cessé de fonctionner !"
        ]
      }
    ],
    exercisesFr: [
      "Étape 1 — Cliquez sur « Déployer la version v1.1.0 » : observez le serveur démarrer en direct, réussir les sondes HTTP /healthz et /api/orders, et devenir la version active en production.",
      "Étape 2 — Cliquez sur « Déployer la version Canary v2.0.0 » : cette version contient volontairement une panne d'initialisation de cache (HTTP 503). Regardez le contrôleur détecter l'erreur et déclencher un Rollback automatique vers v1.1.0 !",
      "Étape 3 — Réparez la panne vous-même ! Ouvrez releases/v2.0.0-canary/server.js dans l'Éditeur de Code, passez const CACHE_WARMED_UP = false; à true;, cliquez sur Enregistrer, puis relancez « Déployer la version Canary v2.0.0 » pour voir la v2.0.0 passer en production avec succès !"
    ]
  }
};
