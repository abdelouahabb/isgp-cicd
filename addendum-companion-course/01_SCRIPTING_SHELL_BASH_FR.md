# Addendum 1 — Scripting Shell (Bash) Robuste pour CI/CD

Le Shell Bash est la colle universelle du DevOps : les hooks Git, les scripts CI (ci-gate.sh), les étapes run: des pipelines YAML, les entrypoints Docker et les scripts de déploiement Blue/Green sont tous écrits en Shell. Ce cours complet démystifie pas à pas les variables, tous les symboles « $ », les conditions, les boucles et les fonctions pour que vous sachiez lire et écrire n'importe quel script de production sans jamais copier à l'aveugle.

```mermaid
flowchart LR
  SRC["Ligne tapée dans le script"] --> Q["1. Lecture des guillemets
('brut' vs « interprété »)"]
  Q --> EXP["2. Expansions du Dollar ($)
Variables, $(cmd), $((calcul))"]
  EXP --> SPLIT["3. Découpage & Étoiles (*)
(uniquement hors guillemets doubles !)"]
  SPLIT --> REDIR["4. Ouverture des Flux
(stdin 0, stdout 1, stderr 2)"]
  REDIR --> EXEC["5. Exécution Noyau Linux
& Code retour ($? : 0 = OK)"]
```

> Ordre réel d'évaluation d'une ligne par Bash : comprendre pourquoi l'oubli de guillemets doubles déclenche l'étape 3 (découpage accidentel sur les espaces et développement des étoiles).

## 1. Fondamentaux Bash

### Terminal vs Shell (Bash) vs Noyau Linux : qui fait quoi ?

Le Terminal est simplement la fenêtre où s'affiche le texte. Le Shell (Bash = Bourne Again Shell) est l'interpréteur qui analyse vos lignes, remplace les expressions en « $ » ($HOME, $(date)) et demande au Noyau Linux (Kernel) de créer un processus enfant (/usr/bin/git, /usr/bin/python3). Quand vous tapez une commande sans chemin complet (ex : ruff), Bash parcourt de gauche à droite chaque dossier listé dans la variable $PATH.

### Variables locales, Variables d'environnement (export) & Règle d'Or des Guillemets

En Bash, on n'écrit JAMAIS d'espace autour du « = » : APP="pulse" affecte la variable, tandis que APP = "pulse" essaie de lancer un programme nommé APP ! Une variable simple reste privée au shell courant ; il faut « export APP="pulse" » (ou PORT=8881 python3 -m src.app) pour la transmettre aux processus enfants. Côté guillemets : les simples ('...') figent 100 % des caractères ('$APP' affiche $APP), tandis que les doubles ("${APP}") évaluent les « $ » tout en empêchant Bash de couper sur les espaces.

### Tout en Bash repose sur le Code de Sortie (0 = Succès, 1..255 = Échec)

Contrairement à Python ou JavaScript où true vaut 1, sous UNIX/Linux un programme qui réussit renvoie le code entier 0 (zéro erreur !), et toute valeur de 1 à 255 signale une erreur précise (1 = erreur générale, 2 = mauvaise syntaxe, 126 = non exécutable, 127 = commande introuvable, 137 = tué par SIGKILL / OOM). L'instruction « if commande; then » ne teste pas du texte : elle vérifie uniquement si la commande a renvoyé 0 !

### Nettoyage garanti en cas de crash ou Ctrl+C : la commande trap

Si un script crée un dossier temporaire ou un conteneur de test puis s'arrête brutalement sur une erreur (set -e), les ressources restent orphelines. Déclarer « trap cleanup EXIT » dès le début du script ordonne à Bash d'exécuter automatiquement la fonction cleanup à la sortie du script, quelle qu'en soit la cause (succès normal, erreur fatale, SIGTERM ou Ctrl+C).

## 2. Mode Strict (`set -euo pipefail`)

| Option | Rôle | Pourquoi est-ce vital en CI/CD ? |
| :--- | :--- | :--- |
| `#!/usr/bin/env bash` | Shebang (1ère ligne obligatoire) | Indique au noyau Linux d’exécuter ce fichier avec Bash (et non /bin/sh minimaliste) lorsqu’on lance ./script.sh. |
| `set -e` | Arrêt sur erreur (Fail-Fast) | Stoppe immédiatement le script dès qu’une commande hors condition renvoie un code différent de 0. |
| `set -u` | Variables non définies interdites | Stoppe immédiatement le script si vous lisez une variable mal orthographiée (évite un rm -rf "${DOSSIER_VIDE}/" catastrophique). |
| `set -o pipefail` | Propagation d’erreur dans les pipes (\|) | Garantit que cmd1 \| cmd2 échoue si cmd1 échoue (par défaut Bash ne regarde que le code retour de la dernière commande à droite). |

## 3. Les Variables, Tableaux & Expansions Sûres (`${...}`)

En Bash, toutes les variables sont stockées par défaut sous forme de chaînes de caractères, mais les opérateurs d'expansion « ${...} » permettent de gérer valeurs par défaut, validations obligatoires, constantes, tableaux et découpages de chemins sans appeler de programme externe :

| Syntaxe Bash | Ce que ça fait | Explication & Cas concret |
| :--- | :--- | :--- |
| `APP="pulse-order" ; readonly MAX_RETRY=5` | **Affectation & Constante immuable** | Zéro espace autour de « = ». readonly (ou declare -r) interdit toute modification ultérieure de MAX_RETRY. |
| `"${APP}" vs "$APP_v2"` | **Accolades de délimitation** | "${APP}_v2" lit bien la variable APP suivie de "_v2", alors que "$APP_v2" chercherait une variable inexistante nommée APP_v2 ! |
| `"${PORT:-8888}"` | **Valeur par défaut (si vide ou absente)** | Renvoie 8888 si PORT est non défini ou vide (""). Idéal pour les arguments optionnels : ENV="${1:-staging}". |
| `"${VAULT_ADDR:?Variable obligatoire manquante}"` | **Garde-fou bloquant (Fail-Fast)** | Affiche le message sur stderr et stoppe immédiatement le script (code 1) si VAULT_ADDR est vide ou non défini. |
| `"${#TOKEN}"` | **Longueur de la chaîne** | Renvoie le nombre exact de caractères contenus dans TOKEN (ex: vérifier qu’un hash SHA-256 fait bien 64 caractères). |
| `"${ARCHIVE%.tar.gz}"  ·  "${CHEMIN##*/}"` | **Découpage de préfixe / suffixe natif** | % retire un suffixe ("app.tar.gz" -> "app") ; ##*/ retire tout jusqu’au dernier / ("/var/log/nginx.log" -> "nginx.log", comme basename). |
| `SLOTS=("8881" "8882") ; "${SLOTS[@]}"` | **Tableau indexé & Itération sûre** | "${SLOTS[0]}" lit le 1er élément ; "${#SLOTS[@]}" donne la taille (2) ; "${SLOTS[@]}" préserve chaque élément intact. |

### Démo exécutable — Variables, expansions sûres, tableaux et portée (variables-demo.sh)

```bash
#!/usr/bin/env bash
set -euo pipefail

# 1. Constante immuable et arguments avec valeurs par défaut sûres
readonly SERVICE_NAME="pulse-order"
TARGET_ENV="${1:-staging}"
RELEASE_ARCHIVE="releases/pulse-order-1.2.0.tar.gz"

# 2. Découpage de chaînes 100 % natif Bash (sans lancer sed ni awk)
FILENAME="${RELEASE_ARCHIVE##*/}"          # -> pulse-order-1.2.0.tar.gz
VERSION_SLUG="${FILENAME%.tar.gz}"         # -> pulse-order-1.2.0

echo "Service=${SERVICE_NAME} | Env=${TARGET_ENV} | Slug=${VERSION_SLUG} (longueur=${#VERSION_SLUG})"

# 3. Tableau indexé (liste propre de ports ou de conteneurs)
BACKEND_PORTS=("8881" "8882")
echo "Nombre de slots Blue/Green : ${#BACKEND_PORTS[@]} (Premier slot : ${BACKEND_PORTS[0]})"
```

## 4. Tous les « Dollars » (`$`) en Bash Démystifiés de A à Z

| Expression en `$` | Nom exact | Fonctionnement sous le capot & Bon réflexe |
| :--- | :--- | :--- |
| `$VAR  et  "${VAR}"` | **Lecture d’une variable** | Remplace par la valeur de VAR. Toujours écrire "${VAR}" entre guillemets doubles pour éviter le découpage sur les espaces. |
| `$0` | **Nom / chemin du script courant** | Contient la façon dont le script a été appelé (ex: "./scripts/deploy.sh"). Pratique pour afficher l’aide : echo "Usage: $0 <version>". |
| `$1, $2, ... ${10}` | **Arguments positionnels** | 1er, 2e... argument passés au script ou à une fonction. Au-delà de $9, les accolades sont obligatoires (${10}). |
| `$#` | **Nombre d’arguments reçus** | Vaut 0 si aucun argument n’a été passé. Exemple : if (( $# < 1 )); then echo "Argument requis" >&2; exit 2; fi. |
| `"$@"  (vs "$*")` | **Tous les arguments (liste préservée)** | "$@" conserve chaque argument séparé même s’il contient des espaces ("a b" "c"). "$*" fusionne tout en une seule chaîne ("a b c") : utilisez toujours "$@" ! |
| `$?` | **Code de sortie de la dernière commande** | Vaut 0 si la commande précédente a réussi, ou 1..255 en cas d’échec. Attention : le moindre echo écrase $? par 0, sauvegardez-le tout de suite : rc=$?. |
| `$$  et  $!` | **PID du script ($$) & PID arrière-plan ($!)** | $$ donne l’identifiant processus du shell actuel (utile pour un fichier /tmp/lock.$$) ; $! donne le PID de la dernière commande lancée avec & (pour wait "$!"). |
| `$(commande)` | **Substitution de commande** | Exécute la commande dans un sous-shell et capture son texte stdout : GIT_SHA="$(git rev-parse --short HEAD)". Remplace les vieux backticks `...`. |
| `$(( expression ))` | **Expansion arithmétique entière** | Calcule des entiers directement dans Bash : NEXT_PORT=$(( 8880 + 1 )), RETRY=$(( RETRY + 1 )), DUREE=$(( FIN - DEBUT )). |
| `$RANDOM  et  $SECONDS` | **Variables dynamiques intégrées** | $RANDOM génère un entier pseudo-aléatoire (0..32767, utile pour le Jitter) ; $SECONDS compte automatiquement les secondes écoulées depuis le lancement du script. |

## 5. Les Conditions (`if / elif / else`, `[[ ]]` vs `(( ))` vs `[ ]` & `case / esac`)

Le piège N°1 en Bash consiste à confondre les 3 types de parenthèses/crochets de test et à mélanger les opérateurs de chaînes (« = ») avec les opérateurs numériques (« -eq »). En réalité, la règle est très simple :

| Syntaxe de test | Nature technique | Quand l’utiliser |
| :--- | :--- | :--- |
| `[[ ... ]]  (Recommandé en Bash)` | **Mot-clé natif Bash moderne** | Pour TOUS vos tests de chaînes, de fichiers et de regex. Ne découpe jamais les variables sur les espaces, autorise && et \|\| à l’intérieur, les motifs * et les regex (=~). |
| `(( ... ))  (Recommandé pour les maths)` | **Évaluateur arithmétique entier** | Pour TOUTES vos comparaisons de nombres entiers : if (( errors == 0 && latency_ms < 250 )); then ... Plus lisible et naturel que -eq / -lt ! |
| `[ ... ]  (POSIX /bin/sh)` | **Alias de la commande /usr/bin/test** | Uniquement si votre script doit tourner sous /bin/sh strict (Alpine sans Bash). Exige un espace obligatoire après [ et avant ], et des guillemets autour de chaque "$VAR". |

| Famille de test | Opérateurs clés | Exemple idiomatique |
| :--- | :--- | :--- |
| **Fichiers & Dossiers** | `-e (existe) · -f (fichier régulier) · -d (dossier) · -s (taille > 0) · -r / -w / -x (droits r/w/x)` | `if [[ -f "./config/app.env" && -x "./scripts/ci-gate.sh" ]]; then ... fi` |
| **Chaînes de texte** | `-z "$S" (vide) · -n "$S" (non vide) · "$A" == "$B" · "$A" != "$B" · "$S" =~ ^v[0-9]+\.[0-9]+` | `if [[ -z "${API_URL:-}" ]]; then echo "URL vide" >&2; exit 1; fi` |
| **Nombres entiers** | `Dans (( )) : ==, !=, <, <=, >, >=   \|   Dans [[ ]] ou [ ] : -eq, -ne, -lt, -le, -gt, -ge` | `if (( http_code >= 200 && http_code < 300 )); then echo "2xx OK"; fi` |
| **Aiguillage multiple (case)** | `case "${VAR}" in motif1\|motif2) ... ;; *) ... ;; esac` | `Remplace avantageusement 5 elif successifs pour router des sous-commandes (start\|stop\|status\|rollback).` |

### Démo exécutable — if / elif / else, [[ ]], (( )) et aiguillage case / esac (conditions-demo.sh)

```bash
#!/usr/bin/env bash
set -euo pipefail

ACTION="${1:-status}"
RELEASE_TAG="${2:-v1.2.0}"
ERROR_COUNT=0

# 1. Validation de format par expression régulière native (=~) dans [[ ... ]]
# Note : à droite de =~, on n'entoure PAS la regex de guillemets !
if [[ ! "${RELEASE_TAG}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "[ERREUR] Tag invalide '${RELEASE_TAG}' (format attendu : vX.Y.Z, ex: v1.2.0)" >&2
  exit 2
fi

# 2. Comparaison numérique claire avec (( ... )) et test de dossier avec [[ -d ... ]]
if (( ERROR_COUNT == 0 )) && [[ -d "." ]]; then
  echo "[GATE OK] Zéro erreur détectée pour la release ${RELEASE_TAG}."
elif (( ERROR_COUNT < 3 )); then
  echo "[WARN] Erreurs mineures (${ERROR_COUNT}), vérification manuelle requise."
else
  echo "[BLOCAGE] Trop d'erreurs (${ERROR_COUNT}) : déploiement annulé." >&2
  exit 1
fi

# 3. Aiguillage propre multi-choix avec case ... esac
case "${ACTION}" in
  deploy|promote)
    echo "-> Lancement de la promotion Blue/Green pour ${RELEASE_TAG}"
    ;;
  rollback)
    echo "-> Bascule immédiate (< 1s) vers le slot précédent"
    ;;
  status|check)
    echo "-> Lecture de l'état courant du service"
    ;;
  *)
    echo "Usage : $0 {deploy|promote|rollback|status} [vX.Y.Z]" >&2
    exit 2
    ;;
esac
```

## 6. Les Boucles (`for`, `while IFS= read -r`, `until`) & Fonctions Modulaires (`local`)

Les boucles permettent d'automatiser le déploiement sur plusieurs serveurs, d'attendre qu'un port s'ouvre ou d'analyser un journal ligne par ligne. Les fonctions isolent chaque étape avec des variables locales (« local ») pour construire des scripts modulaires et testables :

| Structure de boucle | Cas d’usage | Piège à éviter & Bonne pratique |
| :--- | :--- | :--- |
| `for item in "a" "b" "c"` | **Parcourir une liste explicite ou un tableau "${ARR[@]}"** | Idéal pour itérer sur des environnements, des ports ("8881" "8882") ou les arguments du script : for arg in "$@"; do ... done. |
| `for f in ./logs/*.log` | **Parcourir des fichiers sur le disque (Glob natif)** | Ne faites JAMAIS « for f in $(ls *.log) » (casse dès qu’un nom contient un espace) ! Ajoutez « [[ -e "$f" ]] \|\| continue » au cas où aucun fichier ne correspond. |
| `for (( i=1; i<=MAX; i++ ))` | **Boucle à compteur numérique (style C)** | Plus rapide et plus sûre que « $(seq 1 $MAX) » car elle n’exécute aucun processus externe. |
| `while IFS= read -r line` | **Lire un fichier ou flux ligne par ligne fidèlement** | IFS= empêche read de supprimer les espaces d’indentation, et -r empêche d’interpréter les antislashs (\). Alimentez la boucle à la fin avec « done < fichier.txt ». |
| `until commande_sonde` | **Répéter tant qu’une condition échoue (attente active bornée)** | Toujours combiner avec un compteur maximum et « break » pour ne jamais créer une boucle infinie qui gèle un agent Jenkins ! |
| `break  ·  continue` | **Contrôler le flux d’une boucle** | continue saute immédiatement à l’itération suivante (ex: ignorer les lignes commentées #) ; break sort immédiatement de la boucle. |

### Démo exécutable — Boucles sûres, lecture ligne par ligne, fonctions local & trap (loops-functions-demo.sh)

```bash
#!/usr/bin/env bash
set -euo pipefail

# Fichier temporaire nettoyé automatiquement quoi qu'il arrive grâce à trap
TMP_TARGETS="$(mktemp)"
cleanup() {
  rm -f "${TMP_TARGETS}"
}
trap cleanup EXIT

# Fonction modulaire avec variables strictement locales (mot-clé local)
check_endpoint() {
  local name="$1"
  local port="$2"

  # En Bash, return renvoie un CODE DE SORTIE (0 = vrai/succès, 1 = faux/échec)
  if (( port < 1024 || port > 65535 )); then
    echo "[SKIP] ${name} : port ${port} hors plage utilisateur" >&2
    return 1
  fi
  echo "[OK] Cible validée : ${name} sur 127.0.0.1:${port}"
  return 0
}

# Alimentation d'un petit inventaire de démonstration (sans heredoc)
printf '%s\n' "# Inventaire des slots locaux" "pulse-blue:8881" "pulse-green:8882" "" > "${TMP_TARGETS}"

VALID_COUNT=0
# Lecture ligne par ligne SANS pipe (évite le piège du sous-shell où VALID_COUNT resterait à 0 !)
while IFS= read -r raw_line || [[ -n "${raw_line}" ]]; do
  # Ignorer les lignes vides ou commençant par #
  [[ -z "${raw_line}" || "${raw_line}" == \#* ]] && continue

  svc_name="${raw_line%%:*}"
  svc_port="${raw_line##*:}"

  if check_endpoint "${svc_name}" "${svc_port}"; then
    VALID_COUNT=$(( VALID_COUNT + 1 ))
  fi
done < "${TMP_TARGETS}"

# Boucle arithmétique C native
for (( step=1; step<=VALID_COUNT; step++ )); do
  echo "  -> Étape de pré-chauffage ${step}/${VALID_COUNT} terminée"
done
echo "Total cibles prêtes : ${VALID_COUNT} (durée : ${SECONDS}s)"
```

## 7. Aide-Mémoire Syntaxe Rapide

| Concept | Syntaxe | Note |
| :--- | :--- | :--- |
| **Variables & Guillemets** | `APP="pulse-order" ; echo "${APP}"` | Jamais d’espace autour du signe =. Entourez toujours "${VAR}" de guillemets doubles. |
| **Arguments du script** | `$0, $1, $2, $#, "$@"` | Valeur par défaut sûre : VERSION="${1:-1.0.0}" ; argument obligatoire : ENV="${1:?Env requis}". |
| **Tests chaînes, fichiers & nombres** | `[[ -f ".env" ]] · [[ -n "${VAR:-}" ]] · (( n >= 1 ))` | Utilisez [[ ... ]] pour fichiers/chaînes/regex et (( ... )) pour l’arithmétique entière. |
| **Codes de sortie & enchaînement** | `cmd1 && cmd2  \|  cmd1 \|\| echo "échec" ; rc=$?` | 0 = succès, != 0 = échec. && exécute la suite si succès ; \|\| exécute le secours si échec. |
| **Redirections des 3 flux UNIX** | `> out.log  ·  >> append.log  ·  2>&1  ·  >/dev/null 2>&1` | 0 = stdin, 1 = stdout, 2 = stderr. Envoyez toujours vos messages d’erreur vers stderr avec >&2. |
| **Permissions & Vérification syntaxe** | `bash -n script.sh && chmod +x script.sh && ./script.sh` | bash -n vérifie toute la syntaxe du script sans exécuter aucune commande (idéal en pré-commit). |

## 8. Outils CLI Indispensables en Pipeline

| Outil | Usage DevOps |
| :--- | :--- |
| `grep -rnE "motif" src/` | Chercher un texte ou une regex dans des fichiers ou logs (ex: détecter des secrets). |
| `sed -i 's/ancien/nouveau/g' fichier` | Modifier automatiquement du texte dans un fichier sans ouvrir nano. |
| `awk '{print $1, $9}' access.log` | Extraire des colonnes précises (ex: IP client et code HTTP dans Nginx). |
| `jq '.quote.total'` | Lire et filtrer proprement des réponses JSON renvoyées par une API. |
| `curl -fsS http://127.0.0.1/healthz` | Tester une route HTTP (-f échoue sur 4xx/5xx, -s silencieux, -S affiche les erreurs). |
| `crontab -e` | Planifier l’exécution automatique d’un script (ex: 0 2 * * * chaque nuit à 2h00). |

## 9. Scripts Pratiques Prêts pour la Production

### Script Pratique 1 — Sonde de supervision avec tentatives (healthcheck-retry.sh)

Attend qu’un serveur Tornado ou Docker soit prêt en réessayant jusqu’à 5 fois toutes les 2 secondes (très utilisé dans les pipelines CI/CD).

```bash
#!/usr/bin/env bash
# Mode strict : stoppe à la 1re erreur (-e), interdit variables vides (-u), propage erreurs dans les pipes
set -euo pipefail

# Paramètre $1 avec valeur par défaut sûre si aucun argument n'est fourni
URL="${1:-http://127.0.0.1:8888/healthz}"
MAX_RETRIES=5

# Boucle arithmétique native de 1 à 5 : un conteneur Tornado met ~1-2s à ouvrir son port TCP
for (( i=1; i<=MAX_RETRIES; i++ )); do
  # -f échoue sur HTTP 4xx/5xx, -s silencieux, -S affiche erreur, --max-time évite un blocage infini
  if curl -fsS --max-time 2 "${URL}" >/dev/null; then
    echo "[OK] Service prêt sur ${URL} (tentative ${i}/${MAX_RETRIES})"
    exit 0
  fi
  echo "[ATTENTE] Tentative ${i}/${MAX_RETRIES} échouée, nouvelle vérification dans 2s..."
  sleep 2
done

# >&2 envoie le message d'erreur sur le flux standard d'erreur (stderr, fd 2)
echo "[ERREUR] Le service sur ${URL} n'a pas répondu après ${MAX_RETRIES} tentatives." >&2
exit 1
```

### Script Pratique 2 — Sauvegarde horodatée avec rotation automatique (backup-rotate.sh)

Compresse un dossier en .tar.gz daté et ne conserve que les 5 sauvegardes les plus récentes (planifiable avec cron).

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="${1:-$HOME/bootcamp-cicd/pulse-order/src}"
BACKUP_DIR="$HOME/backups"
# Date triable alphabétiquement (AAAAMMJJ-HHMMSS) pour un classement chronologique naturel
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
ARCHIVE="${BACKUP_DIR}/pulse-order-${TIMESTAMP}.tar.gz"

mkdir -p "${BACKUP_DIR}"
# -c créer, -z compresser gzip, -f fichier cible, -C se placer dans le dossier parent
tar -czf "${ARCHIVE}" -C "$(dirname "${SRC_DIR}")" "$(basename "${SRC_DIR}")"
echo "[BACKUP OK] Archive créée : ${ARCHIVE}"

# Rotation : ls -1t trie du plus récent au plus ancien ; tail -n +6 sélectionne à partir du 6e ;
# xargs -r rm -f supprime les plus anciens (-r évite une erreur s'il y a <= 5 fichiers)
ls -1t "${BACKUP_DIR}"/pulse-order-*.tar.gz | tail -n +6 | xargs -r rm -f
echo "[ROTATION] Sauvegardes conservées :"
ls -lh "${BACKUP_DIR}"/pulse-order-*.tar.gz
```

### Script Pratique 3 — Client HTTP résilient avec Backoff Exponentiel, Jitter & Correlation ID (resilient-probe.sh)

Interroge une API Tornado en propagant un en-tête de corrélation X-Request-ID et espace exponentiellement les tentatives avec un Jitter aléatoire (évite les Retry Storms lors d’un redémarrage ou Canary).

```bash
#!/usr/bin/env bash
set -euo pipefail

URL="${1:-http://127.0.0.1:8888/healthz}"
MAX_ATTEMPTS="${2:-5}"
BASE_DELAY=1
# Identifiant de corrélation unique (UUID du noyau Linux) propagé jusqu'aux logs Nginx et Tornado
REQ_ID="$(cat /proc/sys/kernel/random/uuid)"

for (( attempt=1; attempt<=MAX_ATTEMPTS; attempt++ )); do
  if curl -fsS --connect-timeout 2 --max-time 4 \
       -H "X-Request-ID: ${REQ_ID}" \
       -H "Accept: application/json" \
       "${URL}" >/dev/null; then
    echo "[OK] Réponse valide sur ${URL} (tentative ${attempt}/${MAX_ATTEMPTS}, X-Request-ID=${REQ_ID})"
    exit 0
  fi

  if (( attempt < MAX_ATTEMPTS )); then
    # Backoff exponentiel (1s, 2s, 4s, 8s...) + Jitter aléatoire (0..999 ms) contre l'effet troupeau
    EXP_SEC=$(( BASE_DELAY * (2 ** (attempt - 1)) ))
    JITTER_MS=$(( RANDOM % 1000 ))
    SLEEP_TIME="$(printf '%d.%03d' "${EXP_SEC}" "${JITTER_MS}")"
    echo "[RETRY] Tentative ${attempt}/${MAX_ATTEMPTS} échouée (X-Request-ID=${REQ_ID}) -> attente ${SLEEP_TIME}s..." >&2
    sleep "${SLEEP_TIME}"
  fi
done

echo "[ERREUR] Service injoignable sur ${URL} après ${MAX_ATTEMPTS} tentatives (X-Request-ID=${REQ_ID})." >&2
exit 1
```

### Script Pratique 4 — Analyseur d’options CLI professionnel (--env, --tag, --dry-run)

Montre comment parser proprement des options longues (--env prod --tag v1.2.0 --dry-run) avec une boucle while + case + shift comme dans les vrais outils DevOps.

```bash
#!/usr/bin/env bash
set -euo pipefail

ENV_TARGET="staging"
IMAGE_TAG=""
DRY_RUN="false"

usage() {
  echo "Usage : $0 --tag <vX.Y.Z> [--env staging|prod] [--dry-run]" >&2
}

# Tant qu'il reste au moins 1 argument ($# > 0), on inspecte $1 puis on décale avec shift
while (( $# > 0 )); do
  case "$1" in
    --env)
      ENV_TARGET="${2:?Valeur manquante après --env}"
      shift 2
      ;;
    --tag)
      IMAGE_TAG="${2:?Valeur manquante après --tag}"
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
      echo "[ERREUR] Option inconnue : $1" >&2
      usage
      exit 2
      ;;
  esac
done

# Validation des contraintes métier avant exécution
if [[ -z "${IMAGE_TAG}" ]]; then
  echo "[ERREUR] L'option --tag <vX.Y.Z> est obligatoire." >&2
  usage
  exit 2
fi

if [[ "${ENV_TARGET}" != "staging" && "${ENV_TARGET}" != "prod" ]]; then
  echo "[ERREUR] --env doit valoir 'staging' ou 'prod' (reçu : '${ENV_TARGET}')." >&2
  exit 2
fi

if [[ "${DRY_RUN}" == "true" ]]; then
  echo "[DRY-RUN] Simulation : déploiement de pulse-order:${IMAGE_TAG} vers ${ENV_TARGET}"
else
  echo "[DEPLOY] Déploiement réel de pulse-order:${IMAGE_TAG} vers ${ENV_TARGET}"
fi
```

## 10. Idées Reçues & Erreurs Classiques en Scripting Shell (Vrai / Faux)

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Les guillemets autour d’une variable ("$DIR") sont optionnels en Bash »** | Sans guillemets, Bash découpe la variable sur chaque espace et développe les étoiles (*) : si $DIR est vide ou contient un espace, rm -rf $DIR/tmp peut devenir rm -rf /tmp (ou pire) ! | Toujours entourer 100 % des variables de guillemets doubles : "${DIR}" et utiliser ${DIR:?Variable requise}. |
| **« [ "$A" > "$B" ] compare si le nombre A est supérieur au nombre B »** | Dans [ ... ], le caractère > est une REDIRECTION DE FICHIER ! [ "10" > "2" ] crée un fichier nommé "2" sur votre disque et renvoie toujours vrai (0) ! De même, dans [[ "10" > "2" ]], > compare l’ordre alphabétique ("10" est avant "2" !). | Pour comparer des nombres entiers, utiliser toujours (( A > B )) (ou -gt / -lt dans [[ A -gt B ]]). |
| **« Une variable modifiée dans cat f.txt \| while read line conserve sa valeur après la boucle »** | Chaque côté d’un pipe (\|) s’exécute dans un SOUS-SHELL isolé ! Toute incrémentation COUNT=$((COUNT + 1)) faite dans la boucle disparaît dès que le sous-shell du while se termine. | Éviter le pipe devant while : écrire « while IFS= read -r line; do ... done < "f.txt" » (ou « done < <(commande) »). |
| **« En Bash, une fonction renvoie du texte avec return "ok" comme en Python »** | Le mot-clé return en Bash n’accepte qu’un code numérique de sortie entre 0 (succès) et 255 (erreur). Pour produire une chaîne de texte, une fonction écrit sur stdout (echo/printf) et l’appelant capture avec RES="$(ma_fonction)". | Utiliser return 0 / return 1 pour un statut booléen, et printf "%s" "${val}" capturé par "$(...)" pour renvoyer une valeur. |
| **« Mettre set -e seul suffit à arrêter un script en cas d’erreur dans un pipeline (\|) »** | Avec set -e seul, dans la commande pytest \| tee test.log, Bash ignore l’échec de pytest (code 1) car tee réussit (code 0) ! Seul set -o pipefail capture l’échec d’un maillon gauche. | Utiliser systématiquement le trio complet en tête de chaque script DevOps : set -euo pipefail. |
| **« Faire chmod 777 script.sh est le moyen propre de régler un Permission denied »** | chmod 777 donne le droit d’ÉCRITURE à tous les utilisateurs et services de la machine : n’importe quel processus compromis peut modifier votre script qui sera ensuite lancé en root ! | Utiliser chmod 755 (ou chmod +x) pour un script exécutable, et chmod 600 pour toute clé privée SSH ou fichier .env. |
| **« Faire export VAR=ok dans ./mon-script.sh transmet la variable au terminal parent »** | Sous UNIX/Linux, un processus enfant hérite d’une copie de l’environnement de son père, mais ne peut JAMAIS modifier la mémoire de son processus parent quand il se termine. | Pour charger des variables dans le shell courant, sourcer le fichier (source env.sh) ou lire sa sortie stdout : VAL="$(./mon-script.sh)". |
| **« Un script qui marche dans mon terminal marchera forcément dans cron »** | Le démon cron exécute vos tâches avec un environnement quasi vide (PATH réduit à /usr/bin:/bin, sans ~/.bashrc ni .venv activé ni répertoire courant). | Dans tout script planifié par cron ou systemd, définir explicitement cd /chemin/absolu et appeler /chemin/absolu/.venv/bin/python. |
