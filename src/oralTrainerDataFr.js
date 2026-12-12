// Données complètes de préparation aux entretiens techniques Senior / Jury d'Architecture DevOps & SRE (25 scénarios)
// et Guide d'Animation Formateur 35h (5 jours x 7h sur VM Ubuntu 24.04 LTS hors-ligne) + Grille d'Évaluation /20.

export const ORAL_SCENARIOS_FR = [
  // ============================================================================
  // JOUR 1 — GIT, GOUVERNANCE, FORENSICS & FORGE ON-PREMISE (oral-01 .. oral-05)
  // ============================================================================
  {
    id: 'oral-01',
    dayId: 'day-01',
    dayLabel: 'Jour 1 · Git & Gouvernance',
    difficulty: 'Senior',
    topic: 'Fuite de secret & Historique Git',
    question:
      'Un développeur pousse par erreur `config/prod.env` contenant le mot de passe PostgreSQL et un token API sur le serveur Gitea il y a 15 minutes. Il pousse aussitôt un second commit `git rm config/prod.env` et vous assure que la fuite est corrigée puisque le fichier a disparu de `main`. Quelle est votre analyse et votre plan d’action immédiat ?',
    redFlag:
      '« Puisque le fichier n’apparaît plus dans `HEAD` ni dans l’arborescence web de la branche, le secret n’est plus exposé. Au besoin, on écrase le dernier commit avec `git commit --amend` ou `git revert` et on referme le ticket. »',
    seniorAnswer:
      'Action 1 (priorité absolue < 5 min) : révoquer et effectuer la rotation immédiate du mot de passe SQL et du token API dans Vault / PostgreSQL — tout secret ayant touché un serveur distant est réputé compromis (clones développeurs, workspaces Jenkins, logs de webhooks). Action 2 (mécanique interne Git) : `git rm` ne supprime jamais un objet passé ; il crée seulement un nouveau `tree` sans ce fichier, tandis que le `blob` contenant le secret en clair demeure intégralement lisible dans `.git/objects` via `git log -p --all -S "PASSWORD"`. Action 3 (remédiation & prévention) : réécrire tout le graphe avec `git filter-repo --path config/prod.env --invert-paths`, forcer la mise à jour coordonnée des références, purger le serveur (`git gc --prune=now`), puis bloquer toute récidive avec `gitleaks` en hook `pre-commit` local ET en `pre-receive` côté serveur Gitea.',
    followUp:
      'Question de relance du jury : « Pourquoi la réécriture complète avec `git filter-repo` ne dispense-t-elle jamais de révoquer le secret ? » — Réponse attendue : parce que Git est distribué (DVCS) ; tout poste ou agent CI ayant exécuté `git fetch` pendant la fenêtre de 15 minutes détient toujours une copie locale immuable du `blob` hors de contrôle du serveur central.',
    link: { dayId: 'day-01', tab: 'theory', anchorId: 'ch5' },
  },
  {
    id: 'oral-02',
    dayId: 'day-01',
    dayLabel: 'Jour 1 · Git & Gouvernance',
    difficulty: 'Intermédiaire',
    topic: 'Rebase vs Merge & Règle d’Or',
    question:
      'Deux développeurs travaillent ensemble sur une branche distante partagée `feature/checkout-v2`. Pour rattraper `main` avec un historique linéaire, le premier exécute `git rebase main` puis `git push --force`. Dix minutes plus tard, son binôme fait `git pull` et se retrouve avec des dizaines de commits dupliqués et de conflits fantômes. Expliquez ce qui s’est produit sous le capot et comment rétablir proprement la branche.',
    redFlag:
      '« `git rebase` modifie simplement l’ordre d’affichage des commits ; le binôme n’a qu’à résoudre les conflits à la main puis refaire un `git push --force` par-dessus pour écraser le serveur. »',
    seniorAnswer:
      'Un commit Git étant identifié par le condensat SHA-1 de son contenu, de son parent et de son horodatage, `git rebase` ne déplace pas les commits : il forge de **nouveaux objets commits avec de nouveaux SHA** et abandonne les anciens. Lorsque le binôme exécute un `git pull` classique (fetch + merge), Git fusionne les anciens SHA locaux avec les nouveaux SHA réécrits du serveur, doublant tout l’historique. Règle d’Or : on ne rebase **jamais** une branche publique partagée à plusieurs (uniquement sa branche locale privée avant PR). Pour réparer sans perte : le binôme sauvegarde d’abord tout commit inédit éventuel (`git cherry-pick` plus tard), aligne son pointeur avec `git fetch origin && git reset --hard origin/feature/checkout-v2`, et l’équipe remplace dorénavant `--force` par `--force-with-lease` sur ses branches individuelles.',
    followUp:
      'Question de relance du jury : « Quelle différence exacte fait `git push --force-with-lease` par rapport à `git push --force` ? » — Réponse attendue : `--force-with-lease` vérifie de façon atomique (Compare-And-Swap) que la référence distante sur le serveur correspond toujours au dernier `origin/branche` connu localement, refusant le push si un collègue a poussé un commit entre-temps.',
    link: { dayId: 'day-01', tab: 'theory', anchorId: 'ch4' },
  },
  {
    id: 'oral-03',
    dayId: 'day-01',
    dayLabel: 'Jour 1 · Git & Gouvernance',
    difficulty: 'Senior',
    topic: 'Sauvetage Forensique & Reflog',
    question:
      'En voulant annuler un essai local à 18h30, un ingénieur tape `git reset --hard HEAD~4` sur sa machine Ubuntu. Ces 4 commits représentaient deux jours de travail et n’avaient jamais été poussés vers Gitea. Sont-ils perdus sur le système de fichiers `ext4` et quelle procédure de sauvetage exécutez-vous ?',
    redFlag:
      '« Comme `--hard` détruit le répertoire de travail et l’index et que rien n’a été poussé sur le serveur distant, les 4 commits sont définitivement effacés du disque. »',
    seniorAnswer:
      'Non : les 4 commits **commités** sont 100 % intacts dans `.git/objects` ! `git reset --hard HEAD~4` n’a fait que reculer le pointeur texte `.git/refs/heads/ma-branche` de 4 crans et réinitialiser les fichiers non commités du Working Directory. Tant que le ramasse-miettes (`git gc`, délai de grâce par défaut de 30 à 90 jours pour les objets référencés dans le journal local) n’a pas purgé ces objets orphelins, il suffit d’ouvrir le journal local des mouvements de `HEAD` avec `git reflog`, de repérer le SHA exact précédant le reset (`HEAD@{1}`), de créer une branche de secours `git switch -c sauvetage <SHA>` (ou `git reset --hard <SHA>` après vérification `git status`). En revanche, toute modification **jamais commitée ni indexée** écrasée par `--hard` est effectivement perdue.',
    followUp:
      'Question de relance du jury : « Et si le développeur avait seulement fait `git add fichier.py` sans `git commit` avant un `git reset --hard` ? » — Réponse attendue : `git add` écrit immédiatement un objet `blob` dans `.git/objects` ! Même sans entrée dans `git reflog`, on peut retrouver ce blob orphelin via `git fsck --lost-found` et inspecter son contenu avec `git cat-file -p <SHA>`.',
    link: { dayId: 'day-01', tab: 'theory', anchorId: 'ch8' },
  },
  {
    id: 'oral-04',
    dayId: 'day-01',
    dayLabel: 'Jour 1 · Git & Gouvernance',
    difficulty: 'Staff / Architecte',
    topic: 'Trunk-Based Development & Feature Flags',
    question:
      'Une organisation financière utilise GitFlow (`develop`, `release/*`, `hotfix/*`) avec des branches de fonctionnalités qui durent 4 à 6 semaines. Chaque fin de mois tourne au cauchemar de conflits (*Merge Hell*) pendant 3 jours, bloquant les correctifs urgents. Le CTO veut passer au déploiement continu quotidien alors qu’un chantier réglementaire prendra 15 jours de code. Quelle stratégie imposez-vous ?',
    redFlag:
      '« On garde une branche longue `feature/reglementaire` de 15 jours isolée jusqu’à ce qu’elle soit terminée à 100 %, mais on demande aux développeurs de faire un `git merge develop` tous les vendredis. »',
    seniorAnswer:
      'Il faut migrer de GitFlow vers le **Trunk-Based Development** (ou GitHub Flow strict) adossé à des **Feature Flags (Feature Toggles)** et au patron *Branch by Abstraction*. La branche `main` devient l’unique tronc sacré, toujours vert et déployable à tout instant. Au lieu d’isoler le chantier de 15 jours dans une branche divergente, on découpe le travail en micro-Pull Requests quotidiennes (< 200–300 lignes, durée de vie < 24h) fusionnées sur `main` derrière un interrupteur de configuration (`FEATURE_NEW_TARIFF_ENGINE=false` par défaut en production, `true` en test CI). On découple ainsi totalement le **Déploiement technique** (quotidien, sans conflit, faible risque) de la **Release métier** (activation instantanée et réversible du flag le jour J).',
    followUp:
      'Question de relance du jury : « Quel risque de dette technique majeur introduisent les Feature Flags à long terme et comment le gouvernez-vous ? » — Réponse attendue : l’accumulation de flags obsolètes crée une explosion combinatoire des chemins d’exécution non testés (exemple historique : incident Knight Capital) ; chaque flag doit avoir une date d’expiration (`TTL`), un propriétaire et un ticket automatique de purge dès stabilisation à 100 % en production.',
    link: { dayId: 'day-01', tab: 'theory', anchorId: 'ch11-branching' },
  },
  {
    id: 'oral-05',
    dayId: 'day-01',
    dayLabel: 'Jour 1 · Git & Gouvernance',
    difficulty: 'Intermédiaire',
    topic: 'Gouvernance Forge Souveraine & Tags Immuables',
    question:
      'En environnement bancaire On-Premise sous Gitea, un auditeur externe exige la preuve technique qu’aucun développeur ne peut fusionner son propre code sans validation tierce ni modifier discrètement le contenu pointé par le tag de livraison `v2.1.0`. Quels verrous techniques configurez-vous sur la forge et dans Git ?',
    redFlag:
      '« On rédige une charte d’équipe interdisant le `git push origin main` direct et on utilise des tags légers `git tag v2.1.0` créés par le chef de projet. »',
    seniorAnswer:
      'Une charte papier n’est pas un contrôle de sécurité : la gouvernance doit être appliquée côté serveur par la forge Git. 1) **Branch Protection sur `main`** : interdire tout push direct et tout force-push (y compris pour les administrateurs), exiger une Pull Request avec au moins 1 ou 2 approbations d’un pair distinct de l’auteur (`CODEOWNERS`), et exiger le statut **VERT** obligatoire du Quality Gate CI (webhook Jenkins / SonarQube) sur le SHA exact à fusionner. 2) **Tags annotés et signés cryptographiquement + Tag Protection** : bannir les tags légers (simples pointeurs muables sans métadonnées) au profit de tags annotés et signés GPG/SSH (`git tag -s v2.1.0 -m "Release 2.1.0"`), et activer la règle *Protected Tags* (`v*`) dans Gitea empêchant toute suppression ou réécriture d’un tag publié.',
    followUp:
      'Question de relance du jury : « Quelle différence structurelle existe-t-il dans `.git/objects` entre `git tag v2.1.0` et `git tag -a v2.1.0 -m "..."` ? » — Réponse attendue : un tag léger n’est qu’un fichier texte dans `.git/refs/tags/` contenant un SHA de commit ; un tag annoté (`-a` / `-s`) crée un véritable objet Git immuable de type `tag` stockant l’identité du signataire, la date exacte, le message de version et la signature cryptographique.',
    link: { dayId: 'day-01', tab: 'theory', anchorId: 'ch10' },
  },

  // ============================================================================
  // JOUR 2 — CI, QUALITÉ, TESTS, MOCKS & SUPPLY-CHAIN PYTHON (oral-06 .. oral-10)
  // ============================================================================
  {
    id: 'oral-06',
    dayId: 'day-02',
    dayLabel: 'Jour 2 · CI, Qualité & Sécurité',
    difficulty: 'Intermédiaire',
    topic: 'Couverture de Lignes vs Couverture de Branches',
    question:
      'Le tableau de bord CI d’un microservice Python affiche `91 %` de couverture Pytest (`--cov=src`). Pourtant, une erreur critique éclate en production sur une fonction `apply_discount(amount, vip=False)` contenant une expression ternaire ou un `if / else` implicite. Expliquez pourquoi la couverture de lignes vous a menti et comment durcir la CI.',
    redFlag:
      '« Il suffit de monter le seuil obligatoire `--cov-fail-under` de `90` à `100` sur la couverture de lignes : à 100 % de lignes exécutées, aucun bug logique ne peut subsister. »',
    seniorAnswer:
      'Même `100 %` de couverture de **lignes** (*statement coverage*) ne garantit pas que les deux issues booléennes (`True` ET `False`) de chaque condition ont été empruntées — par exemple une ligne unique `ratio = 0.8 if vip else 1.0` ou un `if discount:` sans bloc `else` explicite est comptée comme « ligne exécutée » dès qu’un seul cas passe dessus ! De plus, la couverture mesure uniquement quelles lignes ont été **traversées**, jamais la pertinence des `assert`. Pour durcir le Quality Gate : 1) activer systématiquement la **couverture de branches** (`pytest --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=85`), 2) tester explicitement les valeurs aux limites et les exceptions métier (`with pytest.raises(ValueError):`), et 3) compléter sur les modules financiers critiques par du *Property-Based Testing* (`hypothesis`) ou du *Mutation Testing* pour vérifier que les assertions tuent réellement les bugs.',
    followUp:
      'Question de relance du jury : « Qu’est-ce qu’un test "sans assertion réelle" (*Assertion-Free Test*) et comment le repérer ? » — Réponse attendue : c’est un test qui appelle une fonction juste pour gonfler le pourcentage de couverture sans vérifier son résultat métier ; le *Mutation Testing* (qui inverse un `+` en `-` ou un `>` en `>=` dans le code) le démasque immédiatement si la suite de tests reste verte malgré le mutant.',
    link: { dayId: 'day-02', tab: 'theory', anchorId: 'ci-ch3' },
  },
  {
    id: 'oral-07',
    dayId: 'day-02',
    dayLabel: 'Jour 2 · CI, Qualité & Sécurité',
    difficulty: 'Senior',
    topic: 'Abus des Mocks & Contract Testing API',
    question:
      'Votre service `pulse-order` appelle une API interne de facturation. L’équipe a mocké 100 % des appels avec `unittest.mock.MagicMock` : la CI passe au vert en 2 secondes. Or l’équipe facturation a renommé le champ JSON `price_ht` en `amount_ht` il y a une semaine, provoquant une panne totale lors de votre mise en production. Pourquoi votre suite de tests n’a-t-elle rien vu et comment refondez-vous l’architecture de tests ?',
    redFlag:
      '« Le développeur avait mal écrit son Mock : il faut simplement mettre à jour le dictionnaire codé en dur dans le `MagicMock` après chaque incident de production. »',
    seniorAnswer:
      'Un Mock codé à la main ne teste **pas** l’intégration réelle : il teste uniquement les hypothèses figées du développeur au jour où il l’a écrit (*Mock Drift*). Abuser des mocks entre composants internes crée une fausse sécurité où 100 % des tests unitaires sont verts alors que le système assemblé est cassé. La refonte repose sur le **Trophée des Tests** et le **Contract Testing** : 1) Zéro mock sur notre propre code interne ni sur le framework HTTP (tester les vraies routes Tornado en mémoire via `AsyncHTTPTestCase` avec sérialisation JSON réelle). 2) Réserver les doublures aux seules frontières externes non-déterministes (passerelle bancaire tierce, horloge). 3) Verrouiller la frontière inter-services par un **Contrat d’API versionné** (schéma OpenAPI 3 / Pact validé automatiquement en CI des deux côtés : producteur ET consommateur) qui fait échouer immédiatement la Pull Request de l’équipe facturation si un champ requis est renommé sans montée de version `/v2`.',
    followUp:
      'Question de relance du jury : « Dans quel cas précis un Mock ou Stub reste-t-il légitime et indispensable en CI ? » — Réponse attendue : pour simuler de façon déterministe et hors-ligne des comportements impossibles ou coûteux à déclencher sur une dépendance tierce externe : timeout réseau de 5s, erreur `HTTP 503` d’une banque externe, ou date fixe de fin d’année bissextile.',
    link: { dayId: 'day-02', tab: 'theory', anchorId: 'ci-ch9-contracts-flaky' },
  },
  {
    id: 'oral-08',
    dayId: 'day-02',
    dayLabel: 'Jour 2 · CI, Qualité & Sécurité',
    difficulty: 'Senior',
    topic: 'Tests Flaky & Culture Stop-the-Line',
    question:
      'Cinq tests de votre pipeline CI échouent de manière intermittente (`15 %` du temps) sans changement de code. Les développeurs ont pris l’habitude de cliquer sur « Relancer le job » jusqu’à ce qu’il passe au vert, et un collègue propose d’activer `--reruns 3` globalement. Quel danger organisationnel et technique cela représente-t-il, et comment éradiquez-vous le problème ?',
    redFlag:
      '« Activer `--reruns 3` est une bonne pratique pragmatique : en informatique distribuée il y a toujours un peu d’aléatoire, donc relancer automatiquement évite de bloquer les développeurs. »',
    seniorAnswer:
      'Masquer un test *Flaky* par des relances automatiques détruit la confiance dans le signal CI (syndrome d’accoutumance à l’alarme) et dissimule souvent de **vraies conditions de course (Race Conditions)** qui frapperont la production sous forte charge ! Les 4 causes racines classiques d’un test flaky sont : 1) couplage d’état partagé entre tests (base/singleton non réinitialisé entre 2 fonctions, révélé en lançant `pytest-randomly`), 2) attentes temporelles arbitraires (`time.sleep(1)` qui échoue sur un agent CI chargé au lieu d’attendre un événement déterministe), 3) dépendance à l’horloge réelle / fuseau horaire / `random` sans graine fixe (`seed`), 4) port TCP codé en dur (`:8888`) entrant en collision entre deux builds parallèles (au lieu d’un port éphémère alloué par le noyau `:0`). Protocole SRE : quarantaine documentée immédiate < 48h avec ticket prioritaire *Stop-the-Line*, reproduction sous stress (`pytest --count=50`), correction déterministe de la cause racine.',
    followUp:
      'Question de relance du jury : « Comment prouver rapidement qu’un test échoue à cause d’une pollution d’état laissée par un test précédent ? » — Réponse attendue : en exécutant la suite avec un ordre aléatoire reproductible (`pytest -p randomly --randomly-seed=1234`) ou en lançant le test isolément (`pytest tests/test_x.py::test_precis`) puis juste après le suspect.',
    link: { dayId: 'day-02', tab: 'theory', anchorId: 'ci-ch7' },
  },
  {
    id: 'oral-09',
    dayId: 'day-02',
    dayLabel: 'Jour 2 · CI, Qualité & Sécurité',
    difficulty: 'Staff / Architecte',
    topic: 'Supply-Chain Python Air-Gap & Dependency Confusion',
    question:
      'Dans une usine logicielle bancaire coupée d’Internet, vos développeurs utilisent une bibliothèque interne privée `bank-auth` hébergée sur Nexus, ainsi que des paquets open-source (`tornado`, `ruff`, `pytest`). Comment empêchez-vous à la fois l’échec des builds hors-ligne, une attaque par *Dependency Confusion* si Nexus met en cache PyPI, et l’introduction d’une dépendance transitive vulnérable ?',
    redFlag:
      '« On configure `pip install --extra-index-url http://nexus.interne/...` avec `requirements.txt` contenant `tornado>=6.0`, et on désactive TLS avec `--trusted-host` pour simplifier le réseau interne. »',
    seniorAnswer:
      'C’est précisément `--extra-index-url` qui ouvre la faille critique de **Dependency Confusion** : `pip` interroge PyPI public ET le dépôt privé puis installe le numéro de version le plus élevé (si un attaquant publie `bank-auth==99.0.0` sur PyPI avant synchronisation du proxy, le code malveillant est exécuté pendant `pip install` !). Architecture souveraine durcie : 1) Remplacer `--extra-index-url` par un unique `--index-url` pointant vers un groupe Nexus interne en HTTPS (certificat PKI interne dans le truststore OS, jamais `--trusted-host`) avec **Routing Rules / Namespace Filtering** réservant le préfixe `bank-*` exclusivement au dépôt hébergé privé. 2) Verrouiller 100 % de l’arbre transitif avec empreintes cryptographiques SHA-256 (`pip-compile --generate-hashes` + `pip install --require-hashes --no-deps`). 3) Auditer le graphe complet en CI avec `pip-audit` / base CVE locale avant publication.',
    followUp:
      'Question de relance du jury : « Pourquoi figer uniquement vos 3 dépendances directes dans `requirements.txt` ne garantit-il ni la reproductibilité ni la sécurité ? » — Réponse attendue : parce que leurs sous-dépendances transitives non épinglées peuvent changer silencieusement d’un build à l’autre et représentent plus de 75 % des CVE réelles dans l’écosystème Python/npm.',
    link: { dayId: 'day-02', tab: 'theory', anchorId: 'ci-ch8' },
  },
  {
    id: 'oral-10',
    dayId: 'day-02',
    dayLabel: 'Jour 2 · CI, Qualité & Sécurité',
    difficulty: 'Intermédiaire',
    topic: 'Exit Codes UNIX & Piège set -e avec les Pipes',
    question:
      'Un ingénieur écrit un script `ci-gate.sh` commençant par `#!/usr/bin/env bash` et `set -e`. À la ligne 12, il exécute `pytest -v | tee artifacts/test-report.txt`. Trois tests échouent dans Pytest, mais le script continue jusqu’au bout, renvoie `exit 0` et Jenkins déploie la version boguée ! Expliquez le comportement exact de Bash et comment blinder tous vos scripts CI/CD.',
    redFlag:
      '« C’est un bug de Pytest qui renvoie `0` quand sa sortie standard est redirigée dans un tube `|` ; il faut parser le fichier `test-report.txt` avec `grep FAILED` après coup. »',
    seniorAnswer:
      'Pytest renvoie bien un code de sortie non nul (`exit 1`). Mais par défaut en Bash POSIX, le code de retour `$?` d’un pipeline `cmd1 | cmd2` est **exclusivement le code de retour de la dernière commande à droite** (`tee`), qui réussit à écrire le texte et renvoie `0` ! `set -e` seul ne voit donc aucun échec, et ignore en outre toute variable non initialisée (`rm -rf "$BUILD_DIR/"`). Tout script Shell d’automatisation CI/CD doit obligatoirement démarrer par le mode strict complet `set -euo pipefail` : `-e` stoppe dès le premier code != 0, `-u` échoue immédiatement sur toute variable non définie, et `-o pipefail` force tout pipeline `|` à renvoyer le code d’erreur du premier maillon en échec (complété par `trap cleanup EXIT` pour garantir la libération des ressources temporaires).',
    followUp:
      'Question de relance du jury : « Comment récupérer individuellement les codes de sortie de chaque commande d’un pipe en Bash si nécessaire ? » — Réponse attendue : via le tableau interne Bash `"${PIPESTATUS[@]}"` (par exemple `${PIPESTATUS[0]}` contient le code de sortie exact de `pytest` et `${PIPESTATUS[1]}` celui de `tee`).',
    link: { dayId: 'day-02', tab: 'theory', anchorId: 'ci-ch6' },
  },

  // ============================================================================
  // JOUR 3 — DOCKER, OVERLAYFS, REGISTRY & SUPPLY-CHAIN OCI (oral-11 .. oral-15)
  // ============================================================================
  {
    id: 'oral-11',
    dayId: 'day-03',
    dayLabel: 'Jour 3 · Conteneurs, Registry & Supply-Chain',
    difficulty: 'Intermédiaire',
    topic: 'Invalidation du Cache Docker & Multi-Stage Build',
    question:
      'Vous auditez un `Dockerfile` Python commençant par `FROM python:3.12`, suivi de `COPY . /app`, puis `RUN apt-get update && apt-get install -y gcc libpq-dev && pip install -r /app/requirements.txt`. Le build prend 5 minutes à chaque commit d’une ligne Python et produit une image de `1,15 Go` criblée de 90 CVE OS. Réécrivez mentalement son architecture optimale.',
    redFlag:
      '« On ajoute `RUN apt-get remove -y gcc && rm -rf /root/.cache` tout en bas du `Dockerfile` pour alléger l’image finale, et on augmente le CPU de l’agent Jenkins. »',
    seniorAnswer:
      'Deux défauts fondamentaux : 1) **Ordre des couches et invalidation du cache** : placer `COPY . /app` avant `pip install` invalide le cache de couches Docker dès qu’un seul octet de code métier change (et sans `.dockerignore`, même `.git/` ou `.venv/` invalide le cache !). Il faut copier **uniquement** `COPY requirements.txt .` en premier, installer les dépendances (couche mise en cache tant que `requirements.txt` est stable), puis `COPY src/ ./src/` à la fin. 2) **Multi-Stage Build** : supprimer `gcc` dans une couche ultérieure ne réduit jamais la taille de l’image car les couches inférieures d’OverlayFS sont immuables ! On sépare une étape `FROM python:3.12-slim AS builder` (qui compile les roues `.whl` avec `gcc`) d’une étape finale propre `FROM python:3.12-slim-bookworm` (ou Distroless) qui ne copie que les roues compilées (`COPY --from=builder`), `pip install --no-cache-dir`, un utilisateur non-root `USER appuser` et le code source — ramenant l’image à ~90 Mo et le rebuild incrémental à 2 secondes.',
    followUp:
      'Question de relance du jury : « Pourquoi ne faut-il jamais séparer `RUN apt-get update` et `RUN apt-get install -y ...` sur deux lignes `RUN` distinctes ? » — Réponse attendue : Docker mettrait en cache la couche `apt-get update` périmée pendant des semaines, faisant échouer un futur `apt-get install` en `404 Not Found` lorsque les miroirs Debian auront tourné (et empêchant `rm -rf /var/lib/apt/lists/*` de nettoyer la même couche).',
    link: { dayId: 'day-03', tab: 'theory', anchorId: 'd3-ch2' },
  },
  {
    id: 'oral-12',
    dayId: 'day-03',
    dayLabel: 'Jour 3 · Conteneurs, Registry & Supply-Chain',
    difficulty: 'Senior',
    topic: 'Fuite de Secret dans les Couches Immuables OverlayFS',
    question:
      'Pour cloner un module privé pendant le build Docker, un développeur écrit : `ARG GIT_TOKEN`, puis `RUN git clone https://oauth2:${GIT_TOKEN}@gitea.interne/core.git`, et s’assure même de supprimer `.git` avec `RUN rm -rf core/.git`. L’image est poussée sur le Registry interne de l’entreprise. Ce token est-il en sécurité ?',
    redFlag:
      '« Oui : `ARG` n’existe qu’au moment du `docker build` contrairement à `ENV`, et le dossier `.git` contenant l’URL a été effacé avant la fin du build. »',
    seniorAnswer:
      'Faux et critique : le token est exposé en clair à toute personne ayant le droit de faire `docker pull` sur l’image ! Premièrement, la valeur passée à `--build-arg GIT_TOKEN=...` est enregistrée en clair dans les métadonnées JSON de l’historique de construction de l’image, lisible instantanément via `docker history --no-trunc <image>`. Deuxièmement, dans un système de fichiers en couches **OverlayFS**, chaque instruction `RUN` fige une archive tar immuable en lecture seule : un `RUN rm -rf` ultérieur ne fait que poser un fichier marqueur (*whiteout*) dans la couche supérieure, tandis que l’archive de la couche inférieure conserve le fichier d’origine (`docker save image.tar && tar -xf`). La solution industrielle consiste à utiliser **BuildKit Secret Mounts** : `RUN --mount=type=secret,id=git_token ...` monte le secret uniquement en RAM (`tmpfs`) pendant la durée exacte de cette commande sans jamais l’inscrire dans aucune couche ni dans `docker history`.',
    followUp:
      'Question de relance du jury : « Comment inspecter concrètement le contenu exact de chaque couche d’une image suspecte hors-ligne ? » — Réponse attendue : avec `docker save suspect:1.0 -o img.tar` (inspection du `manifest.json` et des archives de chaque layer SHA-256) ou un outil d’analyse de couches comme `dive` / `trivy image --scanners secret`.',
    link: { dayId: 'day-03', tab: 'theory', anchorId: 'd3-ch5' },
  },
  {
    id: 'oral-13',
    dayId: 'day-03',
    dayLabel: 'Jour 3 · Conteneurs, Registry & Supply-Chain',
    difficulty: 'Senior',
    topic: 'PID 1, Propagation SIGTERM & Exécution Non-Root',
    question:
      'Votre `Dockerfile` se termine par la forme shell `CMD python -m src.app` sans instruction `USER`. En production, chaque arrêt de conteneur bloque pendant 10 secondes avant un `SIGKILL` brutal (`Exit 137`) qui coupe les requêtes clients en vol, et un audit Pentest signale un risque d’évasion critique. Expliquez les deux mécanismes Linux en cause et la correction exacte.',
    redFlag:
      '« Python ignore les signaux sous Docker ; il suffit de passer `docker stop -t 1` pour accélérer l’arrêt à 1 seconde, et le root dans un conteneur est isolé donc sans danger pour l’hôte. »',
    seniorAnswer:
      '1) **Problème du PID 1 et de la forme Shell vs Exec** : écrire `CMD python -m src.app` (forme shell) lance `/bin/sh -c "python -m src.app"` en tant que **PID 1** du namespace PID. Or `/bin/sh` ne relaie **pas** le signal `SIGTERM` envoyé par `docker stop` à son processus enfant Python ! Après le délai de grâce de 10s, le démon Docker envoie `SIGKILL` (non interceptable, `128 + 9 = 137`). En utilisant la **forme JSON Exec** `CMD ["python", "-m", "src.app"]` (ou `tini` / `--init` si sous-processus multiples), Python devient directement PID 1, reçoit `SIGTERM`, draine proprement ses requêtes HTTP Tornado en cours et ferme ses sockets SQL en < 200 ms. 2) **Risque UID 0 (Root)** : un conteneur partage le noyau Linux de l’hôte ; `UID 0` dans le conteneur sans User Namespace remapping est le même `UID 0` que sur l’hôte en cas de CVE noyau/runc ou de volume sensible monté. Il faut créer un compte dédié sans shell (`groupadd -r app && useradd -r -g app appuser` puis `USER appuser`) complété sur K8s par `runAsNonRoot: true` et `allowPrivilegeEscalation: false`.',
    followUp:
      'Question de relance du jury : « Pourquoi un processus qui tourne en PID 1 sous Linux ignore-t-il `SIGTERM` s’il n’a pas enregistré explicitement de gestionnaire de signal (*signal handler*) ? » — Réponse attendue : le noyau Linux protège spécialement le PID 1 (historiquement `init` / `systemd`) contre l’action par défaut des signaux non capturés afin d’éviter un Kernel Panic accidentel ; l’application Python doit donc enregistrer `signal.signal(signal.SIGTERM, graceful_shutdown)` (ou utiliser `tini` comme PID 1).',
    link: { dayId: 'day-03', tab: 'theory', anchorId: 'd3-ch3' },
  },
  {
    id: 'oral-14',
    dayId: 'day-03',
    dayLabel: 'Jour 3 · Conteneurs, Registry & Supply-Chain',
    difficulty: 'Staff / Architecte',
    topic: 'Immuabilité SHA-256, SBOM & Signature Cosign / SLSA',
    question:
      'Dans votre pipeline, vous tagguez vos images avec des versions SemVer (`harbor.interne/prod/pulse-order:1.4.2`). Le RSSI vous objecte qu’un tag Docker n’est pas immuable et qu’une compromission du Registry permettrait d’injecter un cheval de Troie en production sous le même tag `1.4.2`. Quelle chaîne cryptographique bout-en-bout mettez-vous en place ?',
    redFlag:
      '« Contrairement à `:latest`, un tag numéroté `:1.4.2` est verrouillé par le standard Docker OCI et ne peut jamais être réécrit sur un Registry. »',
    seniorAnswer:
      'Dans la spécification OCI Distribution, **tous les tags texte** (`:latest` comme `:1.4.2`) sont par défaut de simples pointeurs mutables ! Seul le **Digest cryptographique SHA-256** du manifeste (`pulse-order@sha256:8f4c...`) identifie mathématiquement un contenu binaire unique au bit près. Architecture Supply-Chain conforme **SLSA Niveau 2/3** : 1) Activer *Tag Immutability* sur Harbor pour interdire l’écrasement accidentel. 2) Générer le **SBOM** CycloneDX/SPDX et bloquer sur `trivy image --severity HIGH,CRITICAL --exit-code 1` en sortie de build. 3) Signer cryptographiquement le **digest SHA-256** (et son attestation de provenance CI) avec **Cosign** (`cosign sign --key cosign.key harbor.interne/prod/pulse-order@sha256:...`). 4) En déploiement (script Blue/Green ou Admission Controller Kubernetes Kyverno / Policy Controller), déployer exclusivement par `@sha256:<DIGEST>` après exécution bloquante de `cosign verify --key cosign.pub` : toute image altérée ou non signée par la clé privée du coffre CI est rejetée avant démarrage.',
    followUp:
      'Question de relance du jury : « À quoi sert concrètement l’archivage du SBOM (`CycloneDX`) de chaque image déployée lorsqu’une nouvelle faille 0-day type Log4Shell ou liblzma est publiée un vendredi soir ? » — Réponse attendue : à identifier en quelques secondes par simple requête sur les inventaires SBOM quels services exacts en production embarquent la version vulnérable, sans avoir à re-scanner en urgence des centaines d’images binaires.',
    link: { dayId: 'day-03', tab: 'theory', anchorId: 'd3-ch7-supply-chain' },
  },
  {
    id: 'oral-15',
    dayId: 'day-03',
    dayLabel: 'Jour 3 · Conteneurs, Registry & Supply-Chain',
    difficulty: 'Senior',
    topic: 'Images Distroless & Débogage par Conteneur Éphémère',
    question:
      'Après migration vers des images de production `Distroless` (zéro shell `/bin/sh`, zéro `apt`, zéro `curl`), l’équipe d’exploitation se plaint : lors d’un incident réseau nocturne sur Kubernetes, `kubectl exec -it pulse-order-7b9 -- /bin/sh` renvoie `executable file not found` et demande le retour à des images `ubuntu:24.04` complètes avec `net-tools` et `tcpdump`. Comment tranchez-vous ?',
    redFlag:
      '« Les exploitants ont raison : pour pouvoir diagnostiquer la production rapidement, il faut installer `bash`, `curl`, `netcat` et `vim` dans l’image Docker de production. »',
    seniorAnswer:
      'Refus catégorique d’alourdir l’image de production : embarquer `bash`, `curl` et un compilateur/gestionnaire de paquets offre à un attaquant exploitant une faille applicative (RCE) tout l’arsenal de *Living-off-the-Land* pour télécharger un payload et pivoter sur le réseau interne, tout en multipliant par 10 le bruit CVE. La réponse SRE combine : 1) une télémétrie native riche exportée hors du conteneur (logs JSON structurés sur `stdout`, `/metrics` Prometheus, traces OpenTelemetry), et 2) pour les rares diagnostics bas niveau à chaud, les **Ephemeral Debug Containers** de Kubernetes (`kubectl debug -it pulse-order-7b9 --image=nicolaka/netshoot --target=tornado-api`) — ou sur Docker Linux `docker run --rm -it --network container:<ID> --pid container:<ID> netshoot` — qui attachent temporairement une boîte à outils forensique aux namespaces Linux (`NET`, `PID`) du conteneur scellé **sans modifier l’image de production** (soumis à RBAC strict et journalisé dans l’audit K8s).',
    followUp:
      'Question de relance du jury : « Dans ce scénario `Distroless` sans `curl` ni `/bin/sh`, comment configurez-vous la vérification de santé du conteneur ? » — Réponse attendue : sur Kubernetes, `httpGet` est exécuté directement par le démon `kubelet` depuis le nœud hôte (aucun binaire requis dans le conteneur !) ; sur Docker pur, on utilise le binaire runtime déjà présent, par exemple `CMD ["python", "-c", "import urllib.request; urllib.request.urlopen(\x27http://127.0.0.1:8888/livez\x27)"]`.',
    link: { dayId: 'day-03', tab: 'theory', anchorId: 'd3-ch6' },
  },

  // ============================================================================
  // JOUR 4 — ORCHESTRATION CI/CD, JENKINS, VAULT & IAC OPENTOFU (oral-16 .. oral-20)
  // ============================================================================
  {
    id: 'oral-16',
    dayId: 'day-04',
    dayLabel: 'Jour 4 · Orchestration CI/CD, IaC & Vault',
    difficulty: 'Senior',
    topic: 'Sécurité des Agents CI & Risque /var/run/docker.sock',
    question:
      'Sur votre serveur Jenkins On-Premise, les builds s’exécutent directement sur le nœud Controller (ou dans un conteneur agent montant `-v /var/run/docker.sock:/var/run/docker.sock`), et tout développeur peut ouvrir une Pull Request modifiant le `Jenkinsfile` sur sa branche. Démontrez le chemin complet de compromission en 2 lignes de `Jenkinsfile` et proposez l’architecture sécurisée.',
    redFlag:
      '« Tant que l’utilisateur `jenkins` n’est pas dans `/etc/sudoers`, le fait qu’il appartienne au groupe `docker` ne lui donne aucun privilège administrateur sur la VM Ubuntu. »',
    seniorAnswer:
      'Appartenir au groupe `docker` ou accéder à `/var/run/docker.sock` **équivaut strictement à un accès `root` total sans mot de passe sur l’hôte Linux** ! Dans une simple Pull Request modifiant le `Jenkinsfile`, un compte compromis peut exécuter `sh "docker run --rm -v /:/host alpine chroot /host cat /etc/shadow"` (ou lire `/var/lib/jenkins/secrets/master.key` si le build tourne sur le Controller), prenant le contrôle complet de l’usine logicielle. Architecture durcie : 1) **Zéro exécution sur le Controller Jenkins** (`numExecutors = 0` sur built-in node). 2) **Agents de build éphémères à usage unique** (VM jetable ou Pod Kubernetes détruit après chaque job) dans un VLAN isolé de la production. 3) Construire les images OCI **sans démon Docker root** via `Kaniko`, `Buildah` ou `BuildKit rootless`. 4) Verrouiller l’exécution des modifications de `Jenkinsfile` issues de PR non approuvées (revue obligatoire / job DSL protégé).',
    followUp:
      'Question de relance du jury : « Pourquoi un port publié par erreur pendant un smoke test CI avec `docker run -p 8889:8888` est-il dangereux sur un agent partagé en réseau d’entreprise ? » — Réponse attendue : `-p 8889:8888` écoute par défaut sur `0.0.0.0:8889` (et manipule `iptables` en contournant souvent `ufw`), exposant le conteneur non durci à tout le VLAN pendant le test ; en CI, il faut toujours lier explicitement au loopback `127.0.0.1:8889:8888` (ou utiliser un réseau bridge Docker interne).',
    link: { dayId: 'day-04', tab: 'theory', anchorId: 'd4-ch2' },
  },
  {
    id: 'oral-17',
    dayId: 'day-04',
    dayLabel: 'Jour 4 · Orchestration CI/CD, IaC & Vault',
    difficulty: 'Senior',
    topic: 'HashiCorp Vault, AppRole / OIDC & Masquage des Logs CI',
    question:
      'Un pipeline utilise le masquage natif `****` de Jenkins (`withCredentials`) sur des mots de passe statiques partagés entre `staging` et `production`. Un développeur contourne le masquage en écrivant `echo "$DB_PASS" | tr "a-z" "A-Z"` (ou `base64`) dans un step `sh`. Comment empêchez-vous l’exfiltration durable des secrets de production depuis la CI ?',
    redFlag:
      '« Le plugin de masquage regex de Jenkins bloque toutes les fuites possibles ; il suffit d’ajouter un filtre regex supplémentaire sur les sorties base64 dans Console Output. »',
    seniorAnswer:
      'Le masquage par correspondance de chaîne dans les logs CI n’est qu’un filet de sécurité contre les `set -x` accidentels, **jamais** une barrière contre un code malveillant qui peut chiffrer ou transformer la chaîne avant affichage ! La vraie défense repose sur 4 piliers Zero-Trust avec **HashiCorp Vault (ou OpenBao)** : 1) **Ségrégation stricte des environnements** : un pipeline exécutant une branche de développement ou une PR n’a **aucun droit cryptographique** de demander un secret `prod` (politique Vault RBAC liée à l’identité `AppRole` ou au jeton `OIDC` signé incluant le claim `ref == refs/heads/main`). 2) **Secrets dynamiques à bail court (`TTL` 5–15 min)** via le moteur Database Secrets de Vault : même exfiltré, l’identifiant expire automatiquement à la fin du déploiement. 3) **Découplage CI / Runtime** : le pipeline CI n’a pas besoin de connaître le mot de passe SQL de production — c’est l’agent Vault / workload de production qui récupère son propre secret en mémoire au démarrage ! 4) Journal d’audit immuable (`vault audit enable`) détectant tout accès anormal.',
    followUp:
      'Question de relance du jury : « Dans le mode d’authentification `AppRole` de Vault, pourquoi sépare-t-on le `RoleID` et le `SecretID` (souvent livré en *Response Wrapping* à usage unique) ? » — Réponse attendue : pour éviter qu’un seul canal compromis suffise : le `RoleID` (semi-public, comme un identifiant de service) et le `SecretID` (éphémère, limité en nombre d’usages et d’IP CIDR) transitent par deux chemins distincts, et un jeton *wrapped* à usage unique révèle immédiatement toute interception préalable !',
    link: { dayId: 'day-04', tab: 'theory', anchorId: 'd4-ch3' },
  },
  {
    id: 'oral-18',
    dayId: 'day-04',
    dayLabel: 'Jour 4 · Orchestration CI/CD, IaC & Vault',
    difficulty: 'Staff / Architecte',
    topic: 'Promotion d’Artefact Immuable (Build Once, Deploy Anywhere)',
    question:
      'Une équipe dispose de trois pipelines : `build-dev` (qui fait `docker build --build-arg API_URL=https://dev.api .`), `build-staging` et `build-prod` (qui refait `docker build --build-arg API_URL=https://prod.api .` le jour de la MEP). Lors de la mise en production, l’application crashe à cause d’une mise à jour mineure d’une librairie système Debian publiée 2 heures plus tôt. Expliquez la faute d’architecture et le modèle cible.',
    redFlag:
      '« Pour que les trois `docker build` donnent le même résultat, il suffit de lancer les builds `dev`, `staging` et `prod` le même jour ou de vider le cache apt moins souvent. »',
    seniorAnswer:
      'Reconstruire un binaire ou une image Docker par environnement viole le axiome fondamental **Build Once, Deploy Anywhere** : ce que vous déployez en production **n’est mathématiquement pas l’artefact binaire qui a été qualifié en Staging** ! Entre mardi (Staging) et vendredi (Prod), les couches OS, l’horodatage, ou une dépendance non figée peuvent diverger. Architecture cible de **Promotion d’Artefact Immuable** couplée à **12-Factor App (Facteur III)** : 1) Un **unique** build CI produit une image agnostique de l’environnement, identifiée par son digest immuable `@sha256:...` et signée par Cosign. 2) Zéro URL ou configuration d’environnement compilée dans l’image (`ARG`) : `API_URL`, `LOG_LEVEL` et les secrets sont injectés **au runtime** par variables d’environnement (`ConfigMap` / fichier `.env` géré par Ansible / Vault). 3) La promotion `Dev -> Staging -> Prod` consiste uniquement à faire avancer cette même référence `@sha256:...` d’un dépôt/manifeste d’environnement au suivant après succès des tests.',
    followUp:
      'Question de relance du jury : « Comment implémente-t-on cette promotion d’un environnement à l’autre dans une approche 100 % GitOps ? » — Réponse attendue : le pipeline applicatif n’appelle jamais la production ; une Pull Request automatisée met simplement à jour le digest `image: pulse-order@sha256:abc...` dans `envs/staging/kustomization.yaml` puis, après validation E2E/SLO, dans `envs/prod/kustomization.yaml`, donnant une piste d’audit Git complète et un rollback par simple `git revert`.',
    link: { dayId: 'day-04', tab: 'theory', anchorId: 'd4-ch7-gitops-promotion' },
  },
  {
    id: 'oral-19',
    dayId: 'day-04',
    dayLabel: 'Jour 4 · Orchestration CI/CD, IaC & Vault',
    difficulty: 'Senior',
    topic: 'OpenTofu / Terraform : Gouvernance du .tfstate & Drift',
    question:
      'Votre équipe plateforme provisionne ses réseaux, conteneurs et VMs avec OpenTofu. Un ingénieur propose de versionner `terraform.tfstate` dans Git pour garder l’historique, et d’exécuter `tofu apply -auto-approve` automatiquement sur chaque push. Quels sont les 3 risques critiques de cette proposition et quel workflow IaC de production imposez-vous ?',
    redFlag:
      '« Tant que le dépôt Git est privé et que l’attribut `sensitive = true` est posé sur les variables HCL, le fichier `terraform.tfstate` est chiffré et peut être commité sans risque. »',
    seniorAnswer:
      'Trois dangers majeurs : 1) **Fuite de secrets en clair** : `sensitive = true` dans OpenTofu/Terraform masque uniquement l’affichage console lors de `plan`/`apply`, mais **écrit toujours les mots de passe, clés privées TLS et jetons en texte clair dans `terraform.tfstate`** ! Commiter `.tfstate` expose tous ces secrets dans l’historique Git permanent. 2) **Corruption par accès concurrent sans verrou** : si deux ingénieurs ou deux jobs CI lancent `tofu apply` en parallèle sans *State Locking*, ils écrasent mutuellement le `.tfstate` et créent des ressources fantômes ou doublonnées. 3) **Destruction aveugle (`-auto-approve` sans revue du plan)** : un changement anodin (ex : renommage d’un identifiant réseau ou attribut `ForceNew`) peut déclencher un `-/+ destroy and then create replacement` sur une base de données de production ! Workflow cible : `.gitignore` strict sur `*.tfstate*`, **Remote Backend chiffré au repos avec State Locking atomique** (S3/MinIO + verrou, PostgreSQL backend ou Consul), génération d’un artefact signé `tofu plan -out=tfplan` affiché dans la Pull Request pour revue humaine, puis exécution déterministe de ce fichier exact `tofu apply tfplan` après fusion.',
    followUp:
      'Question de relance du jury : « Que se passe-t-il si un administrateur modifie manuellement un pare-feu ou arrête une ressource hors d’OpenTofu (*Configuration Drift*), et comment le détectez-vous de manière proactive ? » — Réponse attendue : lors du prochain `tofu plan`, OpenTofu interroge l’API réelle via le Provider, compare l’état réel au `.tfstate` et au code `.tf`, et signale l’écart exact ; en production, on planifie un job quotidien `tofu plan -detailed-exitcode` en lecture seule qui lève une alerte SRE dès que le code de sortie vaut `2` (dérive détectée).',
    link: {
      dayId: 'addendum',
      tab: 'add-iac-sql',
      subTab: 'overview',
      anchorId: 'add-iac-tofu',
    },
  },
  {
    id: 'oral-20',
    dayId: 'day-04',
    dayLabel: 'Jour 4 · Orchestration CI/CD, IaC & Vault',
    difficulty: 'Staff / Architecte',
    topic: 'Frontières IaC (OpenTofu) vs CaC (Ansible) vs GitOps (ArgoCD)',
    question:
      'En comité d’architecture, un directeur technique vous demande : « Pourquoi empiler OpenTofu, Ansible, Jenkins et ArgoCD ? Ansible sait créer des VMs, OpenTofu a un `remote-exec` SSH, et Jenkins peut lancer `kubectl apply` ! » Justifiez la séparation claire des responsabilités et pourquoi le modèle Pull GitOps surpasse le Push CI en sécurité.',
    redFlag:
      '« C’est uniquement une question de préférence de langage entre HCL, YAML et Groovy ; un bon script `remote-exec` dans OpenTofu ou un `kubectl apply` depuis Jenkins fait exactement le même travail qu’ArgoCD. »',
    seniorAnswer:
      'Chaque outil résout une couche distincte avec un **modèle de gestion d’état** différent — utiliser un outil hors de son modèle crée des systèmes fragiles : 1) **OpenTofu (IaC déclaratif à état `.tfstate`)** gère le cycle de vie des **briques d’infrastructure** (VMs VMware/Cloud, VPC, disques, clusters K8s, DNS) ; utiliser `remote-exec` transforme une ressource immuable en boîte noire non idempotente. 2) **Ansible (CaC sans état central, idempotent par inspection directe SSH)** configure l’intérieur des systèmes d’exploitation Linux existants (durcissement `sshd`/`ufw`, installation systemd/Nginx, rotation de certificats). 3) **Jenkins (Orchestrateur CI événementiel)** compile, teste, scanne (SAST/SCA/Trivy), signe l’image OCI et met à jour le dépôt Git de configuration. 4) **ArgoCD (GitOps Pull continu dans Kubernetes)** inverse le flux de sécurité : au lieu de donner à Jenkins des identifiants `cluster-admin` entrants vers la production (modèle *Push*, où une CI compromise possède toute la prod et ne voit aucun Drift manuel `kubectl edit`), l’agent ArgoCD tourne **à l’intérieur** du cluster (zéro port entrant ni kubeconfig externe dans la CI) et **réconcilie en boucle continue** tout écart entre Git et la production.',
    followUp:
      'Question de relance du jury : « Dans quel cas précis un déploiement piloté par Ansible reste-t-il préférable à ArgoCD ? » — Réponse attendue : pour toute flotte de serveurs Linux bare-metal ou VMs non-Kubernetes (reverse-proxies Nginx frontaux, bases PostgreSQL dédiées, équipements réseau ou agents système `systemd`), où il n’existe pas d’API Kubernetes de réconciliation native.',
    link: { dayId: 'day-04', tab: 'theory', anchorId: 'd4-ch7' },
  },

  // ============================================================================
  // JOUR 5 — PRODUCTION ZERO-DOWNTIME, SQL, K8S & SRE (oral-21 .. oral-25)
  // ============================================================================
  {
    id: 'oral-21',
    dayId: 'day-05',
    dayLabel: 'Jour 5 · Production Zero-Downtime, SQL & SRE',
    difficulty: 'Senior',
    topic: 'Bascule Blue/Green Nginx, Reload Atomique & Connection Draining',
    question:
      'Pour livrer la version `1.2.0` sur un serveur Ubuntu frontal, un script lance le conteneur Green sur `127.0.0.1:8882`, met à jour `/etc/nginx/conf.d/upstream.conf`, exécute `sudo systemctl restart nginx`, puis exécute immédiatement `docker rm -f pulse-blue`. Les graphes Prometheus montrent un pic d’erreurs `502 / TCP Reset` pendant 3 secondes à chaque livraison. Expliquez les 3 erreurs commises et la séquence exacte Zero-Downtime.',
    redFlag:
      '« Nginx a toujours une micro-coupure de 2 à 3 secondes quand il change d’upstream ; il faut planifier les livraisons à 03h00 du matin quand il n’y a pas de clients. »',
    seniorAnswer:
      'Un vrai Blue/Green Nginx atteint **zéro requête perdue à midi en plein pic de trafic** si l’on corrige les 3 erreurs du script : 1) **Absence de Smoke Test préalable sur Green** : le script a basculé sans attendre que `http://127.0.0.1:8882/readyz` renvoie `HTTP 200` (pendant la seconde de boot Python, Nginx route vers un socket fermé -> `502 Bad Gateway`). 2) **`systemctl restart` au lieu de `nginx -t && systemctl reload nginx`** : `restart` tue brutalement le processus maître et tous les workers Nginx en fermant les sockets TCP actifs ! À l’inverse, `nginx -t` valide la syntaxe avant impact, puis `reload` envoie `SIGHUP` au maître qui démarre de nouveaux workers sur Green tout en laissant les anciens workers terminer gracieusement leurs requêtes en cours. 3) **Destruction immédiate de Blue (`docker rm -f`) sans Connection Draining ni Warm Standby** : tuer Blue à T+0s coupe les requêtes longues encore servies par les anciens workers ET détruit la capacité de rollback `< 1s` ! Il faut conserver Blue chaud en veille (*Warm Standby*) pendant toute la fenêtre d’observation SLO, et lors de son arrêt différé utiliser `docker stop` (`SIGTERM`) après écoulement du délai de vidange.',
    followUp:
      'Question de relance du jury : « En combien de temps s’effectue le rollback si Green présente une anomalie métier 4 minutes après la bascule, et pourquoi ? » — Réponse attendue : en moins d’**1 seconde**, car le conteneur Blue (`127.0.0.1:8881`) tourne toujours chaud en mémoire (*Warm Standby*) : il suffit de repointer l’upstream Nginx sur `8881` et d’exécuter `nginx -t && systemctl reload nginx` sans aucun `docker build` ni redémarrage applicatif.',
    link: { dayId: 'day-05', tab: 'theory', anchorId: 'd5-ch2' },
  },
  {
    id: 'oral-22',
    dayId: 'day-05',
    dayLabel: 'Jour 5 · Production Zero-Downtime, SQL & SRE',
    difficulty: 'Staff / Architecte',
    topic: 'Migrations SQL Zero-Downtime : Protocole Expand & Contract',
    question:
      'Votre API e-commerce stocke les montants en flottants dans `orders.total_eur` et vous devez migrer vers des entiers en centimes `orders.total_cents` sans aucune fenêtre de maintenance, tout en préservant un rollback Blue/Green instantané à tout moment. Pourquoi une migration classique `ALTER TABLE` au déploiement de `v2.0` est-elle une bombe à retardement, et quel plan de déploiement séquencé exécutez-vous ?',
    redFlag:
      '« On place la commande `alembic upgrade head` (qui renomme et convertit la colonne) dans l’`ENTRYPOINT` du conteneur `v2.0` pour qu’elle s’exécute automatiquement au démarrage des 6 réplicas Green. »',
    seniorAnswer:
      'Deux erreurs catastrophiques dans le drapeau rouge : 1) Lancer une migration DDL dans l’`ENTRYPOINT` de 6 réplicas simultanés crée une course aux verrous SQL au démarrage et bloque les sondes Kubernetes. 2) Une base SQL est **unique et partagée** entre Blue (`v1.0`) et Green (`v2.0`) : dès que `total_eur` est renommée ou supprimée, Blue (`v1.0`) crashe en `OperationalError: no such column` pendant la bascule **et tout rollback vers `v1.0` devient impossible** (ou perd les commandes écrites en `v2.0`). On applique obligatoirement le protocole **Expand, Dual-Write/Backfill & Contract en 4 livraisons découplées** : **Phase 1 (Expand)** : `ALTER TABLE orders ADD COLUMN total_cents INTEGER NULL;` (opération métadonnée instantanée en PostgreSQL, zéro verrou long, `v1.0` continue normalement). **Phase 2 (Dual-Write + Backfill)** : déployer `v1.1` qui écrit simultanément `total_eur` ET `total_cents` à chaque commande (tout en lisant encore `total_eur`), puis lancer un script de *Backfill* idempotent par petits lots de 1 000 lignes convertissant l’historique sans bloquer la table. **Phase 3 (Switch Read)** : déployer `v2.0` qui lit désormais `total_cents` tout en maintenant le Dual-Write — si un bug survient, le rollback `< 1s` vers `v1.1` fonctionne à 100 % avec **zéro commande perdue** ! **Phase 4 (Contract, à J+7 après validation complète)** : retirer l’écriture sur `total_eur` puis supprimer l’ancienne colonne.',
    followUp:
      'Question de relance du jury : « Quel piège spécifique survient sur PostgreSQL si vous ajoutez un index classique `CREATE INDEX idx_orders_cents ON orders(total_cents);` sur une table de 80 millions de lignes en plein après-midi ? » — Réponse attendue : un `CREATE INDEX` standard pose un verrou `SHARE` qui **bloque 100 % des `INSERT`, `UPDATE` et `DELETE`** sur la table pendant plusieurs minutes, saturant le pool de connexions de l’API ; il faut impérativement utiliser `CREATE INDEX CONCURRENTLY` hors bloc transactionnel.',
    link: {
      dayId: 'addendum',
      tab: 'add-iac-sql',
      subTab: 'overview',
      anchorId: 'add-sql-expand-contract',
    },
  },
  {
    id: 'oral-23',
    dayId: 'day-05',
    dayLabel: 'Jour 5 · Production Zero-Downtime, SQL & SRE',
    difficulty: 'Senior',
    topic: 'Kubernetes Probes : Startup vs Readiness vs Liveness',
    question:
      'Un service Python met parfois 25 secondes au démarrage à charger un référentiel tarifaire en mémoire, puis sert des requêtes en interrogeant PostgreSQL et Vault. Un ingénieur configure `livenessProbe` et `readinessProbe` sur la même route `/healthz` (qui teste PostgreSQL) avec `initialDelaySeconds: 5, failureThreshold: 3, periodSeconds: 5`. Décrivez les deux pannes majeures que cette configuration va provoquer en production.',
    redFlag:
      '« Avoir une seule route `/healthz` profonde pour les deux sondes est l’idéal car si PostgreSQL tombe, Kubernetes redémarre automatiquement les Pods pour réinitialiser les connexions. »',
    seniorAnswer:
      'Panne 1 (**Boucle infinie au démarrage**) : `5s + (3 × 5s) = 20 secondes` maximum accordées avant que `kubelet` ne tue le Pod ! Dès qu’un nœud est un peu chargé et que le préchauffage prend 25s, le Pod est tué à 80 % de son chargement et entre en `CrashLoopBackOff` perpétuel. Panne 2 (**Tempête de redémarrages en cascade / Cascading Failure**) : si PostgreSQL subit une micro-latence de quelques secondes, `/healthz` échoue sur les 20 Pods à la fois ; parce que `livenessProbe` pointe dessus, Kubernetes **tue et relance simultanément les 20 Pods**, provoquant une panne totale de 100 % et un *Thundering Herd* de reconnexions SQL/chargement de cache qui achève la base ! Architecture SRE à 3 sondes distinctes : 1) **`startupProbe` (`/livez`, ex : `failureThreshold: 30, periodSeconds: 2` = budget de boot de 60s)** qui protège le démarrage lent tout en autorisant un boot rapide dès 2s. 2) **`livenessProbe` (`/livez` ultra-léger en mémoire locale uniquement)** qui ne vérifie **jamais** de dépendance externe — elle répond uniquement à : « la boucle d’événements Tornado du processus est-elle vivante et non en deadlock ? ». 3) **`readinessProbe` (`/readyz` vérifiant le cache local et le pool SQL)** : si SQL ralentit, Kubernetes retire simplement le Pod des `Endpoints` du Service (`HTTP 503` maîtrisé / Circuit Breaker) sans jamais tuer le processus, et rétablit le trafic à la seconde où SQL répond à nouveau.',
    followUp:
      'Question de relance du jury : « Que faut-il ajouter au Deployment Kubernetes pour empêcher qu’une opération de maintenance (`kubectl drain` d’un nœud hôte) n’évince tous les Pods disponibles en même temps ? » — Réponse attendue : au moins `replicas: 2+` répartis sur des nœuds distincts (`topologySpreadConstraints` / `podAntiAffinity`) couplés à un objet **`PodDisruptionBudget` (`PDB`)** fixant par exemple `minAvailable: 1` (ou `maxUnavailable: 1`).',
    link: { dayId: 'day-05', tab: 'theory', anchorId: 'd5-ch4' },
  },
  {
    id: 'oral-24',
    dayId: 'day-05',
    dayLabel: 'Jour 5 · Production Zero-Downtime, SQL & SRE',
    difficulty: 'Staff / Architecte',
    topic: 'SLI / SLO, Error Budget & Alerting Multi-Window Burn Rate',
    question:
      'Votre API critique vise un SLO mensuel de disponibilité de `99,9 %` et une latence `p95 < 200 ms`. Aujourd’hui, Prometheus réveille l’astreinte dès que le CPU d’un nœud dépasse `85 %` ou dès qu’une seule erreur `HTTP 500` apparaît sur 1 minute. Résultat : fatigue d’alerte chronique, et conflits permanents entre les Devs (qui veulent livrer vite) et les Ops (qui veulent geler les mises en prod). Comment transformez-vous à la fois l’alerting et la gouvernance de livraison ?',
    redFlag:
      '« On monte l’objectif à `100 %` de disponibilité zéro panne pour aligner tout le monde sur l’excellence, et on envoie les alertes CPU par e-mail plutôt que par SMS. »',
    seniorAnswer:
      'Viser `100 %` est un anti-pattern économique et technique (chaque neuvième coûte exponentiellement plus cher et paralyse toute évolution, alors que le réseau FAI du client lui-même plafonne à ~99,9 %). Transformation SRE : 1) **Alerter sur les symptômes utilisateurs (les 4 Golden Signals : Trafic, Erreurs, Latence `p95`/`p99`, Saturation critique), jamais sur une cause interne isolée** comme un pic CPU qui n’impacte aucun client (les causes vont sur les dashboards Grafana de diagnostic, pas sur le bippeur nocturne !). 2) **Traduire le SLO `99,9 %` sur 30 jours en Budget d’Erreur chiffré** : `0,1 %` d’échecs tolérés = `43,2 minutes` d’indisponibilité équivalente par mois (ou `1 000` requêtes en échec sur `1 000 000`). 3) **Alerting sur le Burn Rate multi-fenêtres** : on ne réveille un humain la nuit que si la vitesse de consommation du budget (*Burn Rate*, ex : `14,4x` confirmé sur fenêtre 1h ET 5m) menace d’épuiser une part significative (ex : `2 %` en 1h) du budget mensuel — éliminant les faux positifs sur 3 erreurs isolées. 4) **Contrat de gouvernance objectif Dev / SRE** : tant qu’il reste du Budget d’Erreur, les équipes livrent à pleine vélocité (et peuvent mener du Chaos Engineering) ; si un incident majeur consomme `100 %` du budget sur 30 jours, les nouvelles fonctionnalités non critiques sont gelées contractuellement au profit exclusif des chantiers de fiabilité (tests, résilience, rollback).',
    followUp:
      'Question de relance du jury : « Pourquoi mesure-t-on toujours les SLO de latence sur les centiles (`p95`, `p99` via histogrammes Prometheus `histogram_quantile`) plutôt que sur la moyenne arithmétique ? » — Réponse attendue : la moyenne écrase les valeurs extrêmes : si 98 requêtes répondent en `10 ms` et 2 requêtes expirent en `15 000 ms` (les clients avec les plus gros paniers !), la moyenne affiche un trompeur `309 ms` tout vert alors que vos meilleurs clients subissent 15 secondes de blocage (`p99 = 15s`).',
    link: { dayId: 'day-05', tab: 'theory', anchorId: 'd5-ch5' },
  },
  {
    id: 'oral-25',
    dayId: 'day-05',
    dayLabel: 'Jour 5 · Production Zero-Downtime, SQL & SRE',
    difficulty: 'Senior',
    topic: 'Progressive Delivery (Shadow Traffic + Canary) & Métriques DORA',
    question:
      'Vous remplacez l’algorithme de calcul de devis de `pulse-order` par une version `v2.0` optimisée. Comment validez-vous son exactitude et sa tenue en charge sur le trafic réel de production sans aucun risque financier pour les clients, puis ouvrez-vous la version en limitant le rayon d’explosion (*Blast Radius*), et quel effet direct observez-vous sur les 4 métriques DORA ?',
    redFlag:
      '« On duplique les tests de charge synthétiques en Staging pendant une semaine, puis on bascule 100 % de la production vendredi soir à 23h00 pendant que le trafic est bas. »',
    seniorAnswer:
      'Un jeu de tir synthétique en Staging ne reproduit jamais toute la diversité des payloads réels (encodages exotiques, paniers extrêmes, pics corrélés), et livrer 100 % vendredi à 23h00 maximise le rayon d’impact avec une équipe fatiguée ! Séquence **Progressive Delivery** en 2 étages : **Étage 1 — Shadow Traffic (Dark Launch / Traffic Mirroring, ex : directive `mirror` Nginx ou Envoy/Istio)** sur requêtes de lecture/calcul idempotentes : 100 % des requêtes clients continuent d’être servies par `v1.0` (qui renvoie la vraie réponse au client sans ajout de latence), tandis qu’une copie asynchrone est envoyée en coulisses à `v2.0` ; un comparateur journalise tout écart de montant, latence `p99` ou fuite mémoire avec **0 % d’impact client**. **Étage 2 — Canary Release pondéré automatisé** : une fois la parité prouvée, on route `1 % -> 5 % -> 25 % -> 100 %` du trafic réel vers `v2.0` (via `split_clients` / poids upstream Nginx ou Argo Rollouts) avec vérification automatique des SLI (`taux HTTP 5xx` et `p95` comparés à la baseline `v1.0`) et **rollback automatique immédiat à `0 %`** dès dépassement de seuil. Impact direct sur **DORA** : le *Change Failure Rate (CFR)* chute (les régressions sont stoppées en Shadow ou à 1 % avant incident global), le *MTTR* tombe sous la minute grâce au rollback automatisé, ce qui sécurise une *Deployment Frequency* pluri-quotidienne et un *Lead Time for Changes* inférieur à l’heure.',
    followUp:
      'Question de relance du jury : « Quelle précaution critique devez-vous prendre avant d’activer du *Shadow Traffic (Traffic Mirroring)* sur une route `POST /api/orders` qui débite une carte bancaire ou insère en base SQL ? » — Réponse attendue : ne jamais dupliquer aveuglément des requêtes à effets de bord (*stateful mutations*) sur la base ou la passerelle de paiement de production sous peine de facturer le client deux fois ! L’instance Shadow doit écrire dans un stockage isolé (*sandbox*) avec connecteurs externes bouchonnés en mode *dry-run*.',
    link: { dayId: 'day-05', tab: 'theory', anchorId: 'd5-ch7-progressive-dora' },
  },
];

export const TRAINER_RUNBOOK_FR = {
  overview:
    'Ce bootcamp de 35 heures (5 journées de 7 heures, 09h00–17h00 avec pause déjeuner 12h30–13h30) repose sur une pédagogie d’ingénierie « Zéro Simulation, 100 % Réel et Souverain (Offline-First) ». Chaque stagiaire travaille sur sa propre VM Ubuntu 24.04 LTS (4 Go+ RAM, 2 vCPU, 30 Go disque) et construit de ses mains la même application fil rouge Python 3.12 / Tornado (PulseOrder) du premier git init du lundi matin jusqu’à la bascule Blue/Green Zero-Downtime, les migrations SQL Expand & Contract et l’observabilité Prometheus/Grafana du vendredi après-midi. Règle d’or d’animation : 35 % de modèles mentaux sous le capot (slides + schémas d’architecture + déconstruction des fausses croyances Vrai/Faux), 55 % de terminal réel avec injection volontaire de pannes contrôlées, et 10 % de débriefing oral type War Room / Jury Senior en fin de journée.',
  vmPrerequisites: [
    'VM Ubuntu 24.04 LTS par apprenant (minimum 4 Go RAM — 6 à 8 Go recommandés si Minikube ou SonarQube tournent simultanément — 2 vCPU, 30 Go libres sur /).',
    'Paquets socle pré-installés ou mis en cache apt local : git, python3.12, python3-venv, python3-pip, docker.io + docker-compose-v2, nginx, curl, jq, sqlite3, openjdk-21-jre (pour Jenkins LTS), opentofu (ou binaire tofu pré-téléchargé).',
    'Mode Salle Blanche / Réseau d’Entreprise Instable : pré-charger dans /opt/bootcamp-cache/ les roues Python (.whl pour tornado, pytest, pytest-cov, ruff, bandit, pip-audit), les images OCI de base (python:3.12-slim-bookworm, gitea/gitea:1.22-rootless, registry:2, nginx:1.27-alpine, prom/prometheus, grafana/grafana-oss) et le cache TF_PLUGIN_CACHE_DIR du provider Docker OpenTofu.',
    'Ports locaux de référence à garder clairs dans la tête du groupe : :8080 (Support interactif Bootcamp), :3000 (Forge Gitea), :5000 (Registry OCI privé), :8090 (Jenkins LTS), :8200 (HashiCorp Vault), :8881 / :8882 (Slots Tornado Blue & Green sur 127.0.0.1), :9090 (Prometheus), :3001 (Grafana).',
  ],
  days: [
    {
      dayNumber: 1,
      dayId: 'day-01',
      title: 'Jour 1 (7h) — Git Sous le Capot, Sauvetage Forensique & Forge Souveraine Gitea',
      objective:
        'Comprendre physiquement les 4 zones et objets SHA de Git, résoudre de vrais conflits à 3 voies sans panique, récupérer un historique écrasé via reflog et instaurer une gouvernance de Pull Request protégée sur Gitea (:3000).',
      slots: [
        {
          time: '09h00–10h30',
          activity:
            'Cadrage du fil rouge PulseOrder, mécanique interne des 4 zones Git, inspection réelle de `.git/objects` (`blob`, `tree`, `commit`), configuration professionnelle `git config` (`pull.ff only`, `rerere`, `.gitattributes` LF) et authentification asymétrique SSH `ed25519`.',
          deliverable:
            'Dépôt `pulse-order` initialisé proprement sur Ubuntu avec premier commit conventionnel signé/identifié et paire de clés SSH `chmod 600` opérationnelle.',
          slidesRange: 'Slides 1–7 (Intro) & 8–13',
        },
        {
          time: '10h45–12h30',
          activity:
            'Branches courtes, `git merge` vs `git rebase` (démonstration en direct de la Règle d’Or), stratégies d’entreprise (Trunk-Based Development + Feature Flags vs GitFlow) et déconstruction des 7 erreurs classiques à l’aveugle.',
          deliverable:
            'Historique multi-branches propre vérifié via `git log --oneline --graph --all` et tag annoté `v0.1.0` créé.',
          slidesRange: 'Slides 14–16',
        },
        {
          time: '13h30–15h30',
          activity:
            'Atelier intensif Conflits & Catastrophes d’Entreprise : provoquer et résoudre un vrai conflit concurrent sur `src/pricing.py`, sauver 3 commits perdus après un `git reset --hard` via `git reflog`, et purger un faux secret commité.',
          deliverable:
            'Conflit résolu sans marqueur `<<<<<<<` résiduel, commit fantôme restauré par SHA depuis le `reflog` et hygiène `.gitignore` validée.',
          slidesRange: 'Slides 17–18',
        },
        {
          time: '15h45–17h00',
          activity:
            'Déploiement de la forge souveraine Gitea (`http://127.0.0.1:3000`), activation de la Branch Protection sur `main`, revue croisée d’une vraie Pull Request, Quiz certifiant Jour 1 et 2 questions d’oral à froid (`oral-01`, `oral-02`).',
          deliverable:
            'Push direct sur `main` refusé par Gitea, PR fusionnée après revue, Quiz Jour 1 >= 80 % validé.',
          slidesRange: 'Slide 19 & Quiz J1',
        },
      ],
      classroomTraps: [
        {
          blocker: '« fatal: empty ident name » ou commits attribués à root@ubuntu',
          cause:
            'Le stagiaire a lancé `sudo git commit` ou a oublié de configurer `user.name` et `user.email` avant son premier commit.',
          fix: 'Réparation en 30s : `sudo chown -R "$USER:$USER" ~/bootcamp-cicd && git config --global user.name "Prenom Nom" && git config --global user.email "prenom@entreprise.lan" && git commit --amend --reset-author --no-edit`.',
        },
        {
          blocker: '« Permissions 0644 for ~/.ssh/id_ed25519 are too open » (connexion SSH refusée)',
          cause:
            'Clé privée copiée ou modifiée avec des droits de lecture pour le groupe ou les autres utilisateurs Linux.',
          fix: 'Réparation en 30s : `chmod 700 ~/.ssh && chmod 600 ~/.ssh/id_ed25519 && chmod 644 ~/.ssh/id_ed25519.pub`.',
        },
        {
          blocker: 'Écran bloqué dans Vim lors d’un `git merge` ou `git commit` sans `-m`',
          cause:
            'Éditeur système par défaut sur Ubuntu pointant sur `vi`/`vim` alors que le stagiaire débute sous Linux.',
          fix: 'Réparation en 30s : appuyer sur `Échap`, taper `:wq` puis `Entrée` ; fixer définitivement nano pour la semaine via `git config --global core.editor "nano"`.',
        },
      ],
    },
    {
      dayNumber: 2,
      dayId: 'day-02',
      title: 'Jour 2 (7h) — Intégration Continue Python, Pytest, Couverture, SAST/SCA & Quality Gate',
      objective:
        'Bâtir un portail de qualité automatisé (`ci-gate.sh` en mode strict `set -euo pipefail`) combinant lint AST Ruff, tests unitaires et HTTP Tornado, couverture de branches >= 80 %, audit SAST Bandit et audit CVE dépendances.',
      slots: [
        {
          time: '09h00–10h30',
          activity:
            'Philosophie Shift-Left, économie des bugs, Pyramide vs Trophée des Tests, isolation `.venv` Python 3.12, analyse statique AST ultra-rapide avec `ruff check` / `ruff format --check` et mécanique des codes de sortie UNIX (`$?`).',
          deliverable:
            'Environnement `.venv` isolé créé, dépendances épinglées installées et analyse statique Ruff verte (`exit 0`).',
          slidesRange: 'Slides 20–22',
        },
        {
          time: '10h45–12h30',
          activity:
            'Écriture professionnelle de tests Pytest : structure AAA (Arrange-Act-Assert), cas limites (`pytest.raises`), fixtures isolées, tests d’intégration HTTP réels sur Tornado (`AsyncHTTPTestCase`) sans abus de Mocks, et couverture de lignes vs branches.',
          deliverable:
            'Suite Pytest complète verte avec `--cov=src --cov-branch --cov-fail-under=80` atteignant >= 85 % sur `pulse-order`.',
          slidesRange: 'Slides 23–24',
        },
        {
          time: '13h30–15h30',
          activity:
            'DevSecOps dans la CI : audit SAST du code Python (`bandit -r src/`), audit SCA des dépendances transitives (`pip-audit`), détection de secrets, écriture du script maître `ci-gate.sh` (`set -euo pipefail`) et démonstration du piège `pytest | tee`.',
          deliverable:
            'Script `./ci-gate.sh` exécutable (`chmod 755`) bloquant instantanément tout bug, baisse de couverture ou faille Bandit.',
          slidesRange: 'Slide 25',
        },
        {
          time: '15h45–17h00',
          activity:
            'Architecture CI d’entreprise hors-ligne (Quality Gate SonarQube, miroir PyPI Nexus contre la Dependency Confusion, Contrats OpenAPI et chasse aux tests Flaky), Quiz Jour 2 et simulation orale (`oral-06`..`oral-10`).',
          deliverable:
            'Branche validée par `ci-gate.sh`, Quiz Jour 2 >= 80 % validé et diagnostic d’un test flaky réussi.',
          slidesRange: 'Slide 26 & Quiz J2',
        },
      ],
      classroomTraps: [
        {
          blocker: '« error: externally-managed-environment (PEP 668) » au moment de `pip install`',
          cause:
            'Ubuntu 24.04 protège le Python système contre `pip install` global lorsque l’environnement virtuel `.venv` n’est pas créé ou pas activé.',
          fix: 'Réparation en 30s : ne JAMAIS utiliser `--break-system-packages` ; exécuter `sudo apt install -y python3-venv && python3 -m venv .venv && source .venv/bin/activate`.',
        },
        {
          blocker: '« ModuleNotFoundError: No module named src » en lançant `pytest`',
          cause:
            'Exécution du binaire global `/usr/bin/pytest` (hors `.venv`) ou répertoire courant non ajouté au `PYTHONPATH`.',
          fix: 'Réparation en 30s : vérifier `which pytest` (doit pointer dans `.venv/bin/`) et lancer systématiquement `python -m pytest` depuis la racine `~/bootcamp-cicd/pulse-order`.',
        },
        {
          blocker: '`./ci-gate.sh: /usr/bin/env: bash\\r: No such file or directory`',
          cause:
            'Fichier copié depuis l’hôte Windows avec des fins de ligne `CRLF` (`\\r\\n`) au lieu de `LF` (`\\n`).',
          fix: 'Réparation en 30s : `sed -i "s/\\r$//" ci-gate.sh && chmod +x ci-gate.sh` puis ajouter `* text=auto eol=lf` dans `.gitattributes`.',
        },
      ],
    },
    {
      dayNumber: 3,
      dayId: 'day-03',
      title: 'Jour 3 (7h) — Conteneurisation Docker Durcie, Registry Privé, Trivy Offline & Supply-Chain OCI',
      objective:
        'Écrire un Dockerfile Multi-Stage de production (cache optimal, non-root, PID 1 Exec, HEALTHCHECK), publier par digest SHA-256 sur un Registry privé (:5000), scanner les CVE avec Trivy et comprendre SBOM / Cosign.',
      slots: [
        {
          time: '09h00–10h30',
          activity:
            'Sous le capot des conteneurs Linux (Namespaces, `cgroups`, couches immuables OverlayFS vs VM), principe *Build Once, Deploy Anywhere* et démonstration de l’invalidation du cache de couches Docker.',
          deliverable:
            'Fichier `.dockerignore` strict + premier build en couches ordonnées reconstruisant une modification Python en < 3 secondes.',
          slidesRange: 'Slides 27–29',
        },
        {
          time: '10h45–12h30',
          activity:
            'Les 6 Règles d’Or d’un `Dockerfile` de production : Multi-Stage Build, base minimale épinglée, `--no-cache-dir`, compte dédié `USER appuser` (non-root), forme JSON Exec `CMD ["python", ...]` pour `SIGTERM` PID 1 et `HEALTHCHECK`.',
          deliverable:
            'Image `pulse-order-tornado:1.0.0` < 110 Mo vérifiée en `uid=1000(appuser)` et répondant `HTTP 200` sur `127.0.0.1:8888/healthz`.',
          slidesRange: 'Slides 30–31',
        },
        {
          time: '13h30–15h30',
          activity:
            'Déploiement du Registry OCI privé local (`localhost:5000`), cycle `tag / push / pull`, inspection du digest SHA-256 immuable, génération d’inventaire SBOM et scan de vulnérabilités `trivy image` (mode en ligne et `--offline-scan`).',
          deliverable:
            'Image poussée sur `localhost:5000/pulse-order-tornado:1.0.0`, catalogue API `/v2/_catalog` vérifié et rapport Trivy/SBOM généré.',
          slidesRange: 'Slide 32',
        },
        {
          time: '15h45–17h00',
          activity:
            'Sécurité Supply-Chain avancée (images Distroless, `kubectl debug` éphémère, signatures cryptographiques Cosign et niveaux SLSA), test dans l’Auditeur Statique DevSecOps (onglet Dockerfile 100/100), Quiz Jour 3 et oral (`oral-11`..`oral-15`).',
          deliverable:
            'Dockerfile obtenant 100/100 sans alerte critique, Quiz Jour 3 >= 80 % validé.',
          slidesRange: 'Slide 33 & Quiz J3',
        },
      ],
      classroomTraps: [
        {
          blocker: '« permission denied while trying to connect to the Docker daemon socket »',
          cause:
            'L’utilisateur Ubuntu vient d’être ajouté au groupe `docker` (`sudo usermod -aG docker $USER`), mais sa session shell actuelle n’a pas encore rechargé ses groupes UNIX.',
          fix: 'Réparation en 30s : exécuter `newgrp docker` immédiatement dans le terminal courant (évite d’avoir à redémarrer toute la VM Ubuntu) puis vérifier avec `id -nG`.',
        },
        {
          blocker: '`curl: (56) Recv failure: Connection reset by peer` sur un conteneur pourtant `Up`',
          cause:
            'Le serveur Tornado à l’intérieur du conteneur écoute sur `127.0.0.1` (son propre loopback isolé par Namespace NET) au lieu de `0.0.0.0` !',
          fix: 'Réparation en 30s : dans le conteneur, l’application doit écouter sur `0.0.0.0:8888`, tandis que sur l’hôte Ubuntu on restreint l’exposition avec `-p 127.0.0.1:8888:8888`.',
        },
        {
          blocker: '`Bind for 0.0.0.0:8888 failed: port is already allocated`',
          cause:
            'Un ancien conteneur de smoke test ou un processus Python lancé hors Docker au Jour 2 occupe encore le port `8888`.',
          fix: 'Réparation en 30s : identifier le coupable avec `sudo ss -tulpn | grep 8888` et `docker ps`, puis nettoyer proprement `docker rm -f <nom_ancien_conteneur>`.',
        },
      ],
    },
    {
      dayNumber: 4,
      dayId: 'day-04',
      title: 'Jour 4 (7h) — Orchestration Jenkins LTS, Pipelines YAML, HashiCorp Vault & OpenTofu (IaC)',
      objective:
        'Automatiser toute la chaîne CI/CD dans un Jenkinsfile déclaratif déclenché par Gitea, injecter les secrets dynamiquement via HashiCorp Vault (AppRole) et provisionner l’infrastructure déclarative avec OpenTofu.',
      slots: [
        {
          time: '09h00–10h30',
          activity:
            'Architecture Controller / Agent éphémère de Jenkins LTS sur Ubuntu (`:8090`, Java 21, `systemd`), sécurité du socket Docker, création du coffre Credentials et anatomie d’un `Jenkinsfile` déclaratif (`stages`, `options`, `timeout`, `post { always }`).',
          deliverable:
            'Service Jenkins actif sur `:8090` et `Jenkinsfile` versionné dans Git exécutant automatiquement Lint + Pytest + Build + Smoke Test + Nettoyage garanti.',
          slidesRange: 'Slides 34–36',
        },
        {
          time: '10h45–12h30',
          activity:
            'Zéro secret en clair : déploiement de HashiCorp Vault (`:8200`), authentification machine `AppRole` à bail court, injection de secrets en mémoire, et branchement du Webhook instantané Gitea -> Jenkins avec démonstration Fail-Fast.',
          deliverable:
            'Push Git déclenchant automatiquement le build Jenkins avec lecture d’un secret Vault masqué et rejet immédiat sur test cassé.',
          slidesRange: 'Slide 37',
        },
        {
          time: '13h30–15h30',
          activity:
            'Équivalence multi-plateforme YAML (`.gitlab-ci.yml` / GitHub Actions : DAG `needs:`, `strategy.matrix`, `if: always()`), promotion d’artefact immuable `@sha256` et Atelier pratique **OpenTofu (IaC)** (`main.tf`, `tofu plan -out=tfplan`, détection de Drift et sécurité du `.tfstate`).',
          deliverable:
            'Environnement réseau/conteneurs provisionné et réparé d’un Drift via `tofu apply` sans commiter `terraform.tfstate`.',
          slidesRange: 'Slides 38–39 & Addendum IaC',
        },
        {
          time: '15h45–17h00',
          activity:
            'Arbitrage architectural (OpenTofu vs Ansible vs Pipeline Push vs GitOps Pull ArgoCD) avec l’Arbre de Décision interactif `tree-ci-vs-gitops`, Quiz Jour 4 et simulation d’entretien (`oral-16`..`oral-20`).',
          deliverable:
            'Pipeline complet vert dans Stage View, Quiz Jour 4 >= 80 % validé.',
          slidesRange: 'Quiz J4 & Arbres de Décision',
        },
      ],
      classroomTraps: [
        {
          blocker: 'Jenkins refuse de démarrer (`Address already in use : 8080`)',
          cause:
            'Le port `8080` de la VM Ubuntu est déjà utilisé par le serveur web du support Bootcamp (ou un autre démon local).',
          fix: 'Réparation en 30s : surcharger proprement systemd via `sudo mkdir -p /etc/systemd/system/jenkins.service.d && printf "[Service]\\nEnvironment=\\"JENKINS_PORT=8090\\"\\n" | sudo tee /etc/systemd/system/jenkins.service.d/override.conf && sudo systemctl daemon-reload && sudo systemctl restart jenkins`.',
        },
        {
          blocker: 'Jenkins échoue au checkout Git local : `transport file not allowed`',
          cause:
            'Par mesure de sécurité CVE récente, le plugin Git de Jenkins désactive par défaut le protocole local `file://` (et `/home/user` est en `chmod 750` sur Ubuntu 24.04).',
          fix: 'Réparation en 30s : préférer l’URL HTTP interne Gitea (`http://127.0.0.1:3000/...`), ou activer `-Dhudson.plugins.git.GitSCM.ALLOW_LOCAL_CHECKOUT=true` dans `JAVA_OPTS` et `chmod o+rx "$HOME"`.',
        },
        {
          blocker: 'Conteneur `jk-smoke-1` resté vivant après un échec du Smoke Test, bloquant le Build #2',
          cause:
            'Oubli du bloc `post { always { sh "docker rm -f ..." } }` dans le `Jenkinsfile` (ou port publié fixe au lieu d’un nettoyage garanti).',
          fix: 'Réparation en 30s : purger une fois `docker rm -f jk-smoke-1` puis ajouter systématiquement le bloc `post { always { ... } }` qui s’exécute même en cas d’erreur.',
        },
      ],
    },
    {
      dayNumber: 5,
      dayId: 'day-05',
      title: 'Jour 5 (7h) — Mise en Production Zero-Downtime, SQL Expand & Contract, SRE & Jury Final',
      objective:
        'Exécuter une bascule Blue/Green Nginx sans perte d’une seule requête avec rollback automatique < 1s, migrer un schéma SQL à chaud (Expand & Contract), superviser les SLO / Golden Signals sous Prometheus & Grafana et réussir la War Room + Jury Final.',
      slots: [
        {
          time: '09h00–10h30',
          activity:
            'Architecture d’un serveur Ubuntu de production (Nginx Reverse Proxy, TLS, isolation `127.0.0.1:8881` Blue & `:8882` Green, configuration 12-Factor, sondes séparées `/livez` vs `/readyz` vs `startupProbe`) et automatisation d’une bascule Blue/Green + Rollback `< 1s`.',
          deliverable:
            'Script de bascule Blue/Green validant `/readyz`, exécutant `nginx -t && sudo systemctl reload nginx` sous tir `curl` continu avec `0` erreur HTTP, et rejetant automatiquement une version `HTTP 503`.',
          slidesRange: 'Slides 40–43',
        },
        {
          time: '10h45–12h30',
          activity:
            'Atelier pratique **Migrations SQL Zero-Downtime (Expand -> Dual-Write & Backfill -> Switch -> Contract)** en Python/`sqlite3` prouvant la survie du rollback vers `v1.1` sans perte de commande, puis passage à l’échelle multi-serveurs (Ansible, Kubernetes/Minikube & ArgoCD GitOps).',
          deliverable:
            'Migration `total_eur -> total_cents` exécutée de bout en bout avec test de rollback à chaud réussi (zéro `OperationalError`, zéro transaction perdue).',
          slidesRange: 'Slide 44 & Addendum SQL',
        },
        {
          time: '13h30–15h30',
          activity:
            'Ingénierie SRE & Observabilité : exposition `/metrics` Prometheus, tableaux de bord Grafana (4 Golden Signals, centiles `p95`/`p99`), calcul DORA + Budget d’Erreur SLO (`99,9 %` = 43,2 min/mois) + Burn Rate, et résolution des incidents d’astreinte dans la **War Room SRE**.',
          deliverable:
            'Métriques scrapées par Prometheus (`:9090`), Quiz Jour 5 >= 80 % et incidents de la War Room SRE diagnostiqués sans erreur.',
          slidesRange: 'Slides 45–46 & War Room',
        },
        {
          time: '15h45–17h00',
          activity:
            'Synthèse finale « Du Code à la Production » (10 phases fil rouge), passage individuel de 10 minutes devant le **Jury Technique Oral** (tirage de 2 scénarios parmi `oral-01`..`oral-25` + notation sur `/20`), et édition des attestations PDF certifiantes (`>= 80 %`).',
          deliverable:
            'Grille jury `/20` complétée (zéro critère éliminatoire déclenché), export JSON et attestation finale PDF générés.',
          slidesRange: 'Slides 58–60 (Capstone)',
        },
      ],
      classroomTraps: [
        {
          blocker: '`nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)` ou syntaxe cassée',
          cause:
            'Site par défaut `/etc/nginx/sites-enabled/default` en conflit ou oubli d’un point-virgule `;` dans la directive `proxy_pass` suivi d’un `restart` direct.',
          fix: 'Réparation en 30s : TOUJOURS exécuter `sudo nginx -t` avant tout rechargement — il affiche le fichier et le numéro de ligne exact de la faute sans couper le Nginx actif !',
        },
        {
          blocker: 'Pod Kubernetes bloqué indéfiniment en `ErrImagePull` / `ImagePullBackOff` sur Minikube',
          cause:
            'L’image `pulse-order-tornado:1.0.0` a été construite dans le démon Docker hôte d’Ubuntu mais n’a pas été chargée dans le runtime isolé de Minikube (ou `imagePullPolicy` vaut `Always`).',
          fix: 'Réparation en 30s : exécuter `minikube image load pulse-order-tornado:1.0.0` et fixer `imagePullPolicy: Never` (ou `IfNotPresent` avec un tag explicite `1.0.0`, jamais `:latest`) dans `deployment.yaml`.',
        },
        {
          blocker: '`502 Bad Gateway` pendant 1 à 2 secondes juste après `docker run` du slot Green',
          cause:
            'Le script de déploiement a rechargé Nginx à la milliseconde où `docker run -d` a rendu la main, avant que Python/Tornado n’ait fini d’ouvrir le socket TCP `:8882`.',
          fix: 'Réparation en 30s : insérer systématiquement une boucle d’attente `for i in $(seq 1 10); do curl -fsS http://127.0.0.1:8882/readyz && break; sleep 1; done` **avant** de modifier l’upstream Nginx.',
        },
      ],
    },
  ],
  gradingRubric: [
    {
      critere: '1. Gouvernance Git, Hygiène du Dépôt & Absence de Secrets',
      bareme: 2,
      attendu:
        'Historique lisible (commits atomiques conventionnels), `.gitignore` / `.gitattributes` propres, branche `main` protégée sur Gitea, tags annotés SemVer, et zéro secret/jeton/fichier `.env` ou `.tfstate` présent dans tout l’historique `.git/objects`.',
      eliminatoire: true,
    },
    {
      critere: '2. Qualité du Code & Portail d’Analyse Statique / Sécurité (Shift-Left)',
      bareme: 2,
      attendu:
        'Script CI en mode strict `set -euo pipefail` exécutant `ruff check`, `bandit -r src/` et l’audit des dépendances épinglées avec arrêt immédiat (Fail-Fast, `exit != 0`) à la moindre alerte.',
      eliminatoire: false,
    },
    {
      critere: '3. Suite de Tests Automatisés, Intégration HTTP Réelle & Couverture de Branches',
      bareme: 2,
      attendu:
        'Tests unitaires métier (cas nominaux + erreurs `pytest.raises`) et vrais tests HTTP Tornado (`AsyncHTTPTestCase` sur `/livez`, `/readyz`, `/api/quote`) sans mocks abusifs, atteignant `>= 80 %` de couverture de branches.',
      eliminatoire: false,
    },
    {
      critere: '4. Durcissement de l’Image Conteneur Docker & Conformité Supply-Chain',
      bareme: 2,
      attendu:
        '`Dockerfile` Multi-Stage optimisant le cache de couches, `.dockerignore` présent, processus exécuté sous utilisateur non-root (`USER appuser`), forme JSON Exec (`SIGTERM` PID 1 propre), `HEALTHCHECK` et scan Trivy/SBOM maîtrisé.',
      eliminatoire: true,
    },
    {
      critere: '5. Orchestration Pipeline as Code (Jenkinsfile / YAML) & Nettoyage Garanti',
      bareme: 2,
      attendu:
        'Pipeline versionné à la racine du dépôt avec `timeout`, stages séquencés logiquement, smoke test lié à `127.0.0.1` uniquement et bloc `post { always }` garantissant l’absence de conteneurs orphelins.',
      eliminatoire: false,
    },
    {
      critere: '6. Gestion Zero-Trust des Secrets (HashiCorp Vault) & Sécurité de l’État IaC',
      bareme: 2,
      attendu:
        'Injection des secrets au runtime (Vault AppRole / variables 12-Factor) sans reconstruction d’image par environnement, et maîtrise du cycle `tofu plan -out=tfplan` / protection stricte de `terraform.tfstate`.',
      eliminatoire: true,
    },
    {
      critere: '7. Déploiement Blue/Green Zero-Downtime & Preuve de Rollback < 1 Seconde',
      bareme: 2,
      attendu:
        'Validation de `/readyz` avant bascule, vérification `nginx -t` suivie d’un `reload` atomique sans perte de requête sous tir continu, maintien du slot *Warm Standby* et démonstration d’un rollback fonctionnel en `< 1s`.',
      eliminatoire: false,
    },
    {
      critere: '8. Compatibilité Schéma SQL N / N-1 (Protocole Expand, Dual-Write & Contract)',
      bareme: 2,
      attendu:
        'Capacité à faire évoluer la base de données partagée sans verrou bloquant ni rupture du slot N-1, permettant un rollback applicatif à chaud sans erreur SQL ni perte de transaction.',
      eliminatoire: false,
    },
    {
      critere: '9. Observabilité Production, Séparation des Sondes & Raisonnement SRE (SLO)',
      bareme: 2,
      attendu:
        'Distinction rigoureuse entre `startupProbe`, `livenessProbe` (locale légère) et `readinessProbe` (dépendances), exposition `/metrics` Prometheus, lecture des centiles `p95`/`p99` et calcul cohérent du Budget d’Erreur.',
      eliminatoire: false,
    },
    {
      critere: '10. Soutenance Orale devant le Jury & Diagnostic Forensique sous Pression',
      bareme: 2,
      attendu:
        'Réponse structurée à 2 mises en situation tirées au sort (`oral-01`..`oral-25`) : rejet argumenté du « Drapeau Rouge », explication du mécanisme réel sous le capot Linux/Git/Docker/SQL et posture Post-Mortem sans blâme.',
      eliminatoire: false,
    },
  ],
};
