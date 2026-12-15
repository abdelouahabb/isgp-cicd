// Données complètes de l'Addendum (Cours Compagnon DevOps en français) :
// 1. Scripting Shell & Bash
// 2. Kubernetes avec Minikube (Ubuntu 24.04 + Tornado)
// 3. Linux, Réseau, systemd, SSH & Docker Compose
// 4. Glossaire DevOps A-Z

export const SHELL_COURSE_FR = {
  intro:
    "Le Shell Bash est la colle universelle du DevOps : les hooks Git, les scripts CI (ci-gate.sh), les étapes run: des pipelines YAML, les entrypoints Docker et les scripts de déploiement Blue/Green sont tous écrits en Shell. Ce cours complet démystifie pas à pas les variables, tous les symboles « $ », les conditions, les boucles et les fonctions pour que vous sachiez lire et écrire n'importe quel script de production sans jamais copier à l'aveugle.",
  evaluationMermaid: `flowchart LR
  SRC["Ligne tapée dans le script"] --> Q["1. Lecture des guillemets\n('brut' vs « interprété »)"]
  Q --> EXP["2. Expansions du Dollar ($)\nVariables, $(cmd), $((calcul))"]
  EXP --> SPLIT["3. Découpage & Étoiles (*)\n(uniquement hors guillemets doubles !)"]
  SPLIT --> REDIR["4. Ouverture des Flux\n(stdin 0, stdout 1, stderr 2)"]
  REDIR --> EXEC["5. Exécution Noyau Linux\n& Code retour ($? : 0 = OK)"]`,
  evaluationCaption:
    "Ordre réel d'évaluation d'une ligne par Bash : comprendre pourquoi l'oubli de guillemets doubles déclenche l'étape 3 (découpage accidentel sur les espaces et développement des étoiles).",
  fundamentals: [
    {
      subtitle: 'Terminal vs Shell (Bash) vs Noyau Linux : qui fait quoi ?',
      text: "Le Terminal est simplement la fenêtre où s'affiche le texte. Le Shell (Bash = Bourne Again Shell) est l'interpréteur qui analyse vos lignes, remplace les expressions en « $ » ($HOME, $(date)) et demande au Noyau Linux (Kernel) de créer un processus enfant (/usr/bin/git, /usr/bin/python3). Quand vous tapez une commande sans chemin complet (ex : ruff), Bash parcourt de gauche à droite chaque dossier listé dans la variable $PATH."
    },
    {
      subtitle: "Variables locales, Variables d'environnement (export) & Règle d'Or des Guillemets",
      text: "En Bash, on n'écrit JAMAIS d'espace autour du « = » : APP=\"pulse\" affecte la variable, tandis que APP = \"pulse\" essaie de lancer un programme nommé APP ! Une variable simple reste privée au shell courant ; il faut « export APP=\"pulse\" » (ou PORT=8881 python3 -m src.app) pour la transmettre aux processus enfants. Côté guillemets : les simples ('...') figent 100 % des caractères ('$APP' affiche $APP), tandis que les doubles (\"${APP}\") évaluent les « $ » tout en empêchant Bash de couper sur les espaces."
    },
    {
      subtitle: 'Tout en Bash repose sur le Code de Sortie (0 = Succès, 1..255 = Échec)',
      text: "Contrairement à Python ou JavaScript où true vaut 1, sous UNIX/Linux un programme qui réussit renvoie le code entier 0 (zéro erreur !), et toute valeur de 1 à 255 signale une erreur précise (1 = erreur générale, 2 = mauvaise syntaxe, 126 = non exécutable, 127 = commande introuvable, 137 = tué par SIGKILL / OOM). L'instruction « if commande; then » ne teste pas du texte : elle vérifie uniquement si la commande a renvoyé 0 !"
    },
    {
      subtitle: 'Nettoyage garanti en cas de crash ou Ctrl+C : la commande trap',
      text: "Si un script crée un dossier temporaire ou un conteneur de test puis s'arrête brutalement sur une erreur (set -e), les ressources restent orphelines. Déclarer « trap cleanup EXIT » dès le début du script ordonne à Bash d'exécuter automatiquement la fonction cleanup à la sortie du script, quelle qu'en soit la cause (succès normal, erreur fatale, SIGTERM ou Ctrl+C)."
    }
  ],
  strictModeTable: [
    {
      option: '#!/usr/bin/env bash',
      role: 'Shebang (1ère ligne obligatoire)',
      why: 'Indique au noyau Linux d’exécuter ce fichier avec Bash (et non /bin/sh minimaliste) lorsqu’on lance ./script.sh.'
    },
    {
      option: 'set -e',
      role: 'Arrêt sur erreur (Fail-Fast)',
      why: 'Stoppe immédiatement le script dès qu’une commande hors condition renvoie un code différent de 0.'
    },
    {
      option: 'set -u',
      role: 'Variables non définies interdites',
      why: 'Stoppe immédiatement le script si vous lisez une variable mal orthographiée (évite un rm -rf "${DOSSIER_VIDE}/" catastrophique).'
    },
    {
      option: 'set -o pipefail',
      role: 'Propagation d’erreur dans les pipes (|)',
      why: 'Garantit que cmd1 | cmd2 échoue si cmd1 échoue (par défaut Bash ne regarde que le code retour de la dernière commande à droite).'
    }
  ],
  variablesDeepDive: {
    intro:
      "En Bash, toutes les variables sont stockées par défaut sous forme de chaînes de caractères, mais les opérateurs d'expansion « ${...} » permettent de gérer valeurs par défaut, validations obligatoires, constantes, tableaux et découpages de chemins sans appeler de programme externe :",
    expansionsTable: [
      {
        syntax: 'APP="pulse-order" ; readonly MAX_RETRY=5',
        meaning: 'Affectation & Constante immuable',
        example: 'Zéro espace autour de « = ». readonly (ou declare -r) interdit toute modification ultérieure de MAX_RETRY.'
      },
      {
        syntax: '"${APP}" vs "$APP_v2"',
        meaning: 'Accolades de délimitation',
        example: '"${APP}_v2" lit bien la variable APP suivie de "_v2", alors que "$APP_v2" chercherait une variable inexistante nommée APP_v2 !'
      },
      {
        syntax: '"${PORT:-8888}"',
        meaning: 'Valeur par défaut (si vide ou absente)',
        example: 'Renvoie 8888 si PORT est non défini ou vide (""). Idéal pour les arguments optionnels : ENV="${1:-staging}".'
      },
      {
        syntax: '"${VAULT_ADDR:?Variable obligatoire manquante}"',
        meaning: 'Garde-fou bloquant (Fail-Fast)',
        example: 'Affiche le message sur stderr et stoppe immédiatement le script (code 1) si VAULT_ADDR est vide ou non défini.'
      },
      {
        syntax: '"${#TOKEN}"',
        meaning: 'Longueur de la chaîne',
        example: 'Renvoie le nombre exact de caractères contenus dans TOKEN (ex: vérifier qu’un hash SHA-256 fait bien 64 caractères).'
      },
      {
        syntax: '"${ARCHIVE%.tar.gz}"  ·  "${CHEMIN##*/}"',
        meaning: 'Découpage de préfixe / suffixe natif',
        example: '% retire un suffixe ("app.tar.gz" -> "app") ; ##*/ retire tout jusqu’au dernier / ("/var/log/nginx.log" -> "nginx.log", comme basename).'
      },
      {
        syntax: 'SLOTS=("8881" "8882") ; "${SLOTS[@]}"',
        meaning: 'Tableau indexé & Itération sûre',
        example: '"${SLOTS[0]}" lit le 1er élément ; "${#SLOTS[@]}" donne la taille (2) ; "${SLOTS[@]}" préserve chaque élément intact.'
      }
    ],
    codeLabel: 'Démo exécutable — Variables, expansions sûres, tableaux et portée (variables-demo.sh)',
    codeExample: `#!/usr/bin/env bash
set -euo pipefail

# 1. Constante immuable et arguments avec valeurs par défaut sûres
readonly SERVICE_NAME="pulse-order"
TARGET_ENV="\${1:-staging}"
RELEASE_ARCHIVE="releases/pulse-order-1.2.0.tar.gz"

# 2. Découpage de chaînes 100 % natif Bash (sans lancer sed ni awk)
FILENAME="\${RELEASE_ARCHIVE##*/}"          # -> pulse-order-1.2.0.tar.gz
VERSION_SLUG="\${FILENAME%.tar.gz}"         # -> pulse-order-1.2.0

echo "Service=\${SERVICE_NAME} | Env=\${TARGET_ENV} | Slug=\${VERSION_SLUG} (longueur=\${#VERSION_SLUG})"

# 3. Tableau indexé (liste propre de ports ou de conteneurs)
BACKEND_PORTS=("8881" "8882")
echo "Nombre de slots Blue/Green : \${#BACKEND_PORTS[@]} (Premier slot : \${BACKEND_PORTS[0]})"`
  },
  dollarReferenceTable: [
    {
      symbol: '$VAR  et  "${VAR}"',
      name: 'Lecture d’une variable',
      behavior: 'Remplace par la valeur de VAR. Toujours écrire "${VAR}" entre guillemets doubles pour éviter le découpage sur les espaces.'
    },
    {
      symbol: '$0',
      name: 'Nom / chemin du script courant',
      behavior: 'Contient la façon dont le script a été appelé (ex: "./scripts/deploy.sh"). Pratique pour afficher l’aide : echo "Usage: $0 <version>".'
    },
    {
      symbol: '$1, $2, ... ${10}',
      name: 'Arguments positionnels',
      behavior: '1er, 2e... argument passés au script ou à une fonction. Au-delà de $9, les accolades sont obligatoires (${10}).'
    },
    {
      symbol: '$#',
      name: 'Nombre d’arguments reçus',
      behavior: 'Vaut 0 si aucun argument n’a été passé. Exemple : if (( $# < 1 )); then echo "Argument requis" >&2; exit 2; fi.'
    },
    {
      symbol: '"$@"  (vs "$*")',
      name: 'Tous les arguments (liste préservée)',
      behavior: '"$@" conserve chaque argument séparé même s’il contient des espaces ("a b" "c"). "$*" fusionne tout en une seule chaîne ("a b c") : utilisez toujours "$@" !'
    },
    {
      symbol: '$?',
      name: 'Code de sortie de la dernière commande',
      behavior: 'Vaut 0 si la commande précédente a réussi, ou 1..255 en cas d’échec. Attention : le moindre echo écrase $? par 0, sauvegardez-le tout de suite : rc=$?.'
    },
    {
      symbol: '$$  et  $!',
      name: 'PID du script ($$) & PID arrière-plan ($!)',
      behavior: '$$ donne l’identifiant processus du shell actuel (utile pour un fichier /tmp/lock.$$) ; $! donne le PID de la dernière commande lancée avec & (pour wait "$!").'
    },
    {
      symbol: '$(commande)',
      name: 'Substitution de commande',
      behavior: 'Exécute la commande dans un sous-shell et capture son texte stdout : GIT_SHA="$(git rev-parse --short HEAD)". Remplace les vieux backticks `...`.'
    },
    {
      symbol: '$(( expression ))',
      name: 'Expansion arithmétique entière',
      behavior: 'Calcule des entiers directement dans Bash : NEXT_PORT=$(( 8880 + 1 )), RETRY=$(( RETRY + 1 )), DUREE=$(( FIN - DEBUT )).'
    },
    {
      symbol: '$RANDOM  et  $SECONDS',
      name: 'Variables dynamiques intégrées',
      behavior: '$RANDOM génère un entier pseudo-aléatoire (0..32767, utile pour le Jitter) ; $SECONDS compte automatiquement les secondes écoulées depuis le lancement du script.'
    }
  ],
  conditionsDeepDive: {
    intro:
      "Le piège N°1 en Bash consiste à confondre les 3 types de parenthèses/crochets de test et à mélanger les opérateurs de chaînes (« = ») avec les opérateurs numériques (« -eq »). En réalité, la règle est très simple :",
    bracketsTable: [
      {
        construct: '[[ ... ]]  (Recommandé en Bash)',
        nature: 'Mot-clé natif Bash moderne',
        when: 'Pour TOUS vos tests de chaînes, de fichiers et de regex. Ne découpe jamais les variables sur les espaces, autorise && et || à l’intérieur, les motifs * et les regex (=~).'
      },
      {
        construct: '(( ... ))  (Recommandé pour les maths)',
        nature: 'Évaluateur arithmétique entier',
        when: 'Pour TOUTES vos comparaisons de nombres entiers : if (( errors == 0 && latency_ms < 250 )); then ... Plus lisible et naturel que -eq / -lt !'
      },
      {
        construct: '[ ... ]  (POSIX /bin/sh)',
        nature: 'Alias de la commande /usr/bin/test',
        when: 'Uniquement si votre script doit tourner sous /bin/sh strict (Alpine sans Bash). Exige un espace obligatoire après [ et avant ], et des guillemets autour de chaque "$VAR".'
      }
    ],
    operatorsTable: [
      {
        family: 'Fichiers & Dossiers',
        operators: '-e (existe) · -f (fichier régulier) · -d (dossier) · -s (taille > 0) · -r / -w / -x (droits r/w/x)',
        example: 'if [[ -f "./config/app.env" && -x "./scripts/ci-gate.sh" ]]; then ... fi'
      },
      {
        family: 'Chaînes de texte',
        operators: '-z "$S" (vide) · -n "$S" (non vide) · "$A" == "$B" · "$A" != "$B" · "$S" =~ ^v[0-9]+\\.[0-9]+',
        example: 'if [[ -z "${API_URL:-}" ]]; then echo "URL vide" >&2; exit 1; fi'
      },
      {
        family: 'Nombres entiers',
        operators: 'Dans (( )) : ==, !=, <, <=, >, >=   |   Dans [[ ]] ou [ ] : -eq, -ne, -lt, -le, -gt, -ge',
        example: 'if (( http_code >= 200 && http_code < 300 )); then echo "2xx OK"; fi'
      },
      {
        family: 'Aiguillage multiple (case)',
        operators: 'case "${VAR}" in motif1|motif2) ... ;; *) ... ;; esac',
        example: 'Remplace avantageusement 5 elif successifs pour router des sous-commandes (start|stop|status|rollback).'
      }
    ],
    codeLabel: 'Démo exécutable — if / elif / else, [[ ]], (( )) et aiguillage case / esac (conditions-demo.sh)',
    codeExample: `#!/usr/bin/env bash
set -euo pipefail

ACTION="\${1:-status}"
RELEASE_TAG="\${2:-v1.2.0}"
ERROR_COUNT=0

# 1. Validation de format par expression régulière native (=~) dans [[ ... ]]
# Note : à droite de =~, on n'entoure PAS la regex de guillemets !
if [[ ! "\${RELEASE_TAG}" =~ ^v[0-9]+\\.[0-9]+\\.[0-9]+$ ]]; then
  echo "[ERREUR] Tag invalide '\${RELEASE_TAG}' (format attendu : vX.Y.Z, ex: v1.2.0)" >&2
  exit 2
fi

# 2. Comparaison numérique claire avec (( ... )) et test de dossier avec [[ -d ... ]]
if (( ERROR_COUNT == 0 )) && [[ -d "." ]]; then
  echo "[GATE OK] Zéro erreur détectée pour la release \${RELEASE_TAG}."
elif (( ERROR_COUNT < 3 )); then
  echo "[WARN] Erreurs mineures (\${ERROR_COUNT}), vérification manuelle requise."
else
  echo "[BLOCAGE] Trop d'erreurs (\${ERROR_COUNT}) : déploiement annulé." >&2
  exit 1
fi

# 3. Aiguillage propre multi-choix avec case ... esac
case "\${ACTION}" in
  deploy|promote)
    echo "-> Lancement de la promotion Blue/Green pour \${RELEASE_TAG}"
    ;;
  rollback)
    echo "-> Bascule immédiate (< 1s) vers le slot précédent"
    ;;
  status|check)
    echo "-> Lecture de l'état courant du service"
    ;;
  *)
    echo "Usage : \$0 {deploy|promote|rollback|status} [vX.Y.Z]" >&2
    exit 2
    ;;
esac`
  },
  loopsAndFunctionsDeepDive: {
    intro:
      "Les boucles permettent d'automatiser le déploiement sur plusieurs serveurs, d'attendre qu'un port s'ouvre ou d'analyser un journal ligne par ligne. Les fonctions isolent chaque étape avec des variables locales (« local ») pour construire des scripts modulaires et testables :",
    loopsTable: [
      {
        loopType: 'for item in "a" "b" "c"',
        purpose: 'Parcourir une liste explicite ou un tableau "${ARR[@]}"',
        pitfall: 'Idéal pour itérer sur des environnements, des ports ("8881" "8882") ou les arguments du script : for arg in "$@"; do ... done.'
      },
      {
        loopType: 'for f in ./logs/*.log',
        purpose: 'Parcourir des fichiers sur le disque (Glob natif)',
        pitfall: 'Ne faites JAMAIS « for f in $(ls *.log) » (casse dès qu’un nom contient un espace) ! Ajoutez « [[ -e "$f" ]] || continue » au cas où aucun fichier ne correspond.'
      },
      {
        loopType: 'for (( i=1; i<=MAX; i++ ))',
        purpose: 'Boucle à compteur numérique (style C)',
        pitfall: 'Plus rapide et plus sûre que « $(seq 1 $MAX) » car elle n’exécute aucun processus externe.'
      },
      {
        loopType: 'while IFS= read -r line',
        purpose: 'Lire un fichier ou flux ligne par ligne fidèlement',
        pitfall: 'IFS= empêche read de supprimer les espaces d’indentation, et -r empêche d’interpréter les antislashs (\\). Alimentez la boucle à la fin avec « done < fichier.txt ».'
      },
      {
        loopType: 'until commande_sonde',
        purpose: 'Répéter tant qu’une condition échoue (attente active bornée)',
        pitfall: 'Toujours combiner avec un compteur maximum et « break » pour ne jamais créer une boucle infinie qui gèle un agent Jenkins !'
      },
      {
        loopType: 'break  ·  continue',
        purpose: 'Contrôler le flux d’une boucle',
        pitfall: 'continue saute immédiatement à l’itération suivante (ex: ignorer les lignes commentées #) ; break sort immédiatement de la boucle.'
      }
    ],
    codeLabel: 'Démo exécutable — Boucles sûres, lecture ligne par ligne, fonctions local & trap (loops-functions-demo.sh)',
    codeExample: `#!/usr/bin/env bash
set -euo pipefail

# Fichier temporaire nettoyé automatiquement quoi qu'il arrive grâce à trap
TMP_TARGETS="$(mktemp)"
cleanup() {
  rm -f "\${TMP_TARGETS}"
}
trap cleanup EXIT

# Fonction modulaire avec variables strictement locales (mot-clé local)
check_endpoint() {
  local name="\$1"
  local port="\$2"

  # En Bash, return renvoie un CODE DE SORTIE (0 = vrai/succès, 1 = faux/échec)
  if (( port < 1024 || port > 65535 )); then
    echo "[SKIP] \${name} : port \${port} hors plage utilisateur" >&2
    return 1
  fi
  echo "[OK] Cible validée : \${name} sur 127.0.0.1:\${port}"
  return 0
}

# Alimentation d'un petit inventaire de démonstration (sans heredoc)
printf '%s\\n' "# Inventaire des slots locaux" "pulse-blue:8881" "pulse-green:8882" "" > "\${TMP_TARGETS}"

VALID_COUNT=0
# Lecture ligne par ligne SANS pipe (évite le piège du sous-shell où VALID_COUNT resterait à 0 !)
while IFS= read -r raw_line || [[ -n "\${raw_line}" ]]; do
  # Ignorer les lignes vides ou commençant par #
  [[ -z "\${raw_line}" || "\${raw_line}" == \\#* ]] && continue

  svc_name="\${raw_line%%:*}"
  svc_port="\${raw_line##*:}"

  if check_endpoint "\${svc_name}" "\${svc_port}"; then
    VALID_COUNT=$(( VALID_COUNT + 1 ))
  fi
done < "\${TMP_TARGETS}"

# Boucle arithmétique C native
for (( step=1; step<=VALID_COUNT; step++ )); do
  echo "  -> Étape de pré-chauffage \${step}/\${VALID_COUNT} terminée"
done
echo "Total cibles prêtes : \${VALID_COUNT} (durée : \${SECONDS}s)"`
  },
  syntaxReference: [
    {
      concept: 'Variables & Guillemets',
      syntax: 'APP="pulse-order" ; echo "${APP}"',
      note: 'Jamais d’espace autour du signe =. Entourez toujours "${VAR}" de guillemets doubles.'
    },
    {
      concept: 'Arguments du script',
      syntax: '$0, $1, $2, $#, "$@"',
      note: 'Valeur par défaut sûre : VERSION="${1:-1.0.0}" ; argument obligatoire : ENV="${1:?Env requis}".'
    },
    {
      concept: 'Tests chaînes, fichiers & nombres',
      syntax: '[[ -f ".env" ]] · [[ -n "${VAR:-}" ]] · (( n >= 1 ))',
      note: 'Utilisez [[ ... ]] pour fichiers/chaînes/regex et (( ... )) pour l’arithmétique entière.'
    },
    {
      concept: 'Codes de sortie & enchaînement',
      syntax: 'cmd1 && cmd2  |  cmd1 || echo "échec" ; rc=$?',
      note: '0 = succès, != 0 = échec. && exécute la suite si succès ; || exécute le secours si échec.'
    },
    {
      concept: 'Redirections des 3 flux UNIX',
      syntax: '> out.log  ·  >> append.log  ·  2>&1  ·  >/dev/null 2>&1',
      note: '0 = stdin, 1 = stdout, 2 = stderr. Envoyez toujours vos messages d’erreur vers stderr avec >&2.'
    },
    {
      concept: 'Permissions & Vérification syntaxe',
      syntax: 'bash -n script.sh && chmod +x script.sh && ./script.sh',
      note: 'bash -n vérifie toute la syntaxe du script sans exécuter aucune commande (idéal en pré-commit).'
    }
  ],
  devopsToolsTable: [
    { tool: 'grep -rnE "motif" src/', use: 'Chercher un texte ou une regex dans des fichiers ou logs (ex: détecter des secrets).' },
    { tool: "sed -i 's/ancien/nouveau/g' fichier", use: 'Modifier automatiquement du texte dans un fichier sans ouvrir nano.' },
    { tool: "awk '{print $1, $9}' access.log", use: 'Extraire des colonnes précises (ex: IP client et code HTTP dans Nginx).' },
    { tool: "jq '.quote.total'", use: 'Lire et filtrer proprement des réponses JSON renvoyées par une API.' },
    { tool: 'curl -fsS http://127.0.0.1/healthz', use: 'Tester une route HTTP (-f échoue sur 4xx/5xx, -s silencieux, -S affiche les erreurs).' },
    { tool: 'crontab -e', use: 'Planifier l’exécution automatique d’un script (ex: 0 2 * * * chaque nuit à 2h00).' }
  ],
  practicalScripts: [
    {
      title: 'Script Pratique 1 — Sonde de supervision avec tentatives (healthcheck-retry.sh)',
      description: 'Attend qu’un serveur Tornado ou Docker soit prêt en réessayant jusqu’à 5 fois toutes les 2 secondes (très utilisé dans les pipelines CI/CD).',
      code: `#!/usr/bin/env bash
# Mode strict : stoppe à la 1re erreur (-e), interdit variables vides (-u), propage erreurs dans les pipes
set -euo pipefail

# Paramètre $1 avec valeur par défaut sûre si aucun argument n'est fourni
URL="\${1:-http://127.0.0.1:8888/healthz}"
MAX_RETRIES=5

# Boucle arithmétique native de 1 à 5 : un conteneur Tornado met ~1-2s à ouvrir son port TCP
for (( i=1; i<=MAX_RETRIES; i++ )); do
  # -f échoue sur HTTP 4xx/5xx, -s silencieux, -S affiche erreur, --max-time évite un blocage infini
  if curl -fsS --max-time 2 "\${URL}" >/dev/null; then
    echo "[OK] Service prêt sur \${URL} (tentative \${i}/\${MAX_RETRIES})"
    exit 0
  fi
  echo "[ATTENTE] Tentative \${i}/\${MAX_RETRIES} échouée, nouvelle vérification dans 2s..."
  sleep 2
done

# >&2 envoie le message d'erreur sur le flux standard d'erreur (stderr, fd 2)
echo "[ERREUR] Le service sur \${URL} n'a pas répondu après \${MAX_RETRIES} tentatives." >&2
exit 1`
    },
    {
      title: 'Script Pratique 2 — Sauvegarde datée avec rotation automatique (backup-rotate.sh)',
      description: 'Compresse un dossier en .tar.gz daté et ne conserve que les 5 sauvegardes les plus récentes (planifiable avec cron).',
      code: `#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="\${1:-$HOME/bootcamp-cicd/pulse-order/src}"
BACKUP_DIR="$HOME/backups"
# Date triable alphabétiquement (AAAAMMJJ-HHMMSS) pour un classement chronologique naturel
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
ARCHIVE="\${BACKUP_DIR}/pulse-order-\${TIMESTAMP}.tar.gz"

mkdir -p "\${BACKUP_DIR}"
# -c créer, -z compresser gzip, -f fichier cible, -C se placer dans le dossier parent
tar -czf "\${ARCHIVE}" -C "$(dirname "\${SRC_DIR}")" "$(basename "\${SRC_DIR}")"
echo "[BACKUP OK] Archive créée : \${ARCHIVE}"

# Rotation : ls -1t trie du plus récent au plus ancien ; tail -n +6 sélectionne à partir du 6e ;
# xargs -r rm -f supprime les plus anciens (-r évite une erreur s'il y a <= 5 fichiers)
ls -1t "\${BACKUP_DIR}"/pulse-order-*.tar.gz | tail -n +6 | xargs -r rm -f
echo "[ROTATION] Sauvegardes conservées :"
ls -lh "\${BACKUP_DIR}"/pulse-order-*.tar.gz`
    },
    {
      title: 'Script Pratique 3 — Client HTTP résilient avec Backoff Exponentiel, Jitter & Correlation ID (resilient-probe.sh)',
      description: 'Interroge une API Tornado en propagant un en-tête de corrélation X-Request-ID et espace exponentiellement les tentatives avec un Jitter aléatoire (évite les Retry Storms lors d’un redémarrage ou Canary).',
      code: `#!/usr/bin/env bash
set -euo pipefail

URL="\${1:-http://127.0.0.1:8888/healthz}"
MAX_ATTEMPTS="\${2:-5}"
BASE_DELAY=1
# Identifiant de corrélation unique (UUID du noyau Linux) propagé jusqu'aux logs Nginx et Tornado
REQ_ID="$(cat /proc/sys/kernel/random/uuid)"

for (( attempt=1; attempt<=MAX_ATTEMPTS; attempt++ )); do
  if curl -fsS --connect-timeout 2 --max-time 4 \\
       -H "X-Request-ID: \${REQ_ID}" \\
       -H "Accept: application/json" \\
       "\${URL}" >/dev/null; then
    echo "[OK] Réponse valide sur \${URL} (tentative \${attempt}/\${MAX_ATTEMPTS}, X-Request-ID=\${REQ_ID})"
    exit 0
  fi

  if (( attempt < MAX_ATTEMPTS )); then
    # Backoff exponentiel (1s, 2s, 4s, 8s...) + Jitter aléatoire (0..999 ms) contre l'effet troupeau
    EXP_SEC=$(( BASE_DELAY * (2 ** (attempt - 1)) ))
    JITTER_MS=$(( RANDOM % 1000 ))
    SLEEP_TIME="$(printf '%d.%03d' "\${EXP_SEC}" "\${JITTER_MS}")"
    echo "[RETRY] Tentative \${attempt}/\${MAX_ATTEMPTS} échouée (X-Request-ID=\${REQ_ID}) -> attente \${SLEEP_TIME}s..." >&2
    sleep "\${SLEEP_TIME}"
  fi
done

echo "[ERREUR] Service injoignable sur \${URL} après \${MAX_ATTEMPTS} tentatives (X-Request-ID=\${REQ_ID})." >&2
exit 1`
    },
    {
      title: 'Script Pratique 4 — Analyseur d’options CLI professionnel (--env, --tag, --dry-run)',
      description: 'Montre comment parser proprement des options longues (--env prod --tag v1.2.0 --dry-run) avec une boucle while + case + shift comme dans les vrais outils DevOps.',
      code: `#!/usr/bin/env bash
set -euo pipefail

ENV_TARGET="staging"
IMAGE_TAG=""
DRY_RUN="false"

usage() {
  echo "Usage : \$0 --tag <vX.Y.Z> [--env staging|prod] [--dry-run]" >&2
}

# Tant qu'il reste au moins 1 argument ($# > 0), on inspecte $1 puis on décale avec shift
while (( \$# > 0 )); do
  case "\$1" in
    --env)
      ENV_TARGET="\${2:?Valeur manquante après --env}"
      shift 2
      ;;
    --tag)
      IMAGE_TAG="\${2:?Valeur manquante après --tag}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN="true"
      shift 1
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[ERREUR] Option inconnue : \$1" >&2
      usage
      exit 2
      ;;
  esac
done

# Validation des contraintes métier avant exécution
if [[ -z "\${IMAGE_TAG}" ]]; then
  echo "[ERREUR] L'option --tag <vX.Y.Z> est obligatoire." >&2
  usage
  exit 2
fi

if [[ "\${ENV_TARGET}" != "staging" && "\${ENV_TARGET}" != "prod" ]]; then
  echo "[ERREUR] --env doit valoir 'staging' ou 'prod' (reçu : '\${ENV_TARGET}')." >&2
  exit 2
fi

if [[ "\${DRY_RUN}" == "true" ]]; then
  echo "[DRY-RUN] Simulation : déploiement de pulse-order:\${IMAGE_TAG} vers \${ENV_TARGET}"
else
  echo "[DEPLOY] Déploiement réel de pulse-order:\${IMAGE_TAG} vers \${ENV_TARGET}"
fi`
    }
  ],
  misconceptionsTable: [
    {
      croyance: '« Les guillemets autour d’une variable ("$DIR") sont optionnels en Bash »',
      realite: 'Sans guillemets, Bash découpe la variable sur chaque espace et développe les étoiles (*) : si $DIR est vide ou contient un espace, rm -rf $DIR/tmp peut devenir rm -rf /tmp (ou pire) !',
      reflexe: 'Toujours entourer 100 % des variables de guillemets doubles : "${DIR}" et utiliser ${DIR:?Variable requise}.'
    },
    {
      croyance: '« [ "$A" > "$B" ] compare si le nombre A est supérieur au nombre B »',
      realite: 'Dans [ ... ], le caractère > est une REDIRECTION DE FICHIER ! [ "10" > "2" ] crée un fichier nommé "2" sur votre disque et renvoie toujours vrai (0) ! De même, dans [[ "10" > "2" ]], > compare l’ordre alphabétique ("10" est avant "2" !).',
      reflexe: 'Pour comparer des nombres entiers, utiliser toujours (( A > B )) (ou -gt / -lt dans [[ A -gt B ]]).'
    },
    {
      croyance: '« Une variable modifiée dans cat f.txt | while read line conserve sa valeur après la boucle »',
      realite: 'Chaque côté d’un pipe (|) s’exécute dans un SOUS-SHELL isolé ! Toute incrémentation COUNT=$((COUNT + 1)) faite dans la boucle disparaît dès que le sous-shell du while se termine.',
      reflexe: 'Éviter le pipe devant while : écrire « while IFS= read -r line; do ... done < "f.txt" » (ou « done < <(commande) »).'
    },
    {
      croyance: '« En Bash, une fonction renvoie du texte avec return "ok" comme en Python »',
      realite: 'Le mot-clé return en Bash n’accepte qu’un code numérique de sortie entre 0 (succès) et 255 (erreur). Pour produire une chaîne de texte, une fonction écrit sur stdout (echo/printf) et l’appelant capture avec RES="$(ma_fonction)".',
      reflexe: 'Utiliser return 0 / return 1 pour un statut booléen, et printf "%s" "${val}" capturé par "$(...)" pour renvoyer une valeur.'
    },
    {
      croyance: '« Mettre set -e seul suffit à arrêter un script en cas d’erreur dans un pipeline (|) »',
      realite: 'Avec set -e seul, dans la commande pytest | tee test.log, Bash ignore l’échec de pytest (code 1) car tee réussit (code 0) ! Seul set -o pipefail capture l’échec d’un maillon gauche.',
      reflexe: 'Utiliser systématiquement le trio complet en tête de chaque script DevOps : set -euo pipefail.'
    },
    {
      croyance: '« Faire chmod 777 script.sh est le moyen propre de régler un Permission denied »',
      realite: 'chmod 777 donne le droit d’ÉCRITURE à tous les utilisateurs et services de la machine : n’importe quel processus compromis peut modifier votre script qui sera ensuite lancé en root !',
      reflexe: 'Utiliser chmod 755 (ou chmod +x) pour un script exécutable, et chmod 600 pour toute clé privée SSH ou fichier .env.'
    },
    {
      croyance: '« Faire export VAR=ok dans ./mon-script.sh transmet la variable au terminal parent »',
      realite: 'Sous UNIX/Linux, un processus enfant hérite d’une copie de l’environnement de son père, mais ne peut JAMAIS modifier la mémoire de son processus parent quand il se termine.',
      reflexe: 'Pour charger des variables dans le shell courant, sourcer le fichier (source env.sh) ou lire sa sortie stdout : VAL="$(./mon-script.sh)".'
    },
    {
      croyance: '« Un script qui marche dans mon terminal marchera forcément dans cron »',
      realite: 'Le démon cron exécute vos tâches avec un environnement quasi vide (PATH réduit à /usr/bin:/bin, sans ~/.bashrc ni .venv activé ni répertoire courant).',
      reflexe: 'Dans tout script planifié par cron ou systemd, définir explicitement cd /chemin/absolu et appeler /chemin/absolu/.venv/bin/python.'
    }
  ]
};

export const K8S_COURSE_FR = {
  intro:
    "Docker sait faire tourner un conteneur sur une machine. Kubernetes (K8s) est le chef d'orchestre qui gère automatiquement des dizaines ou des milliers de conteneurs : il relance instantanément un Pod qui plante (Auto-guérison), adapte le nombre de copies à la charge (Scaling) et déploie de nouvelles versions sans coupure (Rolling Update & Rollback). Avec Minikube, vous exécutez un vrai cluster Kubernetes directement dans votre VM Ubuntu VMware.",
  mermaidDiagram: `flowchart LR
  USER["Utilisateur / curl\n(Port NodePort :30080)"] --> SVC["Service Kubernetes\npulse-order-svc"]
  SVC --> P1["Pod 1\nTornado (:8888)"]
  SVC --> P2["Pod 2\nTornado (:8888)"]
  DEP["Deployment : pulse-order\n(replicas: 2 · RollingUpdate)"] -.->|"Supervise & Auto-guérit"| P1
  DEP -.->|"Supervise & Auto-guérit"| P2
  CM["ConfigMap\npulse-order-config"] -.->|"Variables ENV"| P1
  CM -.->|"Variables ENV"| P2`,
  mermaidCaption: 'Architecture Kubernetes dans Minikube : un Service stable répartit le trafic vers les Pods gérés par le Deployment.',
  objectsTable: [
    {
      obj: 'Cluster & Node',
      analogie: 'Le terrain et les serveurs',
      role: 'Un Node est une machine (ici votre VM Ubuntu via Minikube) qui héberge vos conteneurs.'
    },
    {
      obj: 'Pod',
      analogie: 'La capsule contenant votre conteneur',
      role: 'Plus petite unité déployable dans K8s. Un Pod est jetable : s’il meurt, Kubernetes en crée un nouveau.'
    },
    {
      obj: 'Deployment',
      analogie: 'Le chef d’équipe permanent',
      role: 'Garantit que N copies (replicas) tournent toujours, gère les Rolling Updates et conserve l’historique pour les Rollbacks.'
    },
    {
      obj: 'Service (ClusterIP / NodePort)',
      analogie: 'Le standard téléphonique fixe',
      role: 'Donne une adresse stable devant des Pods dont les IP changent sans cesse, et répartit la charge entre eux.'
    },
    {
      obj: 'ConfigMap & Secret',
      analogie: 'Les réglages externes (12-Factor)',
      role: 'Injectent configuration (APP_VERSION) et mots de passe dans les Pods sans reconstruire l’image Docker.'
    },
    {
      obj: 'Probes (readiness / liveness)',
      analogie: 'Les sondes médicales /healthz',
      role: 'readinessProbe contrôle si le Pod peut recevoir du trafic ; livenessProbe redémarre un Pod bloqué.'
    }
  ],
  imageIsolation: {
    title: '3. Le Piège N°1 : Images Docker (VM Ubuntu) vs Images Minikube (Deux Mondes Séparés !)',
    paragraphs: [
      "C'est l'erreur que rencontrent 100 % des débutants lors de leur premier déploiement sur Minikube : vous venez de construire votre image avec docker build -t pulse-order-tornado:1.0.0 ., vous la voyez bien dans docker images, puis vous lancez kubectl apply -f k8s/… et votre Pod reste bloqué en rouge sur ErrImagePull ou ImagePullBackOff !",
      "Pourquoi ? Parce que votre VM Ubuntu possède son propre moteur Docker hôte (Stockage A), tandis que Minikube tourne à l'intérieur d'un conteneur/nœud isolé qui possède son PROPRE moteur et son PROPRE stockage d'images (Stockage B). Les deux stockages ne communiquent pas automatiquement ! Quand Kubernetes démarre un Pod, il cherche uniquement dans le Stockage B ; ne trouvant rien, il tente de télécharger l'image sur Docker Hub Internet et échoue."
    ],
    mermaidDiagram: `flowchart LR
  subgraph HOST["VM Ubuntu (Votre Terminal Normal)"]
    DB["docker build"] --> STORE_A[("Stockage A : Docker Hôte\n(visible via: docker images)")]
  end

  subgraph MK["Nœud Minikube (Isolé)"]
    STORE_B[("Stockage B : Interne Minikube\n(visible via: minikube image ls)")] --> POD["Pods Kubernetes\n(Tornado :8888)"]
  end

  STORE_A -->|"Méthode 1 : minikube image load"| STORE_B
  DB -.->|"Méthode 2 : minikube image build\nou Méthode 3 : eval $(minikube docker-env)"| STORE_B`,
    mermaidCaption: 'Deux stockages d’images distincts : une image construite sur Ubuntu doit être chargée ou construite dans Minikube.',
    methodsTable: [
      {
        methode: '1. Copier l’image (Recommandé)',
        commande: 'minikube image load pulse-order-tornado:1.0.0',
        explication: 'Copie une image déjà construite sur votre Docker hôte Ubuntu vers le stockage interne de Minikube. Simple, explicite et sans effet de bord sur votre terminal.'
      },
      {
        methode: '2. Construire dans Minikube',
        commande: 'minikube image build -t pulse-order-tornado:1.0.0 .',
        explication: 'Demande directement à Minikube de lire le Dockerfile et de construire l’image dans son propre stockage interne (aucune copie nécessaire).'
      },
      {
        methode: '3. Basculer le terminal sur Minikube',
        commande: 'eval $(minikube docker-env)',
        explication: 'Redirige temporairement la commande docker de CE terminal vers le Docker interne de Minikube. Tapez eval $(minikube docker-env -u) pour revenir au Docker normal d’Ubuntu.'
      }
    ],
    pullPolicyNote:
      'Attention à imagePullPolicy dans k8s/deployment.yaml : si vous utilisez le tag :latest, Kubernetes force imagePullPolicy: Always (il essaie de télécharger depuis Internet et ignore votre image locale !). Utilisez TOUJOURS un tag de version précis (1.0.0) avec imagePullPolicy: Never (ou IfNotPresent).'
  },
  minikubeSteps: [
    {
      id: 'k8s-s0',
      title: 'Étape 0 — Vérifier Docker Engine et installer kubectl & Minikube sur Ubuntu 24.04 LTS',
      goal: 'Garantir que Docker Engine (driver Minikube) et conntrack sont installés, puis installer les binaires officiels kubectl et Minikube et démarrer votre cluster Kubernetes local.',
      commands: `# 1. Installer les utilitaires requis + Docker Engine (si absent sur une VM neuve) :
sudo apt update && sudo apt install -y curl ca-certificates gnupg conntrack jq nano
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
fi

# 2. Télécharger et installer le client officiel kubectl :
K8S_ARCH="$(dpkg --print-architecture)"
curl -fsSLO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/\${K8S_ARCH}/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
rm -f kubectl
kubectl version --client

# 3. Télécharger et installer Minikube :
curl -fsSLO "https://storage.googleapis.com/minikube/releases/latest/minikube-linux-\${K8S_ARCH}"
sudo install "minikube-linux-\${K8S_ARCH}" /usr/local/bin/minikube
rm -f "minikube-linux-\${K8S_ARCH}"
minikube version

# 4. Démarrer le cluster Minikube sur le driver Docker :
minikube start --driver=docker
kubectl get nodes`,
      expected: 'kubectl, minikube et Docker installés, puis NAME: minikube · STATUS: Ready.'
    },
    {
      id: 'k8s-s1',
      title: 'Étape 1 — Charger vos images Docker Tornado locales dans Minikube',
      goal: 'S’assurer que les versions 1.0.0, 1.1.0 et 2.0.0 existent localement puis les charger dans le cluster Minikube sans passer par Docker Hub.',
      commands: `cd ~/bootcamp-cicd/pulse-order
# Créer/étiqueter les 3 versions locales si seules les sources ou la 1.0.0 sont présentes :
docker image inspect pulse-order-tornado:1.0.0 >/dev/null 2>&1 || docker build -t pulse-order-tornado:1.0.0 .
docker image inspect pulse-order-tornado:1.1.0 >/dev/null 2>&1 || docker tag pulse-order-tornado:1.0.0 pulse-order-tornado:1.1.0
docker image inspect pulse-order-tornado:2.0.0 >/dev/null 2>&1 || docker tag pulse-order-tornado:1.0.0 pulse-order-tornado:2.0.0

minikube image load pulse-order-tornado:1.0.0
minikube image load pulse-order-tornado:1.1.0
minikube image load pulse-order-tornado:2.0.0
minikube image ls | grep pulse-order`,
      expected: 'docker.io/library/pulse-order-tornado:1.0.0, 1.1.0 et 2.0.0 apparaissent dans la liste.'
    },
    {
      id: 'k8s-s2',
      title: 'Étape 2 — Créer les manifestes YAML (ConfigMap, Deployment & Service)',
      goal: 'Déclarer de manière idempotente 2 réplicas Tornado avec sondes /healthz, limites CPU/RAM et exposition NodePort.',
      commands: `mkdir -p k8s

# Ouvrir k8s/configmap.yaml avec nano :
nano k8s/configmap.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
apiVersion: v1
kind: ConfigMap
metadata:
  name: pulse-order-config
data:
  APP_VERSION: "1.0.0"
  CACHE_READY: "true"

# Ouvrir k8s/deployment.yaml avec nano :
nano k8s/deployment.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-order
spec:
  replicas: 2
  selector:
    matchLabels:
      app: pulse-order
  template:
    metadata:
      labels:
        app: pulse-order
    spec:
      containers:
        - name: tornado-api
          image: pulse-order-tornado:1.0.0
          imagePullPolicy: Never
          ports:
            - containerPort: 8888
          envFrom:
            - configMapRef:
                name: pulse-order-config
          readinessProbe:
            httpGet:
              path: /healthz
              port: 8888
            initialDelaySeconds: 3
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8888
            initialDelaySeconds: 10
            periodSeconds: 10
          resources:
            requests:
              cpu: "50m"
              memory: "64Mi"
            limits:
              cpu: "250m"
              memory: "128Mi"

# Ouvrir k8s/service.yaml avec nano :
nano k8s/service.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
apiVersion: v1
kind: Service
metadata:
  name: pulse-order-svc
spec:
  type: NodePort
  selector:
    app: pulse-order
  ports:
    - port: 80
      targetPort: 8888
      nodePort: 30080`,
      expected: '3 fichiers YAML propres prêts dans k8s/.'
    },
    {
      id: 'k8s-s3',
      title: 'Étape 3 — Déployer sur Minikube et tester l’API Tornado en direct',
      goal: 'Appliquer les manifestes avec kubectl apply, vérifier que les 2 Pods sont Running (1/1 Ready) et appeler /healthz et /api/quote.',
      commands: `kubectl apply -f k8s/
kubectl rollout status deployment/pulse-order
kubectl get pods,svc

SERVICE_URL=$(minikube service pulse-order-svc --url)
echo "URL Minikube : \${SERVICE_URL}"
curl -s "\${SERVICE_URL}/healthz" && echo ""
curl -s -X POST "\${SERVICE_URL}/api/quote" \\
  -H "Content-Type: application/json" \\
  -d '{"items":[{"name":"K8s Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""`,
      expected: '2 Pods READY 1/1 Running et réponse JSON Tornado avec total: 129.6.'
    },
    {
      id: 'k8s-s4',
      title: 'Étape 4 — Expériences Magiques : Auto-Guérison, Scaling & Rolling Update / Rollback',
      goal: 'Constater concrètement pourquoi les entreprises utilisent Kubernetes en production.',
      commands: `# 1. AUTO-GUÉRISON (Self-Healing) : supprimez un Pod et observez K8s en recréer un autre aussitôt !
POD_NAME=$(kubectl get pods -l app=pulse-order -o jsonpath='{.items[0].metadata.name}')
kubectl delete pod "\${POD_NAME}"
kubectl get pods -l app=pulse-order

# 2. SCALING HORIZONTAL : passer de 2 à 4 Pods en une commande
kubectl scale deployment/pulse-order --replicas=4
kubectl get pods -l app=pulse-order

# 3. ROLLING UPDATE vers v1.1.0 puis ROLLBACK instantané !
kubectl set image deployment/pulse-order tornado-api=pulse-order-tornado:1.1.0
kubectl rollout status deployment/pulse-order
kubectl rollout history deployment/pulse-order
kubectl rollout undo deployment/pulse-order
kubectl rollout status deployment/pulse-order`,
      expected: 'Le Pod supprimé est recréé automatiquement, 4 Pods tournent après scale, et rollout undo revient proprement à v1.0.0.'
    },
    {
      id: 'k8s-s5',
      title: 'Étape 5 — Déploiement Blue/Green & Rollback en 1 seconde dans Kubernetes (Sélecteur de Service)',
      goal: 'Reproduire le pattern Blue/Green dans Minikube : 2 Deployments (pulse-blue v1.0.0 et pulse-green v2.0.0) tournent en parallèle, et le Service bascule 100 % du trafic instantanément en changeant son label selector (slot: blue <-> slot: green).',
      commands: `# 1. Créer les 2 Deployments Blue (v1.0.0) et Green (v2.0.0) + le Service pointant sur Blue
# Ouvrir k8s/blue-green.yaml avec nano :
nano k8s/blue-green.yaml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-blue
spec:
  replicas: 2
  selector:
    matchLabels: { app: pulse-bg, slot: blue }
  template:
    metadata:
      labels: { app: pulse-bg, slot: blue }
    spec:
      containers:
        - name: tornado-api
          image: pulse-order-tornado:1.0.0
          imagePullPolicy: IfNotPresent
          ports: [{ containerPort: 8888 }]
          env: [{ name: APP_VERSION, value: "1.0.0-blue" }]
          readinessProbe:
            httpGet: { path: /healthz, port: 8888 }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-green
spec:
  replicas: 2
  selector:
    matchLabels: { app: pulse-bg, slot: green }
  template:
    metadata:
      labels: { app: pulse-bg, slot: green }
    spec:
      containers:
        - name: tornado-api
          image: pulse-order-tornado:2.0.0
          imagePullPolicy: IfNotPresent
          ports: [{ containerPort: 8888 }]
          env: [{ name: APP_VERSION, value: "2.0.0-green" }]
          readinessProbe:
            httpGet: { path: /healthz, port: 8888 }
---
apiVersion: v1
kind: Service
metadata:
  name: pulse-bg-svc
spec:
  type: NodePort
  selector:
    app: pulse-bg
    slot: blue
  ports:
    - port: 80
      targetPort: 8888
      nodePort: 30081

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
kubectl apply -f k8s/blue-green.yaml
kubectl rollout status deployment/pulse-blue
kubectl rollout status deployment/pulse-green

BG_URL=$(minikube service pulse-bg-svc --url)
curl -s "\${BG_URL}/healthz" && echo ""    # -> "version": "1.0.0-blue"

# 2. BASCULE BLUE -> GREEN (zéro coupure : on change uniquement le selector du Service !)
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"green"}}}'
curl -s "\${BG_URL}/healthz" && echo ""    # -> "version": "2.0.0-green"

# 3. ROLLBACK INSTANTANÉ GREEN -> BLUE (< 1 seconde, les Pods Blue sont toujours prêts !)
kubectl patch service pulse-bg-svc -p '{"spec":{"selector":{"app":"pulse-bg","slot":"blue"}}}'
curl -s "\${BG_URL}/healthz" && echo ""    # -> "version": "1.0.0-blue"`,
      expected: 'Le trafic passe instantanément de 1.0.0-blue à 2.0.0-green, puis revient à 1.0.0-blue en < 1 seconde via kubectl patch service (sans redémarrer aucun Pod).'
    }
  ],
  kubectlCheatsheet: [
    { cmd: 'kubectl get pods,svc,deploy', desc: 'Lister l’état de tous les Pods, Services et Deployments actifs.' },
    { cmd: 'kubectl describe pod <nom-pod>', desc: 'Diagnostic complet (Events) quand un Pod reste en Pending ou CrashLoopBackOff.' },
    { cmd: 'kubectl logs -f <nom-pod>', desc: 'Afficher en temps réel les logs stdout/stderr du conteneur dans le Pod.' },
    { cmd: 'kubectl exec -it <nom-pod> -- /bin/sh', desc: 'Ouvrir un shell interactif à l’intérieur d’un Pod en cours d’exécution.' },
    { cmd: 'kubectl apply -f k8s/', desc: 'Appliquer ou mettre à jour de manière déclarative tous les YAML d’un dossier.' },
    { cmd: 'kubectl scale deployment/pulse-order --replicas=3', desc: 'Ajuster instantanément le nombre de copies (Pods).' },
    { cmd: 'kubectl rollout status deployment/pulse-order', desc: 'Suivre en direct la progression d’une mise à jour Rolling Update.' },
    { cmd: 'kubectl rollout history deployment/pulse-order', desc: 'Afficher l’historique des révisions d’un Deployment avant un rollback.' },
    { cmd: 'kubectl rollout history deployment/pulse-order --revision=2', desc: 'Inspecter le détail exact du manifeste d’une révision précise avant retour arrière.' },
    { cmd: 'kubectl rollout undo deployment/pulse-order', desc: 'Rollback natif Kubernetes vers la révision immédiatement précédente.' },
    { cmd: 'kubectl rollout undo deployment/pulse-order --to-revision=1', desc: 'Rollback ciblé vers un numéro de révision stable précis de l’historique.' },
    { cmd: 'kubectl get pdb,hpa', desc: 'Vérifier les budgets d’interruption (PodDisruptionBudget) et l’autoscaling horizontal (HPA).' },
    { cmd: "kubectl patch service pulse-bg-svc -p '{\"spec\":{\"selector\":{\"app\":\"pulse-bg\",\"slot\":\"blue\"}}}'", desc: 'Bascule ou Rollback Blue/Green instantané (< 1s) en changeant le sélecteur du Service.' },
    { cmd: 'minikube dashboard', desc: 'Ouvrir l’interface web officielle de supervision Kubernetes.' },
    { cmd: 'minikube stop', desc: 'Mettre en pause le cluster pour libérer la RAM sur votre VM Ubuntu.' }
  ],
  troubleshootingTable: [
    {
      symptome: 'ErrImagePull / ImagePullBackOff',
      cause: 'L’image locale existe sur Ubuntu mais pas dans le stockage interne de Minikube, ou imagePullPolicy vaut Always.',
      action: 'Exécutez minikube image load pulse-order-tornado:1.0.0 et vérifiez imagePullPolicy: IfNotPresent dans le YAML.'
    },
    {
      symptome: 'CrashLoopBackOff',
      cause: 'Le conteneur démarre puis plante immédiatement (exception Python, module manquant ou port déjà occupé).',
      action: 'Lisez les logs du crash précédent : kubectl logs <nom-pod> --previous.'
    },
    {
      symptome: 'Pod bloqué en Pending',
      cause: 'Le cluster Minikube n’a plus assez de CPU/RAM libre pour satisfaire resources.requests.',
      action: 'Inspectez la section Events en bas de : kubectl describe pod <nom-pod>.'
    },
    {
      symptome: 'OOMKilled (Exit Code 137)',
      cause: 'Le noyau Linux (cgroup) a tué le conteneur car il a dépassé sa limite resources.limits.memory.',
      action: 'Augmentez limits.memory dans deployment.yaml (ex: 128Mi -> 256Mi) ou traquez une fuite mémoire.'
    },
    {
      symptome: 'Service ne répond pas (Connection refused / Timeout)',
      cause: 'Le selector du Service ne correspond pas aux labels des Pods, ou la readinessProbe (/healthz) est rouge.',
      action: 'Vérifiez que des IP de Pods apparaissent bien dans : kubectl get endpoints pulse-order-svc.'
    }
  ],
  misconceptionsTable: [
    {
      croyance: '« Un Pod Kubernetes est simplement le nouveau nom d’un Conteneur Docker »',
      realite: 'Un Pod est une enveloppe logique pouvant contenir 1 conteneur principal + des conteneurs auxiliaires (sidecars logs/mTLS) qui partagent exactement la même adresse IP (localhost) et les mêmes volumes.',
      reflexe: 'Ne créez jamais un Pod nu en production : pilotez-le toujours via un Deployment qui gère réplicas, Rolling Update et auto-guérison.'
    },
    {
      croyance: '« Modifier un ConfigMap ou un Secret met immédiatement à jour les variables ENV des Pods actifs »',
      realite: 'Sous Linux, les variables d’environnement d’un processus sont figées à sa naissance ! Modifier un ConfigMap injecté via envFrom ne change rien dans les Pods déjà démarrés tant qu’un rollout restart n’a pas lieu.',
      reflexe: 'Après modification d’un ConfigMap injecté en ENV, lancez : kubectl rollout restart deployment/pulse-order.'
    },
    {
      croyance: '« Dépasser limits.cpu tue le Pod tout comme dépasser limits.memory »',
      realite: 'Asymétrie fondamentale du noyau Linux : le CPU est une ressource compressible (le Pod est simplement ralenti / throttlé), tandis que la RAM est incompressible (dépasser limits.memory déclenche immédiatement OOMKilled Exit 137) !',
      reflexe: 'Dimensionnez toujours requests.memory = limits.memory avec une marge réaliste mesurée sous charge.'
    },
    {
      croyance: '« Un Secret Kubernetes (type: Opaque) chiffre mes mots de passe de manière sécurisée car il est en Base64 »',
      realite: 'Base64 n’est PAS un chiffrement, c’est un simple encodage réversible en 1 seconde sans clé (echo "..." | base64 -d) ! Par défaut, etcd stocke les Secrets non chiffrés si EncryptionConfiguration n’est pas activé.',
      reflexe: 'Ne commitez jamais un Secret YAML Base64 dans Git ; injectez depuis HashiCorp Vault (External Secrets / Agent) et restreignez le RBAC.'
    },
    {
      croyance: '« Une livenessProbe et une readinessProbe font le même travail : autant pointer les deux sur la même vérification »',
      realite: 'Piège de cascade catastrophique : si votre base SQL ralentit 5 secondes et que votre livenessProbe teste SQL, Kubernetes TUE et redémarre tous vos Pods en boucle au lieu de simplement couper le trafic entrant !',
      reflexe: 'livenessProbe = « mon processus Python est-il vivant ? » (léger) ; readinessProbe = « mes dépendances sont-elles prêtes à servir du trafic ? ».'
    }
  ]
};

export const JENKINS_COURSE_FR = {
  intro:
    "Jenkins est le serveur d'automatisation CI/CD open-source historique le plus demandé en entreprise (banques, télécoms, industrie, clouds privés). Contrairement à GitHub Actions qui tourne dans le cloud GitHub, Jenkins s'installe directement sur votre propre serveur Ubuntu (ou Kubernetes) : vous gardez un contrôle total sur vos builds, vos secrets et vos machines d'exécution.",
  mermaidDiagram: `flowchart LR
  DEV["Développeur\n(git push)"] --> GIT["Dépôt Git\n(Code + Jenkinsfile)"]
  GIT -->|"Webhook / Poll SCM"| CTRL["Jenkins Controller\n(Ubuntu :8080 / :8090\nUI Web · Credentials · Plugins)"]
  CTRL -->|"Exécute les Stages"| WORK["Workspace & Agent Linux\n1. Ruff Lint\n2. Pytest + Cov >= 80%\n3. Docker Build + Smoke"]
  WORK -->|"Logs + Verdict"| UI["Stage View\nVERT ou ROUGE"]`,
  mermaidCaption: 'Cycle complet Jenkins : chaque push déclenche la lecture du Jenkinsfile et l’exécution des stages sur l’Agent Linux.',
  vocabTable: [
    {
      terme: 'Controller (ex-Master)',
      analogie: 'Le chef d’orchestre web',
      role: 'Processus Java principal servant l’interface web, stockant les plugins, le coffre-fort de secrets et planifiant les builds.'
    },
    {
      terme: 'Agent (ou Node)',
      analogie: 'La machine ouvrière',
      role: 'Serveur Linux, conteneur Docker ou Pod Kubernetes qui exécute réellement les commandes sh (sur une petite VM, le Controller peut aussi jouer le rôle d’Agent).'
    },
    {
      terme: 'Workspace',
      analogie: 'L’établi temporaire du build',
      role: 'Dossier dédié (ex: /var/lib/jenkins/workspace/mon-job) où Jenkins clone votre dépôt Git avant de lancer les tests.'
    },
    {
      terme: 'Jenkinsfile (Déclaratif)',
      analogie: 'La recette Pipeline as Code',
      role: 'Fichier texte en syntaxe Groovy déclarative commité à la racine de Git (pipeline { agent; stages; post }). Remplace les anciens jobs cliqués « Freestyle ».'
    },
    {
      terme: 'Stage & Step',
      analogie: 'Les colonnes du tableau de bord',
      role: 'Un Stage représente une phase logique (Lint, Tests, Docker Build) affichée en colonne dans Stage View ; les Steps sont les commandes (sh, git) à l’intérieur.'
    },
    {
      terme: 'Credentials Vault',
      analogie: 'Le coffre-fort chiffré',
      role: 'Stocke mots de passe, tokens GitHub (PAT) et clés SSH chiffrés, injectés en mémoire via withCredentials(...) et masqués (****) dans Console Output.'
    },
    {
      terme: 'Plugin & Stage View',
      analogie: 'Les extensions du serveur',
      role: 'Jenkins dispose de 1 800+ plugins (Git, Pipeline, Docker, Credentials, Slack) pour se connecter à presque tous les outils du marché.'
    }
  ],
  comparisonTable: [
    {
      methode: 'Job Freestyle (Ancien)',
      principe: 'Configuration 100 % par clics dans des formulaires web sur l’interface Jenkins.',
      quand: 'À éviter aujourd’hui : impossible à relire en Pull Request, impossible à versionner dans Git.'
    },
    {
      methode: 'Declarative Pipeline (Recommandé)',
      principe: 'Fichier Jenkinsfile structuré (pipeline { agent; stages; when; post }) versionné dans Git.',
      quand: 'Standard moderne en entreprise : lisible, validé avant exécution, et portable entre serveurs.'
    },
    {
      methode: 'Scripted Pipeline (Groovy pur)',
      principe: 'Code Groovy impératif (node { stage(...) { ... } }) avec boucles/fonctions libres.',
      quand: 'Uniquement pour des logiques dynamiques très complexes ou des Shared Libraries d’entreprise.'
    }
  ],
  steps: [
    {
      id: 'jk-s0',
      title: 'Étape 0 — Installer Java 21, Docker (si absent) & Jenkins LTS nativement sur Ubuntu 24.04',
      goal: 'Installer OpenJDK 21, Git, Python 3.12 venv, Docker Engine (si absent) et Jenkins LTS en service systemd natif sur votre VM Ubuntu afin qu’il puisse lancer python3, git et docker directement.',
      commands: `# 1. Installer Java 21 (requis par Jenkins LTS moderne) + wget, git, python3-venv et utilitaires :
sudo apt update
sudo apt install -y fontconfig openjdk-21-jre git python3 python3-venv python3-pip curl wget jq gnupg ca-certificates nano
java -version

# 2. Installer Docker Engine automatiquement s'il n'est pas encore installé sur la VM :
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
fi

# 3. Ajouter la clé GPG et le dépôt officiel Jenkins LTS :
sudo wget -qO /usr/share/keyrings/jenkins-keyring.asc \\
  https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key

echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | \\
  sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null

# 4. Installer et démarrer Jenkins via systemd :
sudo apt update
sudo apt install -y jenkins
sudo systemctl enable --now jenkins
sudo systemctl status jenkins --no-pager`,
      note: 'Si le port 8080 est déjà pris sur votre VM (par exemple par cette application bootcamp !), changez le port Jenkins à 8090 : sudo systemctl edit jenkins -> ajoutez [Service] puis Environment="JENKINS_PORT=8090" -> sudo systemctl daemon-reload && sudo systemctl restart jenkins. (Alternative rapide Docker : docker run -d --name jenkins -p 8090:8080 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts-jdk21)',
      expected: 'Active: active (running) et Jenkins accessible sur http://127.0.0.1:8080 (ou :8090).'
    },
    {
      id: 'jk-s1',
      title: 'Étape 1 — Déverrouiller Jenkins, Installer les Plugins & Autoriser Docker',
      goal: 'Récupérer le mot de passe initial, installer les plugins recommandés et donner à l’utilisateur système jenkins le droit de lancer docker build.',
      commands: `# 1. Afficher le mot de passe administrateur initial généré au 1er démarrage
sudo cat /var/lib/jenkins/secrets/initialAdminPassword

# 2. Autoriser l'utilisateur Linux 'jenkins' à exécuter Docker + lire les dépôts Git locaux (file://)
sudo usermod -aG docker jenkins
chmod o+rx "$HOME" && [ -d "$HOME/serveur-git" ] && chmod -R a+rX "$HOME/serveur-git" || true
sudo mkdir -p /etc/systemd/system/jenkins.service.d
printf '[Service]\nEnvironment="JENKINS_PORT=8090"\nEnvironment="JAVA_OPTS=-Djava.awt.headless=true -Dhudson.plugins.git.GitSCM.ALLOW_LOCAL_CHECKOUT=true"\n' | sudo tee /etc/systemd/system/jenkins.service.d/override.conf > /dev/null
sudo systemctl daemon-reload && sudo systemctl restart jenkins

# 3. Vérifier que les outils Python/Git/Docker sont bien accessibles sur la VM
sudo -u jenkins bash -c "python3 --version && git --version && docker --version"`,
      note: 'Ouvrez http://127.0.0.1:8080 (ou :8090) dans Firefox/Chrome sur votre VM Ubuntu : 1) Collez le mot de passe initial -> Continue. 2) Cliquez sur "Install suggested plugins" (installe Git, Pipeline, Stage View, Credentials). 3) Créez votre compte Admin -> Save and Finish -> Start using Jenkins.',
      expected: 'Le tableau de bord Jenkins s’ouvre et la commande sudo -u jenkins affiche les versions de Python, Git et Docker.'
    },
    {
      id: 'jk-s2',
      title: 'Étape 2 — Configurer le Coffre-Fort Credentials (Token GitHub / Clé SSH)',
      goal: 'Stocker votre Token GitHub (PAT) ou clé SSH de façon chiffrée dans Jenkins afin de ne JAMAIS écrire de secret dans un Jenkinsfile.',
      commands: `# Aucune commande terminal requise ici — configuration sécurisée dans l'UI Jenkins :
# 1. Menu de gauche : Manage Jenkins -> Credentials
# 2. Cliquer sur "(global)" sous Stores scoped to Jenkins -> "Add Credentials"
# 3. Pour un dépôt privé HTTPS + Token PAT :
#      - Kind     : Username with password
#      - Username : votre pseudo GitHub
#      - Password : votre Fine-grained Personal Access Token (github_pat_...)
#      - ID       : github-pat-creds
# 4. Pour un secret texte (ex: token Registry GHCR) :
#      - Kind     : Secret text
#      - Secret   : votre token
#      - ID       : registry-token
# 5. Cliquer : Create`,
      expected: 'Vos identifiants apparaissent dans Global credentials avec les IDs github-pat-creds / registry-token (valeurs masquées).'
    },
    {
      id: 'jk-s3',
      title: 'Étape 3 — Écrire et Commiter un vrai Jenkinsfile Déclaratif pour PulseOrder',
      goal: 'Créer le fichier Jenkinsfile à la racine de ~/bootcamp-cicd/pulse-order avec 3 stages (Lint Ruff, Tests Pytest + Couverture >= 80%, Docker Build + Smoke Test) et un bloc post de nettoyage garanti.',
      commands: `cd ~/bootcamp-cicd/pulse-order

# Ouvrir Jenkinsfile avec nano :
nano Jenkinsfile
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
// Jenkinsfile — Pipeline Déclaratif versionné dans Git (Python 3.12 + Tornado + Docker)
pipeline {
    // Exécute les stages sur l'Agent Linux disponible
    agent any

    options {
        timeout(time: 10, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    environment {
        APP_NAME = 'pulse-order-tornado'
        IMAGE_TAG = "build-\${env.BUILD_NUMBER}"   // Tag unique par build (#1, #2, #3...)
    }

    stages {
        stage('1. Analyse Statique (Ruff) & Audit Dockerfile') {
            steps {
                sh '''
                    set -euo pipefail
                    python3 -m venv .venv
                    . .venv/bin/activate
                    pip install --quiet ruff==0.9.6
                    ruff check .
                    grep -qE '^USER appuser' Dockerfile
                    grep -qE '^HEALTHCHECK' Dockerfile
                '''
            }
        }

        stage('2. Tests Unitaires, Intégration Tornado & Couverture >= 80%') {
            steps {
                sh '''
                    set -euo pipefail
                    . .venv/bin/activate
                    pip install --quiet -r requirements.txt
                    pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80
                '''
            }
        }

        stage('3. Build Docker & Smoke Test HTTP') {
            steps {
                sh '''
                    set -euo pipefail
                    docker build -t "\${APP_NAME}:\${IMAGE_TAG}" .
                    docker run -d --name "jk-smoke-\${BUILD_NUMBER}" -p 127.0.0.1:8889:8888 "\${APP_NAME}:\${IMAGE_TAG}"
                    sleep 2
                    curl -fsS http://127.0.0.1:8889/healthz
                '''
            }
        }
    }

    // Bloc post : s'exécute TOUJOURS à la fin (succès ou échec) pour nettoyer le conteneur smoke
    post {
        always {
            sh 'docker rm -f "jk-smoke-\${BUILD_NUMBER}" 2>/dev/null || true'
        }
        success {
            echo "[JENKINS VERT] Build #\${env.BUILD_NUMBER} validé -> \${APP_NAME}:\${IMAGE_TAG}"
        }
        failure {
            echo "[JENKINS ROUGE] Build #\${env.BUILD_NUMBER} échoué -> ouvrez Console Output !"
        }
    }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git add Jenkinsfile
git diff --cached --quiet || git commit -m "ci(jenkins): ajout du Jenkinsfile déclaratif Python/Tornado + Docker"
git push -u origin main`,
      expected: 'Fichier Jenkinsfile commité à la racine du dépôt et poussé sur origin.'
    },
    {
      id: 'jk-s4',
      title: 'Étape 4 — Créer le Job Pipeline dans Jenkins & Lancer votre 1er Build',
      goal: 'Connecter Jenkins à votre dépôt Git via "Pipeline script from SCM", observer le Stage View passer au vert et lire Console Output.',
      commands: `# Dans l'interface web Jenkins (http://127.0.0.1:8080 ou :8090) :
# 1. Cliquer : "+ New Item" (en haut à gauche)
# 2. Enter an item name : pulse-order-ci
# 3. Sélectionner : "Pipeline" -> Cliquer : OK
# 4. Descendre jusqu'à la section "Pipeline" :
#      - Definition : Pipeline script from SCM
#      - SCM        : Git
#      - Repository URL : file:///home/VOTRE_USER/serveur-git/pulse-order.git
#        (ou votre URL Gitea : http://127.0.0.1:3000/admin/pulse-order.git / GitHub)
#      - Credentials : sélectionner github-pat-creds (si dépôt privé)
#      - Branch Specifier : */main
#      - Script Path : Jenkinsfile
# 5. Cliquer : Save
# 6. Cliquer : "Build Now" (menu de gauche) !`,
      note: 'Cliquez sur le numéro du build (#1) puis sur "Console Output" pour voir en temps réel Ruff, Pytest (6 passed, >= 80%) et docker build tourner ! Retournez sur la page du job pour voir les 3 colonnes VERTES dans Stage View.',
      expected: 'Build #1 terminé en SUCCESS (pastille verte) avec les 3 stages verts dans Stage View.'
    },
    {
      id: 'jk-s5',
      title: 'Étape 5 — Déclenchement Automatique (Poll SCM / Webhook) & Test Fail-Fast',
      goal: 'Faire en sorte que Jenkins détecte automatiquement chaque git push et constater qu’un code cassé fait passer le Stage 1 au ROUGE sans lancer Docker.',
      commands: `# 1. Dans Jenkins -> pulse-order-ci -> Configure -> Triggers :
#    - Cocher : "Poll SCM"
#    - Schedule : H/2 * * * *   (vérifie automatiquement Git toutes les 2 minutes !)
#    (En production publique, on utilise un Webhook GitHub -> http://IP_JENKINS/github-webhook/)
#    - Cliquer : Save

# 2. Test Fail-Fast : introduire volontairement un import inutilisé et pousser
cd ~/bootcamp-cicd/pulse-order
sed -i '1i import os' src/pricing.py
git add src/pricing.py
git commit -m "test(jenkins): vérifier le blocage Fail-Fast sur Ruff"
git push origin main

# -> Attendez ~2 min (ou cliquez Build Now) : Build #2 échoue au Stage 1 (ROUGE) !
#    Les Stages 2 et 3 ne sont même pas lancés !

# 3. Réparer immédiatement et repousser :
sed -i '1d' src/pricing.py
git add src/pricing.py
git commit -m "fix(jenkins): suppression import inutilisé"
git push origin main`,
      expected: 'Build #2 passe au ROUGE sur le Stage 1 (Ruff), puis Build #3 repasse automatiquement au VERT.'
    }
  ],
  cheatsheet: [
    { cmd: 'sudo systemctl status jenkins', desc: 'Vérifier que le service Controller Jenkins tourne correctement sur Ubuntu.' },
    { cmd: 'sudo systemctl restart jenkins', desc: 'Redémarrer Jenkins (ex: après ajout au groupe docker ou changement de port).' },
    { cmd: 'sudo journalctl -u jenkins -n 50 --no-pager', desc: 'Lire les 50 dernières lignes de logs système du Controller Jenkins.' },
    { cmd: 'sudo cat /var/lib/jenkins/secrets/initialAdminPassword', desc: 'Afficher le mot de passe administrateur initial au 1er démarrage.' },
    { cmd: 'sudo usermod -aG docker jenkins && sudo systemctl restart jenkins', desc: 'Autoriser Jenkins à exécuter docker build / docker run sur la VM Ubuntu.' },
    { cmd: 'ls -la /var/lib/jenkins/workspace/', desc: 'Inspecter les dossiers de travail (Workspaces) clonés par vos jobs Jenkins.' }
  ],
  troubleshootingTable: [
    {
      symptome: 'permission denied while trying to connect to /var/run/docker.sock',
      cause: 'L’utilisateur système jenkins n’appartient pas au groupe docker (ou le service n’a pas été redémarré après usermod).',
      action: 'Exécutez : sudo usermod -aG docker jenkins && sudo systemctl restart jenkins.'
    },
    {
      symptome: 'Address already in use : 8080 (Jenkins refuse de démarrer)',
      cause: 'Un autre serveur (ex: cette application bootcamp) occupe déjà le port 8080.',
      action: 'Configurez JENKINS_PORT=8090 via sudo systemctl edit jenkins puis sudo systemctl restart jenkins.'
    },
    {
      symptome: 'python3-venv missing / ensurepip is not available',
      cause: 'Le paquet Ubuntu python3-venv n’est pas installé sur l’Agent Linux.',
      action: 'Installez-le sur la VM : sudo apt install -y python3-venv python3-pip.'
    },
    {
      symptome: 'stderr: Host key verification failed (git clone SSH)',
      cause: 'L’utilisateur jenkins ne connaît pas encore l’empreinte SSH de github.com dans son ~/.ssh/known_hosts.',
      action: 'Exécutez : sudo -u jenkins ssh-keyscan github.com >> /var/lib/jenkins/.ssh/known_hosts (ou utilisez HTTPS + Token PAT).'
    }
  ]
};

export const LINUX_COMPANION_FR = {
  intro:
    "Pour être à l'aise sur une VM Ubuntu en entreprise, voici la boîte à outils système, permissions octales, réseau, SSH et Docker Compose qui accompagne les 5 jours du bootcamp.",
  linuxConcepts: [
    {
      subtitle: 'Comprendre les permissions Linux en 30 secondes (La règle 4 / 2 / 1)',
      text: "Chaque fichier Linux possède 3 groupes de droits : Propriétaire (User), Groupe (Group) et Autres (Others). Chaque chiffre octal est simplement la somme de : 4 = Lire (r), 2 = Écrire (w), 1 = Exécuter (x). Exemple : 6 = 4+2 (rw-), 7 = 4+2+1 (rwx). Donc chmod 600 .env = rw------- (seul le propriétaire lit/écrit, obligatoire pour les secrets et clés SSH), chmod 644 = rw-r--r-- (fichiers texte normaux), chmod 755 = rwxr-xr-x (scripts exécutables)."
    },
    {
      subtitle: 'systemd & Ports TCP (127.0.0.1 vs 0.0.0.0)',
      text: "Sur Ubuntu, systemd (PID 1) démarre et surveille les services système (nginx, docker, ssh). Utilisez toujours « systemctl reload » (rechargement sans coupure) plutôt que « restart » en production. Côté réseau, écouter sur 127.0.0.1 signifie « accessible uniquement depuis cette VM » (idéal pour vos conteneurs Tornado derrière Nginx), tandis que 0.0.0.0 signifie « accessible sur toutes les interfaces réseau »."
    }
  ],
  sections: [
    {
      title: '1. Permissions Linux & Propriétaires (chmod / chown)',
      rows: [
        { cmd: 'chmod 600 .env', desc: 'Lecture/écriture UNIQUEMENT pour le propriétaire (obligatoire pour clés SSH ~/.ssh/id_ed25519 et fichiers .env).' },
        { cmd: 'chmod 644 fichier.txt', desc: 'Propriétaire en lecture/écriture, autres utilisateurs en lecture seule.' },
        { cmd: 'chmod 755 script.sh', desc: 'Script exécutable (équivalent courant de chmod +x).' },
        { cmd: 'sudo chown -R $USER:$USER dossier/', desc: 'Rendre la propriété d’un dossier entier à votre utilisateur.' }
      ]
    },
    {
      title: '2. Diagnostic Processus, Ports, Disque & Services systemd',
      rows: [
        { cmd: 'sudo ss -tulpn', desc: 'Affiche TOUS les ports TCP/UDP ouverts et quel programme écoute dessus (indispensable quand un port est déjà pris !).' },
        { cmd: 'ps aux | grep python', desc: 'Lister les processus Python/Tornado en cours d’exécution et leur PID.' },
        { cmd: 'df -h && free -h', desc: 'Vérifier l’espace disque disponible (df) et la mémoire RAM libre (free).' },
        { cmd: 'sudo systemctl status nginx', desc: 'Vérifier l’état d’un service Linux (ou start / stop / restart / reload / enable).' },
        { cmd: 'sudo journalctl -u nginx -n 50 --no-pager', desc: 'Lire les 50 dernières lignes de journaux système d’un service.' }
      ]
    },
    {
      title: '3. Réseau, Pare-feu UFW & Transferts SSH',
      rows: [
        { cmd: 'ip -brief address', desc: 'Afficher rapidement l’adresse IP de votre VM Ubuntu (ex: pour y accéder depuis Windows).' },
        { cmd: 'curl -iv http://127.0.0.1/healthz', desc: 'Inspecter les en-têtes HTTP complets, le code de statut et les redirections.' },
        { cmd: 'sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw enable', desc: 'Activer le pare-feu Ubuntu en n’autorisant que SSH (22) et HTTP (80).' },
        { cmd: 'scp dist/app.tar.gz user@IP_VM:/tmp/', desc: 'Copier un fichier de manière chiffrée vers un serveur distant via SSH.' }
      ]
    }
  ],
  dockerComposeExample: `# docker-compose.yml — Lancer Tornado + Nginx ensemble en une commande (docker compose up -d)
services:
  tornado-api:
    build: .
    image: pulse-order-tornado:1.0.0
    restart: unless-stopped
    environment:
      - APP_VERSION=1.0.0
      - CACHE_READY=true
    ports:
      - "127.0.0.1:8888:8888"

  reverse-proxy:
    image: nginx:1.27-alpine
    restart: unless-stopped
    depends_on:
      - tornado-api
    ports:
      - "8085:80"`,
  misconceptionsTable: [
    {
      croyance: '« kill -9 <PID> est la commande normale pour arrêter proprement un service Linux bloqué »',
      realite: 'kill -9 envoie SIGKILL : le noyau détruit instantanément le processus SANS lui laisser fermer ses transactions SQL, vider ses buffers disque ni supprimer ses fichiers verrous (.lock) !',
      reflexe: 'Toujours envoyer SIGTERM d’abord (systemctl stop ou kill -15 <PID>) pour un arrêt gracieux ; réserver kill -9 au dernier recours absolu.'
    },
    {
      croyance: '« J’ai fait rm /var/log/gros-fichier.log (20 Go), donc mon disque plein est immédiatement libéré »',
      realite: 'Sous Linux (ext4), tant qu’un processus actif (Nginx, Python, Docker) garde ce fichier ouvert en écriture, l’espace disque (df -h) reste occupé à 100 % malgré la disparition du nom de fichier (ls) !',
      reflexe: 'Vider à chaud avec truncate -s 0 fichier.log (ou recharger le démon : systemctl reload), et repérer les fichiers fantômes via sudo lsof +L1.'
    },
    {
      croyance: '« Dans docker-compose.yml, depends_on: [postgres] attend que PostgreSQL soit prêt à recevoir du SQL »',
      realite: 'Par défaut, depends_on attend seulement que le conteneur ait DÉMARRÉ (0,2s), alors que PostgreSQL met encore 3 à 8 secondes à initialiser son moteur SQL : votre API Python plante au démarrage !',
      reflexe: 'Utiliser depends_on avec condition: service_healthy (couplé à un healthcheck: pg_isready) + reconnexion avec backoff dans l’application.'
    },
    {
      croyance: '« Lancer docker compose down efface définitivement les volumes nommés de ma base de données »',
      realite: 'docker compose down supprime les conteneurs et le réseau virtuel, mais PRÉSERVE volontairement les volumes nommés pour éviter la perte accidentelle de données (seul down -v les détruit).',
      reflexe: 'Ne jamais taper docker compose down -v en production ou pré-production sans une sauvegarde vérifiée.'
    },
    {
      croyance: '« Écouter sur 127.0.0.1 et sur 0.0.0.0 veulent tous deux dire "écouter sur cette machine" »',
      realite: '127.0.0.1 (loopback) n’accepte QUE les connexions nées à l’intérieur même de la machine ; 0.0.0.0 écoute sur TOUTES les cartes réseau (Ethernet, Wi-Fi, pont Docker) et expose le port au réseau local.',
      reflexe: 'Vérifier systématiquement la colonne Local Address de ss -tulpn : les services internes doivent afficher 127.0.0.1:PORT.'
    }
  ]
};

export const DEVOPS_GLOSSARY_FR = [
  {"term":"12-Factor App","category":"Infra & Cloud","days":["day-05"],"analogie":"Les 12 commandements d’une app prête pour la prod","def":"Ensemble des 12 principes d’architecture rendant une application moderne portable, sans état local (stateless), configurée par variables d’environnement et prête pour la production."},
  {"term":"Adresse IP & Port Réseau","category":"Fondations IT","days":["day-01","day-03","day-05"],"analogie":"Adresse d’immeuble + numéro d’appartement","def":"L’adresse IP désigne une machine sur le réseau (ex : 192.168.1.40) ; le Port (0 à 65535) désigne le logiciel précis qui écoute dessus (80 = HTTP, 443 = HTTPS, 3000 = Gitea, 8090 = Jenkins)."},
  {"term":"Air-Gapped (Réseau Isolé)","category":"Sécurité & DevSecOps","days":["day-02","day-03"],"analogie":"Salle blanche coupée d’Internet","def":"Environnement physique ou logique totalement coupé d’Internet public (banque, défense, industrie), imposant des dépôts miroirs internes (Nexus, Harbor, base CVE Trivy locale)."},
  {"term":"Alembic / Flyway (Migrations SQL Versionnées)","category":"Infra & Cloud","days":["day-04","day-05"],"analogie":"Journal comptable numéroté des évolutions de base de données","def":"Outils de gestion de schéma SQL as Code (Alembic en Python, Flyway en Java/SQL) versionnant chaque évolution sous forme de script numéroté dans Git et enregistrant dans une table technique (alembic_version) quelles migrations ont déjà été appliquées."},
  {"term":"API (Application Programming Interface)","category":"Réseau & Prod","days":["day-02","day-05"],"analogie":"Menu contractuel entre deux logiciels","def":"Contrat d’interface standardisé permettant à deux logiciels de communiquer (ex : requêtes HTTP JSON sur /api/quote)."},
  {"term":"APM (Application Performance Monitoring)","category":"Culture & SRE","days":["day-05"],"analogie":"Stéthoscope applicatif","def":"Surveillance fine des performances d’une application en production (temps de réponse par route, requêtes lentes, taux d’erreur)."},
  {"term":"Artefact","category":"CI & Tests","days":["day-03"],"analogie":"Boîte scellée sortie d’usine","def":"Paquet immuable et versionné produit par le build (.tar.gz, roue Python .whl ou image Docker), prêt à être déployé sans reconstruction."},
  {"term":"Assertion (assert)","category":"CI & Tests","days":["day-02"],"analogie":"La vérification du résultat attendu","def":"Instruction dans un test qui compare la valeur réelle calculée par votre code à la valeur attendue (ex : assert total == 129.6). Si l’égalité est fausse, le test passe immédiatement au ROUGE."},
  {"term":"AST (Abstract Syntax Tree)","category":"CI & Tests","days":["day-02"],"analogie":"Radiographie grammaticale du code","def":"Représentation en arbre de votre code source utilisée par les linters (Ruff, Bandit) pour détecter bugs et failles sans exécuter le programme."},
  {"term":"Backfill (Rattrapage de Données par Lots)","category":"Réseau & Prod","days":["day-05"],"analogie":"Transvaser les anciennes archives par petites caisses sans bloquer le guichet","def":"Script idempotent qui convertit ou peuple progressivement les lignes historiques d’une table SQL par petits lots atomiques (ex : 1 000 lignes par transaction avec pause) afin de ne jamais verrouiller la table de production."},
  {"term":"Backoff Exponentiel & Jitter","category":"Réseau & Prod","days":["day-04","day-05"],"analogie":"Espacer ses rappels avec un léger décalage aléatoire","def":"Stratégie de nouvelle tentative doublant le délai d’attente à chaque échec (1s, 2s, 4s, 8s) en y ajoutant une variation aléatoire (Jitter) pour éviter qu’une flotte de clients ne sature simultanément un service fragile (Retry Storm)."},
  {"term":"Bandit (Scanner SAST Python)","category":"Sécurité & DevSecOps","days":["day-02","day-04"],"analogie":"Inspecteur sécurité qui radiographie votre code Python avant exécution","def":"Outil open-source d’analyse statique de sécurité (SAST, maintenu par la PyCQA) dédié à Python. Sans jamais exécuter votre programme, Bandit parcourt l’AST de votre code (bandit -r src/ -ll) pour bloquer les failles classiques (règles B1xx à B7xx : mot de passe en dur B105, eval() B307, injection SQL B608, subprocess shell=True B602, MD5 faible) en classant chaque alerte par Sévérité et Confiance. Contrairement à Ruff (qualité/syntaxe) et pip-audit (CVE des paquets tiers), Bandit audite uniquement la sécurité de VOTRE code."},
  {"term":"BDD (Behavior-Driven Development)","category":"CI & Tests","days":["day-02"],"analogie":"Scénario métier en langage naturel","def":"Méthode de conception décrivant les comportements attendus d’un logiciel sous forme de scénarios lisibles par tous (Étant donné / Quand / Alors)."},
  {"term":"Blue / Green & Warm Standby","category":"Réseau & Prod","days":["day-05"],"analogie":"2 pistes parallèles avec retour instantané","def":"Stratégie de déploiement avec deux environnements parallèles permettant une bascule instantanée et un rollback en < 1 seconde grâce à l’ancien slot gardé chaud en veille."},
  {"term":"Burn Rate (Vitesse de Consommation SLO)","category":"Culture & SRE","days":["day-05"],"analogie":"Vitesse à laquelle votre quota de panne fond","def":"Indicateur SRE mesurant à quelle vitesse le Budget d’Erreur est consommé par rapport au rythme soutenable sur 30 jours (un Burn Rate élevé épuise le budget mensuel en quelques heures et déclenche une alerte critique)."},
  {"term":"CaC (Configuration as Code)","category":"Infra & Cloud","days":["day-04","day-05"],"analogie":"Réglages OS reproductibles par code","def":"Gestion automatisée et versionnée dans Git de la configuration interne des systèmes et logiciels (ex : playbooks Ansible)."},
  {"term":"CALMS","category":"Culture & SRE","days":["day-04"],"analogie":"Les 5 piliers humains et techniques DevOps","def":"Culture, Automation (Automatisation), Lean, Measurement (Mesure) et Sharing (Partage) : cadre de référence d’une organisation DevOps mature."},
  {"term":"Canary Release","category":"Réseau & Prod","days":["day-05"],"analogie":"Tester l’eau avec 5 % du trafic","def":"Envoi progressif d’une petite fraction du trafic réel (Canary Deployment : ex. 1 % puis 5 % puis 25 %) sur la nouvelle version pour valider sa stabilité et ses SLO avant généralisation."},
  {"term":"CD (Continuous Delivery / Deployment)","category":"CI & Tests","days":["day-05"],"analogie":"Prêt au clic vs livraison 100 % auto","def":"Livraison Continue (prêt à déployer au clic à tout moment) ou Déploiement Continu (chaque changement validé par la CI part automatiquement en production)."},
  {"term":"CDN (Content Delivery Network)","category":"Réseau & Prod","days":["day-05"],"analogie":"Entrepôts caches près de chaque ville","def":"Réseau mondial de serveurs caches rapprochant les contenus statiques des utilisateurs finaux pour réduire la latence et absorber la charge."},
  {"term":"cgroups (Control Groups)","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Compteur électrique CPU / RAM","def":"Mécanisme du noyau Linux utilisé par Docker et Kubernetes pour plafonner strictement le CPU et la mémoire RAM qu’un conteneur a le droit de consommer."},
  {"term":"Chaos Engineering","category":"Culture & SRE","days":["day-05"],"analogie":"Exercice incendie contrôlé en conditions réelles","def":"Discipline consistant à injecter volontairement des pannes maîtrisées (latence réseau, arrêt d’un Pod, perte d’un nœud) lors de Game Days pour vérifier scientifiquement que l’auto-guérison et les alertes fonctionnent avant un vrai sinistre."},
  {"term":"CI (Continuous Integration)","category":"CI & Tests","days":["day-02"],"analogie":"Banc d’essai automatique à chaque commit","def":"Intégration Continue : pratique consistant à fusionner fréquemment le code en lançant automatiquement lint, sécurité et tests dans un environnement vierge."},
  {"term":"Circuit Breaker (Disjoncteur)","category":"Réseau & Prod","days":["day-05"],"analogie":"Disjoncteur électrique coupant un circuit en court-circuit","def":"Patron de résilience qui ouvre le circuit et échoue immédiatement (Fail-Fast ou réponse dégradée) dès qu’une dépendance aval dépasse un seuil d’erreurs ou de timeouts, évitant l’épuisement en cascade du serveur appelant."},
  {"term":"Clé Publique vs Clé Privée (Asymétrique)","category":"Fondations IT","days":["day-01","day-05"],"analogie":"Cadenas ouvert distribué + clé secrète unique","def":"Vous partagez librement votre clé publique (id_ed25519.pub ou certificat TLS) avec les serveurs, tandis que votre clé privée reste secrète sur votre machine (chmod 600). Base absolue de SSH et HTTPS."},
  {"term":"CNCF (Cloud Native Computing Foundation)","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Organisme gardien des standards modernes","def":"Fondation open-source fédérant les grands standards Cloud-Native modernes : Kubernetes, Prometheus, ArgoCD, Harbor, OpenTelemetry."},
  {"term":"Configuration Drift (Dérive)","category":"Infra & Cloud","days":["day-05"],"analogie":"Serveurs « flocons de neige » uniques","def":"Dérive de configuration (Drift) : divergence progressive entre l’état réel des serveurs et la vérité déclarée dans Git, causée par des modifications manuelles non tracées en SSH (« serveurs flocons de neige »)."},
  {"term":"Conteneur (Docker / OCI)","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Appartement isolé dans un même immeuble","def":"Processus Linux isolé (Namespaces + cgroups) embarquant l’application et son runtime exact tout en partageant le noyau de l’hôte."},
  {"term":"Contract Testing (Tests de Contrat API)","category":"CI & Tests","days":["day-02"],"analogie":"Gabarit officiel garantissant que prise et fiche s’emboîtent","def":"Vérification automatisée en CI qu’un producteur d’API (ex : PulseOrder) et ses consommateurs respectent strictement le même schéma JSON / OpenAPI (types, champs requis, codes HTTP), empêchant les ruptures silencieuses masquées par les Mocks."},
  {"term":"Correlation ID (X-Request-ID)","category":"Culture & SRE","days":["day-04","day-05"],"analogie":"Numéro de suivi unique traversant tous les entrepôts","def":"Identifiant unique (UUID) généré dès l’entrée d’une requête HTTP (Nginx) et propagé dans les en-têtes et journaux JSON des services aval, permettant de reconstituer instantanément la trace complète d’une erreur client."},
  {"term":"Cosign (Signature Cryptographique OCI)","category":"Sécurité & DevSecOps","days":["day-03","day-04"],"analogie":"Cachet cryptographique infalsifiable sur le digest d’une image","def":"Outil standard CNCF / Sigstore permettant de signer cryptographiquement le digest SHA-256 d’une image de conteneur en sortie de CI (cosign sign) et d’en vérifier l’authenticité avant déploiement (cosign verify), même en réseau hors-ligne."},
  {"term":"Couverture de Code (Coverage)","category":"CI & Tests","days":["day-02"],"analogie":"Le surligneur des lignes réellement testées","def":"Pourcentage des lignes et embranchements logiques (if / else) de votre code source effectivement parcourus pendant l’exécution des tests (notre seuil CI exige >= 80 %)."},
  {"term":"CRD (Custom Resource Definition)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Extension métier dans Kubernetes","def":"Extension permettant d’ajouter de nouveaux types d’objets métier dans Kubernetes (utilisée par ArgoCD, Prometheus Operator, etc.)."},
  {"term":"CREATE INDEX CONCURRENTLY (Indexation SQL Sans Verrou)","category":"Réseau & Prod","days":["day-05"],"analogie":"Construire le sommaire d’un registre pendant que les guichetiers continuent d’y écrire","def":"Commande PostgreSQL construisant un nouvel index en arrière-plan sans bloquer les lectures ni les écritures concurrentes (contrairement à un CREATE INDEX standard qui fige les INSERT/UPDATE sur une table volumineuse)."},
  {"term":"CVE / CVSS","category":"Sécurité & DevSecOps","days":["day-02","day-03"],"analogie":"Numéro de faille + note de gravité 0 à 10","def":"Identifiant mondial officiel d’une faille de sécurité publique (Common Vulnerabilities and Exposures) accompagné d’une note de gravité de 0 à 10 (CVSS)."},
  {"term":"DAG (Directed Acyclic Graph)","category":"CI & Tests","days":["day-04"],"analogie":"Plan de chantier sans boucle infinie","def":"Graphe d’étapes ordonnées avec dépendances (needs:) garantissant l’ordre d’exécution d’un pipeline sans aucune boucle."},
  {"term":"DAST (Dynamic Application Security Testing)","category":"Sécurité & DevSecOps","days":["day-02"],"analogie":"Tester les serrures en conditions réelles","def":"Audit sécurité boîte noire testant l’application en train de tourner (requêtes HTTP réelles) pour débusquer failles d’authentification ou injections."},
  {"term":"Dependency Confusion & Typosquatting","category":"Sécurité & DevSecOps","days":["day-02","day-03"],"analogie":"Faux paquet piégé au nom quasi identique sur un dépôt public","def":"Attaques Supply-Chain où un attaquant publie sur PyPI ou npm un paquet malveillant imitant une faute de frappe (typosquatting) ou portant le nom d’une bibliothèque interne avec un numéro de version supérieur (dependency confusion)."},
  {"term":"Dette Technique","category":"CI & Tests","days":["day-02"],"analogie":"Intérêts cachés sur des raccourcis de code","def":"Coût de maintenance accumulé lorsqu’on choisit des solutions rapides non testées ou dupliquées, mesuré en jours-homme par SonarQube."},
  {"term":"DevSecOps","category":"Sécurité & DevSecOps","days":["day-02","day-04"],"analogie":"Sécurité intégrée dès la chaîne de montage","def":"Intégration native et automatisée de la sécurité à chaque étape du cycle DevOps (du premier commit jusqu’à la surveillance en production)."},
  {"term":"Distroless (Image Minimale Sans Shell)","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Fourgon blindé sans poignée ni boîte à outils pour un intrus","def":"Image de conteneur ultra-minimale ne contenant que l’exécutable et ses bibliothèques vitales — sans shell (/bin/sh), sans gestionnaire de paquets (apt/apk) ni utilitaires système — réduisant drastiquement les CVE et l’impact d’une intrusion."},
  {"term":"DNS (Domain Name System)","category":"Réseau & Prod","days":["day-05"],"analogie":"Annuaire téléphonique mondial","def":"Annuaire distribué traduisant un nom de domaine lisible par l’humain (ex : api.banque.fr) en adresse IP réseau."},
  {"term":"Dockerfile & Image en Couches","category":"Conteneurs & K8s","days":["day-03"],"analogie":"La recette écrite & les calques figés en cache","def":"Le Dockerfile est la recette texte versionnée dans Git (FROM, COPY, RUN, USER, CMD) ; l’Image Docker est le paquet immuable en couches lecture seule généré à partir de cette recette."},
  {"term":"DORA Metrics","category":"Culture & SRE","days":["day-04"],"analogie":"Tableau de bord scientifique DevOps","def":"Les 4 métriques scientifiques de performance DevOps : fréquence de déploiement, délai commit-to-prod (Lead Time), taux d’échec des changements (Change Failure Rate) et temps moyen de restauration (MTTR)."},
  {"term":"DRP / PRA (Plan de Reprise d’Activité)","category":"Culture & SRE","days":["day-05"],"analogie":"Plan de secours testé sur site miroir","def":"Disaster Recovery Plan : procédures techniques testées permettant de redémarrer le système sur un site de secours après un sinistre majeur."},
  {"term":"Dual-Write (Double Écriture Transitoire)","category":"Réseau & Prod","days":["day-05"],"analogie":"Écrire chaque opération sur l’ancien et le nouveau registre pendant la transition","def":"Phase clé d’une migration sans coupure où l’application écrit simultanément dans l’ancienne et la nouvelle colonne SQL, garantissant qu’un rollback instantané vers la version N-1 ne perd aucune transaction."},
  {"term":"DVCS (Distributed Version Control System)","category":"Git & Code","days":["day-01"],"analogie":"Historique intégral chez chaque développeur","def":"Système de contrôle de version distribué (comme Git) où chaque poste possède une copie intégrale de tout l’historique, fonctionnant hors-ligne."},
  {"term":"E2E (End-to-End Testing)","category":"CI & Tests","days":["day-02"],"analogie":"Essai routier complet de la voiture","def":"Tests de bout en bout validant un parcours utilisateur complet à travers toute la chaîne (interface, API, base de données)."},
  {"term":"Ephemeral Container (kubectl debug)","category":"Conteneurs & K8s","days":["day-03","day-05"],"analogie":"Valise de diagnostic branchée temporairement sur un moteur scellé","def":"Conteneur de débogage temporaire attaché à chaud par Kubernetes (kubectl debug -it) aux namespaces d’un Pod Distroless actif, permettant d’inspecter un incident sans jamais embarquer de shell dans l’image de production."},
  {"term":"Error Budget (Budget d’Erreur)","category":"Culture & SRE","days":["day-05"],"analogie":"Quota de panne tolérée avant gel","def":"Marge d’indisponibilité tolérée découlant du SLO (ex : 0,1 % = 43 min/mois pour un SLO à 99,9 %). Une fois épuisé, l’équipe gèle les nouveautés pour stabiliser."},
  {"term":"Expand & Contract (Migration SQL Zero-Downtime)","category":"Réseau & Prod","days":["day-05"],"analogie":"Construire le nouveau pont à côté de l’ancien avant toute démolition","def":"Protocole de migration SQL rétro-compatible en 4 temps (1. Expand : ajout nullable ; 2. Dual-Write + Backfill ; 3. Bascule lecture v2 ; 4. Contract : suppression différée après fenêtre de rollback) indispensable en Blue/Green et Canary."},
  {"term":"FaaS / Serverless","category":"Infra & Cloud","days":["day-03"],"analogie":"Taxi à la course sans posséder la voiture","def":"Function as a Service : exécution de fonctions à la demande facturées à la durée réelle sans administrer de serveur sous-jacent."},
  {"term":"Fail-Fast","category":"CI & Tests","days":["day-02"],"analogie":"Arrêt d’urgence sur une chaîne d’usine","def":"Arrêter immédiatement un pipeline dès la première erreur (code de sortie != 0) pour alerter vite et économiser des ressources."},
  {"term":"Feature Flag (Feature Toggle)","category":"Git & Code","days":["day-01","day-05"],"analogie":"Interrupteur permettant d’installer une lampe sans encore l’allumer","def":"Condition dynamique dans le code permettant de fusionner sur main et déployer en production une fonctionnalité inachevée en la gardant inactive, découplant ainsi le déploiement technique de la mise en service métier (Release)."},
  {"term":"FinOps (Financial Operations)","category":"Culture & SRE","days":["day-05"],"analogie":"Contrôle budgétaire de l’infrastructure","def":"Pratique collaborant entre ingénierie et finance pour rendre visibles, maîtriser et optimiser les coûts d’infrastructure."},
  {"term":"Fixture (@pytest.fixture)","category":"CI & Tests","days":["day-02"],"analogie":"Le plateau d’ingrédients neuf avant chaque recette","def":"Fonction réutilisable qui prépare un jeu de données propre (ex : un panier client) avant chaque test afin qu’aucun test ne pollue le suivant."},
  {"term":"gh (GitHub CLI) vs git (et glab / tea)","category":"Git & Code","days":["day-01","day-04"],"analogie":"Le moteur universel (git) vs la télécommande propre à une marque de téléviseur (gh)","def":"git est l’outil universel de contrôle de version (commits, branches, push/pull, 100 % hors-ligne et compatible toutes forges). gh (GitHub CLI) est un binaire séparé (paquet gh) qui appelle l’API web spécifique de GitHub (Pull Requests, Issues, GitHub Actions) depuis le terminal — ses équivalents sont glab pour GitLab et tea pour Gitea (à ne pas confondre avec hg = Mercurial)."},
  {"term":"Git LFS (Large File Storage)","category":"Git & Code","days":["day-01"],"analogie":"Ticket de vestiaire de 130 octets","def":"Extension Git qui stocke un minuscule pointeur de 130 octets dans .git/ et déporte les gros fichiers binaires (.zip, .onnx, .mp4) sur un stockage externe."},
  {"term":"GitFlow","category":"Git & Code","days":["day-01"],"analogie":"Autoroute multi-voies stricte pour versions planifiées","def":"Modèle historique de branches longues séparant develop, feature/*, release/*, hotfix/* et main. Adapté aux progiciels livrés par versions trimestrielles, mais source de lourdeur et de conflits (Merge Hell) en déploiement continu."},
  {"term":"GitHub Flow","category":"Git & Code","days":["day-01","day-02"],"analogie":"Une seule branche main sacrée + petites branches courtes","def":"Flux Git léger centré sur une unique branche main toujours déployable : toute évolution naît dans une branche courte (< 24-48h), passe la CI automatisée et une Pull Request relue, puis est fusionnée et déployée aussitôt."},
  {"term":"GitOps","category":"Infra & Cloud","days":["day-05"],"analogie":"Git pilote automatiquement la production","def":"Modèle opérationnel où Git est l’unique source de vérité de l’infrastructure : un agent (ex : ArgoCD) réconcilie automatiquement la production avec Git."},
  {"term":"Golden Signals (Les 4 Signaux d’Or SRE)","category":"Culture & SRE","days":["day-05"],"analogie":"Les 4 constantes vitales sur le moniteur cardiaque de la prod","def":"Les quatre métriques fondamentales définies par le SRE pour superviser tout service en production : Latence (temps de réponse p95/p99), Trafic (requêtes/seconde), Erreurs (taux d’échec HTTP 5xx) et Saturation (remplissage CPU, RAM, connexions)."},
  {"term":"HCL (HashiCorp Configuration Language)","category":"Infra & Cloud","days":["day-04"],"analogie":"Langage déclaratif décrivant le plan cible de l’infrastructure","def":"Langage déclaratif lisible par l’humain et analysable par machine (.tf) utilisé par OpenTofu, Terraform et HashiCorp Vault pour décrire des ressources, variables, politiques d’accès et dépendances."},
  {"term":"HEAD & Detached HEAD","category":"Git & Code","days":["day-01"],"analogie":"Le marque-page « Vous êtes ici »","def":"Pointeur indiquant la version ouverte sur votre établi. Normalement posé sur une branche (main) ; posé directement sur un ancien SHA ou tag, on parle de HEAD détaché."},
  {"term":"HPA (Horizontal Pod Autoscaler)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Ouverture automatique de nouvelles caisses","def":"Mécanisme Kubernetes qui multiplie ou réduit automatiquement le nombre de Pods d’un service selon la charge CPU, mémoire ou requêtes."},
  {"term":"HTTP (GET / POST) & Codes Statut","category":"Fondations IT","days":["day-01","day-02","day-05"],"analogie":"Langage du Web & météo numérique","def":"GET lit une ressource, POST envoie des données. Codes : 200 = OK ; 400 = requête invalide ; 401/403 = non authentifié / interdit ; 404 = introuvable ; 500 = bug serveur ; 502/503 = passerelle / service indisponible."},
  {"term":"IaaS / PaaS / SaaS","category":"Infra & Cloud","days":["day-03"],"analogie":"Louer une cuisine vs un restaurant","def":"Les 3 niveaux de service Cloud : Infrastructure (VMs et réseau nus), Platform (runtime géré sans OS à administrer) et Software (logiciel clé en main)."},
  {"term":"IaC (Infrastructure as Code)","category":"Infra & Cloud","days":["day-04"],"analogie":"Plan d’architecte exécutable des serveurs","def":"Provisionnement déclaratif des serveurs, réseaux, pare-feux et bases de données via des fichiers versionnés dans Git (ex : Terraform / OpenTofu)."},
  {"term":"IAM (Identity & Access Management)","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Annuaire central des identités et accès","def":"Système centralisant la gestion des identités humaines ou machines et leurs autorisations d’accès aux ressources."},
  {"term":"Idempotence","category":"Infra & Cloud","days":["day-05"],"analogie":"Appuyer 10 fois sur le bouton d’ascenseur","def":"Propriété d’une opération (ex : Ansible, kubectl apply) pouvant être exécutée 1 fois ou 10 fois en produisant exactement le même état final sans effet secondaire."},
  {"term":"Immutable Infrastructure","category":"Infra & Cloud","days":["day-03"],"analogie":"Remplacer l’ampoule plutôt que la réparer","def":"Principe consistant à ne jamais modifier un serveur en place : à chaque mise à jour, on déploie une nouvelle image propre et on détruit l’ancienne."},
  {"term":"Ingress (Kubernetes)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Aiguilleur HTTPS à l’entrée du cluster","def":"Objet Kubernetes définissant les règles de routage HTTP/HTTPS (noms de domaine, chemins, certificats TLS) vers les services internes du cluster."},
  {"term":"Internal Developer Platform (IDP)","category":"Infra & Cloud","days":["day-04","day-05"],"analogie":"Guichet libre-service fournissant des rails homologués (Golden Paths)","def":"Plateforme interne conçue par l’équipe Platform Engineering offrant aux développeurs des gabarits standardisés (dépôt Git, pipeline CI/CD, secrets Vault, monitoring Prometheus) en libre-service, alliant autonomie et conformité sécurité."},
  {"term":"JSON vs YAML","category":"Fondations IT","days":["day-01","day-02","day-04"],"analogie":"Format machines strict vs fiche structurée par espaces","def":"JSON ({ \"cle\": \"valeur\" }) est le format universel des API web. YAML utilise strictement l’indentation par espaces (jamais de tabulation) pour les pipelines CI/CD, Ansible et Kubernetes."},
  {"term":"JWT (JSON Web Token)","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Visa cryptographique signé auto-porteur","def":"Jeton compact signé cryptographiquement transportant des informations d’identité et de droits entre un client et une API sans session serveur."},
  {"term":"K8s (Kubernetes)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Chef d’orchestre de conteneurs","def":"Orchestrateur open-source de référence (8 lettres entre K et s) automatisant le déploiement, la montée en charge et l’auto-réparation des conteneurs."},
  {"term":"LB (Load Balancer)","category":"Réseau & Prod","days":["day-05"],"analogie":"Aiguilleur vers les guichets ouverts","def":"Répartiteur de charge distribuant les requêtes entrantes entre plusieurs instances saines et écartant automatiquement celles en panne."},
  {"term":"LF vs CRLF","category":"Git & Code","days":["day-01"],"analogie":"Saut de ligne Linux vs Windows","def":"Line Feed (\\n sur Linux/macOS) vs Carriage Return + Line Feed (\\r\\n sur Windows). Normalisés dans toute l’équipe via .gitattributes pour éviter les plantages Bash."},
  {"term":"Linter & Formateur (ex : Ruff)","category":"CI & Tests","days":["day-02"],"analogie":"Correcteur grammatical & mise en page auto","def":"Le Linter relit le code sans le lancer pour détecter fautes de syntaxe, imports morts ou variables inconnues ; le Formateur aligne automatiquement le style pour éviter les débats en revue."},
  {"term":"Liveness / Readiness Probe","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Pouls vital vs panneau « Ouvert »","def":"Sondes HTTP (/healthz) indiquant si un conteneur est vivant (Liveness -> redémarrer sinon) et prêt à recevoir du trafic client (Readiness)."},
  {"term":"localhost (127.0.0.1) vs 0.0.0.0","category":"Fondations IT","days":["day-01","day-03","day-05"],"analogie":"Parler dans son miroir vs ouvrir toutes les fenêtres","def":"127.0.0.1 (localhost) n’accepte que les connexions de la machine elle-même (100 % privé). 0.0.0.0 écoute sur toutes les interfaces réseau (indispensable à l’intérieur d’un conteneur Docker)."},
  {"term":"Matrice CI (strategy.matrix)","category":"CI & Tests","days":["day-04"],"analogie":"Tester 4 combinaisons en parallèle","def":"Mécanisme d’un pipeline permettant d’exécuter automatiquement un même job de test sur plusieurs versions (ex : Python 3.11 et 3.12) sans dupliquer le code du pipeline."},
  {"term":"Mock (Doublure / Bouchon)","category":"CI & Tests","days":["day-02"],"analogie":"Un cascadeur remplaçant un service externe","def":"Fausse dépendance contrôlée remplaçant une API bancaire, un serveur mail ou un service externe pendant les tests pour rester rapide, déterministe et 100 % hors-ligne."},
  {"term":"MTBF (Mean Time Between Failures)","category":"Culture & SRE","days":["day-05"],"analogie":"Durée moyenne sans panne","def":"Temps moyen écoulé entre deux pannes consécutives d’un système en production (mesure la stabilité globale)."},
  {"term":"mTLS (Mutual TLS)","category":"Sécurité & DevSecOps","days":["day-05"],"analogie":"Double contrôle d’identité par certificat","def":"Chiffrement HTTPS où le serveur ET le client présentent chacun un certificat valide pour prouver mutuellement leur identité (pilier du Zero Trust)."},
  {"term":"MTTD (Mean Time To Detect)","category":"Culture & SRE","days":["day-05"],"analogie":"Temps pour voir qu’il y a une panne","def":"Temps moyen nécessaire entre l’apparition réelle d’une panne et le déclenchement de l’alerte par le système d’observabilité."},
  {"term":"MTTR (Mean Time To Recover)","category":"Culture & SRE","days":["day-05"],"analogie":"Temps pour rétablir le service","def":"Temps moyen nécessaire pour rétablir un service après un incident (un rollback Blue/Green fait chuter le MTTR à quelques secondes)."},
  {"term":"Namespace Linux","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Cloisons invisibles entre conteneurs","def":"Isolation du noyau Linux donnant à chaque conteneur sa propre vue privée des processus (PID), du réseau (NET) et des fichiers (MNT)."},
  {"term":"NetworkPolicy Kubernetes","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Pare-feu interne filtrant quel Pod a le droit de parler à quel Pod","def":"Objet déclaratif Kubernetes appliquant le modèle Zero Trust dans le cluster (où tout Pod peut parler à tout Pod par défaut) en restreignant explicitement les flux réseau entrants (Ingress) et sortants (Egress) par labels."},
  {"term":"OCI (Open Container Initiative)","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Norme ISO des conteneurs logiciels","def":"Standard industriel ouvert définissant le format des images et runtimes de conteneurs, assurant leur portabilité entre Docker, Podman et Kubernetes."},
  {"term":"OIDC (OpenID Connect)","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Badge visiteur éphémère de 5 minutes","def":"Protocole moderne d’identité permettant à un utilisateur ou un Runner CI d’obtenir un jeton temporaire signé au lieu d’utiliser un mot de passe statique."},
  {"term":"On-Premise (Sur Site)","category":"Infra & Cloud","days":["day-03"],"analogie":"Serveurs dans vos propres locaux","def":"Hébergement de l’infrastructure et des logiciels dans les propres serveurs privés de l’entreprise, offrant une souveraineté complète."},
  {"term":"OpenTofu / Terraform","category":"Infra & Cloud","days":["day-04","day-05"],"analogie":"Chef de chantier comparant le plan (.tf) au terrain réel (.tfstate)","def":"Moteur d’Infrastructure as Code (OpenTofu est le fork open-source Linux Foundation / CNCF de Terraform) calculant un plan différentiel (plan) avant de créer, modifier ou détruire de façon déterministe réseaux, VMs, conteneurs et cloud."},
  {"term":"OTel (OpenTelemetry)","category":"Culture & SRE","days":["day-05"],"analogie":"Prise universelle de télémétrie","def":"Standard open-source CNCF unifiant la collecte et l’export des 3 piliers de l’observabilité : Métriques, Logs et Traces."},
  {"term":"OverlayFS","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Calques transparents superposés","def":"Système de fichiers en couches utilisé par Docker : couches d’image en lecture seule + fine couche d’écriture éphémère par conteneur."},
  {"term":"OWASP Top 10","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Top 10 des failles web à bloquer","def":"Open Worldwide Application Security Project : organisation de référence publiant les 10 vulnérabilités web les plus critiques."},
  {"term":"PaC (Policy as Code)","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Règlement sécurité vérifié par robot","def":"Expression des règles de sécurité et conformité sous forme de code vérifié automatiquement dans les pipelines (ex : Open Policy Agent)."},
  {"term":"Packfile (.git/objects/pack)","category":"Git & Code","days":["day-01"],"analogie":"Archive compressée en deltas binaires","def":"Format compressé interne de Git créé par git gc qui stocke les versions proches en deltas binaires pour réduire drastiquement la taille de .git/."},
  {"term":"PAT (Personal Access Token)","category":"Git & Code","days":["day-01"],"analogie":"Badge HTTPS temporaire et limité","def":"Jeton d’accès personnel temporaire et restreint remplaçant le mot de passe lors des accès HTTPS à une forge Git."},
  {"term":"Permissions Linux (chmod r/w/x)","category":"Fondations IT","days":["day-01","day-03"],"analogie":"Lire, modifier ou exécuter un fichier","def":"Chaque fichier définit Propriétaire / Groupe / Autres : r (4) = lecture, w (2) = écriture, x (1) = exécution. Exemple : chmod 600 .env (privé propriétaire) ; chmod +x script.sh (exécutable)."},
  {"term":"Pets vs Cattle","category":"Infra & Cloud","days":["day-03"],"analogie":"Animal unique vs troupeau standardisé","def":"Métaphore DevOps : abandonner les serveurs artisanaux irremplaçables (Pets) au profit de serveurs standardisés et remplaçables en quelques secondes (Cattle)."},
  {"term":"Pipeline as Code","category":"CI & Tests","days":["day-04"],"analogie":"Recette CI/CD versionnée dans Git","def":"Écrire la définition complète de la chaîne CI/CD dans un fichier texte versionné dans Git (Jenkinsfile, .gitlab-ci.yml, ci.yml)."},
  {"term":"PKI (Public Key Infrastructure)","category":"Sécurité & DevSecOps","days":["day-05"],"analogie":"Préfecture interne des certificats HTTPS","def":"Infrastructure de gestion des certificats numériques (Autorité de Certification) permettant d’émettre et révoquer des certificats HTTPS internes ou publics."},
  {"term":"Pod (Kubernetes)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Cosse réseau contenant 1+ conteneur","def":"Plus petite unité déployable dans Kubernetes, encapsulant un ou plusieurs conteneurs partageant la même IP réseau locale."},
  {"term":"PodDisruptionBudget (PDB)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Garde-fou interdisant de fermer tous les guichets pendant les travaux","def":"Règle de haute disponibilité Kubernetes (minAvailable ou maxUnavailable) garantissant qu’un quota minimal de Pods reste actif lors des maintenances volontaires (drain d’un nœud, mise à jour du noyau hôte)."},
  {"term":"PR / MR (Pull / Merge Request)","category":"Git & Code","days":["day-01"],"analogie":"Sas de revue avant fusion dans main","def":"Demande formelle de fusion d’une branche de travail vers main, déclenchant la CI et la revue de code par un pair."},
  {"term":"Processus, PID & Démon (systemd)","category":"Fondations IT","days":["day-01","day-03","day-04","day-05"],"analogie":"Programme vivant + numéro d’immatriculation","def":"Un programme en cours d’exécution est un processus portant un numéro PID unique. Un démon (service géré par systemd comme Nginx ou Jenkins) tourne en arrière-plan et redémarre automatiquement."},
  {"term":"Promotion d’Artefact Immuable","category":"CI & Tests","days":["day-03","day-04"],"analogie":"Faire avancer exactement le même flacon scellé du labo à la pharmacie","def":"Discipline consistant à construire l’image OCI une seule fois en CI et à promouvoir exactement le même digest SHA-256 signé à travers Dev, Staging puis Production — en interdisant tout docker build spécifique par environnement."},
  {"term":"Provider IaC (Plugin OpenTofu / Terraform)","category":"Infra & Cloud","days":["day-04"],"analogie":"Traducteur officiel entre le fichier .tf et l’API cible (Docker, VMware, AWS, K8s)","def":"Binaire plugin téléchargé lors de tofu init (ou chargé depuis un cache local hors-ligne TF_PLUGIN_CACHE_DIR) qui traduit les blocs déclaratifs HCL en appels API réels vers la plateforme cible."},
  {"term":"PVC (Persistent Volume Claim)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Disque dur durable attaché au Pod","def":"Demande de stockage disque persistant dans Kubernetes permettant de conserver des données (base SQL, uploads) au-delà de la vie d’un Pod."},
  {"term":"Quality Gate (Portail Qualité)","category":"CI & Tests","days":["day-02"],"analogie":"Le barrage tricolore avant la fusion","def":"Ensemble des critères obligatoires (Lint + Sécurité + Tests + Couverture >= 80 %, ex : SonarQube ou ci-gate.sh) devant tous être VERTS pour débloquer la fusion sur main."},
  {"term":"RBAC (Role-Based Access Control)","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Droits attachés au métier, pas au prénom","def":"Contrôle d’accès basé sur les rôles : on accorde des permissions à un rôle métier (ex : lecteur, déployeur) plutôt qu’à des comptes isolés."},
  {"term":"RCA (Root Cause Analysis)","category":"Culture & SRE","days":["day-05"],"analogie":"Enquête aérienne sans blâme","def":"Analyse structurée de la cause racine d’un incident en production, documentée dans un Post-Mortem sans blâme pour éviter toute récidive."},
  {"term":"Remote Backend & State Locking","category":"Infra & Cloud","days":["day-04","day-05"],"analogie":"Coffre central chiffré avec jeton d’accès unique empêchant deux grues de se percuter","def":"Stockage distant chiffré de l’état IaC (S3/MinIO, PostgreSQL, Consul) couplé à un verrou distribué (State Lock) interdisant à deux ingénieurs ou deux pipelines CI d’exécuter tofu apply simultanément."},
  {"term":"REST (Representational State Transfer)","category":"Réseau & Prod","days":["day-05"],"analogie":"Standard universel des API HTTP","def":"Style d’architecture d’API web s’appuyant sur les verbes HTTP (GET, POST, PUT, DELETE), des statuts standards (200, 400, 503) et JSON."},
  {"term":"Reverse Proxy (Nginx)","category":"Réseau & Prod","days":["day-05"],"analogie":"Hôtesse d’accueil & aiguilleur HTTPS","def":"Serveur frontal recevant les requêtes HTTPS des clients, gérant TLS et les relayant vers les ports internes des applications."},
  {"term":"Rollback","category":"Réseau & Prod","days":["day-05"],"analogie":"Marche arrière d’urgence < 1s","def":"Retour immédiat à la dernière version stable connue lorsqu’un déploiement échoue ou dégrade les indicateurs clients."},
  {"term":"Rolling Update (Déploiement Progressif)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Remplacer les wagons d’un train en marche un par un","def":"Stratégie native de Kubernetes remplaçant graduellement les anciens Pods par les nouveaux (pilotée par maxSurge et maxUnavailable) en attendant que la readinessProbe de chaque nouveau Pod soit verte avant de poursuivre."},
  {"term":"RPO (Recovery Point Objective)","category":"Culture & SRE","days":["day-05"],"analogie":"Perte maximale de données tolérée","def":"Âge maximal de la dernière sauvegarde utilisable après un crash (ex : RPO = 5 min impose des sauvegardes ou réplications toutes les 5 minutes)."},
  {"term":"RTO (Recovery Time Objective)","category":"Culture & SRE","days":["day-05"],"analogie":"Durée maximale de coupure tolérée","def":"Durée maximale d’indisponibilité tolérée avant que le service ne doive impérativement être rétabli après un incident majeur."},
  {"term":"Ruff (Linter & Formateur Python en Rust)","category":"CI & Tests","days":["day-02","day-04"],"analogie":"Correcteur grammatical + metteur en page supersonique en un seul outil","def":"Linter statique et formateur Python ultra-rapide écrit en Rust (10 à 100 fois plus rapide que les outils historiques, remplaçant Flake8, isort, Black et pyupgrade en un unique binaire). Il offre deux commandes distinctes : ruff check . lit l’AST sans exécuter le code pour attraper variables inconnues (F821), imports morts (F401) et pièges Python (B006) ; ruff format --check . impose une mise en page uniforme à toute l’équipe. Il ne teste pas la logique métier (rôle de Pytest) ni les failles de sécurité (rôle de Bandit)."},
  {"term":"Runbook vs Playbook","category":"Culture & SRE","days":["day-05"],"analogie":"Fiche réflexe de dépannage précis vs plan global de gestion de crise","def":"Un Runbook est une procédure technique pas-à-pas (souvent automatisable) pour traiter une alerte précise (ex : disque saturé, rollback Nginx) ; un Playbook coordonne la réponse globale d’équipe lors d’un incident majeur."},
  {"term":"Runner / Agent CI","category":"CI & Tests","days":["day-02","day-04"],"analogie":"Un ordinateur Linux vierge prêté pour 2 minutes","def":"Machine ouvrière neutre (agent Jenkins Linux/Docker ou runner auto-hébergé) qui clone le dépôt, installe les dépendances et exécute les tests sans aucun réglage caché."},
  {"term":"SAST / SCA","category":"Sécurité & DevSecOps","days":["day-02"],"analogie":"Contrôle du code + contrôle des dépendances","def":"SAST (Bandit, SonarQube) analyse votre code source au repos contre les failles ; SCA (pip-audit, Trivy) vérifie si vos dépendances tierces ont des CVE."},
  {"term":"SBOM (Software Bill of Materials)","category":"Sécurité & DevSecOps","days":["day-03"],"analogie":"Liste des ingrédients sur un emballage","def":"Inventaire complet et normalisé (CycloneDX / SPDX) de tous les paquets et versions embarqués dans un livrable logiciel."},
  {"term":"SemVer (MAJEUR.MINEUR.PATCH)","category":"Git & Code","days":["day-01"],"analogie":"Code universel des versions (ex : 2.4.1)","def":"Semantic Versioning : PATCH (+0.0.1) = correctif compatible ; MINEUR (+0.1.0) = ajout compatible ; MAJEUR (+1.0.0) = changement cassant."},
  {"term":"SHA-256 / SHA-1","category":"Git & Code","days":["day-01","day-03"],"analogie":"Empreinte digitale à sens unique","def":"Empreinte cryptographique unique prouvant qu’un fichier, un commit ou une image n’a subi aucune altération même d’un seul octet."},
  {"term":"Shadow Traffic (Dark Launch / Traffic Mirroring)","category":"Réseau & Prod","days":["day-05"],"analogie":"Doublure testée en coulisses sur les vraies requêtes sans impacter la salle","def":"Technique consistant à dupliquer silencieusement en arrière-plan une copie du trafic réel vers une nouvelle version candidate : ses réponses sont comparées (erreurs, latence) mais ignorées côté client, offrant un test grandeur nature sans risque."},
  {"term":"Shift-Left","category":"Culture & SRE","days":["day-02"],"analogie":"Vérifier les freins dès l’usine","def":"Déplacer les contrôles qualité, tests et sécurité le plus tôt possible (« à gauche » sur la frise du projet) dès le poste du développeur."},
  {"term":"SLI / SLO / SLA","category":"Culture & SRE","days":["day-05"],"analogie":"Mesure réelle, objectif interne & contrat","def":"Indicateur mesuré réel (SLI), objectif interne de fiabilité visé (SLO, ex : 99,9 %) et engagement contractuel client (SLA)."},
  {"term":"SLSA (Supply-chain Levels for Software Artifacts)","category":"Sécurité & DevSecOps","days":["day-03","day-04"],"analogie":"Traçabilité certifiée AOC du code source jusqu’au conteneur déployé","def":"Cadre de sécurité gradué (niveaux 1 à 3+) garantissant l’intégrité de la chaîne logistique logicielle : build automatisé sur runner éphémère isolé, attestation de provenance signée et vérification cryptographique avant mise en production."},
  {"term":"Smoke Test","category":"CI & Tests","days":["day-02","day-04"],"analogie":"Coup de démarreur éclair","def":"Vérification rapide (ex : curl /healthz) juste après le démarrage d’un conteneur ou d’un déploiement pour prouver que le service répond sans erreur."},
  {"term":"SRE (Site Reliability Engineering)","category":"Culture & SRE","days":["day-05"],"analogie":"Exploitation pilotée par le code","def":"Approche d’ingénierie de la fiabilité traitant les opérations de production comme un problème logiciel (automatisation, SLO, Error Budget)."},
  {"term":"SSH (Secure Shell)","category":"Sécurité & DevSecOps","days":["day-01"],"analogie":"Tunnel chiffré par paire de clés","def":"Protocole réseau chiffré permettant l’administration distante de serveurs Linux et l’authentification Git sans mot de passe par paire de clés."},
  {"term":"SSO (Single Sign-On)","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Passeport unique multi-outils","def":"Authentification unique permettant à un ingénieur d’accéder à Gitea, Jenkins, Vault et Grafana avec une seule identité centrale sécurisée."},
  {"term":"Startup Probe (Sonde de Démarrage Lent)","category":"Conteneurs & K8s","days":["day-05"],"analogie":"Préchauffage protégé du moteur avant d’activer la surveillance cardiaque","def":"Troisième sonde Kubernetes qui suspend livenessProbe et readinessProbe tant que l’application n’a pas terminé son initialisation initiale (chargement de cache ou modèle lourd), évitant une boucle de redémarrage CrashLoopBackOff au démarrage."},
  {"term":"State File (terraform.tfstate)","category":"Sécurité & DevSecOps","days":["day-04","day-05"],"analogie":"Cadastre JSON reliant vos fichiers .tf aux identifiants réels créés (sensible !)","def":"Fichier JSON maintenu par OpenTofu/Terraform cartographiant les ressources déclarées aux IDs réels et détectant le Configuration Drift. Contient souvent des secrets en clair : ne doit jamais être commité dans Git."},
  {"term":"stdout, stderr & Exit Code ($?)","category":"Fondations IT","days":["day-01","day-02","day-04"],"analogie":"Réponse normale, canal d’erreur & feu vert/rouge","def":"Tout programme Linux émet une sortie normale (stdout), une sortie d’erreur (stderr) et un code numérique final : 0 = SUCCÈS, 1..255 = ÉCHEC (c’est ce qui pilote tous les pipelines CI/CD)."},
  {"term":"TDD (Test-Driven Development)","category":"CI & Tests","days":["day-02"],"analogie":"Écrire le contrôle avant le code","def":"Développement piloté par les tests en boucle Rouge -> Vert -> Refactor : on écrit d’abord le test qui échoue, puis le code minimal pour le faire passer."},
  {"term":"Terminal & Shell (Bash)","category":"Fondations IT","days":["day-01","day-02"],"analogie":"La ligne directe avec Linux","def":"Fenêtre texte permettant d’envoyer des commandes précises au système d’exploitation ; Bash est l’interpréteur de commandes par défaut d’Ubuntu."},
  {"term":"Test Flaky (Instable)","category":"CI & Tests","days":["day-02"],"analogie":"Une ampoule qui clignote au hasard","def":"Test non-déterministe qui réussit parfois et échoue parfois sans aucune modification du code (souvent lié à l’horloge système, à un sleep fixe, à l’aléatoire ou au réseau). À isoler et éradiquer en priorité absolue."},
  {"term":"TLS (Transport Layer Security)","category":"Réseau & Prod","days":["day-05"],"analogie":"Enveloppe HTTPS scellée","def":"Protocole cryptographique assurant le chiffrement et l’authenticité des connexions HTTPS modernes (remplaçant l’ancien SSL)."},
  {"term":"Toil (Travail Répétitif SRE)","category":"Culture & SRE","days":["day-04","day-05"],"analogie":"Corvée manuelle mécanique qui croît avec le trafic sans créer de valeur","def":"Travail d’exploitation manuel, répétitif, automatisable et sans valeur durable (déploiements SSH manuels, purges de logs à la main). Le SRE plafonne le Toil sous 50 % du temps pour consacrer le reste à l’ingénierie d’automatisation."},
  {"term":"Trophée des Tests (Testing Trophy)","category":"CI & Tests","days":["day-02"],"analogie":"Concentrer l’effort sur l’intégration réelle plutôt que sur les Mocks","def":"Modèle moderne complétant la Pyramide des Tests pour les services web : socle d’analyse statique (Ruff), tests unitaires sur les calculs purs, large cœur de tests d’intégration HTTP/contrats réels, et sommet ciblé de tests E2E."},
  {"term":"Trunk-Based Development","category":"Git & Code","days":["day-01","day-02"],"analogie":"Petites fusions quotidiennes sur main","def":"Pratique consistant à fusionner de petites Pull Requests fréquentes sur la branche principale main chaque jour plutôt que de laisser diverger des branches longues."},
  {"term":"UAT (User Acceptance Testing)","category":"CI & Tests","days":["day-02"],"analogie":"Validation finale par le client métier","def":"Phase de recette métier où les utilisateurs finaux valident que la fonctionnalité répond bien au besoin exprimé avant la mise en ligne."},
  {"term":"Utilisateur standard vs root & sudo","category":"Fondations IT","days":["day-01","day-03"],"analogie":"Locataire vs passe-partout du gardien","def":"Un compte utilisateur normal ne peut pas casser le système. root est le super-administrateur absolu ; sudo prête temporairement ses privilèges pour une commande précise."},
  {"term":"Variable d’Environnement & PATH","category":"Fondations IT","days":["day-01","day-02","day-03","day-04"],"analogie":"Post-it de configuration en mémoire","def":"Paire CLE=VALEUR lue par les programmes au démarrage (ex : PORT=8888, VAULT_ADDR=...). PATH liste les dossiers (/usr/bin, .venv/bin) où Linux cherche vos commandes."},
  {"term":"Volume Docker (-v)","category":"Conteneurs & K8s","days":["day-03"],"analogie":"Un disque dur externe branché au conteneur","def":"Espace de stockage monté depuis l’hôte Ubuntu permettant de conserver durablement les données (dépôts Gitea, base PostgreSQL, métriques Prometheus) quand un conteneur est remplacé."},
  {"term":"WAF (Web Application Firewall)","category":"Sécurité & DevSecOps","days":["day-05"],"analogie":"Détecteur d’attaques HTTP à l’entrée","def":"Pare-feu applicatif filtrant en temps réel le trafic HTTP/HTTPS entrant pour bloquer injections SQL, XSS et robots malveillants."},
  {"term":"Webhook vs Polling","category":"CI & Tests","days":["day-04"],"analogie":"Sonnette instantanée vs rondes inutiles","def":"Un Webhook envoie une notification HTTP immédiate de Gitea vers Jenkins dès qu’un git push arrive ; le Polling interroge périodiquement le serveur même sans nouveauté."},
  {"term":"Zero Trust","category":"Sécurité & DevSecOps","days":["day-04"],"analogie":"Vérifier le badge à chaque porte","def":"Architecture de sécurité (« ne jamais faire confiance, toujours vérifier ») authentifiant et autorisant chaque requête même à l’intérieur du réseau privé."},
  {"term":"Zero-Downtime","category":"Réseau & Prod","days":["day-05"],"analogie":"Changement de moteur en plein vol","def":"Mise à jour en production réalisée sans aucune coupure perceptible ni perte de requête pour les utilisateurs connectés."}
];

export const ONPREM_STACK_COURSE_FR = {
  intro:
    "Dans une vraie entreprise (banque, assurance, hôpital, défense ou industrie) où le code et les données ne peuvent pas quitter le réseau privé, Git et Jenkins ne suffisent pas ! Dès que votre pare-feu bloque Internet, pip install, docker pull, les Pull Requests, le stockage des secrets et le monitoring s'arrêtent net. Voici l'Usine Logicielle DevOps complète 100 % auto-hébergée (On-Premise & Offline-First), avec chaque brique open-source qui remplace les services Cloud.",
  architectureMermaid: `flowchart LR
  DEV["Développeurs\n(Postes / VMs)"] -->|"Git + PR / Code Review"| FORGE["Forge Git Interne\nGitea / GitLab CE"]
  FORGE -->|"Webhook"| CI["Orchestrateur CI\nJenkins LTS"]
  CI -->|"Qualité & CVE"| SEC["SonarQube\n+ Trivy (Offline)"]
  CI -->|"Proxy PyPI / apt\n& Artefacts"| NEXUS["Nexus / Artifactory\n+ Harbor Registry"]
  VAULT["HashiCorp Vault\n(Secrets & PKI)"] -.->|"Tokens éphémères"| CI
  CI -->|"Déploiement SSH / GitOps"| CD["Ansible / ArgoCD\n+ OpenTofu"]
  CD --> PROD["Production On-Prem\nNginx / Docker / K8s"]
  PROD -->|"Métriques & Logs"| OBS["Prometheus + Grafana\n+ Loki / ELK"]`,
  architectureCaption:
    'Usine logicielle 100 % souveraine et auto-hébergée : zéro dépendance à GitHub, Docker Hub ou au cloud public.',
  equivalenceTable: [
    {
      maillon: '1. Forge Git & Pull Requests',
      cloud: 'GitHub.com / Bitbucket Cloud',
      onprem: 'Gitea / Forgejo (léger) ou GitLab CE Self-Managed',
      why: 'Héberge vos dépôts, Pull Requests, revues de code et règles de protection de branche 100 % dans votre réseau interne (Gitea tient dans ~150 Mo de RAM !).'
    },
    {
      maillon: '2. Orchestrateur CI/CD',
      cloud: 'GitHub Actions / CircleCI',
      onprem: 'Jenkins LTS (ou GitLab Runner)',
      why: 'Exécute vos Jenkinsfile sur vos propres agents Linux/Docker sans limite de minutes cloud ni fuite de code source.'
    },
    {
      maillon: '3. Qualité & Sécurité (SAST / CVE)',
      cloud: 'SonarCloud / Dependabot / Snyk',
      onprem: 'SonarQube Community + Trivy (base CVE locale)',
      why: 'Bloque les failles de sécurité, dettes techniques et CVE critiques dans vos images Docker même sans accès Internet (base Trivy synchronisée périodiquement).'
    },
    {
      maillon: '4. Proxy Dépendances & Artefacts',
      cloud: 'PyPI.org / npmjs / Maven Central',
      onprem: 'Sonatype Nexus Repository OSS / JFrog Artifactory',
      why: 'Indispensable en réseau fermé ! Met en cache interne tous vos paquets Python (.whl), paquets apt/rpm et binaires afin que pip install fonctionne hors-ligne.'
    },
    {
      maillon: '5. Registry Docker Privé',
      cloud: 'Docker Hub / GHCR / ECR',
      onprem: 'Harbor (entreprise) ou registry:2 (léger)',
      why: 'Stocke vos images Docker versionnées en interne. Harbor ajoute le contrôle d’accès RBAC, le scan Trivy automatique et la signature cryptographique.'
    },
    {
      maillon: '6. Coffre-Fort de Secrets & PKI',
      cloud: 'AWS Secrets Manager / Azure Key Vault',
      onprem: 'HashiCorp Vault (ou OpenBao)',
      why: 'Stocke mots de passe DB, tokens et certificats TLS internes chiffrés ; génère des accès temporaires injectés en mémoire dans Jenkins et Kubernetes.'
    },
    {
      maillon: '7. Provisionnement & Déploiement',
      cloud: 'Cloud Run / AWS CodeDeploy',
      onprem: 'Ansible (SSH) · Terraform/OpenTofu · ArgoCD (GitOps)',
      why: 'Ansible configure des centaines de serveurs Ubuntu/Nginx sans agent ; OpenTofu provisionne vos VMs VMware/Proxmox ; ArgoCD synchronise vos clusters Kubernetes/k3s.'
    },
    {
      maillon: '8. Observabilité (Métriques & Logs)',
      cloud: 'Datadog / CloudWatch / New Relic',
      onprem: 'Prometheus + Grafana + Loki (ou Elastic ELK)',
      why: 'Collecte vos métriques CPU/latence/HTTP 5xx (Prometheus), les affiche en tableaux de bord avec alertes (Grafana) et centralise tous les logs conteneurs (Loki).'
    }
  ],
  pillars: [
    {
      subtitle: '1. Gitea / GitLab CE — Remplacer GitHub.com en 1 minute sur votre réseau privé',
      text: "Un simple dépôt git init --bare suffit pour pousser du code, mais ne propose pas d'interface web pour les Pull Requests, revues de code et protections de branche. Gitea (écrit en Go, ~150 Mo RAM) offre exactement l'expérience GitHub (PR, issues, webhooks vers Jenkins, protection main) dans un seul conteneur Docker. Pour les grandes organisations, GitLab CE Self-Managed intègre en plus un Registry Docker et un moteur CI complet."
    },
    {
      subtitle: '2. Nexus Repository & Harbor — Pourquoi pip install et docker pull échouent en banque sans eux',
      text: "Dans un réseau bancaire air-gapped, un serveur de build Jenkins n'a pas accès à pypi.org ni à hub.docker.com. On déploie donc un serveur Nexus (ou Artifactory) comme proxy/miroir interne : on configure /etc/pip.conf pour pointer vers Nexus (http://nexus.interne:8081/repository/pypi-group/simple), et Harbor comme Registry Docker privé interne."
    },
    {
      subtitle: '3. SonarQube & Trivy — Quality Gate & Scan de vulnérabilités 100 % hors-ligne',
      text: "SonarQube analyse en profondeur votre code Python/Java/JS (bugs, duplications, failles OWASP, couverture Pytest) et renvoie un statut PASS/FAIL à Jenkins (Quality Gate). Trivy scanne vos images Docker (trivy image pulse-order-tornado:1.0.0) contre sa base de failles CVE qui peut être téléchargée une fois puis transférée hors-ligne (--skip-db-update --offline-scan)."
    },
    {
      subtitle: '4. HashiCorp Vault / OpenBao — Zéro mot de passe dans Git ou sur le disque',
      text: "Au lieu de copier un fichier .env à la main sur chaque serveur Ubuntu, Vault chiffre tous vos secrets et ne les délivre qu'aux pipelines Jenkins ou pods Kubernetes authentifiés. Vault fait aussi autorité de certification (PKI interne) pour émettre vos certificats HTTPS Nginx sans avoir besoin de Let's Encrypt !"
    },
    {
      subtitle: '5. Ansible, OpenTofu & ArgoCD — Industrialiser le déploiement sur 10 ou 500 serveurs',
      text: "Au Jour 5 vous déployez avec un script Bash sur 1 serveur. En entreprise, Ansible exécute vos tâches Nginx/Docker en parallèle sur 50 serveurs Ubuntu via SSH (idempotent : relancer le playbook 10 fois donne le même résultat). OpenTofu (fork open-source de Terraform) crée vos VMs VMware/Proxmox par code, et ArgoCD déploie automatiquement vos manifests Kubernetes dès qu'un commit arrive dans Git (GitOps)."
    },
    {
      subtitle: '6. Prometheus, Grafana & Loki — Voir les pannes avant vos utilisateurs',
      text: "Prometheus interroge périodiquement l'endpoint /metrics de vos services Tornado et Nginx (taux d'erreurs HTTP 5xx, latence p95, RAM) et déclenche des alertes via Alertmanager. Grafana trace les courbes en temps réel, et Loki agrège tous les journaux Docker/Nginx sans avoir à faire docker logs en SSH sur chaque machine."
    }
  ],
  composeLabTitle: 'Mini-Usine Logicielle Souveraine sur votre VM Ubuntu (Gitea + Registry Privé + Prometheus + Grafana)',
  composeLabIntro:
    "Testez une vraie stack on-premise complète sur votre VM Ubuntu (~600 Mo RAM au total) à côté de votre Jenkins (http://127.0.0.1:8090) : votre propre GitHub privé (Gitea sur http://127.0.0.1:3000), votre Registry Docker interne (localhost:5000) et votre supervision (Prometheus sur http://127.0.0.1:9090 + Grafana sur http://127.0.0.1:3001).",
  composeYaml: `# Fichier : ~/onprem-stack/docker-compose.yml
# Mini-usine DevOps 100 % locale (zéro cloud, zéro GitHub externe)
services:
  # 1. Forge Git privée (équivalent GitHub / GitLab ultra-léger avec PR & Branch Protection)
  gitea:
    image: gitea/gitea:1.22-rootless
    container_name: onprem-gitea
    restart: unless-stopped
    ports:
      - "3000:3000"    # Interface Web Gitea -> http://127.0.0.1:3000
      - "2222:2222"    # Git SSH interne
    volumes:
      - gitea_data:/var/lib/gitea

  # 2. Registry Docker Privé (équivalent interne de Harbor / GHCR)
  registry:
    image: registry:2
    container_name: onprem-registry
    restart: unless-stopped
    ports:
      - "5000:5000"    # Push/Pull local -> localhost:5000/pulse-order-tornado:1.0.0
    volumes:
      - registry_data:/var/lib/registry

  # 3. Collecte de métriques (Prometheus)
  prometheus:
    image: prom/prometheus:v2.55.1
    container_name: onprem-prometheus
    restart: unless-stopped
    ports:
      - "9090:9090"    # Interface Prometheus -> http://127.0.0.1:9090
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro

  # 4. Tableaux de bord & Alertes (Grafana — login par défaut : admin / admin)
  grafana:
    image: grafana/grafana-oss:11.3.0
    container_name: onprem-grafana
    restart: unless-stopped
    ports:
      - "3001:3000"    # Interface Grafana -> http://127.0.0.1:3001
    volumes:
      - grafana_data:/var/lib/grafana

volumes:
  gitea_data:
  registry_data:
  grafana_data:`,
  composeCommands: `# 1. Créer le dossier et la configuration minimale de Prometheus
mkdir -p ~/onprem-stack && cd ~/onprem-stack
# Ouvrir prometheus.yml avec nano :
nano prometheus.yml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 2. Ouvrir docker-compose.yml avec nano, coller le YAML ci-dessus (bouton Copier le YAML), puis démarrer :
# nano docker-compose.yml
docker compose up -d
docker compose ps

# 3. Tester votre Registry privé interne (zéro cloud) :
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog`,
  offlineCheatsheet: [
    {
      cmd: 'sudo nano /etc/pip.conf\n# Coller :\n[global]\nindex-url = http://nexus.interne:8081/repository/pypi-group/simple\ntrusted-host = nexus.interne',
      desc: 'Configure pip sur Ubuntu pour télécharger tous les paquets Python depuis votre Nexus interne (offline).'
    },
    {
      cmd: 'trivy image --severity HIGH,CRITICAL --exit-code 1 pulse-order-tornado:1.0.0',
      desc: 'Scanne une image Docker locale avec Trivy et échoue le build Jenkins en cas de CVE critique.'
    },
    {
      cmd: 'ansible-playbook -i inventory.ini deploy-nginx.yml --check',
      desc: 'Simule (--check) le déploiement Ansible sur toute une flotte de serveurs Ubuntu via SSH sans agent.'
    },
    {
      cmd: 'vault kv get -field=db_password secret/pulse-order/prod',
      desc: 'Récupère un secret chiffré depuis HashiCorp Vault / OpenBao au moment du déploiement.'
    },
    {
      cmd: 'docker save pulse-order-tornado:1.0.0 -o pulse-order.tar && docker load -i pulse-order.tar',
      desc: 'Transfère une image Docker d’une machine à une autre en mode 100 % air-gapped (sans réseau).'
    },
    {
      cmd: 'COSIGN_PASSWORD="" cosign generate-key-pair',
      desc: 'Génère localement une paire de clés cryptographiques (cosign.key privée / cosign.pub publique) pour signer les images OCI hors-ligne.'
    },
    {
      cmd: 'cosign sign --key cosign.key localhost:5000/pulse-order-tornado@sha256:<DIGEST>',
      desc: 'Signe cryptographiquement le digest immuable SHA-256 de l’image dans le Registry privé (intégrité Supply-Chain SLSA).'
    },
    {
      cmd: 'cosign verify --key cosign.pub localhost:5000/pulse-order-tornado@sha256:<DIGEST>',
      desc: 'Vérifie mathématiquement la signature OCI avec la clé publique avant d’autoriser le déploiement en production.'
    }
  ],
  misconceptionsTable: [
    {
      croyance: '« Un réseau Air-Gapped (coupé d’Internet) est naturellement protégé, inutile de scanner les CVE »',
      realite: 'Les bibliothèques importées en salle blanche via clé USB ou archive contiennent exactement les mêmes failles CVE critiques que sur Internet, et toute compromission interne se propage latéralement si rien n’est scanné.',
      reflexe: 'Synchroniser régulièrement la base CVE Trivy hors-ligne (trivy image --offline-scan) et filtrer tout paquet entrant via Nexus / Harbor.'
    },
    {
      croyance: '« En réseau interne privé, ajouter curl -k / --insecure ou verify=False partout est acceptable »',
      realite: 'Désactiver la vérification TLS rend l’ensemble de vos pipelines vulnérable à l’interception (Man-in-the-Middle) sur le réseau interne et masque les certificats expirés jusqu’au jour où un client strict bloque tout.',
      reflexe: 'Déployer une vraie Autorité de Certification (PKI) interne (ex: Vault PKI) et installer son certificat racine CA dans /usr/local/share/ca-certificates/.'
    },
    {
      croyance: '« Installer Gitea + Jenkins + Harbor + la Production sur une seule grosse VM Ubuntu est suffisant »',
      realite: 'En labo pédagogique oui, mais en entreprise réelle un build Jenkins gourmand en RAM ferait tomber la production des clients, et la compromission d’un test donnerait accès à la base de production !',
      reflexe: 'Séparer strictement au minimum 3 zones : Plan d’outillage (Git/CI/Registry), Pré-production (Staging) et Production.'
    },
    {
      croyance: '« Copier le dossier /var/lib/postgresql/data avec cp -r pendant que la base tourne fait une bonne sauvegarde »',
      realite: 'Copier à chaud les fichiers binaires d’une base SQL active produit une sauvegarde corrompue et inutilisable (pages mémoire partiellement écrites et journaux WAL incohérents) !',
      reflexe: 'Toujours utiliser l’outil transactionnel natif (pg_dump -Fc) ET tester régulièrement la restauration réelle sur une VM vierge.'
    },
    {
      croyance: '« Sauvegarder les données sur un second dossier de la même machine protège contre les sinistres »',
      realite: 'Si le disque physique tombe en panne, si un ransomware chiffre la VM ou si un rm -rf malheureux frappe, la production ET la sauvegarde disparaissent à la même seconde.',
      reflexe: 'Appliquer la règle 3-2-1 : 3 copies des données, sur 2 supports distincts, dont 1 copie hors-site / immuable hors de portée du serveur.'
    }
  ]
};
