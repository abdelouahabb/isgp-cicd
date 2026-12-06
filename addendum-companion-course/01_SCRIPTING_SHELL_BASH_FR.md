# Addendum 1 : Maîtriser le Scripting Shell & Bash pour le DevOps

Dans le monde DevOps, **Bash** est le langage universel qui relie tous les outils entre eux : vos hooks Git (`.git/hooks/pre-commit`), vos scripts CI (`ci-gate.sh`), vos pipelines GitHub Actions / GitLab CI (`run: |`) et vos scripts de déploiement Blue/Green parlent tous Bash.

---

## 1. Anatomie d'un Script Bash de Production
Commencez **toujours** vos scripts par ces deux lignes :

```bash
#!/usr/bin/env bash
set -euo pipefail
```

- `#!/usr/bin/env bash` (*Shebang*) : Indique à Linux d'exécuter ce fichier avec Bash.
- `set -e` : Arrête immédiatement le script dès qu'une commande échoue (*Fail-Fast*).
- `set -u` : Bloque l'utilisation d'une variable non définie (évite le catastrophique `rm -rf "${DIR}/"` quand `DIR` est vide !).
- `set -o pipefail` : Si une commande dans un pipeline `cmd1 | cmd2` échoue, tout le pipeline échoue.

Rendez toujours le script exécutable : `chmod +x mon-script.sh` puis lancez `./mon-script.sh`.

---

## 2. Variables, Arguments, Conditions, Boucles & Fonctions

```bash
#!/usr/bin/env bash
set -euo pipefail

# Variables (JAMAIS d'espace autour du =) et valeur par défaut
APP_NAME="${1:-pulse-order}"
PORT="${2:-8888}"

# Condition sur fichier / chaîne
if [ -f ".env" ]; then
  echo "Fichier .env détecté pour ${APP_NAME}"
else
  echo "Attention : aucun fichier .env trouvé"
fi

# Fonction réutilisable
check_url() {
  local url="$1"
  if curl -fsS --max-time 3 "${url}" >/dev/null; then
    echo "[OK] ${url} répond"
  else
    echo "[KO] ${url} inaccessible" >&2
    return 1
  fi
}

# Boucle sur plusieurs endpoints
for path in "/healthz" "/api/quote"; do
  echo "Vérification de http://127.0.0.1:${PORT}${path}"
done
```

---

## 3. Les 6 Outils Texte Indispensables en DevOps
- `grep -rnE "motif" dossier/` : Chercher un texte ou une expression régulière dans des fichiers/logs.
- `sed -i 's/ancien/nouveau/g' fichier` : Remplacer du texte automatiquement sans ouvrir d'éditeur.
- `awk '{print $1, $9}' access.log` : Extraire des colonnes précises (ex: IP et code HTTP dans Nginx).
- `jq '.quote.total'` : Lire et filtrer proprement des réponses JSON en ligne de commande.
- `curl -fsS` : Interroger une API HTTP (`-f` échoue sur HTTP 4xx/5xx, `-s` silencieux, `-S` affiche les erreurs).
- `crontab -e` : Planifier un script périodique (ex: `0 2 * * * /home/ubuntu/backup.sh` tous les jours à 2h00).
