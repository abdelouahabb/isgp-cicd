// Fiches de Travaux Pratiques Réels sur VM Ubuntu 24.04 LTS (VMware Workstation)
// Stack fil rouge : Python 3.12 + Tornado (cohérente du Jour 1 au Jour 5)

export const PRACTICAL_LABS_FR = {
  'day-01': {
    title: 'TP Jour 1 : De Zéro à Héros Git sur VM Ubuntu 24.04 LTS (VMware Workstation)',
    environmentBadge: 'Ubuntu 24.04 LTS · VMware Workstation · Git + Python',
    intro:
      'Exécutez ces 9 étapes dans l’ordre sur une machine virtuelle Ubuntu vierge. Ce dépôt Python (PulseOrder) servira de fil rouge pendant les 5 jours jusqu’au déploiement Tornado en production.',
    prerequisites: [
      'VMware Workstation avec une VM Ubuntu 24.04 LTS fraîchement installée (2 vCPU, 4 Go RAM, 30 Go disque).',
      'Carte réseau VMware réglée en mode NAT (pour accéder à Internet et apt/GitHub).',
      'Un compte GitHub gratuit (facultatif : l’Étape 3 propose aussi une option 100 % locale sans Internet).'
    ],
    steps: [
      {
        id: 'd1-s0',
        title: 'Étape 0 — Mettre à jour Ubuntu et installer les prérequis',
        goal: 'Installer Git, Python 3, curl, nano, tree et open-vm-tools-desktop (qui active le copier-coller entre votre PC hôte et la VM Ubuntu).',
        commands: `sudo apt update && sudo apt upgrade -y
sudo apt install -y git python3 python3-venv python3-pip curl ca-certificates tree nano open-vm-tools-desktop
git --version && python3 --version`,
        expected: 'git version 2.43.x et Python 3.12.x. Si le copier-coller VMware ne s’active pas tout de suite, redémarrez une fois la VM (sudo reboot).'
      },
      {
        id: 'd1-s1',
        title: 'Étape 1 — Configurer votre identité Git et générer une clé SSH Ed25519',
        goal: 'Définir le nom/email signant vos commits, la branche par défaut main, et créer une clé SSH sécurisée pour pousser sur GitHub/GitLab sans mot de passe.',
        commands: `git config --global user.name "Votre Prénom Nom"
git config --global user.email "votre.email@exemple.com"
git config --global init.defaultBranch main
git config --global core.editor "nano"
git config --global pull.rebase false
git config --global --list

# Génération de la clé SSH moderne Ed25519
ssh-keygen -t ed25519 -C "votre.email@exemple.com" -f ~/.ssh/id_ed25519 -N ""
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub`,
        note: 'Copiez la ligne commençant par ssh-ed25519 dans GitHub -> Settings -> SSH and GPG keys -> New SSH key, puis testez avec : ssh -T git@github.com',
        expected: 'Hi <votre-pseudo>! You\'ve successfully authenticated, but GitHub does not provide shell access.'
      },
      {
        id: 'd1-s2',
        title: 'Étape 2 — Initialiser le dépôt Python PulseOrder et observer les 4 Zones',
        goal: 'Créer le projet PulseOrder (src/config.py), observer les fichiers non suivis (Working Directory), les préparer (git add -> Index), puis créer votre premier commit local.',
        commands: `mkdir -p ~/bootcamp-cicd/pulse-order/src
cd ~/bootcamp-cicd/pulse-order
git init

cat << 'EOF' > README.md
# PulseOrder — Projet Bootcamp DevOps & CI/CD (Python + Tornado)
Service web construit et déployé du Jour 1 au Jour 5.
EOF

cat << 'EOF' > src/config.py
SERVICE_NAME = "pulse-order"
REQUEST_TIMEOUT_MS = 5000
DEFAULT_TAX_RATE = 0.08
EOF

git status
git add README.md src/config.py
git diff --staged
git commit -m "chore: initialisation du projet PulseOrder Python"
git log --oneline --graph --decorate --all`,
        expected: 'Un commit initial sur (HEAD -> main) et "nothing to commit, working tree clean".'
      },
      {
        id: 'd1-s3',
        title: 'Étape 3 — Relier un vrai dépôt distant (origin) et faire son premier git push',
        goal: 'Connecter votre dépôt local à un serveur distant (GitHub en SSH, ou un vrai dépôt bare local sur Ubuntu si la salle n’a pas Internet).',
        commands: `# OPTION A (Avec compte GitHub — créez d'abord un dépôt vide "pulse-order" sur GitHub) :
git remote add origin git@github.com:VOTRE_PSEUDO/pulse-order.git
git push -u origin main

# OPTION B (100 % local sur votre VM Ubuntu, sans Internet) :
git init --bare ~/serveur-git/pulse-order.git
git remote add origin ~/serveur-git/pulse-order.git
git push -u origin main

# Vérification du lien distant :
git remote -v`,
        expected: 'Branch \'main\' set up to track \'origin/main\'.'
      },
      {
        id: 'd1-s4',
        title: 'Étape 4 — Créer une branche feature, fusionner (--no-ff) et poser un Tag v0.1.0',
        goal: 'Isoler les codes promo sur une branche dédiée, fusionner proprement dans main, nettoyer la branche et poser le tag v0.1.0.',
        commands: `git switch -c feature/promo-codes

cat << 'EOF' >> src/config.py
PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}
EOF

git diff
git add src/config.py
git commit -m "feat(config): ajout des codes promo BOOTCAMP10 et DEVOPS20"
git push -u origin feature/promo-codes

# Retour sur main, fusion explicite et création du Tag v0.1.0
git switch main
git merge --no-ff feature/promo-codes -m "Merge branch 'feature/promo-codes' into main"
git branch -d feature/promo-codes
git tag -a v0.1.0 -m "Première version avec codes promo"
git push origin main --tags
git log --oneline --graph --decorate --all`,
        expected: 'Le graphe affiche la fourche de fusion (Merge branch) ainsi que le tag (tag: v0.1.0).'
      },
      {
        id: 'd1-s5',
        title: 'Étape 5 — Provoquer et résoudre un VRAI Conflit de Fusion',
        goal: 'Modifier exactement la même ligne (REQUEST_TIMEOUT_MS) sur deux branches différentes, observer les balises <<<<<<< / ======= / >>>>>>>, éditer dans nano et finaliser la fusion.',
        commands: `# 1. Branche feature qui passe le timeout à 8000ms
git switch -c feature/timeout-long
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 8000/' src/config.py
git add src/config.py
git commit -m "feat(config): augmentation du timeout à 8000ms"

# 2. Modification concurrente sur main (2500ms sur la MÊME ligne)
git switch main
sed -i 's/REQUEST_TIMEOUT_MS = 5000/REQUEST_TIMEOUT_MS = 2500/' src/config.py
git add src/config.py
git commit -m "perf(config): réduction du timeout à 2500ms"

# 3. Fusion -> Git met la fusion en pause !
git merge feature/timeout-long

# 4. Observer le conflit :
git status
cat src/config.py`,
        note: 'Ouvrez maintenant le fichier avec : nano src/config.py — Supprimez les lignes <<<<<<< HEAD, ======= et >>>>>>> feature/timeout-long pour ne garder que : REQUEST_TIMEOUT_MS = 5000 puis enregistrez (Ctrl+O, Entrée, Ctrl+X) et exécutez la suite :',
        followUpCommands: `git add src/config.py
git commit -m "fix(config): résolution du conflit timeout à 5000ms"
git branch -d feature/timeout-long
git log --oneline --graph --decorate --all`,
        expected: 'CONFLICT résolu proprement, plus aucune balise dans src/config.py, commit de fusion visible dans git log.'
      },
      {
        id: 'd1-s6',
        title: 'Étape 6 — Maîtriser .gitignore (Python) et corriger une fuite de .env (git rm --cached)',
        goal: 'Vivre le piège n°1 des débutants : commiter .env par erreur, constater que .gitignore seul ne suffit pas, et le retirer de Git sans le supprimer du disque.',
        commands: `# Simulation de l'erreur classique
echo "DB_PASSWORD=super_secret_local" > .env
git add .env
git commit -m "wip: ajout accidentel de .env"

# Création d'un .gitignore Python propre (mais Git suit encore .env !)
cat << 'EOF' > .gitignore
.env
.venv/
__pycache__/
*.pyc
.pytest_cache/
.coverage
*.log
EOF
git ls-files .env

# Réparation propre : retirer de l'Index Git sans supprimer le fichier physique
git rm --cached .env
git add .gitignore
git commit -m "chore: retrait de .env du suivi Git et ajout .gitignore Python"

# Double vérification :
ls -la .env
git ls-files .env`,
        expected: 'ls -la .env montre que le fichier existe toujours sur Ubuntu, mais git ls-files .env ne renvoie plus rien (ignoré par Git !).'
      },
      {
        id: 'd1-s7',
        title: 'Étape 7 — Pratiquer git stash, le mode HEAD détaché et git reflog',
        goal: 'Savoir ranger un brouillon en cours, inspecter un ancien commit sans paniquer, puis consulter la boîte noire reflog.',
        commands: `# 1. Mettre un brouillon de côté avec stash
echo "# travail en cours" >> README.md
git stash push -m "brouillon readme"
git status
git stash pop
git restore README.md

# 2. Explorer le mode HEAD détaché puis revenir sur main
FIRST_SHA=$(git rev-list --max-parents=0 HEAD)
git checkout "$FIRST_SHA"
git status
git switch main

# 3. Consulter la boîte noire locale de Git
git reflog -n 10`,
        expected: 'git status affiche "HEAD detached at ..." puis revient proprement sur "On branch main".'
      },
      {
        id: 'd1-s8',
        title: 'Étape 8 — Installer un vrai Hook de sécurité .git/hooks/pre-commit',
        goal: 'Automatiser le blocage local des balises de conflit oubliées et des secrets écrits en dur avant même la création du commit.',
        commands: `cat << 'EOF' > .git/hooks/pre-commit
#!/usr/bin/env bash
set -euo pipefail
if grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src/ 2>/dev/null; then
  echo "[BLOQUÉ] Marqueurs de conflit détectés dans src/ !"
  exit 1
fi
if grep -rnE '(API_SECRET|DB_PASSWORD)\s*=' src/ 2>/dev/null; then
  echo "[BLOQUÉ] Secret codé en dur détecté dans src/ !"
  exit 1
fi
echo "[PRE-COMMIT OK] Aucun conflit ni secret détecté."
EOF

chmod +x .git/hooks/pre-commit

# Test réel : tenter de commiter un secret -> le hook doit refuser !
echo 'API_SECRET = "sk_live_123456"' >> src/config.py
git add src/config.py
git commit -m "test: secret interdit" || echo "Parfait : le hook a bloqué le commit !"

# Nettoyage du test
git restore --staged src/config.py
git restore src/config.py`,
        expected: '[BLOQUÉ] Secret codé en dur détecté dans src/ ! — Git refuse d’enregistrer le commit.'
      }
    ],
    checklist: [
      'Git, Python 3 et open-vm-tools-desktop installés sur ma VM Ubuntu 24.04.',
      'Clé SSH Ed25519 générée et identité Git configurée.',
      'Dépôt Python pulse-order initialisé, commité et relié à origin.',
      'Branche feature créée, fusionnée (--no-ff) et taggée v0.1.0.',
      'Conflit réel provoqué sur src/config.py, nettoyé dans nano et résolu proprement.',
      'Fichier .env retiré de Git via git rm --cached tout en restant sur disque.',
      'Hook .git/hooks/pre-commit actif et testé contre une fuite de secret.'
    ]
  },

  'day-02': {
    title: 'TP Jour 2 : Intégration Continue (CI) Réelle sur VM Ubuntu — Python 3, Tornado, Ruff & Pytest',
    environmentBadge: 'Ubuntu 24.04 LTS · Python 3.12 · Tornado · Ruff · Pytest',
    intro:
      'Nous continuons dans le dépôt ~/bootcamp-cicd/pulse-order créé au Jour 1. Vous allez construire une vraie API web Tornado, installer le linter Ruff, écrire des tests unitaires et d’intégration HTTP réels, et automatiser un portail CI Fail-Fast avec seuil de couverture >= 80 %.',
    prerequisites: [
      'Avoir terminé le TP Jour 1 (dépôt ~/bootcamp-cicd/pulse-order contenant src/config.py et .gitignore).',
      'VM Ubuntu 24.04 LTS connectée à Internet (mode NAT) pour installer Tornado, Ruff et Pytest via pip.'
    ],
    steps: [
      {
        id: 'd2-s0',
        title: 'Étape 0 — Créer un environnement virtuel Python (.venv) et installer Tornado, Ruff & Pytest',
        goal: 'Isoler les dépendances du projet dans .venv (bonne pratique obligatoire sur Ubuntu 24.04) et figer les versions dans requirements.txt.',
        commands: `cd ~/bootcamp-cicd/pulse-order
python3 -m venv .venv
source .venv/bin/activate

pip install --upgrade pip
pip install tornado==6.4.2 ruff==0.9.6 pytest==8.3.4 pytest-cov==6.0.0
pip freeze > requirements.txt
cat requirements.txt`,
        expected: 'Votre invite de terminal affiche (.venv) au début de la ligne et requirements.txt liste tornado==6.4.2, ruff, pytest et pytest-cov.'
      },
      {
        id: 'd2-s1',
        title: 'Étape 1 — Créer le moteur métier (src/pricing.py) et le serveur web Tornado (src/app.py)',
        goal: 'Séparer proprement la logique métier pure (facile à tester unitairement) des handlers HTTP Tornado (/healthz et /api/quote).',
        commands: `mkdir -p src tests scripts
touch src/__init__.py tests/__init__.py

cat << 'EOF' > src/pricing.py
from src.config import DEFAULT_TAX_RATE, PROMO_CODES

FREE_SHIPPING_THRESHOLD = 100.0
STANDARD_SHIPPING_FEE = 12.0


def calculate_order_summary(items, promo_code=None, tax_rate=DEFAULT_TAX_RATE):
    if not isinstance(items, list) or len(items) == 0:
        raise ValueError("La commande doit contenir au moins un article.")
    if tax_rate < 0 or tax_rate > 0.5:
        raise ValueError("Le taux de TVA doit être compris entre 0 et 0.5.")

    subtotal = 0.0
    for item in items:
        price = item.get("price", -1)
        qty = item.get("quantity", 0)
        if not isinstance(price, (int, float)) or price < 0 or qty <= 0:
            raise ValueError(f"Article invalide : {item.get('name', 'inconnu')}")
        subtotal += price * qty

    normalized = promo_code.strip().upper() if promo_code else None
    discount_rate = PROMO_CODES.get(normalized, 0.0) if normalized else 0.0
    discount_amount = round(subtotal * discount_rate, 2)
    discounted_subtotal = round(subtotal - discount_amount, 2)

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
    }
EOF

cat << 'EOF' > src/app.py
import json
import os
import tornado.ioloop
import tornado.web
from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary


class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        self.write({"status": "ok", "service": SERVICE_NAME})


class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        try:
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"),
                payload.get("promo_code"),
                payload.get("tax_rate", 0.08),
            )
            self.set_status(200)
            self.write({"ok": True, "quote": summary})
        except (ValueError, json.JSONDecodeError) as exc:
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})


def make_app():
    return tornado.web.Application(
        [
            (r"/healthz", HealthHandler),
            (r"/api/quote", QuoteHandler),
        ]
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8888"))
    app = make_app()
    app.listen(port, address="0.0.0.0")
    print(f"Serveur Tornado {SERVICE_NAME} démarré sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()
EOF`,
        expected: 'Les deux modules src/pricing.py et src/app.py sont créés proprement.'
      },
      {
        id: 'd2-s2',
        title: 'Étape 2 — Démarrer votre serveur Tornado et vérifier avec curl',
        goal: 'Constater que votre serveur Tornado répond en direct sur Ubuntu avant d’écrire les tests automatisés.',
        commands: `# Démarrer Tornado en arrière-plan pour le test rapide, puis l'arrêter proprement
python -m src.app &
TORNADO_PID=$!
sleep 1

curl -s http://127.0.0.1:8888/healthz && echo ""
curl -s -X POST http://127.0.0.1:8888/api/quote \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Livre DevOps","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

kill $TORNADO_PID`,
        expected: '{"status": "ok", "service": "pulse-order"} puis {"ok": true, "quote": {..., "total": 129.6, "applied_promo": "DEVOPS20"}}.'
      },
      {
        id: 'd2-s3',
        title: 'Étape 3 — Configurer le Linter Statique Ruff et Pytest (pyproject.toml)',
        goal: 'Mettre en place l’analyse statique automatique (erreurs de syntaxe, imports inutilisés, variables non définies, bugs courants).',
        commands: `cat << 'EOF' > pyproject.toml
[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "W", "B"]

[tool.pytest.ini_options]
pythonpath = ["."]
EOF

ruff check .`,
        expected: 'All checks passed! (code de sortie 0).'
      },
      {
        id: 'd2-s4',
        title: 'Étape 4 — Écrire les Tests Unitaires (Modèle AAA : tests/test_pricing.py)',
        goal: 'Tester en quelques millisecondes les règles métier (frais de port, code promo DEVOPS20, arrondis et cas d’erreur) sans lancer de serveur réseau.',
        commands: `cat << 'EOF' > tests/test_pricing.py
import pytest
from src.pricing import calculate_order_summary


def test_standard_order_below_free_shipping():
    # Arrange
    items = [{"name": "Clavier", "price": 60, "quantity": 1}]
    # Act
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    # Assert
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0


def test_promo_devops20_and_free_shipping():
    items = [{"name": "Livre Cloud", "price": 50, "quantity": 3}]
    result = calculate_order_summary(items, promo_code="devops20", tax_rate=0.08)
    assert result["discounted_subtotal"] == 120.0
    assert result["shipping"] == 0.0
    assert result["total"] == 129.6
    assert result["applied_promo"] == "DEVOPS20"


def test_rejects_empty_cart_and_negative_price():
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])

    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Bug", "price": -5, "quantity": 1}])
EOF

pytest -v tests/test_pricing.py`,
        expected: '3 passed in ~0.05s.'
      },
      {
        id: 'd2-s5',
        title: 'Étape 5 — Écrire les Tests d’Intégration HTTP Tornado (tests/test_api_integration.py)',
        goal: 'Utiliser tornado.testing.AsyncHTTPTestCase pour envoyer de vraies requêtes HTTP sur /healthz et POST /api/quote.',
        commands: `cat << 'EOF' > tests/test_api_integration.py
import json
from tornado.testing import AsyncHTTPTestCase
from src.app import make_app


class TestPulseOrderTornadoApi(AsyncHTTPTestCase):
    def get_app(self):
        return make_app()

    def test_healthz_returns_200(self):
        response = self.fetch("/healthz")
        assert response.code == 200
        body = json.loads(response.body)
        assert body["status"] == "ok"

    def test_quote_endpoint_calculates_valid_order(self):
        payload = json.dumps({
            "items": [{"name": "Dock USB-C", "price": 60, "quantity": 2}],
            "promo_code": "BOOTCAMP10",
            "tax_rate": 0.10,
        })
        response = self.fetch("/api/quote", method="POST", body=payload)
        assert response.code == 200
        body = json.loads(response.body)
        assert body["ok"] is True
        assert body["quote"]["discounted_subtotal"] == 108.0
        assert body["quote"]["shipping"] == 0.0
        assert body["quote"]["total"] == 118.8

    def test_quote_endpoint_rejects_empty_items_with_400(self):
        response = self.fetch("/api/quote", method="POST", body=json.dumps({"items": []}))
        assert response.code == 400
        body = json.loads(response.body)
        assert body["ok"] is False
EOF

pytest -v tests/test_api_integration.py`,
        expected: '3 passed — les routes HTTP Tornado /healthz et /api/quote sont vérifiées automatiquement.'
      },
      {
        id: 'd2-s6',
        title: 'Étape 6 — Assembler le Portail CI Fail-Fast avec Couverture >= 80 %',
        goal: 'Réunir Ruff + Pytest + Couverture dans un seul script exécutable scripts/ci-gate.sh qui échoue immédiatement (set -e) au premier problème.',
        commands: `cat << 'EOF' > scripts/ci-gate.sh
#!/usr/bin/env bash
set -euo pipefail

echo "==> [1/2] Analyse Statique Python (Ruff)"
ruff check .

echo "==> [2/2] Tests Unitaires + Intégration Tornado + Couverture >= 80%"
pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80

echo "==> [CI VERT] Code Python/Tornado propre, testé et couvert >= 80% !"
EOF

chmod +x scripts/ci-gate.sh
./scripts/ci-gate.sh`,
        expected: '6 passed, couverture totale ~90%+ (>= 80%), et "[CI VERT] Code Python/Tornado propre, testé et couvert >= 80% !".'
      },
      {
        id: 'd2-s7',
        title: 'Étape 7 — Expérience « Casser & Réparer » puis Push sur Git',
        goal: 'Vérifier sur votre VM Ubuntu que le portail CI bloque réellement une faute Linter ET une régression métier avant de commiter.',
        commands: `# 1. Test Fail-Fast Linter : injecter un import inutilisé
sed -i '1i import os' src/pricing.py
./scripts/ci-gate.sh || echo "Ruff a bien bloqué le pipeline avant Pytest !"
git checkout -- src/pricing.py 2>/dev/null || sed -i '1d' src/pricing.py

# 2. Test Régression Métier : casser FREE_SHIPPING_THRESHOLD (100 -> 500)
sed -i 's/FREE_SHIPPING_THRESHOLD = 100.0/FREE_SHIPPING_THRESHOLD = 500.0/' src/pricing.py
./scripts/ci-gate.sh || echo "Pytest a bien attrapé la régression métier !"
sed -i 's/FREE_SHIPPING_THRESHOLD = 500.0/FREE_SHIPPING_THRESHOLD = 100.0/' src/pricing.py

# 3. Validation finale au vert et commit Git
./scripts/ci-gate.sh
git add requirements.txt pyproject.toml src/ tests/ scripts/ci-gate.sh
git commit -m "feat(ci): ajout API Tornado, linter Ruff, tests Pytest et couverture >= 80%"
git push origin main`,
        expected: 'Chaque panne est bloquée avec un code de sortie différent de 0, puis la validation finale passe au vert et est poussée sur origin.'
      }
    ],
    checklist: [
      'Environnement virtuel .venv créé et Tornado/Ruff/Pytest figés dans requirements.txt.',
      'Serveur web Tornado (/healthz et POST /api/quote) testé en direct avec curl.',
      'Ruff configuré dans pyproject.toml et exécuté sans erreur.',
      'Tests unitaires (test_pricing.py) et tests d’intégration Tornado (test_api_integration.py) verts.',
      'Portail ./scripts/ci-gate.sh validé avec une couverture réelle >= 80 %.',
      'Panne Linter et panne métier provoquées, bloquées par la CI, puis réparées et poussées sur Git.'
    ]
  },

  'day-03': {
    title: 'TP Jour 3 : Docker Engine, Dockerfile Durci (Python/Tornado), SHA-256 & SBOM sur VM Ubuntu',
    environmentBadge: 'Ubuntu 24.04 LTS · Docker Engine · Python 3.12 · Tornado · SHA-256',
    intro:
      'Dans ce TP, vous installez Docker Engine sur votre VM Ubuntu 24.04, conteneurisez votre API Tornado en appliquant les 6 règles de sécurité de production, exportez un artefact immuable avec empreinte SHA-256 et générez son inventaire SBOM.',
    prerequisites: [
      'Avoir terminé le TP Jour 2 (API Tornado + requirements.txt + tests verts dans ~/bootcamp-cicd/pulse-order).',
      'VM Ubuntu 24.04 LTS connectée à Internet (mode NAT) pour télécharger Docker Engine et l’image python:3.12.8-slim.'
    ],
    steps: [
      {
        id: 'd3-s0',
        title: 'Étape 0 — Installer Docker Engine officiellement sur Ubuntu 24.04 LTS',
        goal: 'Configurer le dépôt officiel Docker, installer docker-ce et autoriser votre utilisateur Ubuntu à exécuter docker sans sudo.',
        commands: `sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Ajouter votre utilisateur au groupe docker (évite de taper sudo à chaque commande)
sudo usermod -aG docker "$USER"
newgrp docker

docker --version
docker run --rm hello-world`,
        expected: 'Hello from Docker! This message shows that your installation appears to be working correctly.'
      },
      {
        id: 'd3-s1',
        title: 'Étape 1 — Écrire .dockerignore et un Dockerfile de Production sécurisé',
        goal: 'Exclure .git/.env/.venv du contexte Docker, épingler python:3.12.8-slim, optimiser le cache par couches, créer USER appuser, ajouter HEALTHCHECK et CMD en tableau JSON.',
        commands: `cd ~/bootcamp-cicd/pulse-order

cat << 'EOF' > .dockerignore
.git
.venv
.env
.env.*
__pycache__
*.pyc
.pytest_cache
.coverage
tests
dist
*.log
EOF

cat << 'EOF' > Dockerfile
FROM python:3.12.8-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8888

WORKDIR /app

# 1. Créer un utilisateur système non-root dédié
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser

# 2. Copier requirements.txt avant src/ pour profiter du cache par couches
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 3. Copier uniquement le code applicatif avec droits appuser
COPY --chown=appuser:appgroup src/ ./src/

EXPOSE 8888

USER appuser

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/healthz', timeout=2)" || exit 1

CMD ["python", "-m", "src.app"]
EOF`,
        expected: 'Les fichiers .dockerignore et Dockerfile respectent les 6 règles d’or de sécurité.'
      },
      {
        id: 'd3-s2',
        title: 'Étape 2 — Construire l’image Docker et observer le Cache par Couches',
        goal: 'Construire pulse-order-tornado:1.0.0, inspecter sa taille et ses couches, puis relancer le build pour constater la vitesse du cache.',
        commands: `docker build -t pulse-order-tornado:1.0.0 .
docker images pulse-order-tornado
docker history pulse-order-tornado:1.0.0

# Relancez immédiatement pour observer le mode CACHED (< 1 seconde) :
docker build -t pulse-order-tornado:1.0.0 .`,
        expected: 'Le second build affiche CACHED sur toutes les étapes et termine en moins de 1 seconde.'
      },
      {
        id: 'd3-s3',
        title: 'Étape 3 — Lancer le conteneur Tornado et vérifier non-root, HEALTHCHECK & API',
        goal: 'Vérifier concrètement que le conteneur tourne sous appuser (et non root), que HEALTHCHECK passe à healthy et que l’API répond sur le port 8888.',
        commands: `docker run -d --name pulse-order-test -p 8888:8888 pulse-order-tornado:1.0.0

# 1. Preuve d'isolation sécurité (doit afficher appuser, JAMAIS root)
docker exec pulse-order-test whoami

# 2. Test HTTP en direct sur le conteneur Tornado
curl -s http://127.0.0.1:8888/healthz && echo ""
curl -s -X POST http://127.0.0.1:8888/api/quote \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Docker Book","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

# 3. Vérifier la sonde HEALTHCHECK intégrée
sleep 16
docker inspect --format='{{.State.Health.Status}}' pulse-order-test

# 4. Supprimer le conteneur de test
docker rm -f pulse-order-test`,
        expected: 'whoami retourne "appuser", /api/quote retourne total: 129.6, et Health.Status affiche "healthy".'
      },
      {
        id: 'd3-s4',
        title: 'Étape 4 — Exporter l’Artefact .tar.gz, calculer SHA-256 et générer le SBOM',
        goal: 'Produire un artefact binaire transportable accompagné de son empreinte SHA-256 et de la liste exacte des paquets Python embarqués (sbom.json).',
        commands: `mkdir -p dist
docker save pulse-order-tornado:1.0.0 | gzip > dist/pulse-order-tornado-1.0.0.tar.gz
sha256sum dist/pulse-order-tornado-1.0.0.tar.gz > dist/sha256sums.txt
cat dist/sha256sums.txt
sha256sum -c dist/sha256sums.txt

python3 - << 'EOF'
import json, subprocess, datetime
deps = subprocess.check_output(
    ["docker", "run", "--rm", "pulse-order-tornado:1.0.0", "pip", "freeze"],
    text=True,
).strip().splitlines()
sbom = {
    "service": "pulse-order-tornado",
    "version": "1.0.0",
    "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "packages": deps,
}
with open("dist/sbom.json", "w") as f:
    json.dump(sbom, f, indent=2)
print("SBOM généré dans dist/sbom.json :", len(deps), "paquets recensés.")
EOF
cat dist/sbom.json`,
        expected: 'dist/pulse-order-tornado-1.0.0.tar.gz: OK et dist/sbom.json affiche la liste exacte des dépendances.'
      },
      {
        id: 'd3-s5',
        title: 'Étape 5 — Expérience d’Intégrité : détecter 1 octet corrompu avec sha256sum',
        goal: 'Constater en direct qu’un seul octet modifié après le build invalide immédiatement la signature cryptographique.',
        commands: `cp dist/pulse-order-tornado-1.0.0.tar.gz dist/tampered.tar.gz
printf "X" >> dist/tampered.tar.gz
sed 's/pulse-order-tornado-1.0.0.tar.gz/tampered.tar.gz/' dist/sha256sums.txt > dist/tampered.sha256

sha256sum -c dist/tampered.sha256 || echo "Parfait : sha256sum a bloqué l'artefact altéré !"
rm -f dist/tampered.tar.gz dist/tampered.sha256`,
        expected: 'dist/tampered.tar.gz: FAILED — preuve concrète de la protection contre la corruption.'
      },
      {
        id: 'd3-s6',
        title: 'Étape 6 — Ignorer dist/, commiter le Dockerfile et poser le Tag v1.0.0',
        goal: 'Ne jamais commiter les grosses archives binaires dans Git, mais versionner Dockerfile et .dockerignore.',
        commands: `grep -qxF "dist/" .gitignore || echo "dist/" >> .gitignore
git add .gitignore .dockerignore Dockerfile
git commit -m "feat(docker): ajout Dockerfile Python 3.12/Tornado durci et .dockerignore"
git tag -a v1.0.0 -m "Première image Docker de production PulseOrder"
git push origin main --tags`,
        expected: 'Commit propre poussé sur origin avec le tag v1.0.0.'
      }
    ],
    checklist: [
      'Docker Engine installé officiellement sur Ubuntu 24.04 et utilisable sans sudo.',
      'Dockerfile durci écrit (python:3.12.8-slim, USER appuser, HEALTHCHECK, CMD JSON, .dockerignore).',
      'Image pulse-order-tornado:1.0.0 construite et cache par couches observé.',
      'Conteneur vérifié en non-root (whoami = appuser) avec sonde healthy et API /api/quote OK.',
      'Artefact .tar.gz exporté avec sha256sums.txt, SBOM généré et test d’altération détecté.',
      'Dockerfile et .dockerignore commités et taggés v1.0.0 dans Git.'
    ]
  }
};
