# Addendum 1 — Scripting Shell (Bash) Robuste pour CI/CD

Le Shell Bash est la colle universelle du DevOps : les hooks Git, les scripts CI (ci-gate.sh), les étapes run: des pipelines YAML, les Dockerfiles et les scripts de déploiement Blue/Green sont tous écrits en Shell. Maîtriser ces fondamentaux vous rend autonome sur n'importe quel serveur Linux.

## 1. Fondamentaux Bash

### Terminal vs Shell (Bash) vs Noyau Linux : qui fait quoi ?

Le Terminal est simplement la fenêtre graphique où vous tapez du texte. Le Shell (Bash = Bourne Again Shell) est le programme qui lit vos commandes, remplace les variables ($HOME, $(date)) et demande au Noyau Linux (Kernel) de lancer les vrais programmes (/usr/bin/git, /usr/bin/python3). Quand vous tapez une commande sans chemin complet (ex : ruff), Bash cherche dans chaque dossier listé dans la variable $PATH.

### Variables locales vs Variables d'environnement (export) & Guillemets ('...' vs "...")

Une variable simple (APP="pulse") n'existe que dans le terminal actuel. Pour qu'un programme enfant (ex : python -m src.app) puisse la lire via os.environ, il faut écrire « export APP="pulse" » (ou la passer devant la commande : PORT=8881 python -m src.app). Côté guillemets : les guillemets SIMPLES ('...') figent le texte brut ('$APP' affiche littéralement $APP), tandis que les guillemets DOUBLES ("$APP") remplacent la variable ET protègent contre les espaces dans les noms de fichiers.

### Nettoyage garanti en cas de crash : la commande trap

En production, si un script crée un fichier temporaire ou un conteneur de test puis échoue en plein milieu (set -e), ce fichier reste bloqué sur le disque. Ajouter « trap 'rm -f /tmp/mon-lock' EXIT » en haut du script garantit que Bash exécutera toujours ce nettoyage quoi qu'il arrive (succès, erreur ou Ctrl+C).

## 2. Mode Strict (`set -euo pipefail`)

| Option | Rôle | Pourquoi est-ce vital en CI/CD ? |
| :--- | :--- | :--- |
| `#!/usr/bin/env bash` | Shebang (1ère ligne obligatoire) | Indique à Ubuntu quel interpréteur utiliser pour lancer le fichier lorsqu’on exécute ./script.sh. |
| `set -e` | Arrêt sur erreur (Fail-Fast) | Stoppe immédiatement le script dès qu’une commande renvoie un code différent de 0, évitant de continuer dans un état cassé. |
| `set -u` | Variables non définies interdites | Empêche une faute de frappe dans une variable (ex: rm -rf "${DIR}/" si DIR est vide) de faire des dégâts. |
| `set -o pipefail` | Erreurs dans les pipes (\|) | Garantit que cmd1 \| cmd2 échoue si cmd1 échoue (par défaut Bash ne regarde que le code de retour de la dernière commande). |

## 3. Syntaxe Essentielle

| Concept | Syntaxe | Note |
| :--- | :--- | :--- |
| **Variables & Guillemets** | `APP="pulse-order" ; echo "${APP}"` | Jamais d’espace autour du signe =. Entourez toujours "${VAR}" de guillemets doubles. |
| **Arguments du script** | `$1 (1er arg), $2, $# (nombre), "$@" (tous)` | Valeur par défaut sûre : VERSION="${1:-1.0.0}" (utilise 1.0.0 si $1 est omis). |
| **Tests de fichiers & chaînes** | `[ -f ".env" ] · [ -d "src" ] · [ -n "$VAR" ]` | -f = fichier existe, -d = dossier existe, -n = chaîne non vide, -z = chaîne vide. |
| **Codes de sortie & opérateurs** | `cmd1 && cmd2  \|  cmd1 \|\| echo "échec"` | && exécute cmd2 seulement si cmd1 réussit (exit 0) ; \|\| exécute le secours si cmd1 échoue. |
| **Redirections flux** | `> out.log  ·  >> append.log  ·  2>&1  ·  >/dev/null` | 1 = sortie standard (stdout), 2 = erreurs (stderr). 2>&1 fusionne erreurs et sortie. |
| **Permissions d’exécution** | `chmod +x script.sh && ./script.sh` | Indispensable sous Linux avant d’exécuter un nouveau script. |

## 4. Outils CLI Indispensables en Pipeline

| Outil | Usage DevOps |
| :--- | :--- |
| `grep -rnE "motif" src/` | Chercher un texte ou une regex dans des fichiers ou logs (ex: détecter des secrets). |
| `sed -i 's/ancien/nouveau/g' fichier` | Modifier automatiquement du texte dans un fichier sans ouvrir nano. |
| `awk '{print $1, $9}' access.log` | Extraire des colonnes précises (ex: IP client et code HTTP dans Nginx). |
| `jq '.quote.total'` | Lire et filtrer proprement des réponses JSON renvoyées par une API. |
| `curl -fsS http://127.0.0.1/healthz` | Tester une route HTTP (-f échoue sur 4xx/5xx, -s silencieux, -S affiche les erreurs). |
| `crontab -e` | Planifier l’exécution automatique d’un script (ex: 0 2 * * * chaque nuit à 2h00). |

## 5. Scripts Pratiques Prêts pour la Production

### Script Pratique 1 — Sonde de supervision avec tentatives (healthcheck-retry.sh)

Attend qu’un serveur Tornado ou Docker soit prêt en réessayant jusqu’à 5 fois toutes les 2 secondes (très utilisé dans les pipelines CI/CD).

```bash
#!/usr/bin/env bash
# Mode strict : stoppe à la 1re erreur (-e), interdit variables vides (-u), propage erreurs dans les pipes
set -euo pipefail

# Paramètre $1 avec valeur par défaut sûre si aucun argument n'est fourni
URL="${1:-http://127.0.0.1:8888/healthz}"
MAX_RETRIES=5

# Boucle de 1 à 5 : utile car un conteneur Docker/Tornado met ~1-2s à ouvrir son port TCP
for i in $(seq 1 "${MAX_RETRIES}"); do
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

for attempt in $(seq 1 "${MAX_ATTEMPTS}"); do
  if curl -fsS --connect-timeout 2 --max-time 4 \
       -H "X-Request-ID: ${REQ_ID}" \
       -H "Accept: application/json" \
       "${URL}" >/dev/null; then
    echo "[OK] Réponse valide sur ${URL} (tentative ${attempt}/${MAX_ATTEMPTS}, X-Request-ID=${REQ_ID})"
    exit 0
  fi

  if [ "${attempt}" -lt "${MAX_ATTEMPTS}" ]; then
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

## 6. Idées Reçues & Erreurs Classiques en Scripting Shell (Vrai / Faux)

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Les guillemets autour d’une variable ("$DIR") sont optionnels en Bash »** | Sans guillemets, Bash découpe la variable sur chaque espace et développe les étoiles (*) : si $DIR est vide ou contient un espace, rm -rf $DIR/tmp peut devenir rm -rf /tmp (ou pire) ! | Toujours entourer 100 % des variables de guillemets doubles : "${DIR}" et utiliser ${DIR:?Variable requise}. |
| **« Mettre set -e seul suffit à arrêter un script en cas d’erreur dans un pipeline (\|) »** | Avec set -e seul, dans la commande pytest \| tee test.log, Bash ignore l’échec de pytest (code 1) car tee réussit (code 0) ! Seul set -o pipefail capture l’échec d’un maillon gauche. | Utiliser systématiquement le trio complet en tête de chaque script DevOps : set -euo pipefail. |
| **« Faire chmod 777 script.sh est le moyen propre de régler un Permission denied »** | chmod 777 donne le droit d’ÉCRITURE à tous les utilisateurs et services de la machine : n’importe quel processus compromis peut modifier votre script qui sera ensuite lancé en root ! | Utiliser chmod 755 (ou chmod +x) pour un script exécutable, et chmod 600 pour toute clé privée SSH ou fichier .env. |
| **« Faire export VAR=ok dans ./mon-script.sh transmet la variable au terminal parent »** | Sous UNIX/Linux, un processus enfant hérite d’une copie de l’environnement de son père, mais ne peut JAMAIS modifier la mémoire de son processus parent quand il se termine. | Pour charger des variables dans le shell courant, sourcer le fichier (source env.sh) ou lire sa sortie stdout : VAL="$(./mon-script.sh)". |
| **« Un script qui marche dans mon terminal marchera forcément dans cron »** | Le démon cron exécute vos tâches avec un environnement quasi vide (PATH réduit à /usr/bin:/bin, sans ~/.bashrc ni .venv activé ni répertoire courant). | Dans tout script planifié par cron ou systemd, définir explicitement cd /chemin/absolu et appeler /chemin/absolu/.venv/bin/python. |
