// 52 Scenario-Based Certification Quiz Questions across Days 1–5 (Balanced A/B/C/D options)
export const DAY_QUIZZES_FR = {
  "day-01": {
    "title": "Quiz de Validation Jour 1 — Git, git config, Catastrophes, Internals & Forge Gitea",
    "passingScore": 10,
    "questions": [
      {
        "id": "q1-1",
        "question": "Vous avez commité par erreur un fichier .env contenant un mot de passe. Vous ajoutez ensuite \".env\" dans .gitignore. Que se passe-t-il au prochain commit ?",
        "options": [
          "Git supprime automatiquement .env du dépôt distant et de votre disque.",
          ".gitignore chiffre automatiquement le fichier .env dans .git/objects/.",
          "Git continue de suivre .env ! .gitignore n’ignore que les fichiers non suivis ; il faut exécuter git rm --cached .env.",
          "Git refuse tout nouveau commit tant que .env existe sur le disque."
        ],
        "correctIndex": 2,
        "explanation": "Piège N°1 en entreprise : .gitignore n’agit que sur les fichiers non encore suivis (untracked). Pour retirer .env de l’Index Git tout en le conservant sur votre disque local, il faut exécuter git rm --cached .env puis commiter."
      },
      {
        "id": "q1-2",
        "question": "Dans les 4 zones de Git, quel est le rôle exact de la Zone de Préparation (Staging Area / fichier .git/index) ?",
        "options": [
          "Sélectionner précisément quels fichiers modifiés feront partie du prochain commit (le « carton ouvert » avant scellement).",
          "Envoyer directement vos fichiers sur le serveur distant origin sans message de commit.",
          "Sauvegarder automatiquement votre code toutes les 30 secondes sur le cloud.",
          "Compiler votre code Python en binaire avant l’exécution."
        ],
        "correctIndex": 0,
        "explanation": "Si vous avez modifié 6 fichiers mais que seuls 2 concernent un correctif urgent, git add <fichier> permet de ne placer que ces 2 fichiers dans l’Index pour produire un commit atomique et lisible."
      },
      {
        "id": "q1-3",
        "question": "Sur un compte GitHub Gratuit (Free), le Chef de Projet crée un dépôt en visibilité PUBLIC. La branche main est-elle protégée automatiquement par défaut ?",
        "options": [
          "Oui, toute branche main publique bloque les push directs par défaut.",
          "Oui, dès qu’au moins 2 collaborateurs rejoignent le dépôt.",
          "Non, il est impossible de protéger main sans abonnement Enterprise.",
          "Non ! La visibilité Public débloque uniquement le menu Settings -> Rules/Branches, mais la règle de protection doit être créée et activée manuellement."
        ],
        "correctIndex": 3,
        "explanation": "Par défaut sur GitHub, aucune branche n’est verrouillée. En revanche, avec une forge souveraine auto-hébergée comme Gitea (:3000), la Branch Protection est 100 % gratuite même sur vos dépôts privés internes !"
      },
      {
        "id": "q1-4",
        "question": "Pendant la résolution d’un conflit de fusion dans src/config.py, comment indiquez-vous officiellement à Git que le conflit est résolu après avoir nettoyé les balises <<<<<<<, ======= et >>>>>>> dans nano ?",
        "options": [
          "git conflict --resolved src/config.py",
          "git add src/config.py suivi de git commit",
          "git push --force origin main",
          "git restore src/config.py"
        ],
        "correctIndex": 1,
        "explanation": "Dans Git, exécuter git add sur un fichier en conflit signifie « j’ai vérifié et validé le contenu propre de ce fichier », puis git commit scelle la fusion."
      },
      {
        "id": "q1-5",
        "question": "Pourquoi est-il fortement déconseillé de commiter un modèle IA ou une archive vidéo de 300 Mo directement dans Git sans Git LFS ?",
        "options": [
          "Chaque version du binaire gonfle définitivement .git/objects/ chez tous les développeurs à chaque git clone, même si on exécute git rm plus tard.",
          "Git refuse tout fichier dépassant 1 Mo.",
          "Les fichiers binaires sont automatiquement convertis en texte UTF-8.",
          "Linux ext4 ne supporte pas les fichiers de plus de 100 Mo."
        ],
        "correctIndex": 0,
        "explanation": "Git clone télécharge tout l’historique : supprimer un gros binaire avec git rm crée juste un nouveau commit mais laisse les 300 Mo dans l’historique ! Git LFS remplace le binaire dans Git par un pointeur texte léger (~130 octets)."
      },
      {
        "id": "q1-6",
        "question": "Quelle règle dans .gitattributes empêche les scripts Bash (.sh) d’échouer sur Ubuntu avec l’erreur \"/usr/bin/env: bash\\r: No such file or directory\" lorsqu’un collègue travaille sous Windows ?",
        "options": [
          "*.sh binary",
          "*.sh text eol=crlf",
          "*.sh ignore=windows",
          "*.sh text eol=lf"
        ],
        "correctIndex": 3,
        "explanation": "Windows utilise CRLF (\\r\\n) alors que le noyau Linux exige LF (\\n) sur la ligne shebang #!/usr/bin/env bash. La règle *.sh text eol=lf force des fins de ligne Unix propres partout."
      },
      {
        "id": "q1-7",
        "question": "Dans une banque où l’accès à GitHub.com est interdit par la politique de sécurité, quel outil léger (~150 Mo RAM) permet d’héberger ses dépôts, Pull Requests et protections de branche 100 % en interne ?",
        "options": [
          "Docker Hub",
          "PyPI.org",
          "Gitea (ou Forgejo)",
          "Let’s Encrypt"
        ],
        "correctIndex": 2,
        "explanation": "Gitea s’exécute directement en binaire Linux léger sur le port 3000 (~150 Mo RAM, ou en conteneur dès le Jour 3) et offre toute l’expérience GitHub (PR, revues, protection main, webhooks vers Jenkins) 100 % hors-ligne."
      },
      {
        "id": "q1-8",
        "question": "À quoi sert la commande git reflog lorsqu’un développeur panique après un mauvais git reset --hard ?",
        "options": [
          "Elle efface définitivement tous les commits locaux.",
          "Elle affiche le journal chronologique local de tous les déplacements de HEAD (30 à 90 jours), permettant de retrouver le hash SHA perdu.",
          "Elle envoie un rapport d’erreur à l’administrateur GitLab.",
          "Elle reformate le code Python selon PEP8."
        ],
        "correctIndex": 1,
        "explanation": "Tant que git gc n’a pas purgé les objets anciens, rien n’est vraiment perdu après un commit local : git reflog retrouve l’empreinte SHA exacte avant l’erreur."
      },
      {
        "id": "q1-9",
        "question": "Pourquoi ne doit-on JAMAIS exécuter git rebase + git push --force sur la branche partagée main ?",
        "options": [
          "Parce que git rebase supprime les fichiers .py.",
          "Parce que rebase ne fonctionne que sous macOS.",
          "Parce que rebase désactive les tests unitaires.",
          "Parce que rebase réécrit les empreintes SHA de l’historique, ce qui casse et désynchronise les dépôts locaux de toute l’équipe."
        ],
        "correctIndex": 3,
        "explanation": "Réécrire l’historique public change les SHA des commits existants : vos collègues se retrouvent avec des historiques divergents et risquent de réintroduire des commits dupliqués."
      },
      {
        "id": "q1-10",
        "question": "Que signifie l’erreur \"Unable to create .git/index.lock: File exists\" sur votre VM Ubuntu ?",
        "options": [
          "Un autre processus Git tourne encore ou a été interrompu brutalement (crash/kill -9) en laissant son fichier verrou.",
          "Votre disque dur VMware est chiffré par BitLocker.",
          "Votre clé SSH a expiré.",
          "La branche main est protégée sur le serveur."
        ],
        "correctIndex": 0,
        "explanation": "Vérifiez d’abord qu’aucun processus git ne tourne encore (ps aux | grep git), puis supprimez le verrou orphelin avec rm -f .git/index.lock."
      },
      {
        "id": "q1-11",
        "question": "Votre ~/.gitconfig (--global) contient votre email personnel, mais sur le projet d’une banque vous devez obligatoirement commiter avec votre email professionnel interne. Quelle commande exacte utilisez-vous dans ce dossier ?",
        "options": [
          "git config --system user.email \"prenom.nom@banque.interne\"",
          "git config --local user.email \"prenom.nom@banque.interne\" (stocké dans .git/config, prioritaire sur --global)",
          "git commit --force-email \"prenom.nom@banque.interne\"",
          "Modifier le fichier .gitignore avec son adresse email."
        ],
        "correctIndex": 1,
        "explanation": "Dans la hiérarchie Git (--system < --global < --local), le niveau --local (.git/config) gagne toujours dans ce dépôt sans altérer vos autres projets personnels. Vérifiez-le à tout moment avec git config --list --show-origin --show-scope."
      },
      {
        "id": "q1-12",
        "question": "Parmi ces 4 erreurs humaines fréquentes dans Git, laquelle est la SEULE qui entraîne une perte de code véritablement irréversible par Git ?",
        "options": [
          "Exécuter git reset --hard HEAD~1 sur un commit validé il y a 5 minutes.",
          "Supprimer par erreur une branche locale non fusionnée avec git branch -D feature/panier.",
          "Exécuter git clean -fdx (ou git restore .) sur de nouveaux fichiers modifiés qui n’ont JAMAIS reçu ni git add ni git commit.",
          "Commiter en mode HEAD détaché puis basculer sur main."
        ],
        "correctIndex": 2,
        "explanation": "Tout commit (ou même un fichier passé par git add, via git fsck --lost-found) possède un objet dans .git/objects/ récupérable avec git reflog pendant 90 jours. En revanche, un fichier jamais indexé par git add n’existe nulle part dans .git/ : toujours simuler avec git clean -nd (--dry-run) avant -fd !"
      }
    ]
  },
  "day-02": {
    "title": "Quiz de Validation Jour 2 — CI, Ruff, Pytest, SonarQube & Proxy Nexus",
    "passingScore": 8,
    "questions": [
      {
        "id": "q2-1",
        "question": "Pourquoi commence-t-on toujours un script CI Bash (comme scripts/ci-gate.sh) par set -euo pipefail ?",
        "options": [
          "Pour colorer la sortie du terminal en vert.",
          "Pour exécuter toutes les commandes en super-utilisateur root.",
          "Pour arrêter immédiatement le script dès la moindre commande en échec (-e), variable non définie (-u) ou erreur cachée dans un tube | (-o pipefail).",
          "Pour ignorer les erreurs de linting et ne garder que Pytest."
        ],
        "correctIndex": 2,
        "explanation": "Sans set -euo pipefail, Bash continue d’exécuter la suite du script même si ruff check échoue et finit par renvoyer un faux statut VERT (code 0) si le dernier echo réussit !"
      },
      {
        "id": "q2-2",
        "question": "Dans la Pyramide des Tests, pourquoi écrit-on ~70 % de tests unitaires rapides plutôt que 100 % de tests End-to-End (navigateur complet) ?",
        "options": [
          "Les tests unitaires s’exécutent en millisecondes en mémoire sans réseau ni base de données, offrant un diagnostic précis et non-flaky.",
          "Les tests unitaires ne nécessitent pas Python.",
          "Les tests End-to-End ne peuvent pas vérifier le code HTTP 200.",
          "Pytest interdit plus de 5 tests d’intégration."
        ],
        "correctIndex": 0,
        "explanation": "L’anti-patron « Ice Cream Cone » (majorité de tests E2E lents et fragiles) produit des pipelines de 45 minutes qui échouent au hasard ; les tests unitaires isolent la logique métier (src/pricing.py) instantanément."
      },
      {
        "id": "q2-3",
        "question": "Sur Ubuntu 24.04 LTS, pourquoi pip install tornado échoue-t-il hors d’un environnement virtuel (.venv) avec \"error: externally-managed-environment\" ?",
        "options": [
          "Tornado n’est pas compatible avec Linux.",
          "Il faut obligatoirement préfixer pip par sudo.",
          "Le port 8888 est déjà occupé.",
          "Ubuntu protège le Python système (utilisé par apt et l’OS) selon la norme PEP 668 ; il faut isoler chaque projet avec python3 -m venv .venv."
        ],
        "correctIndex": 3,
        "explanation": "Ne faites JAMAIS sudo pip install (risque de casser les outils système Ubuntu) : créez toujours un environnement isolé .venv par projet."
      },
      {
        "id": "q2-4",
        "question": "Comment Ruff parvient-il à détecter un import inutilisé ou une variable inexistante en 0,1 seconde SANS exécuter votre serveur Tornado ?",
        "options": [
          "En envoyant le fichier à une API cloud.",
          "Par analyse statique : il transforme votre code source en Arbre Syntaxique Abstrait (AST) et inspecte sa structure.",
          "En lançant le serveur Tornado sur un port caché.",
          "En lisant uniquement les commentaires #."
        ],
        "correctIndex": 1,
        "explanation": "Un linter analyse l’AST (arbre grammatical du code) sans exécuter la moindre instruction, ce qui le rend ultra-rapide et sans effet de bord."
      },
      {
        "id": "q2-5",
        "question": "Quelle est la différence fondamentale entre Bandit (SAST) et pip-audit (SCA) dans une chaîne DevSecOps ?",
        "options": [
          "Bandit cherche les pratiques dangereuses dans VOTRE code Python (eval, secrets, shell=True), tandis que pip-audit cherche les CVE connues dans vos dépendances tierces (requirements.txt).",
          "Ce sont deux noms pour le même outil.",
          "Bandit teste les performances HTTP et pip-audit formate le code.",
          "pip-audit ne fonctionne que sur les images Docker."
        ],
        "correctIndex": 0,
        "explanation": "80 % du code exécuté provient de bibliothèques tierces : il faut à la fois auditer son propre code (SAST : Bandit/SonarQube) et ses dépendances (SCA : pip-audit/Trivy)."
      },
      {
        "id": "q2-6",
        "question": "Dans une banque où le serveur Jenkins n’a aucun accès à Internet (pypi.org bloqué), comment permet-on à pip install de fonctionner ?",
        "options": [
          "En désactivant le pare-feu de la banque.",
          "En copiant-collant le code source de Tornado dans src/app.py.",
          "Avec git init --bare.",
          "Via un proxy/miroir d’artefacts interne (Sonatype Nexus / Artifactory dans /etc/pip.conf) ou un bundle hors-ligne (pip install --no-index --find-links=./wheels)."
        ],
        "correctIndex": 3,
        "explanation": "Nexus met en cache interne toutes les roues Python (.whl) validées, et pip --no-index --find-links permet même une installation sur une machine 100 % déconnectée du réseau."
      },
      {
        "id": "q2-7",
        "question": "Que teste réellement AsyncHTTPTestCase de tornado.testing dans tests/test_api_integration.py ?",
        "options": [
          "Uniquement les types des variables Python sans HTTP.",
          "La configuration DNS publique du domaine.",
          "Un vrai serveur HTTP Tornado éphémère sur un port aléatoire local, validant le routage, la sérialisation JSON et les codes HTTP 200 / 400.",
          "La syntaxe du Dockerfile."
        ],
        "correctIndex": 2,
        "explanation": "Contrairement à un test unitaire pur, AsyncHTTPTestCase vérifie que les handlers HTTP, le décodage JSON et la gestion des erreurs 400 fonctionnent réellement de bout en bout."
      },
      {
        "id": "q2-8",
        "question": "Pourquoi atteindre 100 % de couverture de lignes (Line Coverage) ne garantit-il PAS zéro bug en production ?",
        "options": [
          "Parce que pytest-cov ignore les fichiers de plus de 50 lignes.",
          "Parce qu’une ligne peut être exécutée sans tester toutes ses branches conditionnelles (Branch Coverage) ni les cas limites (liste vide, valeurs négatives) ou sans assertion pertinente.",
          "Parce que la couverture ne compte que les commentaires.",
          "Parce que Python ignore les exceptions pendant pytest."
        ],
        "correctIndex": 1,
        "explanation": "La couverture repère les zones JAMAIS testées (angles morts), mais la qualité dépend des assertions métier et du test des cas d’erreur (pytest.raises)."
      },
      {
        "id": "q2-9",
        "question": "Que signifie l’approche « Clean as You Code » dans SonarQube sur un projet existant ?",
        "options": [
          "Supprimer tout le code écrit il y a plus d’un an.",
          "Réécrire le projet dans un autre langage.",
          "Désactiver les tests pendant les urgences.",
          "Exiger 0 nouveau bug, 0 nouvelle faille et >= 80 % de couverture sur le NOUVEAU code modifié dans la Pull Request/branche."
        ],
        "correctIndex": 3,
        "explanation": "En appliquant un Quality Gate strict sur chaque nouveau changement (« New Code »), une équipe assainit progressivement même une base de code historique sans bloquer toute l’entreprise."
      },
      {
        "id": "q2-10",
        "question": "Quel est le réflexe « Stop the Line » lorsque la branche principale main passe au ROUGE ?",
        "options": [
          "Priorité absolue d’équipe : corriger immédiatement le build ou exécuter git revert du commit fautif avant tout nouveau merge.",
          "Continuer à fusionner de nouvelles fonctionnalités en ignorant l’alerte.",
          "Supprimer le test qui échoue pour repasser vite au vert.",
          "Attendre la fin du sprint pour regarder les logs."
        ],
        "correctIndex": 0,
        "explanation": "Une branche main cassée bloque les correctifs urgents et habitue l’équipe à ignorer le rouge : on répare ou on revert en quelques minutes."
      }
    ]
  },
  "day-03": {
    "title": "Quiz de Validation Jour 3 — Docker, Noyau Linux, Registry Privé, Trivy & SBOM",
    "passingScore": 8,
    "questions": [
      {
        "id": "q3-1",
        "question": "Pourquoi dans un Dockerfile place-t-on COPY requirements.txt + pip install AVANT COPY src/ ./src/ ?",
        "options": [
          "C’est obligatoire par ordre alphabétique.",
          "Pour exploiter le cache par couches (Layers) : tant que requirements.txt ne change pas, modifier src/app.py reconstruit l’image en ~1 seconde sans réinstaller Tornado.",
          "Pour cacher le code source dans l’image.",
          "Pour activer automatiquement HTTPS."
        ],
        "correctIndex": 1,
        "explanation": "Docker invalide le cache à partir de la première couche modifiée et toutes les suivantes : on place toujours ce qui change rarement en haut et le code applicatif en bas."
      },
      {
        "id": "q3-2",
        "question": "Votre serveur Tornado écoute sur address=\"127.0.0.1\" à l’intérieur du conteneur Docker. Vous lancez docker run -p 8888:8888. Que se passe-t-il depuis votre VM Ubuntu ?",
        "options": [
          "Tout fonctionne normalement.",
          "Docker réécrit automatiquement src/app.py.",
          "Connexion refusée / vide ! À l’intérieur d’un conteneur (Namespace réseau isolé), l’application doit écouter sur 0.0.0.0, tandis que l’isolation locale sur l’hôte se fait avec -p 127.0.0.1:8888:8888.",
          "Le port 8888 devient public sur Internet."
        ],
        "correctIndex": 2,
        "explanation": "Dans un conteneur, 127.0.0.1 est la boucle locale interne du conteneur uniquement : le pont réseau Docker de l’hôte ne peut atteindre Tornado que s’il écoute sur 0.0.0.0."
      },
      {
        "id": "q3-3",
        "question": "Pourquoi faut-il écrire CMD [\"python\", \"-m\", \"src.app\"] (format tableau JSON / exec) plutôt que CMD python -m src.app dans un Dockerfile ?",
        "options": [
          "Le format JSON compresse l’image de 50 %.",
          "Python 3.12 refuse le format chaîne.",
          "Le format chaîne lance /bin/sh -c en PID 1, qui n’envoie pas le signal d’arrêt propre SIGTERM à Python lors d’un docker stop / redéploiement.",
          "Le format JSON désactive les logs stdout."
        ],
        "correctIndex": 2,
        "explanation": "Avec le format tableau exec, Python devient directement PID 1 dans le conteneur et reçoit proprement SIGTERM pour terminer les requêtes en cours sans attendre le kill brutal après 10s."
      },
      {
        "id": "q3-4",
        "question": "Quels sont les deux mécanismes du noyau Linux qui permettent à un conteneur Docker d’être isolé et limité en ressources SANS démarrer une machine virtuelle complète ?",
        "options": [
          "Namespaces (isolation PID, réseau, montage) et cgroups (limites CPU et RAM)",
          "BIOS et NTFS",
          "Hyper-V et systemd-resolved",
          "Cron et iptables uniquement"
        ],
        "correctIndex": 0,
        "explanation": "Un conteneur partage le noyau Linux de la VM Ubuntu : les Namespaces isolent ce qu’il voit, et les cgroups plafonnent ce qu’il consomme (--memory, --cpus)."
      },
      {
        "id": "q3-5",
        "question": "Que se passe-t-il si vous passez un mot de passe via ENV DB_PASSWORD=secret dans un Dockerfile ?",
        "options": [
          "Il est chiffré automatiquement lors du docker build.",
          "Il disparaît dès que le conteneur démarre.",
          "Docker refuse de construire l’image.",
          "Toute personne ayant accès à l’image peut le lire en clair via docker history ou docker inspect !"
        ],
        "correctIndex": 3,
        "explanation": "Les instructions ENV et ARG restent gravées dans les métadonnées des couches de l’image : les secrets s’injectent toujours au runtime (Vault, -e, --env-file)."
      },
      {
        "id": "q3-6",
        "question": "Quel est le rôle exact d’un fichier SBOM (sbom.json) généré lors du build ?",
        "options": [
          "Remplacer le Dockerfile en production.",
          "Dresser l’inventaire exact de toutes les bibliothèques et versions embarquées dans l’image afin d’identifier en quelques secondes si vous êtes exposé à une nouvelle faille CVE.",
          "Configurer les ports de Nginx.",
          "Sauvegarder la base de données clients."
        ],
        "correctIndex": 1,
        "explanation": "Comme la liste d’ingrédients sur un produit alimentaire, le SBOM permet de répondre instantanément lors d’une alerte sécurité critique (type Log4Shell ou faille OpenSSL)."
      },
      {
        "id": "q3-7",
        "question": "Comment scanner une image Docker avec Trivy sur un serveur Jenkins bancaire totalement coupé d’Internet (Air-Gap) ?",
        "options": [
          "En utilisant une base CVE pré-téléchargée avec trivy image --cache-dir ~/trivy-cache --skip-db-update --offline-scan.",
          "C’est impossible, Trivy exige Internet à chaque exécution.",
          "En renommant l’image en :latest.",
          "Avec sha256sum uniquement."
        ],
        "correctIndex": 0,
        "explanation": "Trivy sépare le téléchargement de sa base CVE (--download-db-only en DMZ) de l’analyse locale (--skip-db-update --offline-scan)."
      },
      {
        "id": "q3-8",
        "question": "Pourquoi l’instruction USER appuser est-elle indispensable dans un Dockerfile de production ?",
        "options": [
          "Pour accélérer pip install.",
          "Pour autoriser l’écoute sur le port 80.",
          "Pour activer le cache Docker.",
          "Par défaut un conteneur s’exécute en root (UID 0) : si l’application subit une intrusion, tourner en utilisateur non-privilégié limite drastiquement l’impact."
        ],
        "correctIndex": 3,
        "explanation": "Principe du moindre privilège : un service web Python/Tornado sur le port 8888 n’a aucune raison de tourner en root."
      },
      {
        "id": "q3-9",
        "question": "Comment transférer une image Docker vers un serveur de production isolé qui n’a même pas accès au Registry interne ?",
        "options": [
          "git push origin docker",
          "cp /usr/bin/docker /tmp/",
          "docker save img:1.0.0 -o img.tar (+ vérification sha256sum -c) puis docker load -i img.tar sur le serveur cible.",
          "docker logs > img.tar"
        ],
        "correctIndex": 2,
        "explanation": "docker save sérialise toutes les couches de l’image dans une archive .tar transportable hors-ligne, vérifiée cryptographiquement par sha256sum avant docker load."
      },
      {
        "id": "q3-10",
        "question": "Que se passe-t-il aux fichiers écrits par un conteneur sur sa couche interne OverlayFS lorsque vous exécutez docker rm -f mon-conteneur ?",
        "options": [
          "Ils sont copiés automatiquement dans /home/ubuntu.",
          "Ils sont définitivement détruits ! Pour conserver des données (PostgreSQL, Gitea, Jenkins), il faut monter un Volume Docker (-v nom:/data).",
          "Ils sont poussés dans le Registry.",
          "Ils restent dans l’image de base."
        ],
        "correctIndex": 1,
        "explanation": "La couche d’écriture d’un conteneur est éphémère par conception : toute donnée persistante doit vivre dans un Volume Docker géré sur l’hôte."
      }
    ]
  },
  "day-04": {
    "title": "Quiz de Validation Jour 4 — Jenkins LTS, Pipeline-as-Code, Vault & YAML",
    "passingScore": 8,
    "questions": [
      {
        "id": "q4-1",
        "question": "Pourquoi privilégie-t-on un Jenkinsfile déclaratif commité dans Git plutôt qu’un Job « Freestyle » configuré à la souris dans l’interface web de Jenkins ?",
        "options": [
          "Les Jobs Freestyle ne peuvent pas lancer Bash.",
          "L’interface web Jenkins est payante.",
          "Le Jenkinsfile n’a pas besoin d’agent Linux.",
          "Le Jenkinsfile est versionné, relu en Pull Request, auditable ligne par ligne (git blame) et restaurable en 1 seconde si le serveur change."
        ],
        "correctIndex": 3,
        "explanation": "C’est le cœur du Pipeline-as-Code : l’automatisation suit exactement le même cycle de revue, d’historique et de sauvegarde que le code applicatif."
      },
      {
        "id": "q4-2",
        "question": "Dans l’architecture Jenkins de production, pourquoi ne faut-il PAS exécuter les builds lourds directement sur le Controller (ex-Master) ?",
        "options": [
          "Pour la sécurité et la stabilité : un build saturant le CPU/disque ou compromis sur un Agent isolé ne fait pas tomber le cerveau central ni ses secrets.",
          "Le Controller ne possède pas Java.",
          "Le Controller ne supporte qu’un seul utilisateur.",
          "Les Agents sont uniquement disponibles sous Windows."
        ],
        "correctIndex": 0,
        "explanation": "Le Controller orchestre les jobs, gère les droits et conserve les secrets chiffrés ; les Agents (Linux/Docker) exécutent les compilations et tests."
      },
      {
        "id": "q4-3",
        "question": "Dans un Jenkinsfile, à quoi sert le bloc post { always { ... } } ?",
        "options": [
          "À relancer le build en boucle infinie.",
          "À garantir l’exécution du nettoyage (ex : docker rm -f du conteneur de smoke test, cleanWs()) MÊME si une étape précédente a échoué !",
          "À envoyer le code source par email.",
          "À ignorer les erreurs de compilation."
        ],
        "correctIndex": 1,
        "explanation": "Sans bloc post { always }, un échec sur curl /healthz laisserait le conteneur temporaire tourner et bloquerait le port 18888 lors du build suivant."
      },
      {
        "id": "q4-4",
        "question": "Dans un fichier YAML CI/CD, quelle erreur d’écriture provoque immédiatement \"Mapping values are not allowed here / YAML Syntax Error\" ?",
        "options": [
          "Utiliser des commentaires commençant par #.",
          "Nommer un job avec des tirets.",
          "Insérer une tabulation (touche Tab) au lieu d’espaces ou oublier l’espace obligatoire après les deux-points (clé:valeur au lieu de clé: valeur).",
          "Avoir plus de 3 étapes dans un job."
        ],
        "correctIndex": 2,
        "explanation": "YAML interdit strictement les tabulations pour l’indentation et exige un espace après « : » dans toute paire clé: valeur — d’où la validation locale avec yamllint !"
      },
      {
        "id": "q4-5",
        "question": "Dans HashiCorp Vault avec le moteur KV v2 activé sur secret/, quel chemin exact faut-il écrire dans une Policy HCL pour autoriser Jenkins à lire secret/pulse-order/prod ?",
        "options": [
          "path \"secret/pulse-order/*\"",
          "path \"root/pulse-order/*\"",
          "path \"secret/data/pulse-order/*\"",
          "path \"/etc/vault/pulse-order\""
        ],
        "correctIndex": 2,
        "explanation": "Subtilité classique de Vault KV v2 : le préfixe /data/ est inséré dans le chemin API réel (secret/data/...) pour stocker les versions, même si la CLI raccourcit en vault kv get secret/..."
      },
      {
        "id": "q4-6",
        "question": "Pourquoi l’authentification AppRole dans Vault est-elle bien plus sûre que de copier le Root Token dans Jenkins ?",
        "options": [
          "AppRole délivre à Jenkins un jeton éphémère (ex : TTL 15 min) restreint à la seule Policy lecture seule du projet, générant HTTP 403 partout ailleurs.",
          "AppRole ne nécessite pas de réseau.",
          "Le Root Token expire toutes les 30 secondes.",
          "AppRole compresse les secrets."
        ],
        "correctIndex": 0,
        "explanation": "En sécurité Zero-Trust / Moindre Privilège, aucun serveur CI ne détient de jeton permanent omnipotent : chaque build obtient un accès temporaire et cloisonné."
      },
      {
        "id": "q4-7",
        "question": "En YAML déclaratif (GitHub Actions), quel mot-clé impose que le job build-and-smoke attende le succès complet de lint et tests avant de démarrer ?",
        "options": [
          "after: [lint, tests]",
          "wait_for: all",
          "sequential: true",
          "needs: [lint, tests]"
        ],
        "correctIndex": 3,
        "explanation": "Par défaut, tous les jobs d’un workflow YAML démarrent en parallèle ; needs: crée la dépendance explicite (DAG) et bloque la suite en cas d’échec."
      },
      {
        "id": "q4-8",
        "question": "Comment un Runner auto-hébergé (Self-Hosted Runner) ou Agent sur une VM en réseau privé récupère-t-il ses jobs sans ouvrir de port entrant dangereux sur le pare-feu ?",
        "options": [
          "Par email SMTP.",
          "En établissant lui-même une connexion HTTPS sortante (port 443, Long Polling) vers l’orchestrateur.",
          "Via Bluetooth.",
          "En désactivant ufw."
        ],
        "correctIndex": 1,
        "explanation": "La connexion étant initiée de l’intérieur vers l’extérieur (HTTPS 443 sortant), aucune ouverture de port entrant (NAT/DMZ) n’est requise."
      },
      {
        "id": "q4-9",
        "question": "Quel risque de sécurité courez-vous en écrivant uses: tiers/action@main au lieu d’épingler une version précise (@v4 ou un SHA de commit) ?",
        "options": [
          "Attaque Supply Chain : si le dépôt tiers est compromis demain sur main, votre pipeline exécutera du code malveillant avec accès à vos secrets.",
          "Le fichier YAML devient trop long.",
          "L’action ne fonctionnera que le lundi.",
          "yamllint rejette le caractère @."
        ],
        "correctIndex": 0,
        "explanation": "Comme pour FROM python:latest en Docker, une référence flottante @main brise la reproductibilité et expose la chaîne CI aux compromissions amont."
      },
      {
        "id": "q4-10",
        "question": "Lorsqu’on connecte Gitea (en conteneur :3000) à Jenkins (:8090) sur la même VM Ubuntu via Webhook, pourquoi http://127.0.0.1:8090 échoue-t-il avec \"connection refused\" ?",
        "options": [
          "Jenkins n’accepte pas le protocole HTTP.",
          "Le port 8090 est réservé au noyau Linux.",
          "Gitea n’envoie des webhooks que le soir.",
          "Dans le conteneur Gitea, 127.0.0.1 désigne le conteneur Gitea lui-même, pas la VM Ubuntu hôte (il faut utiliser l’IP LAN de la VM ou un réseau Docker commun)."
        ],
        "correctIndex": 3,
        "explanation": "Chaque conteneur possède sa propre interface loopback 127.0.0.1 isolée (Namespace NET) : pour joindre un autre service sur l’hôte, on utilise l’IP de la VM ou le DNS interne Docker Compose."
      }
    ]
  },
  "day-05": {
    "title": "Quiz de Validation Jour 5 — Blue/Green Nginx, Rollback, Ansible, ArgoCD & Prometheus/Grafana",
    "passingScore": 8,
    "questions": [
      {
        "id": "q5-1",
        "question": "Pourquoi utilise-t-on TOUJOURS sudo nginx -t && sudo systemctl reload nginx (et JAMAIS systemctl restart nginx) lors d’une bascule Blue/Green en production ?",
        "options": [
          "reload est simplement un alias plus court de restart.",
          "restart ne relit pas les fichiers dans /etc/nginx/.",
          "nginx -t valide la syntaxe avant tout changement, et reload démarre de nouveaux workers sur le nouveau port tout en laissant les anciens workers terminer proprement les requêtes clients en cours (0 coupure) !",
          "reload vide la base de données."
        ],
        "correctIndex": 2,
        "explanation": "systemctl restart tue brutalement les workers actifs et coupe les connexions HTTP en vol ; reload effectue une transition gracieuse sans perdre un seul client."
      },
      {
        "id": "q5-2",
        "question": "Dans notre déploiement Blue/Green avec Warm Standby, pourquoi garde-t-on l’ancien conteneur Bleu allumé en veille après avoir basculé Nginx sur le Vert ?",
        "options": [
          "Pour consommer plus de RAM volontairement.",
          "Pour pouvoir exécuter un Rollback manuel en moins d’une seconde (simple bascule Nginx + reload) si un bug métier subtil apparaît 10 minutes après la mise en production !",
          "Parce que Docker interdit d’arrêter un conteneur tant qu’un autre tourne.",
          "Pour doubler la vitesse du disque dur."
        ],
        "correctIndex": 1,
        "explanation": "Si le conteneur précédent reste chaud et sain sur :8881, rollback-blue-green.sh ré-aiguille Nginx instantanément sans attendre de docker build ni de démarrage Python."
      },
      {
        "id": "q5-3",
        "question": "Vous devez ajouter une nouvelle colonne dans PostgreSQL tout en déployant en Zero-Downtime (où v1 et v2 coexistent brièvement). Quelle méthode appliquez-vous ?",
        "options": [
          "Arrêter PostgreSQL pendant 10 minutes.",
          "Renommer directement une colonne existante avec ALTER TABLE RENAME.",
          "Supprimer la table et la recréer.",
          "Le patron Expand / Contract : ajouter d’abord la colonne nullable ou avec valeur par défaut (rétrocompatible avec v1 ET v2), basculer v2, puis nettoyer plus tard."
        ],
        "correctIndex": 3,
        "explanation": "Renommer ou supprimer une colonne immédiatement fait planter instantanément la v1 encore active (et empêche tout rollback !). Toute migration Zero-Downtime doit être rétrocompatible."
      },
      {
        "id": "q5-4",
        "question": "Que signifie le terme « Idempotence » lorsqu’on exécute un Playbook Ansible sur 50 serveurs Ubuntu ?",
        "options": [
          "Exécuter le Playbook 1 fois ou 10 fois produit exactement le même état cible propre : si tout est déjà conforme, Ansible affiche changed=0 et ne touche à rien.",
          "Ansible redémarre tous les serveurs à chaque exécution.",
          "Ansible s’exécute sans authentification SSH.",
          "Le Playbook ne peut être lancé qu’une seule fois dans sa vie."
        ],
        "correctIndex": 0,
        "explanation": "Contrairement à un script Bash naïf qui dupliquerait des lignes à chaque relance, les modules Ansible vérifient l’état réel avant d’agir et ne déclenchent les Handlers (Reload Nginx) qu’en cas de vrai changement."
      },
      {
        "id": "q5-5",
        "question": "Dans Kubernetes on-premise avec ArgoCD (modèle GitOps), que se passe-t-il si l’option selfHeal: true est activée et qu’un opérateur modifie manuellement un Deployment avec kubectl edit ?",
        "options": [
          "ArgoCD se désinstalle.",
          "ArgoCD détecte la dérive par rapport au dépôt Git interne et restaure automatiquement l’état exact déclaré dans Git !",
          "Git est écrasé par la modification manuelle.",
          "Les pods redémarrent toutes les secondes."
        ],
        "correctIndex": 1,
        "explanation": "En GitOps, Git est l’unique source de vérité : toute modification manuelle en production (« configuration drift ») est corrigée automatiquement."
      },
      {
        "id": "q5-6",
        "question": "Comment un serveur Ubuntu en réseau bancaire fermé (sans accès Internet ni Let’s Encrypt) obtient-il un certificat HTTPS valide pour Nginx ?",
        "options": [
          "Il est impossible de faire du HTTPS sans Internet.",
          "En ouvrant le port 80 sur Internet temporairement.",
          "Via une Autorité de Certification interne d’entreprise (PKI interne, par exemple générée par HashiCorp Vault PKI ou OpenSSL).",
          "En renommant http:// en https:// dans curl."
        ],
        "correctIndex": 2,
        "explanation": "En entreprise, les navigateurs et postes internes font confiance au certificat racine (Root CA) de la PKI interne, et Vault PKI délivre à la demande les certificats serveurs."
      },
      {
        "id": "q5-7",
        "question": "Dans Prometheus, comment fonctionne la collecte des métriques par défaut ?",
        "options": [
          "Les applications envoient des emails à Prometheus.",
          "Prometheus lit directement les fichiers .py sur le disque.",
          "Modèle Pull (Scrape) : Prometheus interroge périodiquement (ex : toutes les 15s) l’endpoint HTTP /metrics exposé par vos services Tornado et Node Exporter.",
          "Prometheus ne fonctionne qu’avec AWS CloudWatch."
        ],
        "correctIndex": 2,
        "explanation": "Le modèle Pull permet à Prometheus de savoir immédiatement si une instance est tombée (la métrique up passe automatiquement de 1 à 0 !)."
      },
      {
        "id": "q5-8",
        "question": "Quelle requête PromQL permet de vérifier instantanément quelles cibles surveillées sont vivantes (1) ou en panne (0) ?",
        "options": [
          "up",
          "SELECT * FROM servers;",
          "ping_all()",
          "status == \"green\""
        ],
        "correctIndex": 0,
        "explanation": "Prometheus génère automatiquement la série temporelle up{job=\"...\", instance=\"...\"} : up == 0 est la base des règles d’alerte InstanceDown."
      },
      {
        "id": "q5-9",
        "question": "Quelles permissions Linux octales faut-il appliquer à un fichier de secrets ou une clé privée TLS (/etc/nginx/ssl/pulse.key) ?",
        "options": [
          "chmod 777 (lecture/écriture/exécution pour tous)",
          "chmod 644 (lisible par tous les utilisateurs du serveur)",
          "chmod 000",
          "chmod 600 (-rw------- : lecture et écriture réservées uniquement au propriétaire)"
        ],
        "correctIndex": 3,
        "explanation": "chmod 600 garantit qu’aucun autre compte sur le serveur Linux ne puisse lire la clé privée TLS ou les secrets d’environnement."
      },
      {
        "id": "q5-10",
        "question": "Quel est l’objectif d’un Post-Mortem sans blâme (Blameless Post-Mortem) après un incident de production ?",
        "options": [
          "Sanctionner le développeur qui a poussé le commit.",
          "Comprendre factuellement la chronologie et ajouter le test automatique, la sonde /healthz ou le garde-fou CI/CD qui rendra la même erreur impossible à l’avenir.",
          "Interdire les mises en production le vendredi et le lundi.",
          "Supprimer l’historique Git de l’incident."
        ],
        "correctIndex": 1,
        "explanation": "Punir un humain incite à cacher les erreurs ; renforcer le système automatisé (tests, Quality Gates, sondes, rollback) élève durablement la fiabilité de toute l’équipe."
      }
    ]
  }
};
