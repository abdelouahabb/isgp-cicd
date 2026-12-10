// 12 Realistic 2-Stage Enterprise Incident Investigations (War Room SRE — 24 Decision Points)
export const WAR_ROOM_INCIDENTS_FR = [
  {
    "id": "inc-01-git-force-main",
    "dayLabel": "Jour 1 · Git & Gouvernance",
    "severity": "SEV-1 CRITIQUE",
    "title": "Incident #1 — 680 commits disparus sur main après un rebase + force-push du vendredi soir",
    "context": "À 17h45, un développeur voulait nettoyer ses 2 commits locaux. Il a exécuté un rebase depuis une vieille copie locale vieille de 3 mois puis a forcé l'envoi sur main. Toute l'équipe voit soudainement 3 mois de travail disparaître sur Gitea.",
    "terminalLog": "$ git log --oneline -n 3 origin/main\n4f91a02 (origin/main) feat: ajout bouton export CSV\n11b0c9a init: structure initiale il y a 3 mois\n\n# Sur le poste de votre collègue Nadia (qui N'A PAS fait git pull depuis 17h30) :\n$ git status\nOn branch main\nYour branch and 'origin/main' have diverged, and have 680 and 1 different commits each.",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Que s’est-il réellement passé dans la base Git ?",
    "rootCauseOptions": [
      "Les 680 objets Commit ont été physiquement écrasés et détruits sur tous les ordinateurs de l’équipe.",
      "Le pointeur refs/heads/main du serveur distant a été déplacé vers 4f91a02, mais l’arbre complet des 680 commits existe toujours intact sur le poste de Nadia (et dans le reflog serveur).",
      "Le dépôt Gitea est corrompu au niveau ext4 ; il faut supprimer le dépôt distant et recréer git init.",
      "Un conflit de fusion automatique bloque temporairement l’affichage de git log."
    ],
    "correctRootCause": 1,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Quelle action restaure main en 10 secondes sans perdre le commit CSV ?",
    "actionOptions": [
      "Demander à toute l’équipe de faire immédiatement git pull --force pour synchroniser tout le monde.",
      "Supprimer le dossier .git/ sur le poste de Nadia et recloner origin/main.",
      "Depuis le poste sain de Nadia (sans faire pull !), noter le vrai SHA de main, restaurer main avec git push --force-with-lease origin <BON_SHA>:main, puis récupérer 4f91a02 proprement sur une branche via git cherry-pick.",
      "Exécuter git clean -fdx sur le serveur Gitea."
    ],
    "correctAction": 2,
    "postMortem": "RCA & Verrou Préventif : Git étant distribué, chaque clone non synchronisé est une sauvegarde cryptographique complète. Dès l'incident clos, activez la Branch Protection sur main dans Gitea/GitLab (interdiction absolue du force-push et du push direct hors Pull Request approuvée)."
  },
  {
    "id": "inc-02-ci-false-green",
    "dayLabel": "Jour 2 · Intégration Continue",
    "severity": "SEV-1 QUALITÉ",
    "title": "Incident #2 — Le pipeline CI affiche « VERT » alors que Ruff et Bandit ont détecté 4 failles critiques",
    "context": "Une Pull Request contenant une variable non initialisée (NameError au paiement) et un token API codé en dur a été fusionnée car le job CI a renvoyé Exit Code 0 (VERT).",
    "terminalLog": "$ cat scripts/ci-gate.sh\n#!/usr/bin/env bash\nruff check src/ tests/\nbandit -r src/ -ll\npytest -v | tee reports/pytest.log\necho \"=== Fin du contrôle CI ===\"\n\n# Extrait du log console Jenkins :\nsrc/pricing.py:42:12: F821 Undefined name 'discount_factor'\n[bandit] Issue: [B105:hardcoded_password_string] Possible hardcoded password\n=== Fin du contrôle CI ===\nFinished: SUCCESS (exit code 0)",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Quelles DEUX erreurs dans scripts/ci-gate.sh expliquent ce « Faux Vert » ?",
    "rootCauseOptions": [
      "Ruff et Bandit ne renvoient jamais de code d’erreur différent de 0 sous Linux.",
      "Il manque sudo devant ruff et pytest.",
      "Absence de set -euo pipefail : Bash continue malgré les échecs de ruff/bandit, le pipe | tee masque le code retour de pytest, et le echo final renvoie toujours exit 0 !",
      "Le fichier reports/pytest.log écrase la mémoire de Jenkins."
    ],
    "correctRootCause": 2,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Comment verrouiller définitivement scripts/ci-gate.sh ?",
    "actionOptions": [
      "Ajouter set -euo pipefail en ligne 2 du script, retirer tout echo cosmétique trompeur ou vérifier explicitement l’échec, et tester qu’une erreur volontaire produit bien echo $? != 0.",
      "Ajouter || true après chaque commande pour stabiliser Bash.",
      "Remplacer pytest par un test manuel avant chaque livraison.",
      "Ajouter # noqa: F821 et # nosec B105 dans src/pricing.py."
    ],
    "correctAction": 0,
    "postMortem": "RCA & Verrou Préventif : En Bash par défaut, seul le code de sortie de la toute dernière commande (et du dernier maillon à droite d'un pipe) détermine le code de sortie du script. Tout script CI/CD doit obligatoirement démarrer par set -euo pipefail et être vérifié par un test de sabotage."
  },
  {
    "id": "inc-03-docker-ufw-loopback",
    "dayLabel": "Jour 3 · Docker & Réseau Linux",
    "severity": "SEV-1 SÉCURITÉ & RÉSEAU",
    "title": "Incident #3 — API conteneurisée inaccessible hier, puis exposée en clair sur tout le réseau aujourd’hui !",
    "context": "Hier, le conteneur Tornado écoutait sur 127.0.0.1:8888 à l'intérieur du conteneur et rejetait tout trafic (Empty reply). Aujourd'hui, un junior l'a corrigé avec HOST=0.0.0.0 et docker run -p 8888:8888 en pensant que le pare-feu UFW d'Ubuntu bloquait l'accès externe. Or l'équipe Sécurité scanne le serveur et accède directement au port 8888 sans passer par Nginx HTTPS !",
    "terminalLog": "$ sudo ufw status\nStatus: active\nTo                         Action      From\n80/tcp                     ALLOW       Anywhere\n443/tcp                    ALLOW       Anywhere\n(8888/tcp NON autorisé dans UFW)\n\n$ ss -tulpn | grep 8888\ntcp   LISTEN 0   4096   0.0.0.0:8888   0.0.0.0:*   users:((\"docker-proxy\",pid=4120,fd=4))",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Pourquoi le port 8888 est-il ouvert à tout le réseau malgré UFW actif ?",
    "rootCauseOptions": [
      "Publier -p 8888:8888 sans adresse IP hôte lie 0.0.0.0:8888 et insère des règles NAT directement dans iptables AVANT les chaînes UFW, contournant totalement UFW !",
      "UFW ne fonctionne jamais sur Ubuntu 24.04 LTS.",
      "L’instruction EXPOSE 8888 du Dockerfile désactive automatiquement le pare-feu Linux.",
      "Nginx redirige secrètement le port 8888 vers l’extérieur."
    ],
    "correctRootCause": 0,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Quel couple de réglages respecte à la fois Docker et la sécurité réseau ?",
    "actionOptions": [
      "Remettre HOST=127.0.0.1 à l’intérieur du conteneur Python.",
      "Désactiver iptables sur le serveur de production.",
      "Lancer le conteneur avec --network host en root.",
      "Garder HOST=0.0.0.0 à l’intérieur du conteneur (pour accepter le pont veth Docker), mais publier sur l’interface loopback hôte uniquement : docker run -p 127.0.0.1:8881:8888 (seul Nginx local peut y parler)."
    ],
    "correctAction": 3,
    "postMortem": "RCA & Verrou Préventif : Distinction fondamentale entre l'intérieur du conteneur (0.0.0.0 dans son namespace réseau isolé) et la publication sur l'hôte (-p 127.0.0.1:8881:8888). Vérifiez toujours ss -tulpn après déploiement : aucun port applicatif interne ne doit jamais afficher 0.0.0.0."
  },
  {
    "id": "inc-04-docker-layer-secret",
    "dayLabel": "Jour 3 · Couches OverlayFS & Secrets",
    "severity": "SEV-1 SÉCURITÉ",
    "title": "Incident #4 — Jeton privé Nexus retrouvé dans une image Docker malgré « RUN rm -f /root/.netrc »",
    "context": "Pour télécharger un paquet privé pendant le docker build, un développeur a copié un fichier d'identifiants .netrc à la ligne 6 du Dockerfile, installé ses paquets à la ligne 7, puis supprimé le fichier avec RUN rm -f /root/.netrc à la ligne 8. Un audit révèle que le mot de passe est lisible par quiconque tire l'image !",
    "terminalLog": "$ Dockerfile (extrait fautif) :\nCOPY .netrc /root/.netrc\nRUN pip install --no-cache-dir -r requirements.txt\nRUN rm -f /root/.netrc\n\n$ docker history pulse-order-tornado:1.0.0\nIMAGE          CREATED BY                                      SIZE\na81f2c90d112   RUN /bin/sh -c rm -f /root/.netrc               0B\n9c30e14b77a1   RUN /bin/sh -c pip install -r requirements.txt  38.4MB\n7f02b11e44c0   COPY .netrc /root/.netrc                        142B",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Pourquoi le secret est-il toujours présent dans l’image finale ?",
    "rootCauseOptions": [
      "La commande rm -f sans sudo n’a pas fonctionné pendant le build.",
      "pip install fait une sauvegarde automatique de /root/.netrc dans site-packages.",
      "Docker conserve les fichiers supprimés uniquement pendant 24 heures.",
      "Chaque instruction Dockerfile crée une couche OverlayFS immuable en lecture seule : le RUN rm de la couche supérieure pose un simple marqueur whiteout, mais les 142 octets restent intacts dans la couche 7f02b11e44c0 !"
    ],
    "correctRootCause": 3,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Que faut-il faire immédiatement et comment construire proprement ensuite ?",
    "actionOptions": [
      "Ajouter une deuxième ligne RUN shred /root/.netrc à la fin du Dockerfile et pousser v1.0.1.",
      "1) Révoquer immédiatement le jeton Nexus compromis et purger l’image v1.0.0 du Registry ; 2) Utiliser un secret de build éphémère non gravé (docker build --secret id=netrc... / RUN --mount=type=secret) ou un cache de wheels pré-téléchargé hors image.",
      "Renommer l’image avec un nouveau tag :latest.",
      "Encoder le fichier .netrc en Base64 avant de faire COPY."
    ],
    "correctAction": 1,
    "postMortem": "RCA & Verrou Préventif : Une couche Docker écrite ne peut jamais être effacée par une couche ultérieure. Tout secret ayant touché une instruction COPY, ADD, ARG ou ENV est compromis et doit être révoqué. En CI offline, pré-téléchargez les wheels (pip download) sur l'agent ou utilisez BuildKit --mount=type=secret."
  },
  {
    "id": "inc-05-jenkins-zombie-subshell",
    "dayLabel": "Jour 4 · Jenkins & Orchestration",
    "severity": "SEV-2 PIPELINE BLOQUÉ",
    "title": "Incident #5 — Tous les builds Jenkins échouent sur « Bind for 127.0.0.1:18888 failed: port is already allocated »",
    "context": "Depuis le crash d'un smoke-test à 10h15 sur un test HTTP mal formé, plus aucune Pull Request de l'entreprise ne peut passer l'étape Docker Smoke Test sur l'agent Jenkins.",
    "terminalLog": "+ docker run -d --name pulse-smoke -p 127.0.0.1:18888:8888 pulse-order-tornado:42\ndocker: Error response from daemon: Conflict. The container name \"/pulse-smoke\" is already in use.\nBind for 127.0.0.1:18888 failed: port is already allocated.\nscript returned exit code 125",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Pourquoi le conteneur pulse-smoke du build précédent est-il resté bloqué sur l’agent ?",
    "rootCauseOptions": [
      "Docker ne permet de lancer qu’un seul conteneur par jour sur Ubuntu.",
      "La commande docker rm -f pulse-smoke avait été placée à la fin du bloc steps {} au lieu de post { always {} } : dès que curl a échoué au build #41, le stage s’est interrompu avant d’atteindre la ligne de nettoyage !",
      "Le port 18888 est réservé par le noyau Linux pour SSH.",
      "Jenkins Controller a perdu sa licence."
    ],
    "correctRootCause": 1,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Comment débloquer l’agent et rendre ce blocage impossible à l’avenir ?",
    "actionOptions": [
      "Nettoyer le conteneur orphelin (docker rm -f pulse-smoke), utiliser un nom/port isolé par build (pulse-smoke-${BUILD_NUMBER}) ET placer docker rm -f dans le bloc post { always { ... } } avec un options { timeout(...) }.",
      "Redémarrer physiquement la VM Ubuntu après chaque build Jenkins.",
      "Ajouter || true après docker run pour ignorer le conflit de port.",
      "Supprimer l’étape Smoke Test du Jenkinsfile."
    ],
    "correctAction": 0,
    "postMortem": "RCA & Verrou Préventif : En ingénierie CI/CD (comme avec try / finally), toute ressource allouée pendant un pipeline (conteneur temporaire, fichier secret, dossier de travail) DOIT être libérée dans un bloc post { always { ... } } (Jenkins) ou if: always() (YAML)."
  },
  {
    "id": "inc-06-yaml-subshell-norway",
    "dayLabel": "Jour 4 · Pièges YAML & Sous-Shells",
    "severity": "SEV-2 DÉPLOIEMENT CASSÉ",
    "title": "Incident #6 — Variable APP_TAG vide à l’étape suivante et code pays « NO » transformé en « False » !",
    "context": "Lors de la migration d'un pipeline YAML, l'image poussée s'appelle pulse-order-tornado: (tag vide !) et la configuration des filiales européennes (FR, DE, NO) plante en production car la Norvège (NO) arrive sous forme du booléen false.",
    "terminalLog": "# Extrait fautif du fichier pipeline YAML :\nregions: [FR, DE, NO]\nsteps:\n  - run: export APP_TAG=\"1.2.0\"\n  - run: docker build -t \"pulse-order-tornado:${APP_TAG}\" .\n\n# Sortie console :\nERROR: invalid tag \"pulse-order-tornado:\": invalid reference format\nConfig loaded: regions = ['FR', 'DE', False]",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Quels deux mécanismes expliquent ces deux bugs simultanés ?",
    "rootCauseOptions": [
      "Docker interdit les numéros de version contenant des points, et Python ne connaît pas la Norvège.",
      "Il faut utiliser des tabulations au lieu d’espaces devant - run:.",
      "1) Chaque élément - run: s’exécute dans un sous-shell Bash distinct qui meurt aussitôt (export APP_TAG ne survit pas au run suivant) ; 2) En YAML 1.1, NO / on / off sans guillemets sont parsés comme des booléens !",
      "La variable APP_TAG dépasse la taille maximale autorisée par Linux."
    ],
    "correctRootCause": 2,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Comment corriger durablement le fichier YAML ?",
    "actionOptions": [
      "Remplacer export par set APP_TAG=1.2.0 sans rien changer d’autre.",
      "Mettre tout le pipeline sur une seule ligne de 3 000 caractères.",
      "Désactiver la validation syntaxique YAML.",
      "Entourer systématiquement les chaînes YAML sensibles de guillemets ([\"FR\", \"DE\", \"NO\"]) et persister les variables inter-étapes via le mécanisme dédié de l’orchestrateur (env: global ou echo \"APP_TAG=1.2.0\" >> \"$GITHUB_ENV\")."
    ],
    "correctAction": 3,
    "postMortem": "RCA & Verrou Préventif : En YAML, citez toujours entre guillemets les codes pays, numéros de version (\"3.10\" sinon tronqué en nombre flottant 3.1 !) et clés comme \"on\":. Et souvenez-vous qu'un bloc sh / run: est un processus éphémère indépendant."
  },
  {
    "id": "inc-07-nginx-502-restart",
    "dayLabel": "Jour 5 · Nginx & Zero-Downtime",
    "severity": "SEV-1 PRODUCTION",
    "title": "Incident #7 — Pic d’erreurs HTTP 502 Bad Gateway pendant 18 secondes à chaque mise en production",
    "context": "Chaque fois que l'équipe livre une nouvelle version à 14h00, Prometheus déclenche une alerte : 250 clients en train de payer reçoivent une page 502 Bad Gateway ou une coupure brutale de connexion TLS.",
    "terminalLog": "$ cat /opt/deploy-legacy.sh\ndocker stop pulse-app\ndocker rm pulse-app\ndocker run -d --name pulse-app -p 127.0.0.1:8881:8888 pulse-order-tornado:1.3.0\nsudo systemctl restart nginx\n\n# /var/log/nginx/error.log :\n2026/12/07 14:00:04 [error] connect() failed (111: Connection refused) while connecting to upstream, upstream: \"http://127.0.0.1:8881/api/quote\"",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Pourquoi les clients subissent-ils des erreurs 502 et des connexions coupées ?",
    "rootCauseOptions": [
      "Stratégie Recreate (stop avant run = port 8881 fermé pendant le boot Python -> 502 Bad Gateway) aggravée par systemctl restart nginx qui tue brutalement tous les workers actifs au lieu d’un reload gracieux.",
      "Nginx ne supporte pas plus de 10 utilisateurs simultanés.",
      "Le port 8881 est trop élevé pour le noyau Ubuntu.",
      "Tornado refuse les requêtes l’après-midi."
    ],
    "correctRootCause": 0,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Quel protocole garantit mathématiquement 0 requête perdue (Zero-Downtime) ?",
    "actionOptions": [
      "Ajouter sleep 30 entre docker stop et docker run.",
      "Lancer les mises en production uniquement le dimanche à 4h du matin.",
      "Déployer en Blue/Green : démarrer v1.3.0 sur le slot inactif (:8882), attendre HTTP 200 sur /healthz + Smoke Test, mettre à jour l’upstream Nginx, vérifier sudo nginx -t puis exécuter sudo systemctl reload nginx (en gardant :8881 en Warm Standby).",
      "Masquer les erreurs 502 dans Prometheus pour ne plus déclencher l’alerte."
    ],
    "correctAction": 2,
    "postMortem": "RCA & Verrou Préventif : En production critique, on ne coupe jamais l'instance active avant que la nouvelle instance ne soit démarrée et validée par sa sonde Readiness (/healthz), et on recharge toujours Nginx via sudo nginx -t && sudo systemctl reload nginx."
  },
  {
    "id": "inc-08-bluegreen-sql-trap",
    "dayLabel": "Jour 5 · Blue/Green & Base SQL",
    "severity": "SEV-1 CATASTROPHE DONNÉES",
    "title": "Incident #8 — La bascule Blue/Green plante la v1 ET le script de Rollback échoue en erreur 500 SQL !",
    "context": "L'équipe déploie v2.0.0 sur le slot Vert (:8882). Au démarrage de v2.0.0, sa migration automatique exécute ALTER TABLE orders RENAME COLUMN total_cents TO amount_cents. Soudain, le slot Bleu (encore actif !) crashe en HTTP 500, et après bascule puis tentative de Rollback vers Bleu, Bleu reste en panne totale !",
    "terminalLog": "psycopg2.errors.UndefinedColumn: column orders.total_cents does not exist\nLINE 1: SELECT id, customer_id, total_cents FROM orders WHERE id = $1\n                                ^\n[ALERT] Slot Bleu (v1.2.0) : HTTP 500 Internal Server Error (100% error rate)\n[ROLLBACK] Retour Nginx vers Slot Bleu (:8881)... ÉCHEC : Slot Bleu renvoie toujours HTTP 500 !",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Quelle fausse croyance sur le Blue/Green a provoqué cette double panne ?",
    "rootCauseOptions": [
      "PostgreSQL ne supporte pas les connexions depuis deux conteneurs Docker.",
      "Il fallait redémarrer PostgreSQL avec kill -9 avant la migration.",
      "Nginx a mis en cache les requêtes SQL.",
      "Croire que Blue/Green duplique la base de données : Bleu (v1) et Vert (v2) partagent LA MÊME base SQL ! Renommer ou supprimer une colonne SQL utilisée par v1 casse immédiatement v1 et détruit toute possibilité de Rollback."
    ],
    "correctRootCause": 3,
    "actionQuestion": "Étape 2 (Remédiation immédiate & Prévention) — Comment rétablir le service et gérer les schémas SQL à l’avenir ?",
    "actionOptions": [
      "Restaurer la sauvegarde SQL de la veille (en perdant toutes les commandes clients de la journée !).",
      "Rétablir d’urgence la compatibilité N/N-1 (ajouter une colonne/vue compatible ou corriger en avant si v2 est saine), puis imposer le patron Expand & Contract en 3 déploiements : 1) Ajouter amount_cents + double écriture, 2) Basculer tout le code sur amount_cents, 3) Supprimer total_cents à J+7.",
      "Interdire toute évolution de base de données pendant 2 ans.",
      "Copier la base SQLite à l’intérieur de l’image Docker."
    ],
    "correctAction": 1,
    "postMortem": "RCA & Verrou Préventif : Tout changement de schéma SQL en production sans coupure doit respecter la compatibilité N / N-1 (Expand & Contract). Ajoutez une règle dans votre revue de code / CI bloquant tout DROP COLUMN ou RENAME COLUMN direct sur une colonne active."
  },
  {
    "id": "inc-09-k8s-liveness-cascade",
    "dayLabel": "Addendum · Kubernetes & SRE",
    "severity": "SEV-1 TEMPÊTE DE REDÉMARRAGES",
    "title": "Incident #9 — Tous les Pods Kubernetes tombent en CrashLoopBackOff après un ralentissement SQL de 4 secondes",
    "context": "Une requête analytique lourde a ralenti PostgreSQL pendant 4 secondes. Au lieu d'absorber le pic puis de repartir normalement, les 12 Pods pulse-order ont tous été tués par Kubernetes en même temps et bouclent désormais en CrashLoopBackOff / OOMKilled (Exit 137) !",
    "terminalLog": "$ kubectl get pods\nNAME                           READY   STATUS             RESTARTS      AGE\npulse-order-6b8f9c7d4b-2x9kl   0/1     CrashLoopBackOff   7 (22s ago)   14m\npulse-order-6b8f9c7d4b-8m4pq   0/1     OOMKilled          7 (19s ago)   14m\n\n$ kubectl describe pod pulse-order-6b8f9c7d4b-2x9kl\nWarning  Unhealthy  kubelet  Liveness probe failed: HTTP probe failed with statuscode: 503 (DB ping > 1s)\nState:   Terminated (Reason: OOMKilled, Exit Code: 137) — limits.memory: 64Mi",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Quelles deux erreurs de configuration YAML ont transformé un léger ralentissement en panne totale ?",
    "rootCauseOptions": [
      "Minikube et Kubernetes ne supportent pas plus de 2 Pods.",
      "Le Service NodePort a écrasé le ConfigMap.",
      "1) La livenessProbe interrogeait la base SQL externe avec un timeout de 1s (au moindre ralentissement DB, kubelet TUE tous les Pods !) ; 2) limits.memory était sous-dimensionnée à 64Mi, déclenchant l’OOMKiller (Exit 137) lors du pic de reconnexions.",
      "imagePullPolicy: IfNotPresent a supprimé l’image locale."
    ],
    "correctRootCause": 2,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Comment corriger le manifeste Deployment Kubernetes ?",
    "actionOptions": [
      "Supprimer toutes les sondes livenessProbe et readinessProbe définitivement.",
      "Mettre restartPolicy: Never sur le Deployment.",
      "Exécuter kubectl delete namespace default.",
      "Séparer les rôles : livenessProbe légère vérifiant uniquement que le processus Python répond (/livez sans dépendance externe), readinessProbe sur /readyz (coupe temporairement le trafic sans tuer le Pod), et relever requests/limits.memory à 256Mi."
    ],
    "correctAction": 3,
    "postMortem": "RCA & Verrou Préventif : Une livenessProbe ne doit JAMAIS dépendre d'une base de données ou d'une API externe, sous peine de provoquer des redémarrages en cascade au pire moment. Seule la readinessProbe vérifie les dépendances amont pour retirer proprement le Pod du Service."
  },
  {
    "id": "inc-10-linux-deleted-open-log",
    "dayLabel": "Addendum · Linux & Exploitation",
    "severity": "SEV-1 DISQUE PLEIN 100%",
    "title": "Incident #10 — Disque / à 100 % sur Ubuntu alors que « rm /var/log/app/debug.log » (35 Go) vient d’être exécuté !",
    "context": "Alerte critique à 02h30 : la partition racine / du serveur Ubuntu est pleine à 100 % (No space left on device). L'astreinte repère un fichier /var/log/app/debug.log de 35 Go, le supprime avec sudo rm /var/log/app/debug.log, vérifie qu'il n'apparaît plus dans ls... mais df -h affiche TOUJOURS 100 % plein !",
    "terminalLog": "$ sudo rm /var/log/app/debug.log\n$ df -h /\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        50G   49G     0 100% /\n\n$ sudo du -sh /var/log/app/\n12M     /var/log/app/\n\n$ sudo lsof +L1 | grep deleted\npython3   1842   appuser   4w   REG   8,2  37580963840  131094 /var/log/app/debug.log (deleted)",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Pourquoi df -h affiche-t-il 49 Go utilisés alors que du -sh ne voit plus le fichier ?",
    "rootCauseOptions": [
      "La commande df -h met 24 heures à rafraîchir son cache sous Ubuntu.",
      "Sous Linux (ext4), rm supprime seulement l’entrée du répertoire (lien), PAS l’inode tant que le processus python3 (PID 1842, descripteur fd 4) garde le fichier ouvert en écriture !",
      "Le disque SSD est matériellement hors service.",
      "Les 35 Go ont été déplacés automatiquement dans la corbeille graphique."
    ],
    "correctRootCause": 1,
    "actionQuestion": "Étape 2 (Remédiation sûre) — Comment libérer les 35 Go immédiatement sans coupure et éviter la récidive ?",
    "actionOptions": [
      "Recharger gracieusement le service (ou avant un rm, toujours vider à chaud avec sudo truncate -s 0 debug.log sans casser le descripteur !), puis configurer logrotate / les limites Docker json-file (max-size: \"20m\", max-file: \"3\").",
      "Formater la partition /dev/sda2.",
      "Tuer brutalement tous les processus Python et PostgreSQL avec killall -9.",
      "Créer un lien symbolique vide du même nom."
    ],
    "correctAction": 0,
    "postMortem": "RCA & Verrou Préventif : Grand classique des entretiens et astreintes SRE Linux ! Ne supprimez jamais un gros fichier de log ouvert avec rm : videz-le à chaud avec truncate -s 0 <fichier> et configurez systématiquement la rotation des journaux (logrotate + options logging max-size dans docker-compose.yml)."
  },
  {
    "id": "inc-11-supply-chain-drift",
    "dayLabel": "Jour 3 & 4 · Supply-Chain & Drift",
    "severity": "CRITIQUE - SÉCURITÉ",
    "title": "Incident #11 — Échec de vérification Cosign au scale-out et dérive secrète (docker exec) sur le conteneur de production !",
    "context": "À 23h10, un ingénieur a corrigé un bug urgent directement en SSH sur le serveur de production via docker exec dans le conteneur actif, puis a reconstruit une image locale non signée depuis son poste portable et écrasé le tag registry.local:5000/pulse-order:1.2.0. À 08h30 lors du pic matinal, le déploiement automatisé d'une seconde instance échoue net en alerte de sécurité Supply-Chain !",
    "terminalLog": "$ docker diff pulse-order-blue\nC /app/src\nC /app/src/pricing.py\nA /app/src/hotfix_debug.py\n\n$ cosign verify --key /etc/cicd/cosign.pub registry.local:5000/pulse-order:1.2.0\nError: no matching signatures:\nmanifest digest sha256:9f4e2a8c11b0... does not match signed provenance digest sha256:3c81d704e5a2...\n[GATEKEEPER] Refus de démarrage du slot scale-out : artefact non signé ou altéré !",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Quelles deux violations d’architecture DevSecOps ont brisé l’intégrité de la production ?",
    "rootCauseOptions": [
      "La clé publique /etc/cicd/cosign.pub expire automatiquement toutes les 12 heures sur Ubuntu 24.04 LTS.",
      "La commande docker diff a corrompu les couches OverlayFS du Registry privé.",
      "Docker refuse de démarrer deux conteneurs portant la même version mineure 1.2.0 sur le même hôte.",
      "1) Configuration Drift par mutation manuelle à chaud (docker exec modifiant la couche éphémère du conteneur actif hors Git) ; 2) Réécriture d’un tag mutable (:1.2.0) avec une image construite hors CI, changeant son digest SHA-256 et invalidant légitimement la signature cryptographique Cosign."
    ],
    "correctRootCause": 3,
    "actionQuestion": "Étape 2 (Remédiation forensique & Gouvernance) — Quelle séquence rétablit une production saine, vérifiable et verrouillée ?",
    "actionOptions": [
      "Désactiver définitivement cosign verify dans le script de déploiement pour permettre le scale-out immédiat de l’image non signée.",
      "1) Capturer la preuve forensique (docker diff / logs), redéployer immédiatement le digest signé officiel @sha256:3c81d704e5a2... ; 2) Porter le vrai correctif via Pull Request + pipeline CI signant v1.2.1 ; 3) Activer l’immuabilité des tags Registry, read-only rootfs (--read-only) et la réconciliation GitOps.",
      "Exécuter docker commit pulse-order-blue pulse-order:1.2.0 sur la prod et partager la clé privée cosign.key sur tous les postes développeurs.",
      "Redémarrer le démon Docker avec sudo systemctl restart docker pour effacer l’alerte de signature."
    ],
    "correctAction": 1,
    "postMortem": "RCA & Verrou Préventif : Un conteneur de production est strictement immuable (jamais de docker exec ni de docker commit en prod : lancez vos conteneurs avec --read-only). Verrouillez l'immuabilité des tags sur le Registry, déployez par digest @sha256:... vérifié par cosign verify, et laissez le pipeline CI/GitOps être l'unique chemin d'écriture vers la production."
  },
  {
    "id": "inc-12-canary-retry-storm",
    "dayLabel": "Jour 5 · Canary & Résilience SRE",
    "severity": "MAJEUR - P1",
    "title": "Incident #12 — Un Canary à seulement 10 % du trafic déclenche une tempête de Retries et sature tout le service de stock !",
    "context": "L'équipe expose la version Canary v1.5.0 de PulseOrder (:8882) à seulement 10 % du trafic dans Nginx (weight=1 contre weight=9 sur la stable :8881). Cette v1.5.0 ajoute une boucle de 5 tentatives synchrones immédiates (0 ms d'attente, sans timeout borné ni Jitter) vers l'API interne de stock. Suite à une micro-latence réseau de 800 ms, la latence P99 globale bondit à 14 secondes et même les 90 % de clients sur la version stable commencent à échouer !",
    "terminalLog": "# /etc/nginx/conf.d/pulse-upstream.conf\nupstream pulse_backend {\n    server 127.0.0.1:8881 weight=9; # Stable v1.4.2\n    server 127.0.0.1:8882 weight=1; # Canary v1.5.0\n}\n\n# Extrait Prometheus & logs Tornado Canary (:8882) :\n[WARN] stock_client.py: retry 5/5 (delay=0ms, timeout=None) -> upstream stock-api\nstock_api_incoming_rps: 420 req/s -> 2 350 req/s (x5.6 amplification !)\nhttp_request_duration_seconds_p99{slot=\"canary\"} 14.2s  [SLO BREACH > 0.5s]",
    "rootCauseQuestion": "Étape 1 (Diagnostic) — Comment un Canary limité à 10 % du trafic a-t-il pu dégrader l’ensemble de la production ?",
    "rootCauseOptions": [
      "Tempête de Retries (Retry Storm / facteur d’amplification x5) : sans timeout court, sans Backoff Exponentiel ni Jitter aléatoire, les 10 % de requêtes Canary martèlent de façon synchrone le service de stock partagé déjà ralenti, saturant ses workers et bloquant aussi la version stable !",
      "La directive weight=1 dans Nginx envoie en réalité 100 % du trafic sur le port 8882 tant que weight=9 est présent.",
      "Tornado Python 3.12 ne supporte pas l’exécution de deux conteneurs sur la même boucle locale 127.0.0.1.",
      "Prometheus a saturé la bande passante réseau en interrogeant /metrics toutes les 15 secondes."
    ],
    "correctRootCause": 0,
    "actionQuestion": "Étape 2 (Mitigation < 1s & Correction d’Architecture) — Quelle réponse SRE stoppe l’hémorragie puis corrige le code client HTTP ?",
    "actionOptions": [
      "Passer immédiatement le Canary à 100 % du trafic (weight=10) pour uniformiser le comportement des retries.",
      "Augmenter le nombre de retries de 5 à 25 dans stock_client.py et relancer un build Jenkins complet pendant que les clients attendent.",
      "1) Couper le Canary en moins d’une seconde en remettant le poids Canary à 0 % (server 127.0.0.1:8882 down) dans Nginx suivi de sudo nginx -t && sudo systemctl reload nginx ; 2) Implémenter un timeout strict (ex : 1.5s), un Backoff Exponentiel avec Jitter aléatoire (max 2 retries sur erreurs transitoires idempotentes) et un Circuit Breaker qui échoue vite (Fail-Fast) quand l’amont sature.",
      "Exécuter sudo systemctl restart postgresql && sudo systemctl restart nginx toutes les minutes via cron."
    ],
    "correctAction": 2,
    "postMortem": "RCA & Verrou Préventif : En architecture distribuée, un retry immédiat sans délai ni hasard transforme un léger ralentissement en déni de service auto-infligé (Thundering Herd). Combinez toujours : 1) Canary Nginx prêt à être coupé par simple reload (< 1 s), 2) Timeouts bornés, 3) Backoff Exponentiel + Full Jitter uniquement sur requêtes idempotentes, et 4) Circuit Breaker."
  }
];
