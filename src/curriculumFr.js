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
      title: 'Ne confondez pas Git et GitHub / GitLab ! (Approche Offline-First)',
      body: "Git est le logiciel libre installé sur votre VM Ubuntu (la commande git dans le terminal) : il fonctionne 100 % hors-ligne, y compris avec un serveur Git local (git init --bare) ou une forge interne d'entreprise (GitLab CE, Gitea, Bitbucket Server) dans une banque où le code ne doit jamais sortir du réseau privé. GitHub est un hébergeur en ligne optionnel : nous ne l'utilisons dans ce bootcamp que lorsque le travail collaboratif en ligne est indispensable (Pull Requests et conflits à 2 développeurs)."
    }
  },
  {
    id: 'ch-foundations',
    collapsible: true,
    collapsibleSummary: '12 fondations Linux, Réseau, HTTP & Clés (zéro prérequis supposé)',
    title: 'Prérequis Zéro-Supposition : Les 12 Concepts Informatiques de Base (Linux, Réseau, HTTP, JSON/YAML & Clés)',
    paragraphs: [
      "Ce bootcamp ne suppose aucune connaissance cachée : si un terme comme « Port », « localhost », « stdout », « systemd », « JSON », « code HTTP 502 » ou « clé asymétrique » vous paraît flou, ouvrez cette fiche de 2 minutes. Comprendre ces 12 bases rend tous les outils des 5 jours limpides :"
    ],
    vocabTable: [
      {
        terme: 'Terminal & Shell (Bash)',
        analogie: 'La ligne directe avec le système',
        role: 'Fenêtre texte où vous tapez des ordres au système d’exploitation Linux (Bash est l’interpréteur par défaut d’Ubuntu).'
      },
      {
        terme: 'stdout, stderr & Exit Code ($?)',
        analogie: 'Réponse normale, canal d’erreur & feu vert/rouge',
        role: 'Tout programme Linux produit une sortie normale (stdout), une sortie d’erreur (stderr) et un code numérique final : 0 = SUCCÈS, 1..255 = ÉCHEC (c’est ainsi que la CI sait si un test a réussi !).'
      },
      {
        terme: 'Processus, PID & Démon (systemd)',
        analogie: 'Programme vivant + numéro d’immatriculation',
        role: 'Un programme lancé en mémoire est un processus (identifié par son PID). Un démon (service géré par systemd comme Nginx ou Jenkins) tourne en permanence en arrière-plan et redémarre automatiquement.'
      },
      {
        terme: 'Utilisateur standard vs root & sudo',
        analogie: 'Locataire vs passe-partout du gardien',
        role: 'Votre compte Ubuntu normal ne peut pas détruire le système. root est le super-administrateur absolu ; préfixer une commande par sudo lui prête temporairement les droits administrateur.'
      },
      {
        terme: 'Permissions Linux (chmod r/w/x)',
        analogie: 'Lire, modifier ou lancer un fichier',
        role: 'Chaque fichier définit les droits Propriétaire / Groupe / Autres : r (4) = lecture, w (2) = écriture, x (1) = exécution. Exemple : chmod 600 .env = lecture/écriture pour moi seul ; chmod +x script.sh = exécutable.'
      },
      {
        terme: 'Variable d’Environnement & PATH',
        analogie: 'Post-it de configuration en mémoire',
        role: 'Paire CLE=VALEUR lue par les programmes au démarrage (ex : PORT=8888, VAULT_ADDR=...). La variable spéciale PATH liste les dossiers (/usr/bin, .venv/bin) où Linux cherche vos commandes.'
      },
      {
        terme: 'Adresse IP & Port Réseau',
        analogie: 'Adresse de l’immeuble + numéro d’appartement',
        role: 'L’IP désigne la machine sur le réseau (ex : 192.168.1.40) ; le Port (0 à 65535) désigne le logiciel précis qui écoute dessus (80 = HTTP, 443 = HTTPS, 3000 = Gitea, 8090 = Jenkins).'
      },
      {
        terme: 'localhost (127.0.0.1) vs 0.0.0.0',
        analogie: 'Parler dans son miroir vs ouvrir toutes les fenêtres',
        role: '127.0.0.1 (localhost) n’accepte que les connexions venant de la machine elle-même (100 % privé). 0.0.0.0 écoute sur toutes les interfaces réseau (indispensable à l’intérieur d’un conteneur Docker !).'
      },
      {
        terme: 'HTTP (GET / POST) & Codes Statut',
        analogie: 'Le langage du Web et sa météo numérique',
        role: 'GET lit une ressource, POST envoie des données. Codes : 200 = OK ; 400 = mauvaise requête ; 401/403 = non authentifié / interdit ; 404 = introuvable ; 500 = bug serveur ; 502/503 = passerelle / service indisponible.'
      },
      {
        terme: 'JSON vs YAML',
        analogie: 'Langage machines strict vs fiche structurée par espaces',
        role: 'JSON utilise { "cle": "valeur" } pour les échanges API web. YAML utilise uniquement l’indentation (2 espaces, jamais de Tab) pour les fichiers de configuration CI/CD, Ansible et Kubernetes.'
      },
      {
        terme: 'Hachage Cryptographique (SHA-256)',
        analogie: 'Empreinte digitale à sens unique',
        role: 'Transforme n’importe quel fichier en signature fixe de 64 caractères : impossible de reconstruire le fichier à partir du hash, mais le moindre octet modifié change complètement l’empreinte.'
      },
      {
        terme: 'Clé Publique vs Clé Privée (Asymétrique)',
        analogie: 'Cadenas ouvert distribué partout + clé secrète unique',
        role: 'Vous donnez librement votre clé publique (id_ed25519.pub ou certificat TLS) aux serveurs, mais votre clé privée ne quitte jamais votre disque (chmod 600). Fondement absolu de SSH et HTTPS.'
      }
    ]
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
        text: "On ne met jamais dans Git les mots de passe (.env), les environnements virtuels Python (.venv/, __pycache__/) ni les fichiers temporaires (*.log). On liste leurs noms dans un fichier .gitignore. ATTENTION AU PIÈGE N°1 : si vous avez déjà commité .env par erreur avant de créer .gitignore, Git continuera quand même à le suivre ! Pour dire à Git « oublie ce fichier du dépôt mais laisse-le sur mon disque dur », il faut exécuter : git rm --cached .env puis faire un commit (pratiqué à l'Étape 6 du TP Ubuntu !)."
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
    id: 'ch-blind',
    title: '6. Arrêter d’utiliser Git à l’aveugle : Les 7 Réflexes Copier-Coller qui Causent des Catastrophes',
    paragraphs: [
      "Maintenant que vous connaissez les 4 zones, les branches, merge/rebase et .gitignore, regardons pourquoi tant de personnes en entreprise restent bloquées : elles ont mémorisé par cœur une formule magique en trois lignes (git add . -> git commit -m \"fix\" -> git push) sans savoir ce que chaque commande modifie réellement sur le disque. À la première erreur, c'est la panique : on copie-colle une commande trouvée sur un forum (git push -f ou git reset --hard) et on écrase quatre heures de travail d'un collègue.",
      "La vraie valeur d'apprendre Git en profondeur, c'est de passer de la peur à la maîtrise totale : savoir inspecter avant d'agir, choisir l'outil chirurgical adapté à la zone visée, et savoir qu'un commit validé dans Git n'est quasiment jamais perdu."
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
  Q1 -->|"Fichier modifié dans l'éditeur\n(pas encore git add)"| R1["git restore <fichier>\n(Remet le fichier propre)"]
  Q1 -->|"Mis dans le carton trop vite\n(git add fait, pas commité)"| R2["git restore --staged <fichier>\n(Sort du carton, garde votre code)"]
  Q1 -->|"Commité en local uniquement\n(PAS encore git push)"| R3["git commit --amend\nou git reset --soft HEAD~1"]
  Q1 -->|"Déjà poussé sur main\ndevant toute l'équipe"| R4["git revert <sha> --no-edit\n(Crée un commit inverse 100% sûr)"]
  Q1 -->|"Commit « disparu » après un\nreset --hard ou mauvais rebase"| R5["git reflog -> repérer le SHA\n-> git reset --hard <sha>"]`,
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
  },
  {
    id: 'ch-accidents',
    title: '7. Les 8 Grands Accidents & Catastrophes Git d’Entreprise (Historique effacé, Rebase partagé, Fuite de secret...)',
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
    id: 'ch-config',
    collapsible: true,
    collapsibleSummary: '3 niveaux, tous les arguments & 9 valeurs par défaut',
    title: '8. Maîtriser git config de A à Z : Pourquoi les valeurs par défaut vous piègent, les 3 Niveaux & Tous les Arguments',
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
    id: 'ch6',
    title: '9. Se connecter à GitHub / GitLab : Clé SSH vs Secret Généré (Token HTTPS / PAT)',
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
    }
  },
  {
    id: 'ch7',
    title: '10. Scénario 100 % Entreprise : Un Seul Dépôt Partagé, git clone, Pull Request & Approbation',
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
      }
    ],
    callout: {
      title: 'Oups ! J’ai commité directement sur main et GitHub refuse mon push (protected branch hook declined)',
      body: "Pas de panique, ça arrive à tout le monde ! Sauvez votre commit sur une nouvelle branche avant d'ouvrir votre PR : (1) git switch -c feature/prenom-fix  (2) git push -u origin feature/prenom-fix  (3) Remettez votre main locale alignée sur le serveur : git switch main && git reset --hard origin/main."
    }
  },
  {
    id: 'ch8',
    title: '11. Sous le Capot de Git : Objets (.git/objects), Index, Packfiles, Verrous & Purge (git gc)',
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
    codeLabel: 'Explorer l’intérieur réel de .git/ sur votre VM Ubuntu',
    codeExample: `# 1. Mesurer la taille de .git/ et distinguer objets libres vs Packfiles
du -sh .git/
git count-objects -vH

# 2. Ouvrir le vrai contenu des objets internes (Commit -> Tree -> Blob)
git cat-file -t HEAD          # Affiche : commit
git cat-file -p HEAD          # Affiche le Tree SHA, le parent, l'auteur et le message
git cat-file -p HEAD^{tree}   # Affiche les permissions (100644/100755), Blobs et noms de fichiers

# 3. Compresser manuellement en Packfile et vérifier le gain de place
git gc --aggressive
git count-objects -vH

# 4. Lister les 5 plus gros Blobs cachés dans tout l'historique .git/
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
    title: '12. Git et le Système de Fichiers : Comparatif Technique ext4 (Ubuntu/Linux) vs NTFS (Windows)',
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

# Marquer un script exécutable dans l'Index Git (fonctionne même depuis Windows !)
git update-index --chmod=+x scripts/deploy-blue-green.sh`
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
      body: "À l'Étape 11 du TP Jour 1, vous démarrez Gitea directement en binaire natif sur votre VM Ubuntu. Une fois Docker maîtrisé au Jour 3, vous pourrez aussi le déployer en conteneur via l'atelier complet dans Addendum -> 5. Stack On-Premise -> 1. Gitea."
    }
  },
  {
    id: 'ch-acronyms-d1',
    collapsible: true,
    collapsibleSummary: '9 acronymes & concepts détaillés du Jour 1',
    title: '14. Acronymes & Concepts Théoriques Détaillés du Jour 1 (VCS, DVCS, SHA, PR/MR, PAT, SSH, SemVer)',
    paragraphs: [
      "Pour être à l'aise en réunion technique comme en entretien DevOps, voici la définition détaillée, l'analogie et l'enjeu concret de chaque acronyme rencontré dans l'univers du contrôle de version :"
    ],
    vocabTable: [
      {
        terme: 'VCS / DVCS',
        analogie: 'Carnet central unique vs carnet complet chez chacun',
        role: 'Version Control System (système centralisé type SVN dépendant d’un serveur unique) vs Distributed VCS (Git : chaque développeur possède l’historique intégral localement et travaille hors-ligne).'
      },
      {
        terme: 'SHA-1 / SHA-256',
        analogie: 'Empreinte digitale mathématique infalsifiable',
        role: 'Fonction de hachage cryptographique produisant un identifiant unique à partir du contenu exact d’un fichier ou d’un commit : modifier un seul octet change totalement le SHA.'
      },
      {
        terme: 'HEAD & Detached HEAD',
        analogie: 'Le marque-page « Vous êtes ici »',
        role: 'Pointeur indiquant la version ouverte sur votre établi. Normalement posé sur une branche (main) ; posé directement sur un ancien SHA ou tag, on parle de HEAD détaché.'
      },
      {
        terme: 'PR / MR (Pull / Merge Request)',
        analogie: 'Sas de validation avant la vitrine',
        role: 'Demande formelle d’intégration d’une branche vers main : déclenche les tests CI, ouvre la discussion ligne par ligne (Code Review) et trace l’approbation.'
      },
      {
        terme: 'SSH vs PAT',
        analogie: 'Clé cryptographique permanente vs badge temporaire',
        role: 'Secure Shell (paire de clés Ed25519 sur port 22, sans mot de passe au quotidien) vs Personal Access Token (jeton HTTPS port 443 à durée et droits limités).'
      },
      {
        terme: 'SemVer (MAJEUR.MINEUR.PATCH)',
        analogie: 'Code de lecture universel des versions (ex : 2.4.1)',
        role: 'Semantic Versioning : PATCH (+0.0.1) = correction de bug compatible ; MINEUR (+0.1.0) = nouvelle fonction compatible ; MAJEUR (+1.0.0) = changement cassant (breaking change).'
      },
      {
        terme: 'Trunk-Based vs GitFlow',
        analogie: 'Petits trajets quotidiens vs gros convois mensuels',
        role: 'Trunk-Based Development fusionne de petites branches chaque jour sur main (idéal CI/CD) ; GitFlow maintient plusieurs branches longues (develop, release, hotfix), souvent plus lourd.'
      },
      {
        terme: 'Git LFS (Large File Storage)',
        analogie: 'Ticket de vestiaire de 130 octets',
        role: 'Déporte les lourds fichiers binaires (.onnx, .zip, .mp4) hors de .git/objects/ pour garder un dépôt ultra-rapide tout en conservant le versionnement.'
      },
      {
        terme: 'LF vs CRLF',
        analogie: 'Saut de ligne Unix vs machine à écrire Windows',
        role: 'Line Feed (\\n sur Linux/macOS) vs Carriage Return + Line Feed (\\r\\n sur Windows). Normalisés dans toute l’équipe via .gitattributes pour éviter les plantages Bash.'
      }
    ]
  }
];

export const GIT_COMMAND_GROUPS_FR = [
  {
    category: '1. Démarrer, Cloner & Configurer Git (git config : global, local, inspection)',
    commands: [
      {
        cmd: 'git config --global user.name "Votre Nom"',
        description: 'Définit votre nom d’auteur dans ~/.gitconfig (sans lui, Git refuse tout commit avec Author identity unknown).',
        example: 'git config --global user.name "Sarah Benali"',
        output: 'Écrit name = Sarah Benali dans ~/.gitconfig'
      },
      {
        cmd: 'git config --global user.email "vous@domaine.com"',
        description: 'Définit votre email par défaut pour tous vos projets sur la VM Ubuntu.',
        example: 'git config --global user.email "sarah.benali@exemple.com"',
        output: 'Écrit email = sarah.benali@exemple.com dans ~/.gitconfig'
      },
      {
        cmd: 'git config --local user.email "vous@banque.interne"',
        description: 'Surcharge l’email UNIQUEMENT dans le dépôt courant (.git/config, prioritaire sur --global).',
        example: 'git config --local user.email "s.benali@banque-interne.fr"',
        output: 'Prioritaire dans ce dossier uniquement (.git/config)'
      },
      {
        cmd: 'git config --global init.defaultBranch main',
        description: 'Remplace le défaut historique "master" par "main" lors de chaque git init.',
        example: 'git config --global init.defaultBranch main',
        output: 'Tout futur git init créera directement la branche main'
      },
      {
        cmd: 'git config --global core.editor "nano"',
        description: 'Remplace vi/vim par nano pour éditer les messages de commit et de fusion.',
        example: 'git config --global core.editor "nano"',
        output: 'Ouvre nano (Ctrl+O / Ctrl+X) au lieu de vim lors des merges'
      },
      {
        cmd: 'git config --global pull.rebase false',
        description: 'Définit la stratégie par défaut de git pull (fusion explicite) et supprime le blocage divergent branches.',
        example: 'git config --global pull.rebase false',
        output: 'Supprime l’erreur jaune "Need to specify how to reconcile"'
      },
      {
        cmd: 'git config --global fetch.prune true && git config --global push.autoSetupRemote true',
        description: 'Nettoie les vieilles branches distantes supprimées et relie automatiquement vos nouvelles branches au push.',
        example: 'git config --global fetch.prune true && git config --global push.autoSetupRemote true',
        output: 'Plus jamais d’erreur "has no upstream branch" au 1er git push'
      },
      {
        cmd: 'git config --list --show-origin --show-scope',
        description: 'Affiche TOUTES les options actives avec leur portée (global/local) et le fichier exact d’où elles viennent.',
        example: 'git config --list --show-origin --show-scope',
        output: 'global  file:/home/ubuntu/.gitconfig  user.name=Sarah Benali'
      },
      {
        cmd: 'git config --get <clé> / --unset <clé>',
        description: 'Lit la valeur effective d’une clé précise (--get) ou supprime proprement une clé erronée (--unset).',
        example: 'git config --get user.email && git config --local --unset user.email',
        output: 'Affiche l’email actif puis retire la surcharge locale'
      },
      {
        cmd: 'git init -b main',
        description: 'Initialise un nouveau dépôt Git local (crée .git/) avec une branche principale nommée main.',
        example: 'mkdir -p ~/pulse-order && cd ~/pulse-order && git init -b main',
        output: 'Initialized empty Git repository in /home/ubuntu/pulse-order/.git/'
      },
      {
        cmd: 'git clone <url> [dossier]',
        description: 'Télécharge une copie complète d’un dépôt partagé existant (historique + branches + remote origin).',
        example: 'git clone ~/serveur-git/pulse-order.git pulse-order-copie',
        output: 'Cloning into \'pulse-order-copie\'... done.'
      },
      {
        cmd: 'git clone --depth 1 <url>',
        description: 'Clone rapide (« shallow clone ») ne récupérant que le dernier commit (très utilisé dans les pipelines CI).',
        example: 'git clone --depth 1 http://127.0.0.1:3000/devops/pulse-order.git ci-build',
        output: 'Télécharge uniquement le dernier snapshot (10x plus rapide en CI)'
      },
      {
        cmd: 'ssh-keygen -t ed25519 -C "email"',
        description: 'Génère une paire de clés SSH Ed25519 moderne (clé privée secrète + clé publique .pub à déposer sur la forge).',
        example: 'ssh-keygen -t ed25519 -C "sarah@exemple.com" -f ~/.ssh/id_ed25519 -N ""',
        output: 'Crée ~/.ssh/id_ed25519 (privée) et ~/.ssh/id_ed25519.pub (publique)'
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
    category: '2. Observer, Comparer (Diff), Enquêter (Blame / Bisect) & Lire l’Historique',
    commands: [
      {
        cmd: 'git status -s',
        description: 'Version compacte de git status (M = modifié, A = ajouté au carton, ?? = non suivi, UU = en conflit).',
        example: 'git status -s',
        output: ' M src/config.py   ?? .env.local'
      },
      {
        cmd: 'git diff [fichier]',
        description: 'Affiche ligne par ligne vos modifications dans l’éditeur pas encore passées par git add.',
        example: 'git diff src/config.py',
        output: '-REQUEST_TIMEOUT_MS = 5000  /  +REQUEST_TIMEOUT_MS = 8000'
      },
      {
        cmd: 'git diff --staged',
        description: 'Affiche exactement ce qui se trouve dans le carton ouvert (Staging Area) juste avant git commit.',
        example: 'git diff --staged',
        output: 'Montre uniquement les lignes validées par git add'
      },
      {
        cmd: 'git diff <brancheA>..<brancheB>',
        description: 'Compare toutes les différences de code entre deux branches ou deux tags (ex: v0.1.0..v0.2.0).',
        example: 'git diff main..feature/promo-codes',
        output: '+PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}'
      },
      {
        cmd: 'git log --oneline --graph --decorate --all',
        description: 'Dessine l’arbre visuel complet des commits, branches et tags en une ligne par sauvegarde.',
        example: 'git log --oneline --graph --decorate --all -n 5',
        output: '* 8f2c1a4 (HEAD -> main, tag: v0.1.0) feat(config): ajout codes promo'
      },
      {
        cmd: 'git show <sha_ou_tag>',
        description: 'Ouvre la carte d’identité complète d’un commit ou d’un tag : auteur, date, message et lignes modifiées.',
        example: 'git show v0.1.0',
        output: 'Affiche le message du tag v0.1.0 + le diff complet du commit'
      },
      {
        cmd: 'git blame -L <début>,<fin> <fichier>',
        description: 'Révèle ligne par ligne quel commit, quelle date et quel développeur a écrit un bloc précis.',
        example: 'git blame -L 1,5 src/config.py',
        output: '8f2c1a49 (Sarah Benali 2026-05-12 10:14) REQUEST_TIMEOUT_MS = 5000'
      },
      {
        cmd: 'git bisect start / bad / good',
        description: 'Recherche dichotomique (coupe l’historique en 2 à chaque étape) pour démasquer le commit exact qui a introduit un bug.',
        example: 'git bisect start && git bisect bad HEAD && git bisect good v0.1.0',
        output: 'Bisecting: 4 revisions left to test after this (roughly 2 steps)'
      }
    ],
    sessionTitle: 'Trouver en 30 secondes quel commit a cassé les tests parmi 64 commits avec git bisect',
    sessionCode: `# Un bug de calcul vient d'être découvert sur HEAD, alors que le tag v0.1.0 marchait parfaitement :
git bisect start
git bisect bad HEAD                # On déclare la version actuelle cassée
git bisect good v0.1.0             # On déclare v0.1.0 saine

# Mode 100 % automatique : Git teste lui-même pytest à chaque milieu jusqu'au coupable !
git bisect run pytest -q
# -> a91d3f2 is the first bad commit (affiche l'auteur et la ligne fautive !)
git bisect reset                   # Revient proprement sur main une fois le coupable trouvé`
  },
  {
    category: '3. Préparer (Staging), Commiter & Gérer les Tags de Version',
    commands: [
      {
        cmd: 'git add <fichier>',
        description: 'Glisse un fichier précis (ou un fichier dont le conflit vient d’être résolu) dans la Zone de préparation.',
        example: 'git add src/config.py tests/test_pricing.py',
        output: 'Prépare uniquement ces 2 fichiers sans toucher aux brouillons voisins'
      },
      {
        cmd: 'git add -p <fichier>',
        description: 'Découpe vos modifications bloc par bloc de manière interactive (y = prendre, n = laisser pour un autre commit).',
        example: 'git add -p src/pricing.py',
        output: 'Stage this hunk [y,n,q,a,d,s,e,?]? -> tapez y ou n par bloc !'
      },
      {
        cmd: 'git commit -m "type(scope): résumé"',
        description: 'Scelle le carton préparé dans .git/ avec un message clair au format Conventional Commits.',
        example: 'git commit -m "feat(pricing): ajout remise automatique de 10% dès 200 EUR"',
        output: '[feature/remise 4b91e02] feat(pricing): ajout remise automatique...'
      },
      {
        cmd: 'git commit --amend -m "nouveau message"',
        description: 'Corrige le message (ou intègre un fichier oublié via git add) du tout dernier commit NON encore poussé.',
        example: 'git add README.md && git commit --amend -m "feat(pricing): remise 10% + doc"',
        output: 'Remplace proprement le dernier commit local sans créer de 2e commit "oups"'
      },
      {
        cmd: 'git mv <ancien> <nouveau>',
        description: 'Renomme ou déplace un fichier tout en conservant son historique intact (vital sous Windows/NTFS pour la casse).',
        example: 'git mv src/Config.py src/config.py',
        output: 'renamed: src/Config.py -> src/config.py (prêt dans le Staging)'
      },
      {
        cmd: 'git tag -a <version> -m "note"',
        description: 'Pose une étiquette de version annotée immuable (auteur + date + message) sur le commit actuel.',
        example: 'git tag -a v1.0.0 -m "Première version validée pour la production"',
        output: 'Crée l’objet tag annoté v1.0.0 dans .git/refs/tags/'
      },
      {
        cmd: 'git push origin --tags',
        description: 'Envoie tous vos tags locaux vers le serveur distant (déclenche souvent le pipeline de Release CD).',
        example: 'git push origin main --tags',
        output: ' * [new tag]         v1.0.0 -> v1.0.0'
      }
    ],
    sessionTitle: 'Oups, j’ai oublié un fichier dans mon commit local il y a 10 secondes (--amend)',
    sessionCode: `# Vous venez de commiter src/pricing.py, mais vous avez oublié d'inclure tests/test_pricing.py !
git add src/pricing.py
git commit -m "feat(pricing): calcul TVA dynamique"

# Au lieu de faire un vilain 2e commit "oups oubli test", fusionnez-le dans le commit précédent :
git add tests/test_pricing.py
git commit --amend --no-edit       # Garde le même message et ajoute le fichier oublié !
git show --stat HEAD               # -> Affiche bien src/pricing.py ET tests/test_pricing.py ensemble`
  },
  {
    category: '4. Branches, Fusion (Merge), Rebase & Cherry-Pick',
    commands: [
      {
        cmd: 'git branch -a',
        description: 'Liste toutes vos branches locales (* = active) ainsi que les branches connues sur le serveur distant.',
        example: 'git branch -a',
        output: '* main   feature/promo-codes   remotes/origin/main'
      },
      {
        cmd: 'git switch -c <nouvelle-branche>',
        description: 'Crée une nouvelle branche isolée à partir de votre position actuelle et bascule dessus en 1 milliseconde.',
        example: 'git switch -c feature/promo-codes',
        output: 'Switched to a new branch \'feature/promo-codes\''
      },
      {
        cmd: 'git switch <branche>',
        description: 'Bascule proprement d’une branche existante à une autre (remplace de façon sûre l’ancien git checkout).',
        example: 'git switch main',
        output: 'Switched to branch \'main\''
      },
      {
        cmd: 'git merge --no-ff <branche>',
        description: 'Fusionne une branche terminée dans la branche active en conservant toujours une trace explicite de la branche.',
        example: 'git switch main && git merge --no-ff feature/promo-codes',
        output: 'Merge made by the \'ort\' strategy.  src/config.py | 1 +'
      },
      {
        cmd: 'git merge --abort',
        description: 'Bouton d’urgence : annule immédiatement une fusion en conflit et restaure vos fichiers tels qu’avant.',
        example: 'git merge --abort',
        output: 'Supprime MERGE_HEAD et nettoie tous les marqueurs <<<<<<<'
      },
      {
        cmd: 'git rebase main',
        description: 'Rejoue vos commits personnels tout au bout du dernier main (uniquement sur une branche solo non partagée !).',
        example: 'git switch feature/ma-tache-solo && git rebase main',
        output: 'Successfully rebased and updated refs/heads/feature/ma-tache-solo.'
      },
      {
        cmd: 'git rebase --abort',
        description: 'Siège éjectable : annule immédiatement un rebase bloqué en plein conflit et restaure l’état exact d’avant.',
        example: 'git rebase --abort',
        output: 'Revient instantanément sur ORIG_HEAD (avant le début du rebase)'
      },
      {
        cmd: 'git cherry-pick <sha>',
        description: 'Picore et copie UNIQUEMENT un commit précis d’une autre branche vers votre branche active (idéal pour un hotfix).',
        example: 'git switch main && git cherry-pick 9d3e12a',
        output: '[main 71c04f8] fix(api): correction urgente crash /healthz'
      },
      {
        cmd: 'git branch -d <branche>',
        description: 'Supprime proprement une branche locale déjà fusionnée (bloque par sécurité si elle contient du code non fusionné).',
        example: 'git branch -d feature/promo-codes',
        output: 'Deleted branch feature/promo-codes (was 8f2c1a4).'
      }
    ],
    sessionTitle: 'Urgence en prod : récupérer UN seul correctif (cherry-pick) sans embarquer toute une branche en chantier',
    sessionCode: `# Sur feature/refonte-v2 (pas prête à livrer), le commit 9d3e12a corrige un bug critique de TVA :
git log feature/refonte-v2 --oneline -n 3
# f44a001 wip: nouveau design (inachevé)
# 9d3e12a fix(pricing): arrondi TVA à 2 décimales   <-- On ne veut QUE celui-ci !

git switch main
git switch -c hotfix/tva-arrondi
git cherry-pick 9d3e12a            # Copie chirurgicalement ce seul commit !
git push -u origin hotfix/tva-arrondi`
  },
  {
    category: '5. Travail en Équipe : Remote origin, Fetch, Pull & Push',
    commands: [
      {
        cmd: 'git remote -v',
        description: 'Affiche le nom et l’adresse exacte (locale, SSH ou HTTPS) du serveur distant associé à votre dépôt.',
        example: 'git remote -v',
        output: 'origin  /home/ubuntu/serveur-git/pulse-order.git (fetch / push)'
      },
      {
        cmd: 'git remote set-url origin <url>',
        description: 'Change l’adresse du serveur distant (ex: passer d’un dépôt bare local à Gitea ou d’HTTPS à SSH) sans recloner.',
        example: 'git remote set-url origin http://127.0.0.1:3000/devops/pulse-order.git',
        output: 'Met à jour [remote "origin"] dans .git/config'
      },
      {
        cmd: 'git fetch origin --prune',
        description: 'Télécharge les nouveaux commits de l’équipe dans origin/* SANS toucher à vos fichiers ouverts, et nettoie les branches mortes.',
        example: 'git fetch origin --prune',
        output: 'From origin  - [deleted] (none) -> origin/feature/ancienne'
      },
      {
        cmd: 'git pull --rebase origin main',
        description: 'Récupère le dernier main de l’équipe et repose vos petits commits locaux proprement au-dessus sans commit de fusion.',
        example: 'git pull --rebase origin main',
        output: 'Successfully rebased and updated refs/heads/feature/ma-branche.'
      },
      {
        cmd: 'git push -u origin <branche>',
        description: 'Envoie votre branche sur le serveur partagé et mémorise le lien (-u) pour les prochains git push.',
        example: 'git push -u origin feature/promo-codes',
        output: 'branch \'feature/promo-codes\' set up to track \'origin/feature/promo-codes\'.'
      },
      {
        cmd: 'git push --force-with-lease origin <branche>',
        description: 'Seule façon sûre de pousser après un rebase perso : refuse le push si un collègue a poussé sur la branche entre-temps !',
        example: 'git push --force-with-lease origin feature/ma-tache-solo',
        output: ' + 4a1b2c3...9f8e7d6 feature/ma-tache-solo -> origin (forced update safe)'
      },
      {
        cmd: 'git push origin --delete <branche>',
        description: 'Supprime une vieille branche feature sur le serveur distant une fois sa Pull Request fusionnée.',
        example: 'git push origin --delete feature/promo-codes',
        output: ' - [deleted]         feature/promo-codes'
      }
    ],
    sessionTitle: 'Le rituel du matin sans jamais subir un git pull surprise',
    sessionCode: `# 1. Télécharger silencieusement ce que l'équipe a fait hier soir (0 modification de vos fichiers) :
git fetch origin --prune

# 2. Regarder les commits entrants avant de les intégrer :
git log HEAD..origin/main --oneline
# -> c42f810 feat(api): ajout endpoint /metrics par Karim

# 3. Intégrer en toute connaissance de cause :
git merge origin/main`
  },
  {
    category: '6. Stash, Annulations (Restore / Reset / Revert) & Sauvetage (Reflog / Fsck)',
    commands: [
      {
        cmd: 'git stash push -u -m "note"',
        description: 'Range tout votre chantier en cours (même les fichiers neufs grâce à -u) dans un tiroir temporaire et nettoie l’établi.',
        example: 'git stash push -u -m "wip: formulaire paiement à moitié écrit"',
        output: 'Saved working directory and index state On feature/pay: wip...'
      },
      {
        cmd: 'git stash list && git stash pop',
        description: 'Affiche vos tiroirs sauvegardés (stash@{0}) puis remet vos fichiers exactement en place sur votre établi.',
        example: 'git stash list && git stash pop',
        output: 'Restaure vos modifications et vide le tiroir stash@{0}'
      },
      {
        cmd: 'git restore <fichier>',
        description: 'Jette vos essais ratés dans l’éditeur (non passés par git add) et remet le fichier propre du dernier commit.',
        example: 'git restore src/config.py',
        output: 'src/config.py redevient identique à HEAD'
      },
      {
        cmd: 'git restore --staged <fichier>',
        description: 'Sort un fichier du carton (annule git add) tout en CONSERVANT intact votre code modifié dans l’éditeur.',
        example: 'git restore --staged .env',
        output: 'Unstaged changes after reset: .env (votre fichier reste intact)'
      },
      {
        cmd: 'git rm --cached <fichier>',
        description: 'Retire du dépôt Git un fichier commité par erreur (ex: .env) SANS le supprimer de votre disque dur Ubuntu.',
        example: 'git rm --cached .env && git commit -m "chore: untrack .env"',
        output: 'rm \'.env\' (disparaît de Git, reste présent dans ls -la .env)'
      },
      {
        cmd: 'git reset --soft HEAD~1',
        description: 'Défait uniquement le dernier commit local : tout votre code reste sagement prêt dans le carton (Staging Area).',
        example: 'git reset --soft HEAD~1',
        output: 'Commit annulé, modifications conservées dans git diff --staged'
      },
      {
        cmd: 'git reset --hard origin/main',
        description: 'Force votre branche locale à redevenir le clone exact du serveur (attention : écrase les commits locaux non poussés).',
        example: 'git fetch origin && git reset --hard origin/main',
        output: 'HEAD is now at 8f2c1a4 feat(config): ajout codes promo'
      },
      {
        cmd: 'git revert <sha> --no-edit',
        description: 'Annule un commit buggé DÉJÀ poussé sur main en créant un nouveau commit inverse (ne casse jamais l’historique d’équipe).',
        example: 'git revert 8f2c1a4 --no-edit && git push origin main',
        output: '[main d30a119] Revert "feat(config): ajout codes promo"'
      },
      {
        cmd: 'git reflog -n 15',
        description: 'Boîte noire locale : trace tous vos mouvements depuis 90 jours pour ressusciter un commit ou une branche supprimée.',
        example: 'git reflog -n 5 && git branch sauvetage 4b91e02',
        output: '4b91e02 HEAD@{1}: commit: 4h de travail -> ressuscité !'
      },
      {
        cmd: 'git fsck --lost-found',
        description: 'Scanner médico-légal : retrouve dans .git/objects/ les commits orphelins et même les fichiers git add jamais commités !',
        example: 'git fsck --lost-found && ls .git/lost-found/other/',
        output: 'dangling blob 6e91a0... -> récupérable via git cat-file -p !'
      },
      {
        cmd: 'git clean -nd',
        description: 'Simulation obligatoire (--dry-run) avant git clean -fd : liste les fichiers non suivis qui seraient supprimés.',
        example: 'git clean -nd',
        output: 'Would remove tmp_debug.log (ne supprime rien sans -fd !)'
      },
      {
        cmd: 'git filter-repo --path <f> --invert-paths',
        description: 'Expurge définitivement un fichier secret (.env) ou un gros binaire de 100 % des anciens commits du dépôt.',
        example: 'git filter-repo --path .env --invert-paths',
        output: 'Parsed 42 commits... Completely removed .env from history'
      }
    ],
    sessionTitle: 'Interrompre son code à moitié écrit pour corriger une panne urgente sur main (git stash)',
    sessionCode: `# Vous êtes en plein milieu de src/pricing.py (ça ne compile même pas) quand une alerte tombe :
git stash push -u -m "wip: refonte calcul panier"
git status -s                      # -> Vide ! Votre établi est 100 % propre.

# Vous basculez sur main, corrigez l'urgence, puis revenez reprendre votre brouillon à la virgule près :
git switch main
# ... (hotfix + commit + push) ...
git switch feature/panier
git stash pop                      # -> Tout votre chantier en cours réapparaît !`
  },
  {
    category: '7. Internes .git/, Maintenance (gc), Permissions & Multi-OS (NTFS / ext4)',
    commands: [
      {
        cmd: 'git count-objects -vH',
        description: 'Mesure le nombre et le poids exact des objets libres (loose) et des archives compressées (Packfiles) dans .git/.',
        example: 'git count-objects -vH',
        output: 'count: 18, size: 72.00 KiB, in-pack: 140, size-pack: 36.50 KiB'
      },
      {
        cmd: 'git cat-file -p <objet>',
        description: 'Décompresse et affiche en clair n’importe quel objet interne (Commit, Tree ou Blob) stocké dans .git/objects/.',
        example: 'git cat-file -p HEAD',
        output: 'tree 3f2a19...  parent 1a8c04...  author Sarah Benali...'
      },
      {
        cmd: 'git gc --aggressive',
        description: 'Déclenche le ramasse-miettes : compacte les objets en deltas binaires (.pack) et nettoie les vieux orphelins.',
        example: 'git gc --aggressive && du -sh .git/',
        output: 'Enumerating objects... pack-objects done (taille .git/ divisée par 4)'
      },
      {
        cmd: 'git update-index --chmod=+x <script>',
        description: 'Enregistre la permission Linux exécutable (100755) dans Git (vital si un collègue a créé un .sh sous Windows !).',
        example: 'git update-index --chmod=+x scripts/ci-gate.sh && git commit -m "chore: +x"',
        output: 'Passe le mode du Blob de 100644 à 100755 sur les serveurs CI Linux'
      },
      {
        cmd: 'git config --global core.longpaths true',
        description: 'Débloque sous Windows (NTFS) les chemins de fichiers dépassant la vieille limite de 260 caractères.',
        example: 'git config --global core.longpaths true',
        output: 'Évite l’erreur "Filename too long" lors d’un git clone sous Windows'
      }
    ],
    sessionTitle: 'Ouvrir le capot de .git/ : suivre la chaîne HEAD -> Commit -> Tree -> Blob',
    sessionCode: `cat .git/HEAD                      # -> ref: refs/heads/main
cat .git/refs/heads/main           # -> 8f2c1a49e7b1... (le SHA de 40 caractères !)
git cat-file -p HEAD               # -> Affiche l'objet Commit (et le SHA de son Tree)
git cat-file -p HEAD^{tree}        # -> 100644 blob 5c1e82...   README.md
git cat-file -p HEAD:src/config.py # -> Affiche le contenu exact de src/config.py dans ce commit !`
  },
  {
    category: '8. Gros Fichiers Binaires avec Git LFS (Large File Storage)',
    commands: [
      {
        cmd: 'sudo apt install -y git-lfs && git lfs install',
        description: 'Installe l’extension Git LFS sur Ubuntu 24.04 et configure les filtres automatiques dans ~/.gitconfig.',
        example: 'sudo apt install -y git-lfs && git lfs install',
        output: 'Git LFS initialized.'
      },
      {
        cmd: 'git lfs track "<motif>"',
        description: 'Indique à Git de remplacer les gros fichiers correspondants par un pointeur léger de 130 octets via .gitattributes.',
        example: 'git lfs track "*.onnx" "*.zip" && git add .gitattributes',
        output: 'Tracking "*.onnx"   Tracking "*.zip"'
      },
      {
        cmd: 'git lfs ls-files',
        description: 'Vérifie quels fichiers binaires du projet sont bien stockés dans LFS plutôt que d’alourdir .git/objects/.',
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
      fix: 'git fetch origin && git merge origin/main -> résoudre -> git add . && git commit && git push',
      note: 'Rapatrie le nouveau main dans votre branche, résout le conflit localement et débloque la PR.'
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
git log origin/main --oneline -n 5          # Vérifier le dernier bon SHA (ex: 7f3a91c)
git push --force-with-lease origin 7f3a91c:main

# CAS B — Depuis le PC même de celui qui a fait la bêtise (grâce au reflog de origin/main) :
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

# ÉTAPE 2 : Réécrire tout l'historique pour expurger définitivement le fichier de tous les commits :
sudo apt install -y git-filter-repo
git filter-repo --path .env --invert-paths

# ÉTAPE 3 : Ajouter dans .gitignore puis pousser l'historique nettoyé en prévenant l'équipe :
echo ".env" >> .gitignore && git add .gitignore && git commit -m "chore: ignore .env"
git push --force origin --all`,
      prevention: 'Installez un hook pre-commit bloquant les motifs de secrets (pratiqué à l’Étape 8 du TP Jour 1 !) et injectez vos secrets via HashiCorp Vault au Jour 4.'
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
    vocabTable: [
      {
        terme: 'Linter (ex : Ruff)',
        analogie: 'Le correcteur orthographique & grammatical du code',
        role: 'Relit automatiquement votre code SANS même le lancer pour repérer les fautes de syntaxe, variables oubliées, imports morts ou mauvaises pratiques avant les tests.'
      },
      {
        terme: 'Formateur (ex : ruff format)',
        analogie: 'La mise en page automatique',
        role: 'Aligne les espaces, guillemets et retours à la ligne selon un style unique pour toute l’équipe afin d’éviter les débats inutiles en Code Review.'
      },
      {
        terme: 'Runner CI',
        analogie: 'Un ordinateur neuf prêté pour 2 minutes',
        role: 'La machine Linux vierge (dans le cloud GitHub/GitLab ou sur votre VM) qui clone votre code, installe requirements.txt et lance vos tests sans aucun réglage caché.'
      },
      {
        terme: 'Assertion (assert)',
        analogie: 'La vérification du résultat attendu',
        role: 'Instruction dans un test qui compare la valeur réelle calculée par votre code à la valeur attendue (ex : assert total == 129.6). Si c’est faux, le test passe au ROUGE.'
      },
      {
        terme: 'Test Unitaire vs Intégration',
        analogie: 'Tester 1 pièce vs tester le moteur assemblé',
        role: 'Un test unitaire vérifie une seule fonction isolée en < 5 ms ; un test d’intégration démarre l’API Tornado réelle et envoie de vraies requêtes HTTP (/healthz, /api/quote).'
      },
      {
        terme: 'Couverture de code (Coverage)',
        analogie: 'Le surligneur des lignes vérifiées',
        role: 'Pourcentage des lignes et conditions (if/else) de votre code réellement parcourues pendant les tests (notre seuil CI exige >= 80 %).'
      },
      {
        terme: 'Fail-Fast (Échouer vite)',
        analogie: 'L’arrêt d’urgence sur une chaîne d’usine',
        role: 'Stoppe immédiatement le pipeline dès la 1re erreur (exit code != 0) au lieu de gaspiller 10 minutes à lancer les étapes suivantes sur du code cassé.'
      },
      {
        terme: 'Fixture (@pytest.fixture)',
        analogie: 'Le plateau d’ingrédients prêt avant chaque recette',
        role: 'Fonction réutilisable qui prépare un jeu de données propre (ex : un panier de test) avant chaque test afin qu’un test ne pollue jamais le suivant.'
      },
      {
        terme: 'Mock / Doublure',
        analogie: 'Un cascadeur qui remplace l’acteur principal',
        role: 'Fausse dépendance contrôlée remplaçant une vraie API bancaire (Stripe), un serveur mail ou une base de données pour tester vite et sans Internet.'
      },
      {
        terme: 'Test « Flaky » (Instable)',
        analogie: 'Une ampoule qui clignote au hasard',
        role: 'Test qui passe parfois au VERT et échoue parfois au ROUGE sans rien changer au code (souvent lié à l’heure actuelle, au hasard ou au réseau). À corriger en priorité !'
      },
      {
        terme: 'SAST / SCA / CVE',
        analogie: 'Le contrôle technique sécurité',
        role: 'SAST (Bandit) analyse votre code pour trouver des failles ; SCA (pip-audit) vérifie si vos librairies tierces ont une faille publique connue (CVE).'
      },
      {
        terme: 'Quality Gate (Portail Qualité)',
        analogie: 'Le feu tricolore avant la fusion',
        role: 'Ensemble des règles obligatoires (Lint + Sécurité + Tests + Couverture >= 80 %) qui doivent toutes être VERTES pour autoriser le merge d’une Pull Request.'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'pip install tornado\n(globalement hors .venv)',
        danger: "Pollue ou casse le Python système d'Ubuntu (bloqué par PEP 668 sur Ubuntu 24.04) et installe des versions flottantes différentes de celles du serveur CI.",
        ingenieur: 'python3 -m venv .venv\nsource .venv/bin/activate\npip install -r requirements.txt'
      },
      {
        aveugle: '« pytest est VERT,\ndonc tout est testé ! »',
        danger: "2 tests triviaux peuvent passer à 100 % tout en laissant 85 % de votre logique de facturation jamais exécutée ! Sans mesure de couverture, le VERT est trompeur.",
        ingenieur: 'pytest --cov=src --cov-report=term-missing --cov-fail-under=80'
      },
      {
        aveugle: 'Script Bash CI sans\nset -euo pipefail',
        danger: "En Bash par défaut, si ruff échoue à la ligne 2 mais qu'un simple echo réussit à la dernière ligne, le script renvoie exit 0 : votre CI passe au VERT sur du code cassé !",
        ingenieur: 'set -euo pipefail\n(et vérifier avec echo $?)'
      },
      {
        aveugle: 'Ajouter # noqa partout\npour faire taire Ruff',
        danger: "Éteindre l'alarme incendie n'éteint pas le feu : vous masquez une variable non initialisée ou un secret codé en dur qui plantera en production.",
        ingenieur: 'Lire le code exact (F821, B105)\net corriger la cause racine'
      }
    ]
  },
  {
    id: 'ci-ch2',
    title: '2. La Pyramide des Tests, Économie du Bug & Anti-Pattern du « Cône de Glace »',
    paragraphs: [
      "Tous les tests ne se ressemblent pas : certains tournent en 1 milliseconde et coûtent presque zéro, d'autres nécessitent un navigateur complet et prennent 30 secondes. En ingénierie logicielle, la « Pyramide des Tests » (popularisée par Mike Cohn) définit l'équilibre idéal : ~70 % de tests unitaires rapides à la base, ~20 % de tests d'intégration API au milieu, et ~10 % de tests End-to-End (E2E) au sommet.",
      "Pourquoi cet équilibre est-il vital économiquement ? Plus un bug est découvert tard, plus il coûte cher : corrigé en 2 minutes sur le poste du développeur (1×), bloqué en CI sur la Pull Request (5×), repéré en recette/staging (20×), ou subi par les clients en production avec incident et rollback (100×).",
      "L'erreur la plus fréquente en entreprise est l'anti-pattern du « Cône de Glace » (la pyramide inversée) : presque aucun test unitaire, mais une montagne de tests manuels ou E2E lents et fragiles qui cassent au moindre changement de bouton CSS. À l'inverse, une vraie culture CI applique aussi la règle du Test de Régression : dès qu'un bug réel est découvert, on commence par écrire le test automatisé qui reproduit ce bug (test ROUGE), puis on écrit le correctif (test VERT) — garantissant mathématiquement que ce bug ne reviendra jamais."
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
        role: 'Testent une seule fonction pure isolée (ex: calculate_order_summary dans src/pricing.py) avec des cas normaux, des codes promo et des cas pièges (panier vide, prix négatif -> ValueError).',
        fichier: 'tests/test_pricing.py'
      },
      {
        niveau: "2. Tests d'Intégration (Milieu)",
        vitesse: 'Rapides (~50-200 ms)',
        role: "Vérifient l'assemblage réel entre plusieurs composants via tornado.testing.AsyncHTTPTestCase : démarrage d'un vrai serveur Tornado en mémoire + requêtes GET /healthz et POST /api/quote.",
        fichier: 'tests/test_api_integration.py'
      },
      {
        niveau: '3. Tests End-to-End / E2E (Sommet)',
        vitesse: 'Plus lents (secondes)',
        role: "Pilotent un vrai navigateur complet (Playwright / Cypress) du clic « Ajouter au panier » jusqu'à la confirmation de paiement.",
        fichier: '(Utilisés en pré-production / Jour 5)'
      }
    ]
  },
  {
    id: 'ci-ch3',
    title: '3. Analyse Statique (AST), Environnement .venv, Couverture (Lignes vs Branches) & Exit Codes UNIX',
    paragraphs: [
      "Comment un outil d'analyse statique comme Ruff peut-il trouver des bugs en 20 millisecondes sans même exécuter votre programme ? Contrairement à une simple recherche texte (grep), un linter moderne lit votre code source et le transforme en AST (Abstract Syntax Tree — Arbre Syntaxique Abstrait) : une représentation structurée de chaque fonction, import, boucle et portée de variable. Il peut ainsi prouver mathématiquement qu'une variable n'est jamais définie ou qu'un import est mort, avant même qu'un seul test ne démarre.",
      "De la même manière, la couverture de code (Code Coverage) possède deux niveaux qu'il faut distinguer : la couverture de LIGNES (Line Coverage : cette ligne a-t-elle été exécutée au moins une fois ?) et la couverture de BRANCHES (Branch Coverage, activée avec --cov-branch : pour un « if promo_code: », avons-nous testé le cas Vrai ET le cas Faux ?). Viser 80 %+ sur la logique métier (src/pricing.py) tout en gardant des assertions strictes est l'équilibre standard de l'industrie.",
      "Enfin, comment le Runner CI sait-il si une étape a réussi ou échoué ? Il s'appuie sur le contrat des processus UNIX/Linux : tout programme écrit ses logs normaux sur stdout (flux 1), ses erreurs sur stderr (flux 2), et renvoie au noyau un entier entre 0 et 255 appelé Exit Code (consultable via echo $?). Par convention universelle : 0 = SUCCÈS, 1 = erreur applicative/test échoué, 2 = erreur d'argument, 127 = binaire introuvable. En mode strict Bash (set -euo pipefail), le moindre code != 0 interrompt immédiatement la chaîne (Fail-Fast)."
    ],
    subTopics: [
      {
        subtitle: "L'Analyse Statique Python avec Ruff — le correcteur ultra-rapide du code",
        text: "Ruff relit tout votre code Python SANS même l'exécuter (en quelques millisecondes). Il détecte les erreurs de syntaxe, les imports inutilisés (F401), les variables non définies (F821) et les mauvaises pratiques avant même de lancer Pytest."
      },
      {
        subtitle: 'Isolation (.venv) & Épinglage des versions (requirements.txt avec ==)',
        text: "Sur Ubuntu 24.04, on n'installe JAMAIS de paquets avec pip install globalement (risque de casser l'OS). On crée un environnement virtuel isolé (python3 -m venv .venv) et on fige les versions exactes dans requirements.txt (ex : tornado==6.4.2, pytest==8.3.4). Sans ==, une mise à jour majeure d'une librairie 6 mois plus tard peut casser votre pipeline CI du jour au lendemain !"
      },
      {
        subtitle: 'La Couverture de Code (pytest-cov) — et son piège classique !',
        text: "L'option pytest --cov=src --cov-report=term-missing --cov-fail-under=80 mesure exactement quelles lignes de src/ ont été exécutées par vos tests et affiche les numéros de lignes non couvertes (Missing). ATTENTION AU PIÈGE : 100 % de couverture ne garantit pas 0 bug si vos tests oublient les assertions (assert) ! La couverture sert avant tout à repérer les branches if/else oubliées."
      }
    ]
  },
  {
    id: 'ci-ch4',
    title: '4. Écrire des Tests Professionnels : Règle AAA, Cas d’Erreur (pytest.raises) & Test HTTP Tornado',
    paragraphs: [
      "Un bon test automatisé se lit comme une petite histoire en 3 temps (modèle AAA : Arrange, Act, Assert). Pensez toujours à tester à la fois le « chemin heureux » (données valides) ET les cas d'erreur (panier vide, quantité négative, JSON malformé) :"
    ],
    codeLabel: 'Test Unitaire Pytest — Cas nominal + cas d’erreur (tests/test_pricing.py)',
    codeExample: `import pytest
from src.pricing import calculate_order_summary

def test_promo_devops20_and_free_shipping():
    # 1. ARRANGE (Préparer les données d'entrée)
    items = [{"name": "Livre Cloud", "price": 50, "quantity": 3}]

    # 2. ACT (Exécuter exactement la fonction à tester)
    result = calculate_order_summary(items, promo_code="devops20", tax_rate=0.08)

    # 3. ASSERT (Vérifier que le résultat réel correspond au résultat attendu)
    assert result["discounted_subtotal"] == 120.0
    assert result["shipping"] == 0.0
    assert result["total"] == 129.6

def test_empty_cart_raises_value_error():
    # Vérifier qu'une entrée invalide déclenche bien l'exception attendue
    with pytest.raises(ValueError, match="vide"):
        calculate_order_summary([])`,
    secondaryCodeLabel: 'Test d’Intégration HTTP réel Tornado (tests/test_api_integration.py)',
    secondaryCodeExample: `import json
from tornado.testing import AsyncHTTPTestCase
from src.app import make_app

class TestPulseOrderApi(AsyncHTTPTestCase):
    def get_app(self):
        return make_app()   # Démarre l'application Tornado sur un port éphémère

    def test_healthz_returns_200(self):
        response = self.fetch("/healthz")
        assert response.code == 200
        assert json.loads(response.body)["status"] == "ok"`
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
        text: "Un test unitaire ne doit JAMAIS appeler la vraie API bancaire Stripe, envoyer un vrai email ou dépendre d'Internet ! Avec monkeypatch.setenv(...) ou unittest.mock.patch(...), on remplace temporairement une variable d'environnement ou un appel réseau par une réponse simulée instantanée et 100 % déterministe."
      }
    ],
    codeLabel: 'Exemple complet : @pytest.fixture + @pytest.mark.parametrize + monkeypatch',
    codeExample: `import pytest
from src.pricing import calculate_order_summary

@pytest.fixture
def sample_items():
    # Fournit un panier propre et indépendant à chaque test qui le demande
    return [{"name": "Clavier Mécanique", "price": 50.0, "quantity": 2}]

@pytest.mark.parametrize(
    "promo_code, expected_subtotal",
    [
        (None, 100.0),
        ("BOOTCAMP10", 90.0),
        ("devops20", 80.0),   # Vérifie aussi l'insensibilité à la casse !
    ],
)
def test_promo_codes_table(sample_items, promo_code, expected_subtotal):
    result = calculate_order_summary(sample_items, promo_code=promo_code, tax_rate=0.0)
    assert result["discounted_subtotal"] == expected_subtotal

def test_env_override_with_monkeypatch(monkeypatch):
    # Simule une variable d'environnement uniquement pendant la durée de ce test
    monkeypatch.setenv("APP_VERSION", "2.0.0-test")
    import os
    assert os.environ["APP_VERSION"] == "2.0.0-test"`
  },
  {
    id: 'ci-ch6',
    title: '6. Sécurité dans la CI (Shift-Left Security : Dépendances Transitives, SAST, SCA & Secrets)',
    paragraphs: [
      "Historiquement, l'audit de sécurité avait lieu une fois par an, juste avant la mise en production — quand corriger une faille d'architecture coûtait des semaines de retard. Le « Shift-Left Security » (ou DevSecOps) renverse cette logique en exécutant des scanners automatisés à chaque Pull Request.",
      "Un point théorique souvent ignoré des débutants concerne les dépendances transitives : lorsque vous écrivez simplement « tornado==6.4.2 » ou « requests » dans requirements.txt, pip installe en réalité tout un arbre de sous-dépendances invisibles (urllib3, certifi, idna...). Plus de 80 % du code qui tourne en production provient de ces bibliothèques tierces ! Chaque vulnérabilité publique reçoit un identifiant CVE et un score de gravité CVSS (de 0 à 10 : Low, Medium, High, Critical). C'est pourquoi une CI professionnelle combine 3 couches de défense complémentaires (et rappelle la règle absolue sur les secrets : si une clé API ou un token est poussé même 10 secondes sur GitHub, le supprimer dans un commit suivant NE SUFFIT PAS — il faut le révoquer immédiatement !)."
    ],
    comparisonTable: [
      {
        methode: '1. SCA — Audit des Dépendances\n(pip-audit)',
        principe: 'Compare chaque paquet épinglé dans requirements.txt (ex: tornado==6.4.2) contre la base mondiale des vulnérabilités publiques (CVE / PyPA Advisory Database).',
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
    codeLabel: 'Lancer les 2 scanners de sécurité Python directement sur votre VM Ubuntu',
    codeExample: `# Dans votre environnement virtuel (.venv activé) :
pip install pip-audit bandit

# 1. SCA : vérifier que vos dépendances requirements.txt n'ont aucune CVE connue
pip-audit -r requirements.txt

# 2. SAST : scanner tout le dossier src/ contre les failles Python courantes
bandit -r src/ -ll`
  },
  {
    id: 'ci-ch7',
    title: '7. Culture CI d’Entreprise : Trunk-Based Development, « Stop the Line », Tests Flaky & Quality Gate',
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
    id: 'ci-ch8',
    title: '8. Industrialiser la CI en Réseau Privé : SonarQube (Quality Gate) & Nexus (Proxy PyPI Offline)',
    paragraphs: [
      "Dans une banque ou un réseau industriel déconnecté d'Internet, deux questions arrivent immédiatement dès le Jour 2 : comment suivre la qualité du code sur la durée pour 50 développeurs, et comment exécuter pip install sans accès à pypi.org ?",
      "• SonarQube Community (On-Premise :9000) : Centralise l'historique de vos bugs, failles OWASP, duplications et couverture Pytest (coverage.xml) avec la méthode « Clean as You Code » et un Quality Gate bloquant pour Jenkins.",
      "• Sonatype Nexus OSS / Artifactory (Proxy PyPI :8081) & Bundles Air-Gap : Met en cache interne tous vos paquets Python (.whl) via /etc/pip.conf. En mode Air-Gap strict (zéro réseau), pip download + pip install --no-index permet d'installer requirements.txt 100 % hors-ligne !"
    ],
    callout: {
      title: 'Pratique immédiate & Ateliers Dédiés (3h30)',
      body: "L'Étape 8 du TP Jour 2 vous fait créer votre premier bundle Python 100 % hors-ligne (pip download / --no-index) et générer le rapport coverage.xml pour SonarQube. Retrouvez les sessions complètes dans Addendum -> 5. Stack On-Premise -> 2. Nexus & Harbor et 3. SonarQube & Trivy."
    }
  },
  {
    id: 'ci-ch-acronyms',
    collapsible: true,
    collapsibleSummary: '9 acronymes & concepts détaillés du Jour 2',
    title: '9. Acronymes & Concepts Théoriques Détaillés du Jour 2 (DevSecOps, Shift-Left, SAST/DAST/SCA, CVE/CVSS, TDD/BDD)',
    paragraphs: [
      "Voici les définitions approfondies des acronymes de qualité logicielle, de tests et de sécurité applicative qui reviennent dans tous les rapports CI :"
    ],
    vocabTable: [
      {
        terme: 'DevSecOps',
        analogie: 'La sécurité intégrée à la chaîne de montage',
        role: 'Démarche qui intègre automatiquement les contrôles de sécurité (secrets, code, dépendances, images) dans le pipeline CI/CD au lieu de les subir en fin de projet.'
      },
      {
        terme: 'Shift-Left (Décaler à gauche)',
        analogie: 'Contrôler les freins à l’usine plutôt que sur l’autoroute',
        role: 'Principe consistant à exécuter tests et audits sécurité le plus tôt possible (« à gauche » de la frise) dès le poste du développeur, là où la correction coûte 100x moins cher.'
      },
      {
        terme: 'AST (Abstract Syntax Tree)',
        analogie: 'La radiographie grammaticale du code',
        role: 'Arbre syntaxique généré par les outils d’analyse statique (Ruff, Bandit) pour comprendre la structure logique d’un programme Python sans même l’exécuter.'
      },
      {
        terme: 'SAST vs DAST',
        analogie: 'Relire le plan d’une banque vs tester les serrures en vrai',
        role: 'SAST (Static) inspecte le code source au repos (Bandit, SonarQube) ; DAST (Dynamic) attaque l’application en fonctionnement par requêtes HTTP réelles (ex : OWASP ZAP).'
      },
      {
        terme: 'SCA (Software Composition Analysis)',
        analogie: 'Vérifier la date de péremption de chaque ingrédient',
        role: 'Audit automatique de toutes les bibliothèques tierces (requirements.txt, paquets OS) pour détecter celles qui contiennent une faille publique connue ou une licence interdite.'
      },
      {
        terme: 'CVE & CVSS (0 à 10)',
        analogie: 'Numéro de dossier médical + indice de gravité',
        role: 'Common Vulnerabilities and Exposures (identifiant mondial ex : CVE-2024-xxxx) accompagné du score CVSS (7.0–8.9 = HIGH, 9.0–10.0 = CRITICAL, bloquant en CI).'
      },
      {
        terme: 'TDD vs BDD',
        analogie: 'Écrire le contrôle avant le cours vs scénario client',
        role: 'Test-Driven Development (cycle Rouge -> Vert -> Refactor : écrire le test avant le code) vs Behavior-Driven Development (scénarios métier Étant donné / Quand / Alors).'
      },
      {
        terme: 'E2E, UAT & Smoke Test',
        analogie: 'Essai routier complet, remise des clés & coup de démarreur',
        role: 'E2E teste le parcours complet ; UAT (User Acceptance Testing) fait valider le métier final ; Smoke Test vérifie en 2 secondes au démarrage que le service répond sans erreur.'
      },
      {
        terme: 'Dette Technique',
        analogie: 'Des intérêts financiers sur des raccourcis de code',
        role: 'Coût caché accumulé lorsqu’on choisit des solutions rapides non testées ou dupliquées : mesurée en jours-homme par SonarQube pour éviter la paralysie du projet.'
      }
    ]
  }
];

export const CI_COMMAND_GROUPS_FR = [
  {
    category: '1. Environnement Virtuel Python (.venv), Dépendances & Cache Offline (Wheels / Nexus)',
    commands: [
      {
        cmd: 'python3 -m venv .venv && source .venv/bin/activate',
        description: 'Crée un environnement Python isolé (obligatoire sur Ubuntu 24.04 PEP 668) et l’active dans le terminal.',
        example: 'python3 -m venv .venv && source .venv/bin/activate && which python',
        output: '/home/ubuntu/bootcamp-cicd/pulse-order/.venv/bin/python'
      },
      {
        cmd: 'pip install -r requirements.txt',
        description: 'Installe exactement les versions figées (==) utilisées par l’équipe et le Runner CI.',
        example: 'pip install -r requirements.txt',
        output: 'Successfully installed tornado-6.4.2 pytest-8.3.4 ruff-0.9.6'
      },
      {
        cmd: 'pip download -r requirements.txt -d ./wheels',
        description: 'Télécharge tous les paquets .whl vérifiés dans un dossier local pour travailler 100 % hors-ligne.',
        example: 'pip download -r requirements.txt -d ./wheels && ls ./wheels | head -n 3',
        output: 'tornado-6.4.2-cp38-abi3-manylinux.whl  pytest-8.3.4-py3-none-any.whl'
      },
      {
        cmd: 'pip install --no-index --find-links=./wheels -r requirements.txt',
        description: 'Installe toute la stack à 0 octet Internet depuis le cache local (ou miroir interne Nexus :8081).',
        example: 'pip install --no-index --find-links=./wheels -r requirements.txt',
        output: 'Looking in links: ./wheels -> Installation hors-ligne réussie en 0,8s'
      },
      {
        cmd: 'pip freeze > requirements.txt',
        description: 'Exporte la liste exacte des paquets installés et leurs versions pour rendre la CI reproductible.',
        example: 'pip freeze | grep -E "tornado|pytest|ruff"',
        output: 'pytest==8.3.4   ruff==0.9.6   tornado==6.4.2'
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
        description: 'Vérifie tout le projet Python en < 50 ms (syntaxe, imports inutilisés F401, variables inconnues F821).',
        example: 'ruff check src/ tests/',
        output: 'All checks passed! (exit code 0)'
      },
      {
        cmd: 'ruff check --fix .',
        description: 'Corrige automatiquement les erreurs mécaniques simples (ex : nettoyage des imports morts).',
        example: 'ruff check --fix src/pricing.py',
        output: 'Found 1 error (1 fixed, 0 remaining).'
      },
      {
        cmd: 'ruff format --check .',
        description: 'Vérifie en lecture seule que la mise en page respecte le standard d’équipe (bloque en CI si mal formaté).',
        example: 'ruff format --check src/',
        output: '3 files already formatted'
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
        cmd: 'pytest -v',
        description: 'Lance toute la suite (tests/test_*.py) en affichant le verdict détaillé de chaque fonction de test.',
        example: 'pytest -v',
        output: 'tests/test_pricing.py::test_vip_discount PASSED [100%]'
      },
      {
        cmd: 'pytest -k "<mot>" -v',
        description: 'Exécute uniquement les tests dont le nom contient le mot-clé indiqué (gain de temps en développement).',
        example: 'pytest -k "promo" -v',
        output: '2 passed, 6 deselected in 0.04s'
      },
      {
        cmd: 'pytest -x --lf',
        description: 'S’arrête dès la 1re erreur (-x) et ne relance au tour suivant que les tests échoués (--lf = last failed).',
        example: 'pytest -x --lf',
        output: 'run-last-failure: rerun previous 1 failure first'
      },
      {
        cmd: 'pytest -v tests/test_api_integration.py',
        description: 'Démarre le vrai serveur Tornado en mémoire (AsyncHTTPTestCase) et teste /healthz et /api/quote.',
        example: 'pytest -v tests/test_api_integration.py',
        output: 'test_healthz_returns_200 PASSED  /  test_quote_valid PASSED'
      }
    ],
    sessionTitle: 'Cycle TDD / Régression : isoler et réparer un test précis en 5 secondes',
    sessionCode: `pytest -k "shipping" -v            # -> FAILED AssertionError: assert 12.0 == 0.0
nano src/pricing.py                # -> Correction du seuil de livraison gratuite (>= 100)
pytest --lf -v                     # -> Relance uniquement le test en échec : PASSED !`
  },
  {
    category: '4. Couverture >= 80 %, Sécurité (Bandit / pip-audit / SonarQube) & Portail CI',
    commands: [
      {
        cmd: 'pytest --cov=src --cov-report=term-missing --cov-fail-under=80',
        description: 'Exige >= 80 % de couverture sur src/ et affiche les numéros exacts des lignes oubliées (colonne Missing).',
        example: 'pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80',
        output: 'TOTAL coverage: 94.12% — Required test coverage of 80% reached.'
      },
      {
        cmd: 'bandit -r src/ -ll',
        description: 'Scanner SAST : analyse src/ pour bloquer les failles de sévérité moyenne/haute (secrets, eval, SQLi).',
        example: 'bandit -r src/ -ll',
        output: 'No issues identified. (0 High / 0 Medium)'
      },
      {
        cmd: 'pip-audit -r requirements.txt',
        description: 'Scanner SCA : confronte vos versions Python à la base publique des vulnérabilités CVE.',
        example: 'pip-audit -r requirements.txt',
        output: 'No known vulnerabilities found'
      },
      {
        cmd: 'sonar-scanner -Dsonar.projectKey=pulse-order -Dsonar.host.url=http://127.0.0.1:9000',
        description: 'Envoie le rapport de couverture coverage.xml au serveur SonarQube On-Premise (:9000) pour valider la Quality Gate.',
        example: 'pytest --cov=src --cov-report=xml && sonar-scanner -Dsonar.projectKey=pulse-order',
        output: 'QUALITY GATE STATUS: PASSED (0 Bugs, 0 Vulnerabilities, Cov 94%)'
      },
      {
        cmd: './scripts/ci-gate.sh && echo $?',
        description: 'Exécute l’intégralité du portail qualité local avant git push et vérifie le code retour UNIX (0 = VERT).',
        example: './scripts/ci-gate.sh && echo "Code sortie : $?"',
        output: '[CI GATE PASSED] -> Code sortie : 0'
      }
    ],
    sessionTitle: 'Lancer tout le Portail Qualité local exactement comme le Runner CI',
    sessionCode: `set -euo pipefail
ruff check .
bandit -r src/ -ll
pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80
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
    title: '1. Le principe « Build Once, Deploy Anywhere » (Construire une fois, déployer partout)',
    paragraphs: [
      "Maintenant que votre code est proprement versionné (Jour 1) et validé par des tests automatisés (Jour 2), une question cruciale se pose : comment transporter cette application jusqu'aux serveurs de pré-production puis de production sans mauvaise surprise ?",
      "L'erreur classique consiste à copier les fichiers source bruts sur chaque serveur puis à relancer pip install sur place. Si un serveur a une version différente de Python (ex : 3.10 au lieu de 3.12), si un paquet PyPI a changé entre-temps ou si le réseau coupe à moitié, la production tombe en panne.",
      "En DevOps, on fabrique un seul paquet scellé, numéroté et immuable appelé un Artefact (une Image de Conteneur Docker ou une archive .tar.gz scellée en SHA-256). Ce paquet exact traverse tous les environnements sans jamais être reconstruit : seules les variables d'environnement (URL de base de données, port, clés API) changent selon qu'il tourne en Staging ou en Production."
    ],
    mermaidDiagram: `flowchart LR
  SRC["Code validé (CI Verte)"] --> AUDIT["1. Audit Sécurité\nDockerfile (6 règles)"]
  AUDIT --> PKG["2. Build Image Immuable\npulse-order-tornado:1.0.0"]
  PKG --> SHA["3. Scellé SHA-256\n+ SBOM (sbom.json)"]
  SHA --> STG["Pré-production\n(ENV=staging)"]
  SHA --> PRD["Production\n(ENV=production)"]`,
    mermaidCaption: 'Principe Build Once, Deploy Anywhere : les mêmes octets vérifiés sont déployés partout.',
    vocabTable: [
      {
        terme: 'Artefact Immuable',
        analogie: 'Une boîte de conserve scellée et datée',
        role: 'Paquet compilé/assemblé une seule fois (image Docker ou .tar.gz) qu’on ne modifie plus jamais entre Staging et Production.'
      },
      {
        terme: 'Conteneur vs Machine Virtuelle (VM)',
        analogie: 'Un appartement dans un immeuble vs une maison entière',
        role: 'Une VM (VMware) embarque un OS complet + noyau (Go de RAM, 30s au démarrage). Un conteneur partage le noyau Linux de l’hôte (Mo de RAM, démarre en 0,2s).'
      },
      {
        terme: 'Dockerfile',
        analogie: 'La recette de cuisine écrite',
        role: 'Fichier texte versionné dans Git listant les instructions exactes pour fabriquer l’image (FROM, COPY, RUN, USER, HEALTHCHECK, CMD).'
      },
      {
        terme: 'Image Docker & Couches (Layers)',
        analogie: 'Des calques transparents empilés en lecture seule',
        role: 'Chaque instruction RUN/COPY crée une couche en cache. Si requirements.txt ne change pas, Docker réutilise la couche en 0,1s.'
      },
      {
        terme: 'Volume Docker (-v)',
        analogie: 'Un disque dur externe branché au conteneur',
        role: 'Un conteneur est éphémère : ses fichiers internes disparaissent à docker rm. Un Volume persiste les données (ex : base PostgreSQL) sur l’hôte.'
      },
      {
        terme: 'Registry Privé (Harbor / registry:2 / GHCR)',
        analogie: 'L’App Store interne de vos images',
        role: 'Serveur privé interne (ex : localhost:5000, Harbor, Nexus en banque) ou cloud (GHCR) où la CI pousse vos images (docker push) et où la production les télécharge (docker pull).'
      },
      {
        terme: 'Empreinte SHA-256 (Digest)',
        analogie: 'L’ADN infalsifiable d’un fichier',
        role: 'Signature mathématique de 64 caractères : si un seul octet change dans l’image ou l’archive, le SHA-256 change totalement.'
      },
      {
        terme: 'SBOM',
        analogie: 'La liste des ingrédients sur un emballage',
        role: 'Inventaire complet (Software Bill of Materials) de tous les paquets embarqués dans l’image pour réagir vite face à une faille CVE.'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'FROM python:latest\n+ COPY . . tout en haut',
        danger: ":latest peut passer à Python 3.13 du jour au lendemain, invalide le cache pip à chaque virgule modifiée, et copie .git/ et .env à l'intérieur de l'image !",
        ingenieur: 'FROM python:3.12.8-slim\n+ .dockerignore\n+ COPY requirements.txt avant src/'
      },
      {
        aveugle: 'Dockerfile sans USER\n(tourne en root uid=0)',
        danger: "Par défaut, le processus dans Docker est root (uid=0). Si un pirate exploite une faille dans votre API, il dispose des droits administrateur dans le conteneur.",
        ingenieur: 'useradd --uid 10001 appuser\nUSER appuser'
      },
      {
        aveugle: 'Écouter sur 127.0.0.1\ndans le conteneur',
        danger: "Un conteneur possède sa propre interface loopback isolée : écouter sur 127.0.0.1 à l'intérieur bloque 100 % du trafic venant de la VM hôte (Empty reply from server).",
        ingenieur: "0.0.0.0 dans l'app Python\n+ -p 127.0.0.1:8881:8888 sur l'hôte"
      },
      {
        aveugle: 'CMD "python -m src.app"\n(forme shell)',
        danger: "Lance /bin/sh -c en PID 1 : lors d'un docker stop, le signal SIGTERM n'est jamais transmis à Python, qui finit tué brutalement (SIGKILL) après 10 secondes.",
        ingenieur: 'CMD ["python", "-m", "src.app"]\n(forme exec directe en PID 1)'
      }
    ]
  },
  {
    id: 'd3-ch2',
    title: '2. Conteneurs Docker, Images, Réseau (-p), Multi-Stage & Cache par Couches',
    paragraphs: [
      "Avant les années 1950, charger un cargo prenait une semaine car les sacs de blé, les caisses en bois et les tonneaux avaient tous des tailles différentes. L'invention du conteneur maritime standardisé a révolutionné le commerce mondial : peu importe ce qu'il y a à l'intérieur, n'importe quel bateau, train ou camion sait le transporter.",
      "Un Conteneur Docker applique exactement cette idée au logiciel : il enferme dans une boîte standardisée votre application + Python 3.12.8 exact + Tornado + ses dépendances système. Que vous lanciez ce conteneur sur votre VM Ubuntu, sur un serveur d'entreprise ou sur Kubernetes/Cloud Run, il se comporte au millimètre près de la même façon."
    ],
    vocabTable: [
      {
        terme: 'Dockerfile',
        analogie: 'La recette de cuisine écrite',
        role: "Fichier texte versionné dans Git listant étape par étape comment assembler l'image (FROM, COPY, RUN, USER, HEALTHCHECK, CMD)."
      },
      {
        terme: 'Image Docker',
        analogie: 'Le moule figé / l’instantané en lecture seule',
        role: "Paquet immuable généré à partir du Dockerfile (ex: pulse-order-tornado:1.0.0). Ne change jamais une fois créé."
      },
      {
        terme: 'Conteneur',
        analogie: 'Le plat en train de tourner en mémoire',
        role: "Une instance vivante d'une Image. On peut lancer 1, 10 ou 100 conteneurs identiques à partir d'une seule Image."
      },
      {
        terme: 'Registry (Harbor / localhost:5000 / GHCR)',
        analogie: 'La bibliothèque interne d’images',
        role: 'Serveur privé (auto-hébergé on-premise ou cloud en option) où la CI pousse les Images (docker push) et où la production les télécharge (docker pull).'
      }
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
      }
    ]
  },
  {
    id: 'd3-ch3',
    title: '3. Les 6 Règles d’Or d’un Dockerfile de Production',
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
    title: '4. Empreinte Cryptographique SHA-256, SBOM & Cycle Registry (tag / push / pull)',
    paragraphs: [
      "Comment prouver qu'une image ou archive téléchargée sur un serveur de production est bien exactement celle construite par votre pipeline CI 5 minutes plus tôt, sans aucune altération ?",
      "• L'Empreinte SHA-256 (sha256sums.txt / Docker Digest) : C'est une signature mathématique de 64 caractères calculée sur tous les octets du fichier. Si un seul bit change, l'empreinte change totalement et sha256sum -c bloque le déploiement.",
      "• Le SBOM (Software Bill of Materials — sbom.json) : Voyez-le comme la liste des ingrédients sur un paquet alimentaire. Il recense automatiquement la version exacte de Python et chaque paquet embarqué (tornado==6.4.2, etc.). Si une faille publique (CVE) est publiée demain, votre équipe sait en 2 secondes quels services mettre à jour."
    ],
    codeLabel: 'Cycle Registry : 100 % On-Premise / Offline-First (localhost:5000 ou Harbor) & Option Cloud (ghcr.io)',
    codeExample: `# === VOIE 1 (OFFLINE-FIRST / ON-PREMISE) : Registry privé local sur votre VM Ubuntu ===
# 1. Démarrer un Registry Docker privé interne sur le port 5000 (zéro cloud, zéro GitHub) :
docker run -d -p 5000:5000 --restart=always --name registry-local registry:2

# 2. Étiqueter (tag) et pousser l'image vers votre Registry privé (en entreprise : harbor.interne.local) :
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0

# 3. Télécharger l'image depuis le Registry privé (ou transfert air-gapped sans réseau : docker save / docker load) :
docker pull localhost:5000/pulse-order-tornado:1.0.0
# Transfert 100 % hors-ligne (clé USB / réseau air-gapped) :
# docker save pulse-order-tornado:1.0.0 -o pulse-order-1.0.0.tar && docker load -i pulse-order-1.0.0.tar

# === VOIE 2 (OPTION CLOUD) : GitHub Container Registry (ghcr.io) ===
# echo "$GHCR_TOKEN" | docker login ghcr.io -u VOTRE_PSEUDO --password-stdin
# docker tag pulse-order-tornado:1.0.0 ghcr.io/VOTRE_PSEUDO/pulse-order-tornado:1.0.0
# docker push ghcr.io/VOTRE_PSEUDO/pulse-order-tornado:1.0.0`
  },
  {
    id: 'd3-ch5',
    title: '5. Sous le Capot de Docker : Conteneur vs VM, Namespaces, cgroups, OverlayFS & Volumes',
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
        quand: 'Uniquement en développement local (hot-reload) ou pour injecter un fichier de config en lecture seule (:ro).'
      }
    ]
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
    id: 'd3-ch-acronyms',
    collapsible: true,
    collapsibleSummary: '8 acronymes & concepts détaillés du Jour 3',
    title: '7. Acronymes & Concepts Théoriques Détaillés du Jour 3 (OCI, CNCF, Immutable Infra, Pets vs Cattle, IaaS/PaaS/SaaS/FaaS)',
    paragraphs: [
      "Au-delà de Docker, l'écosystème conteneur et cloud-native repose sur des standards ouverts et des modèles d'hébergement qu'il faut savoir distinguer précisément :"
    ],
    vocabTable: [
      {
        terme: 'OCI (Open Container Initiative)',
        analogie: 'La norme ISO des conteneurs maritimes',
        role: 'Standard industriel ouvert définissant le format des images et runtimes de conteneurs : une image construite avec Docker tourne de façon identique sous Podman, containerd ou Kubernetes.'
      },
      {
        terme: 'CNCF (Cloud Native Computing Foundation)',
        analogie: 'L’organisme gardien des standards modernes',
        role: 'Fondation open-source (Linux Foundation) qui héberge et fait évoluer Kubernetes, Prometheus, ArgoCD, Harbor, OpenTelemetry et l’écosystème cloud-native.'
      },
      {
        terme: 'On-Premise vs IaaS / PaaS / SaaS',
        analogie: 'Cuisiner chez soi vs louer une cuisine vs restaurant',
        role: 'On-Premise = vos propres serveurs ; IaaS = VMs et réseau loués ; PaaS = environnement d’exécution géré sans administrer l’OS ; SaaS = logiciel prêt à l’emploi.'
      },
      {
        terme: 'FaaS / Serverless',
        analogie: 'Un taxi à la course plutôt que posséder une voiture',
        role: 'Function as a Service : exécution de fonctions à la demande facturées à la milliseconde, sans serveur permanent à provisionner ni à patcher.'
      },
      {
        terme: 'Immutable Infrastructure',
        analogie: 'Remplacer une ampoule plutôt que la souder sous tension',
        role: 'Ne jamais modifier un serveur ou un conteneur en place : à chaque changement, on construit une nouvelle image propre testée et on remplace l’ancienne.'
      },
      {
        terme: 'Pets vs Cattle',
        analogie: 'Animal de compagnie unique vs troupeau standardisé',
        role: 'Métaphore célèbre : abandonner les serveurs artisanaux irremplaçables (Pets) au profit de conteneurs/VMs identiques détruits et recréés automatiquement en 2 secondes (Cattle).'
      },
      {
        terme: 'Namespaces, cgroups & OverlayFS',
        analogie: 'Cloisons, compteur électrique et calques superposés',
        role: 'Les 3 briques du noyau Linux qui créent un conteneur : Namespaces (vue isolée PID/réseau), cgroups (quotas RAM/CPU) et OverlayFS (couches lecture seule + écriture éphémère).'
      },
      {
        terme: 'SBOM (CycloneDX / SPDX)',
        analogie: 'L’étiquette nutritionnelle officielle d’un produit',
        role: 'Software Bill of Materials : inventaire standardisé de tous les paquets système et Python embarqués dans une image pour réagir en 2 minutes face à une nouvelle CVE mondiale.'
      }
    ]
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
    title: '1. Stratégie Offline-First (On-Premise) : De ci-gate.sh à Jenkins (Souverain), puis GitHub Actions / GitLab CI',
    paragraphs: [
      "Au Jour 2, nous avons écrit un script local (scripts/ci-gate.sh) exécuté manuellement sur notre VM Ubuntu. Pour supprimer le risque d'oubli humain, on confie l'exécution automatique à un orchestrateur CI/CD piloté par un fichier versionné dans Git (« Pipeline as Code »).",
      "Philosophie de ce Bootcamp — Offline-First & Souveraineté Entreprise : Si vous travaillez dans une banque, un opérateur télécom ou une administration, il est souvent STRICTEMENT INTERDIT d'envoyer le code source vers un cloud tiers comme GitHub ! C'est exactement pourquoi nous travaillons sur une VM Ubuntu VMware capable de faire tourner toute la chaîne 100 % en local (on-premise) :",
      "• 1. Voie Principale On-Premise / Souveraine — Jenkins (Jenkinsfile) : S'installe directement sur votre serveur Ubuntu interne, relié à votre dépôt Git local (git init --bare ou GitLab/Gitea interne), sans aucune dépendance Internet ni SaaS. (Voir aussi le tutoriel complet dédié dans l'onglet Addendum -> 3. Jenkins.)",
      "• 2. Option Cloud / SaaS — GitHub Actions (.github/workflows/ci-pipeline.yml) & GitLab CI (.gitlab-ci.yml) : Si votre entreprise utilise GitHub ou un GitLab interne, la syntaxe YAML déclarative applique exactement les mêmes principes (déclencheurs, parallélisme, needs:, matrices, secrets) et exécute exactement les mêmes commandes (ruff, pytest, docker build) !",
      "• 3. Au-delà de Git & Jenkins (Usine Logicielle Complète On-Premise) : Dans un réseau bancaire fermé, il faut aussi une forge Git interne (Gitea / GitLab CE), un proxy de dépendances PyPI/Docker (Nexus / Harbor), un scanner offline (SonarQube / Trivy), un coffre de secrets (HashiCorp Vault), le déploiement multi-serveurs (Ansible / ArgoCD) et la supervision (Prometheus + Grafana + Loki). Retrouvez l'architecture complète + un labo Docker Compose prêt à lancer dans Addendum -> 5. Stack On-Premise (Offline)."
    ],
    mermaidDiagram: `flowchart LR
  EVT["Événement Git\n(push / Pull Request)"] --> J1["Job 1a : Linter\n& Secrets"]
  EVT --> J1B["Job 1b : Audit\nDockerfile"]
  J1 -->|"needs (exit 0)"| J2["Job 2 : Tests Unitaires\n& Intégration"]
  J1B -->|"needs (exit 0)"| J2
  J2 -->|"needs (exit 0)"| J3["Job 3 : Build Artefact\n& Push Registry"]`,
    mermaidCaption: 'Graphe de dépendances (DAG) : les contrôles rapides tournent en parallèle, puis le build attend que tout soit vert.',
    vocabTable: [
      {
        terme: 'Workflow / Pipeline',
        analogie: 'La chaîne de montage complète',
        role: 'Fichier YAML (.github/workflows/ci-pipeline.yml) décrivant toute l’automatisation déclenchée par un événement Git.'
      },
      {
        terme: 'Webhook (Événement on:)',
        analogie: 'La sonnette qui réveille le robot',
        role: 'Notification HTTP envoyée instantanément par GitHub/GitLab dès qu’un push, une PR ou un tag survient.'
      },
      {
        terme: 'Job & Step',
        analogie: 'Un poste de travail (Job) et ses gestes (Steps)',
        role: 'Chaque Job tourne sur sa propre VM isolée ; les Steps s’exécutent séquentiellement dans ce Job.'
      },
      {
        terme: 'DAG & needs:',
        analogie: 'L’ordre obligatoire des recettes',
        role: 'Graphe Acyclique Dirigé : les Jobs sans needs: tournent en parallèle ; build-and-smoke attend needs: [lint, tests].'
      },
      {
        terme: 'Matrice (strategy.matrix)',
        analogie: 'Tester sur plusieurs tailles d’écran d’un coup',
        role: 'Duplique automatiquement un Job sur plusieurs versions (ex : Python 3.11 et 3.12) sans copier-coller le YAML.'
      },
      {
        terme: 'Runner (Cloud vs Self-Hosted)',
        analogie: 'L’ouvrier Linux qui exécute les commandes',
        role: 'VM Ubuntu éphémère louée dans le cloud GitHub (ubuntu-latest) ou agent installé sur votre propre VM Ubuntu VMware.'
      },
      {
        terme: 'OIDC (Auth sans secret statique)',
        analogie: 'Un badge visiteur valable 5 minutes',
        role: 'Permet au Runner CI de s’authentifier vers Google Cloud / AWS via un jeton cryptographique éphémère au lieu de stocker une clé permanente.'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'Cliquer 4 fois sur\n« Relancer le build »',
        danger: "Espérer qu'un pipeline ROUGE devienne VERT par magie gaspille les agents CI et cache un test instable (flaky) ou une vraie panne réseau/dépendance.",
        ingenieur: 'Ouvrir le 1er stage en échec,\nlire le log exact et reproduire en local'
      },
      {
        aveugle: 'pytest || true\n(pour « forcer » le passage)',
        danger: "Ajouter || true force le code de sortie à 0 même si 50 tests échouent : Jenkins croit que tout va bien et déploie une version cassée en production !",
        ingenieur: 'Ne JAMAIS masquer exit != 0 ;\ncorriger le bug avant de livrer'
      },
      {
        aveugle: 'Écrire un mot de passe\ndans Jenkinsfile / YAML',
        danger: "Le secret reste gravé à jamais dans l'historique Git (.git/objects/) et s'affiche parfois en clair dans la console des builds.",
        ingenieur: 'withCredentials(...) Jenkins\nou HashiCorp Vault (vault kv get)'
      },
      {
        aveugle: 'Créer ses pipelines à la\nsouris dans l’UI web',
        danger: "Un job « Freestyle » cliqué à la main n'a ni historique Git, ni revue par un pair, et disparaît si la VM Jenkins crashe sans sauvegarde.",
        ingenieur: 'Pipeline-as-Code versionné :\nJenkinsfile à la racine du dépôt'
      }
    ]
  },
  {
    id: 'd4-ch2',
    title: '2. Voie Souveraine On-Premise : Jenkins LTS, Architecture Controller/Agent & Jenkinsfile Déclaratif',
    paragraphs: [
      "Dans les grandes entreprises (banques, télécoms, industrie, défense) où le code ne quitte jamais le réseau interne, Jenkins LTS reste l'orchestrateur CI/CD open-source de référence. Savoir lire et écrire un Jenkinsfile est l'une des compétences les plus recherchées sur le marché.",
      "• Architecture Controller / Agent : Le Jenkins Controller (interface web sur le port 8090) gère les webhooks Git, le coffre-fort de secrets (Credentials), les plugins et l'affichage des logs, mais en production il délègue les builds lourds à des machines ouvrières appelées Agents (VMs Linux, conteneurs Docker ou Pods Kubernetes).",
      "• Jenkinsfile Déclaratif vs Freestyle : Autrefois, on configurait Jenkins en cliquant dans des formulaires web (jobs « Freestyle ») — impossible à versionner dans Git ! Aujourd'hui, on écrit un fichier texte nommé « Jenkinsfile » (syntaxe Groovy déclarative : pipeline, agent, stages, steps, post) commité à la racine du dépôt aux côtés du code.",
      "• Gestion des secrets (withCredentials) : Les tokens et clés SSH sont stockés chiffrés dans Manage Jenkins -> Credentials (ou HashiCorp Vault), puis injectés temporairement dans un bloc withCredentials(...) sans jamais apparaître en clair dans le Jenkinsfile ni dans la console."
    ],
    mermaidDiagram: `flowchart LR
  GIT["Dépôt Git Interne\n(Bare / Gitea + Jenkinsfile)"] -->|"Webhook HTTP"| CTRL["Jenkins Controller (:8090)\n(UI Web · Credentials · Orchestrateur)"]
  CTRL -->|"Délègue les stages"| A1["Agent Linux 1\n(Ruff + Pytest)"]
  CTRL -->|"Délègue le build"| A2["Agent Docker 2\n(Build + Smoke Test)"]
  A1 -->|"Statut + Logs"| CTRL
  A2 -->|"Image Push Registry"| REG["Registry Privé\n(localhost:5000 / Harbor)"]`,
    mermaidCaption: 'Architecture Jenkins On-Premise : le Controller orchestre et délègue le travail réel aux Agents internes.',
    codeLabel: 'Jenkinsfile complet et commenté pour PulseOrder (Python 3.12 + Tornado + Docker)',
    codeExample: `// Jenkinsfile — Pipeline Déclaratif versionné à la racine du dépôt Git
pipeline {
    agent any   // Exécute sur un Agent Jenkins disponible (Linux / Docker)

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
      "• HashiCorp Vault / OpenBao (Port 8200) : Remplace les fichiers .env en clair et les secrets cloud (AWS Secrets Manager / GitHub Secrets). Vault chiffre vos mots de passe DB et clés API en KV v2, authentifie Jenkins via AppRole (token éphémère 15 min + Policy moindre privilège), et sert même d'Autorité de Certification (PKI) pour vos certificats HTTPS Nginx du Jour 5 !"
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
    id: 'd4-ch-acronyms',
    collapsible: true,
    collapsibleSummary: '12 acronymes & concepts détaillés du Jour 4',
    title: '8. Acronymes & Concepts Théoriques Détaillés du Jour 4 (DORA, CALMS, IaC, CaC, PaC, IAM, RBAC, Zero Trust, SSO, OIDC, JWT, OWASP)',
    paragraphs: [
      "L'orchestration CI/CD et la gestion des accès mobilisent les grands concepts de gouvernance, d'identité et de mesure de performance DevOps — chacun expliqué individuellement sans rien supposer :"
    ],
    vocabTable: [
      {
        terme: 'DORA Metrics (Les 4 indicateurs)',
        analogie: 'Le tableau de bord scientifique d’une équipe DevOps',
        role: 'Mesure objective de la maturité logicielle : (1) Fréquence de déploiement, (2) Lead Time (délai commit -> prod), (3) Change Failure Rate (% d’échecs) et (4) MTTR (temps de restauration).'
      },
      {
        terme: 'CALMS',
        analogie: 'Les 5 piliers humains et techniques du DevOps',
        role: 'Culture (collaboration sans silos), Automation (pipelines), Lean (petits lots rapides), Measurement (métriques réelles) et Sharing (partage des connaissances).'
      },
      {
        terme: 'IaC (Infrastructure as Code)',
        analogie: 'Plan d’architecte exécutable de vos serveurs',
        role: 'Créer et détruire automatiquement des machines virtuelles, réseaux, disques et pare-feux à partir de fichiers texte versionnés dans Git (ex : Terraform / OpenTofu).'
      },
      {
        terme: 'CaC (Configuration as Code)',
        analogie: 'Liste de réglages appliquée à l’identique sur chaque OS',
        role: 'Automatiser l’installation des paquets Linux, fichiers Nginx et services à l’intérieur des serveurs existants de manière reproductible (ex : playbooks Ansible).'
      },
      {
        terme: 'PaC (Policy as Code)',
        analogie: 'Le règlement intérieur vérifié par un robot',
        role: 'Traduire les règles de sécurité et conformité d’entreprise (ex : « zéro conteneur root ») en code évalué automatiquement avant chaque déploiement (ex : Open Policy Agent).'
      },
      {
        terme: 'DAG (Directed Acyclic Graph)',
        analogie: 'Un plan de chantier sans boucle infinie',
        role: 'Graphe orienté acyclique décrivant l’ordre d’exécution et le parallélisme des stages d’un pipeline (ex : Build attend que Lint ET Tests soient verts).'
      },
      {
        terme: 'IAM (Identity & Access Management)',
        analogie: 'L’annuaire officiel de qui a droit d’entrer',
        role: 'Système centralisant la création des comptes humains ou machines (pipelines), leur authentification et la vérification de leurs permissions.'
      },
      {
        terme: 'RBAC (Role-Based Access Control)',
        analogie: 'Attribuer des clés à un métier plutôt qu’à un prénom',
        role: 'Contrôle d’accès basé sur les rôles : on donne des droits à un rôle (Lecteur, Développeur, Déployeur) puis on assigne les utilisateurs à ce rôle pour faciliter les audits.'
      },
      {
        terme: 'Zero Trust (Zéro Confiance)',
        analogie: 'Contrôler le badge à chaque porte, même dans le bâtiment',
        role: 'Architecture de sécurité qui ne fait jamais confiance par défaut au réseau interne : chaque requête humaine ou machine (Jenkins -> Vault) doit s’authentifier explicitement.'
      },
      {
        terme: 'SSO (Single Sign-On)',
        analogie: 'Un seul passeport pour tous les outils de l’entreprise',
        role: 'Authentification unique permettant à un ingénieur de se connecter une seule fois pour accéder à Gitea, Jenkins, Vault et Grafana (et de révoquer son accès en 1 clic à son départ).'
      },
      {
        terme: 'OIDC & JWT',
        analogie: 'Protocole de contrôle + visa cryptographique signé',
        role: 'OpenID Connect (protocole moderne permettant d’obtenir une identité temporaire sans mot de passe statique) émettant un JSON Web Token (jeton signé auto-porteur et daté).'
      },
      {
        terme: 'OWASP Top 10 & Webhook',
        analogie: 'Top 10 des failles web + sonnette instantanée',
        role: 'OWASP publie les 10 failles web majeures à bloquer en priorité. Un Webhook est une requête HTTP envoyée instantanément par Gitea à Jenkins dès qu’un git push arrive (contrairement au Polling périodique).'
      }
    ]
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
        description: '(Option GitHub Cloud) Liste les exécutions distantes et affiche directement les lignes d’erreur.',
        example: 'gh run list --limit 3',
        output: 'completed  success  feat: promo codes  ci-pipeline.yml  38s'
      },
      {
        cmd: 'sudo ./svc.sh status',
        description: '(Option Runner Hybride) Vérifie le démon systemd d’un Self-Hosted Runner installé sur la VM Ubuntu.',
        example: 'sudo ./svc.sh status',
        output: 'active (running) — Listening for Jobs'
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
    title: '1. Livraison Continue vs Déploiement Continu & Les 3 Environnements',
    paragraphs: [
      "Arrivé au Jour 5, le code est testé et empaqueté automatiquement. Il reste l'étape la plus sensible : mettre l'application entre les mains des vrais utilisateurs sans jamais provoquer de panne visible.",
      "Le sigle « CD » regroupe deux pratiques complémentaires : en Continuous Delivery (Livraison Continue), chaque version verte est prête à être livrée à tout moment mais un humain clique sur le bouton final de mise en production ; en Continuous Deployment (Déploiement Continu), même ce clic disparaît et chaque changement validé part automatiquement en production.",
      "Pour sécuriser ce voyage, les équipes séparent toujours 3 environnements : Développement (la VM Ubuntu locale du développeur), Pré-production / Staging (le sosie exact de la production pour tester en conditions réelles) et Production (les vrais clients)."
    ],
    vocabTable: [
      {
        terme: 'Delivery vs Deployment',
        analogie: 'Colis prêt au clic vs livraison automatique',
        role: 'Continuous Delivery : prêt à déployer à tout moment avec validation humaine ; Continuous Deployment : chaque commit vert part automatiquement en prod.'
      },
      {
        terme: 'Reverse Proxy (Nginx)',
        analogie: 'L’hôtesse d’accueil & aiguilleur réseau',
        role: 'Reçoit les requêtes HTTPS (:443) des clients, gère le certificat TLS et relaie vers le bon port interne local (:8881 Bleu ou :8882 Vert).'
      },
      {
        terme: 'Blue / Green + Warm Standby',
        analogie: '2 pistes d’atterrissage parallèles',
        role: 'v2 démarre sur le slot inactif, passe les sondes /healthz, Nginx bascule en 0 ms et l’ancien slot reste chaud en veille pour un rollback en 1 seconde.'
      },
      {
        terme: 'Canary Release',
        analogie: 'Tester l’eau avec 5 % des visiteurs',
        role: 'Envoie 5 % du trafic réel sur v2 pour surveiller les erreurs 5xx avant d’ouvrir à 25 %, 50 % puis 100 %.'
      },
      {
        terme: 'Sonde /healthz (Readiness)',
        analogie: 'Le feu vert « prêt à servir »',
        role: 'Route HTTP renvoyant 200 OK si la base/cache sont prêts, ou 503 Service Unavailable pour empêcher Nginx/K8s d’envoyer des clients.'
      },
      {
        terme: 'Rollback (< 1 seconde)',
        analogie: 'La marche arrière d’urgence',
        role: 'Rebascule instantanément Nginx (ou le Service Kubernetes) vers la version précédente stable sans reconstruire ni redémarrer.'
      },
      {
        terme: 'SLI / SLO',
        analogie: 'La mesure réelle vs la promesse client',
        role: 'SLI = taux réel mesuré (ex: 99,94 % de requêtes réussies) ; SLO = objectif contractuel minimal (ex: >= 99,9 %).'
      }
    ],
    blindTrapsTable: [
      {
        aveugle: 'sudo systemctl restart nginx\nen pleine production',
        danger: "Coupe immédiatement tous les processus workers et interrompt brutalement les paiements et téléchargements des clients connectés à cet instant.",
        ingenieur: 'sudo nginx -t &&\nsudo systemctl reload nginx'
      },
      {
        aveugle: 'docker stop app &&\ndocker run app:v2',
        danger: "Pendant les 5 à 30 secondes où l'ancien conteneur est éteint et le nouveau démarre, tous vos utilisateurs reçoivent une page d'erreur 502 Bad Gateway !",
        ingenieur: 'Blue/Green (:8881 / :8882)\n+ bascule après /healthz 200 OK'
      },
      {
        aveugle: '« docker ps dit Up,\ndonc la prod marche ! »',
        danger: "Un processus Python peut rester « Up » dans Docker tout en étant bloqué (deadlock) ou en renvoyant HTTP 500 sur 100 % des commandes clients.",
        ingenieur: 'Sonde réelle curl -fsS /healthz\n+ alertes Prometheus (taux 5xx)'
      },
      {
        aveugle: 'Modifier un fichier .py\nen SSH direct sur la prod',
        danger: "Crée une dérive (« Configuration Drift ») non testée, non tracée dans Git, qui sera silencieusement écrasée dès le prochain déploiement automatique.",
        ingenieur: 'Rollback < 1s vers le slot sain,\npuis correctif propre via Git -> CI'
      }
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
    id: 'd5-ch6',
    title: '6. Passer de 1 à 100 Serveurs On-Premise : Ansible, ArgoCD (GitOps) & Prometheus / Grafana',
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
    id: 'd5-ch-acronyms',
    collapsible: true,
    collapsibleSummary: '16 acronymes & concepts SRE, Réseau & K8s détaillés',
    title: '7. Acronymes & Concepts Théoriques Détaillés du Jour 5 (SRE, SLI/SLO/SLA, Error Budget, MTTR, RTO/RPO, RCA, mTLS, LB/CDN/WAF, K8s, OTel, FinOps)',
    paragraphs: [
      "En production critique, chaque sigle a un sens opérationnel précis. Voici chaque concept déplié individuellement pour éliminer toute ambiguïté :"
    ],
    vocabTable: [
      {
        terme: 'SRE (Site Reliability Engineering)',
        analogie: 'Traiter l’exploitation comme de l’ingénierie logicielle',
        role: 'Discipline popularisée par Google qui automatise les opérations, fixe des objectifs mesurables et remplace les tâches manuelles répétitives (« toil ») par du code.'
      },
      {
        terme: 'SLI & SLO',
        analogie: 'Le compteur de vitesse réel vs la vitesse cible visée',
        role: 'SLI (Service Level Indicator) = mesure réelle observée (ex : 99,95 % de requêtes réussies). SLO (Service Level Objective) = objectif interne que l’équipe s’engage à tenir (ex : 99,9 %).'
      },
      {
        terme: 'SLA & Error Budget',
        analogie: 'Contrat financier client & quota d’erreurs autorisé',
        role: 'SLA (Service Level Agreement) = contrat juridique avec pénalités. Error Budget = marge de panne tolérée par le SLO (0,1 % = 43 min/mois) ; une fois épuisée, on gèle les nouveautés pour stabiliser.'
      },
      {
        terme: 'MTTD, MTTR & MTBF',
        analogie: 'Voir la panne, réparer la panne & durée sans panne',
        role: 'MTTD (Mean Time To Detect) : délai pour détecter ; MTTR (Mean Time To Recover) : délai pour rétablir (< 1s en Blue/Green !) ; MTBF (Mean Time Between Failures) : intervalle moyen sain.'
      },
      {
        terme: 'RTO (Recovery Time Objective)',
        analogie: 'Durée maximale de coupure tolérée par l’entreprise',
        role: 'Temps maximum acceptable pendant lequel le service peut rester indisponible après un sinistre majeur (incendie datacenter, panne totale) avant de causer un préjudice critique.'
      },
      {
        terme: 'RPO (Recovery Point Objective)',
        analogie: 'Perte maximale de données tolérée dans le temps',
        role: 'Âge maximal de la dernière sauvegarde utilisable après un crash (ex : un RPO de 5 minutes impose de répliquer ou sauvegarder la base au moins toutes les 5 minutes).'
      },
      {
        terme: 'PRA / DRP & RCA',
        analogie: 'Plan de secours testé & enquête sans blâme',
        role: 'PRA / DRP (Plan de Reprise d’Activité) : procédure de bascule vers un site de secours. RCA (Root Cause Analysis) : analyse factuelle de la cause racine dans un Post-Mortem sans blâme.'
      },
      {
        terme: 'DNS (Domain Name System)',
        analogie: 'L’annuaire téléphonique mondial d’Internet',
        role: 'Traduit automatiquement un nom humain mémorisable (api.pulse-order.fr) en adresse IP numérique comprise par les routeurs.'
      },
      {
        terme: 'TLS, mTLS & PKI',
        analogie: 'Enveloppe scellée + double vérification de passeport',
        role: 'TLS chiffre HTTPS ; mTLS (Mutual TLS) vérifie l’identité du serveur ET du client par certificat ; PKI (Public Key Infrastructure) est l’autorité qui émet et révoque ces certificats.'
      },
      {
        terme: 'Load Balancer (LB)',
        analogie: 'L’agent d’accueil répartissant la file vers les guichets ouverts',
        role: 'Distribue les requêtes clients entre plusieurs serveurs applicatifs sains et cesse immédiatement d’envoyer du trafic vers un serveur dont la sonde /healthz échoue.'
      },
      {
        terme: 'CDN (Content Delivery Network)',
        analogie: 'Des petits entrepôts locaux près de chaque ville',
        role: 'Réseau de serveurs caches répartis géographiquement qui servent images, CSS et fichiers statiques au plus près de l’utilisateur pour diviser la latence.'
      },
      {
        terme: 'WAF (Web Application Firewall)',
        analogie: 'Le détecteur de métaux à l’entrée d’un aéroport',
        role: 'Pare-feu spécialisé inspectant le contenu HTTP/HTTPS entrant pour bloquer automatiquement injections SQL, scripts malveillants (XSS) et attaques automatisées.'
      },
      {
        terme: 'K8s (Kubernetes) & Ingress',
        analogie: 'Chef d’orchestre de conteneurs + aiguilleur HTTPS',
        role: 'Kubernetes automatise déploiement et auto-réparation des conteneurs sur un cluster. L’objet Ingress définit les règles de routage HTTP/HTTPS entrantes vers les services du cluster.'
      },
      {
        terme: 'PVC & HPA (Kubernetes)',
        analogie: 'Disque dur durable & multiplication automatique des caisses',
        role: 'PVC (Persistent Volume Claim) attache un stockage disque survivant au redémarrage d’un conteneur. HPA (Horizontal Pod Autoscaler) ajoute ou retire des Pods selon la charge réelle.'
      },
      {
        terme: '12-Factor App',
        analogie: 'Les 12 commandements d’une application prête pour la prod',
        role: 'Principes d’architecture garantissant la portabilité : 1 dépôt Git, dépendances figées, config par variables d’environnement, processus sans état (stateless), logs vers stdout, arrêt gracieux.'
      },
      {
        terme: 'APM, OpenTelemetry (OTel) & FinOps',
        analogie: 'Stéthoscope applicatif, prise universelle & contrôle budget',
        role: 'APM mesure la vitesse de chaque route ; OpenTelemetry (OTel) standardise Métriques/Logs/Traces sans enfermement fournisseur ; FinOps mesure et optimise le coût réel des infrastructures.'
      }
    ]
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
    sessionCode: `cat /etc/nginx/conf.d/pulse_upstream.inc       # -> server 127.0.0.1:8881;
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

