// Synthèse Fil Rouge de Bout en Bout : « Du Code à la Production »
// Parcours complet et exécutable d'un Ingénieur DevOps professionnel livrant une API Python 3.12 + Tornado
// de la première ligne de code jusqu'à la production Zero-Downtime supervisée et protégée par Rollback < 1s.

export const CAPSTONE_E2E_FR = {
  title: 'Du Code à la Production : Le Parcours Réel d’un Ingénieur DevOps de A à Z',
  badge: 'Synthèse Finale Fil Rouge · Python 3.12 + Tornado · 10 Phases Réelles Bout-en-Bout',
  intro:
    "Durant ces 5 jours, vous avez maîtrisé chaque brique séparément (Git, CI/Pytest, Docker/Trivy, Jenkins/Vault, Nginx Blue-Green/SRE). Dans la vraie vie d'une banque, d'un éditeur SaaS ou d'un opérateur critique, ces briques forment UNE SEULE chaîne continue ininterrompue. Cette page réunit toute l'essence du bootcamp à travers le parcours exact que suit un Ingénieur DevOps professionnel pour transformer une demande métier sur l'application Tornado PulseOrder en un service en production hautement disponible, sécurisé, observé et réversible en moins d'une seconde.",

  valueStreamMermaid: `flowchart LR
  subgraph DEV["1. Poste Dev & Gouvernance (J1-J2)"]
    P1["Phase 1 : Git Propre\nBranche + Hook Pre-Commit"] --> P2["Phase 2 : Tornado 12-Factor\n/livez · /readyz · /metrics"]
    P2 --> P3["Phase 3 : Portail CI Local\nRuff · Bandit · Pytest >=85%"]
    P3 --> P4["Phase 4 : Revue & Tag\nMerge --no-ff · Tag v1.0.0"]
  end
  subgraph FACTORY["2. Usine Logicielle & Sécurité (J3-J4)"]
    P5["Phase 5 : Image Durcie\nslim · appuser · PID 1"] --> P6["Phase 6 : Supply Chain\nTrivy · SBOM · SHA-256 · Registry"]
    P6 --> P7["Phase 7 : Secrets Vault\nKV v2 · Policy · AppRole"]
    P7 --> P8["Phase 8 : Jenkinsfile\nTimeout · DAG · post always"]
  end
  subgraph PROD["3. Production Critique & SRE (J5)"]
    P9["Phase 9 : Nginx Blue/Green\n127.0.0.1:8881/8882 · reload 0ms"] --> P10["Phase 10 : SRE & Rollback <1s\nPrometheus · Auto-Stop 503 · Post-Mortem"]
  end
  P4 --> P5
  P8 --> P9`,
  valueStreamCaption:
    'La chaîne de valeur complète « From Code to Production » : aucun code n’atteint les clients sans avoir franchi 9 verrous automatisés et 1 filet de rollback instantané.',

  executiveMatrix: [
    {
      phase: '1. Cadrage & Git',
      day: 'Jour 1',
      mission: 'Isoler le changement, normaliser LF et bloquer tout secret avant même le commit.',
      outil: 'Git · .gitignore · Hook pre-commit · Gitea',
      gate: 'Zéro commit direct sur main ; rejet local des marqueurs de conflit et clés API.',
    },
    {
      phase: '2. Code 12-Factor',
      day: 'Jours 2 & 5',
      mission: 'Séparer logique métier pure et HTTP Tornado ; exposer Liveness, Readiness et Métriques.',
      outil: 'Python 3.12 (.venv) · Tornado 6.4',
      gate: 'Zéro config codée en dur ; séparation stricte /livez (vie) vs /readyz (dépendances).',
    },
    {
      phase: '3. Shift-Left CI',
      day: 'Jour 2',
      mission: 'Prouver qualité, sécurité du code/dépendances et non-régression en Fail-Fast (< 5s).',
      outil: 'Ruff · Bandit · pip-audit · Pytest (--cov-branch)',
      gate: 'set -euo pipefail : 0 alerte AST/SAST, 0 CVE pip, couverture de branches >= 85 %.',
    },
    {
      phase: '4. Revue & Release',
      day: 'Jour 1',
      mission: 'Relire le diff ligne par ligne, fusionner avec traçabilité et sceller la version.',
      outil: 'Pull Request · git merge --no-ff · git tag -a',
      gate: 'Approbation pair + CI verte obligatoire ; Tag annoté immuable v1.0.0.',
    },
    {
      phase: '5. Conteneur Durci',
      day: 'Jour 3',
      mission: 'Empaqueter une seule fois l’application et Python dans un moule immuable non-root.',
      outil: 'Docker Engine · Dockerfile · .dockerignore',
      gate: 'Image épinglée slim, uid=10001 (non-root), cache optimisé, CMD exec PID 1.',
    },
    {
      phase: '6. Supply Chain',
      day: 'Jour 3',
      mission: 'Auditer les CVE OS/Python, inventorier les paquets et publier par empreinte SHA-256.',
      outil: 'Trivy · SBOM JSON · sha256sum · Registry :5000',
      gate: '0 CVE CRITICAL non traitée ; Digest @sha256:... enregistré dans le Registry interne.',
    },
    {
      phase: '7. Secrets Vault',
      day: 'Jour 4',
      mission: 'Externaliser mots de passe et clés de signature avec jetons éphémères moindre privilège.',
      outil: 'HashiCorp Vault (:8200) · Policy HCL · AppRole',
      gate: 'Zéro secret dans Git, ARG/ENV Docker ou Jenkinsfile ; bail mémoire de 15 minutes.',
    },
    {
      phase: '8. Orchestration',
      day: 'Jour 4',
      mission: 'Automatiser toute l’usine dans un pipeline versionné, borné dans le temps et auto-nettoyant.',
      outil: 'Jenkins LTS (:8090) · Jenkinsfile déclaratif',
      gate: 'timeout(10m) + Smoke Test sur loopback + nettoyage garanti post { always }.',
    },
    {
      phase: '9. Prod Zero-Downtime',
      day: 'Jour 5',
      mission: 'Livrer en plein jour sans couper une seule connexion active ni exposer les ports internes.',
      outil: 'Nginx Reverse Proxy · Blue/Green (:8881/:8882)',
      gate: 'Ports liés à 127.0.0.1 ; sonde /readyz HTTP 200 validée AVANT nginx -t && reload.',
    },
    {
      phase: '10. SRE & Rollback',
      day: 'Jour 5',
      mission: 'Mesurer les signaux d’or en continu, bloquer les versions dégradées et revenir en < 1s.',
      outil: 'Prometheus (:9090) · Rollback Warm Standby',
      gate: 'Auto-abandon si /readyz = 503 ; Rollback < 1s vers le slot chaud + Post-Mortem sans blâme.',
    },
  ],

  phases: [
    {
      id: 'cap-p1',
      phaseNumber: 1,
      dayRef: 'day-01',
      dayBadge: 'Essence Jour 1 · Git & Gouvernance',
      title: 'Phase 1 — Initialiser l’Espace Souverain, Verrouiller Git & Poser le Bouclier Pre-Commit',
      whySenior:
        "Un professionnel ne commence jamais par coder à la volée dans un dossier non versionné ni directement sur main. Avant d'écrire une seule ligne de Python, il fige les règles d'hygiène du dépôt (.gitignore, normalisation LF .gitattributes), relie un dépôt distant souverain (origin), active un hook pre-commit bloquant les fuites de secrets dès le poste du développeur, et ouvre une branche de travail isolée.",
      gate: 'Dépôt initialisé sur main, hook pre-commit exécutable (chmod +x) actif, remote origin connecté et branche feature/tornado-prod ouverte.',
      commands: `# 0. Vérifier / installer les prérequis système Ubuntu 24.04 LTS (Git, Python 3.12 venv, curl, jq, gnupg, nano) :
sudo apt update
sudo apt install -y git python3 python3-venv python3-pip curl wget jq gnupg ca-certificates nano

# 1. Créer un espace propre dédié au projet fil rouge complet + son serveur Git souverain
rm -rf ~/bootcamp-e2e ~/serveur-git/pulse-e2e.git
mkdir -p ~/bootcamp-e2e/pulse-prod/src ~/bootcamp-e2e/pulse-prod/tests ~/bootcamp-e2e/pulse-prod/scripts ~/serveur-git
cd ~/bootcamp-e2e/pulse-prod

git init -b main
git config user.name "DevOps Senior"
git config user.email "sre@pulse-banque.interne"
git config pull.rebase false
git config rerere.enabled true

# Ouvrir .gitignore avec nano :
nano .gitignore
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
.env
.env.*
.venv/
__pycache__/
*.pyc
.pytest_cache/
.ruff_cache/
.coverage
coverage.xml
dist/
wheels/
*.log

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir .gitattributes avec nano :
nano .gitattributes
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
* text=auto eol=lf
*.sh text eol=lf
*.py text eol=lf
Dockerfile text eol=lf
Jenkinsfile text eol=lf

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir .git/hooks/pre-commit avec nano :
nano .git/hooks/pre-commit
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail
if grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src/ tests/ 2>/dev/null; then
  echo "[PRE-COMMIT BLOQUÉ] Balises de conflit Git oubliées !"
  exit 1
fi
if grep -rnE "(API_SECRET|DB_PASSWORD|PRIVATE_KEY)[[:space:]]*=[[:space:]]*['\\"][^'\\"]+['\\"]" src/ 2>/dev/null; then
  echo "[PRE-COMMIT BLOQUÉ] Secret codé en dur détecté dans src/ !"
  exit 1
fi

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x .git/hooks/pre-commit

# 2. Créer le dépôt distant souverain (origin), sceller le socle et basculer sur une branche feature :
git init --bare ~/serveur-git/pulse-e2e.git
git remote add origin ~/serveur-git/pulse-e2e.git
git add .gitignore .gitattributes
git commit -m "chore(repo): socle Git souverain avec .gitignore et normalisation LF"
git push -u origin main
git switch -c feature/tornado-prod`,
      expected:
        "Switched to a new branch 'feature/tornado-prod' — socle propre poussé sur origin et protégé par le hook pre-commit.",
    },
    {
      id: 'cap-p2',
      phaseNumber: 2,
      dayRef: 'day-02',
      dayBadge: 'Essence Jours 2 & 5 · Architecture Tornado 12-Factor & SRE',
      title: 'Phase 2 — Développer l’Application Web Tornado Prête pour la Production (/livez, /readyz, /api/quote, /metrics)',
      whySenior:
        "Voici la différence majeure entre un tutoriel débutant et une vraie API de production : (1) le calcul métier pur (src/pricing.py) est totalement découplé du serveur HTTP (src/app.py), (2) toute la configuration vient des variables d'environnement (12-Factor), (3) on sépare la sonde de vie (/livez : le processus Python répond-il ?) de la sonde de disponibilité (/readyz & /healthz : les dépendances critiques sont-elles prêtes à recevoir des clients ?), et (4) l'application expose nativement ses compteurs Prometheus sur /metrics !",
      gate: 'Environnement .venv isolé avec versions figées (==) et 3 modules Python propres (config.py, pricing.py, app.py).',
      commands: `cd ~/bootcamp-e2e/pulse-prod
python3 -m venv .venv
source .venv/bin/activate
touch src/__init__.py tests/__init__.py

# Ouvrir requirements.txt avec nano :
nano requirements.txt
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
tornado==6.4.2
pytest==8.3.4
pytest-cov==6.0.0
ruff==0.9.6
bandit==1.8.3

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
pip install --upgrade pip && pip install -r requirements.txt

# Ouvrir src/config.py avec nano :
nano src/config.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
SERVICE_NAME = "pulse-order-prod"
DEFAULT_TAX_RATE = 0.08
FREE_SHIPPING_THRESHOLD = 100.0
STANDARD_SHIPPING_FEE = 12.0
PROMO_CODES = {
    "BOOTCAMP10": 0.10,
    "DEVOPS20": 0.20,
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir src/pricing.py avec nano :
nano src/pricing.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
from src.config import (
    DEFAULT_TAX_RATE,
    FREE_SHIPPING_THRESHOLD,
    PROMO_CODES,
    STANDARD_SHIPPING_FEE,
)


def calculate_order_summary(items, promo_code=None, tax_rate=DEFAULT_TAX_RATE):
    if not isinstance(items, list) or len(items) == 0:
        raise ValueError("La commande doit contenir au moins un article.")
    if not isinstance(tax_rate, int | float) or tax_rate < 0 or tax_rate > 0.5:
        raise ValueError("Le taux de TVA doit être compris entre 0 et 0.5.")

    subtotal = 0.0
    for item in items:
        price = item.get("price", -1)
        qty = item.get("quantity", 0)
        if not isinstance(price, int | float) or price < 0 or not isinstance(qty, int) or qty <= 0:
            raise ValueError(f"Article invalide : {item.get('name', 'inconnu')}")
        subtotal += price * qty

    clean_promo = promo_code.strip().upper() if isinstance(promo_code, str) else ""
    normalized = clean_promo or None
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

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir src/app.py avec nano :
nano src/app.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json
import os
import signal

import tornado.httpserver
import tornado.ioloop
import tornado.web

from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary

METRICS = {"quotes_ok_total": 0, "quotes_4xx_total": 0, "readiness_503_total": 0}


def get_runtime_state():
    return {
        "version": os.environ.get("APP_VERSION", "1.0.0"),
        "env": os.environ.get("APP_ENV", "development"),
        "ready": os.environ.get("CACHE_READY", "true").lower() == "true",
        "has_signing_key": bool(os.environ.get("API_SIGNING_KEY", "")),
    }


class LivenessHandler(tornado.web.RequestHandler):
    """Sonde Liveness (/livez) : vérifie uniquement que l'event-loop Python n'est pas gelée."""

    def get(self):
        state = get_runtime_state()
        self.set_header("Content-Type", "application/json")
        self.set_status(200)
        self.write({"alive": True, "service": SERVICE_NAME, "version": state["version"]})


class ReadinessHandler(tornado.web.RequestHandler):
    """Sonde Readiness (/readyz et /healthz) : autorise ou coupe le routage Nginx / Kubernetes."""

    def get(self):
        state = get_runtime_state()
        self.set_header("Content-Type", "application/json")
        if not state["ready"]:
            METRICS["readiness_503_total"] += 1
            self.set_status(503)
            self.write({
                "status": "unhealthy",
                "service": SERVICE_NAME,
                "version": state["version"],
                "reason": "CACHE_READY=false",
            })
            return
        self.set_status(200)
        self.write({
            "status": "ok",
            "service": SERVICE_NAME,
            "version": state["version"],
            "env": state["env"],
            "vault_key_loaded": state["has_signing_key"],
        })


class QuoteHandler(tornado.web.RequestHandler):
    """Endpoint métier POST /api/quote protégé par validation stricte."""

    def post(self):
        state = get_runtime_state()
        self.set_header("Content-Type", "application/json")
        if not state["ready"]:
            METRICS["readiness_503_total"] += 1
            self.set_status(503)
            self.write({"ok": False, "error": "Service temporairement indisponible"})
            return
        try:
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"),
                payload.get("promo_code"),
                payload.get("tax_rate", 0.08),
            )
            METRICS["quotes_ok_total"] += 1
            self.set_status(200)
            self.write({"ok": True, "version": state["version"], "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            METRICS["quotes_4xx_total"] += 1
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})


class MetricsHandler(tornado.web.RequestHandler):
    """Exposition Prometheus native (/metrics) pour Grafana et l'alerting SRE."""

    def get(self):
        state = get_runtime_state()
        ready_num = 1 if state["ready"] else 0
        v = state["version"]
        self.set_header("Content-Type", "text/plain; version=0.0.4")
        lines = [
            "# HELP pulse_ready Disponibilite du slot (1=pret, 0=degrade)",
            "# TYPE pulse_ready gauge",
            f'pulse_ready{{version="{v}"}} {ready_num}',
            "# HELP pulse_quotes_ok_total Devis valides calcules",
            "# TYPE pulse_quotes_ok_total counter",
            f'pulse_quotes_ok_total{{version="{v}"}} {METRICS["quotes_ok_total"]}',
            "# HELP pulse_quotes_4xx_total Requetes invalides rejetees proprement",
            "# TYPE pulse_quotes_4xx_total counter",
            f'pulse_quotes_4xx_total{{version="{v}"}} {METRICS["quotes_4xx_total"]}',
            "",
        ]
        self.write("\\n".join(lines))


def make_app():
    return tornado.web.Application([
        (r"/livez", LivenessHandler),
        (r"/readyz", ReadinessHandler),
        (r"/healthz", ReadinessHandler),
        (r"/api/quote", QuoteHandler),
        (r"/metrics", MetricsHandler),
    ])


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8888"))
    server = tornado.httpserver.HTTPServer(make_app())
    server.listen(port, address="0.0.0.0")  # nosec B104

    def graceful_shutdown(signum, _frame):
        print(f"Signal {signum} reçu : arrêt gracieux du serveur Tornado...")
        server.stop()
        tornado.ioloop.IOLoop.current().add_callback_from_signal(
            tornado.ioloop.IOLoop.current().stop
        )

    signal.signal(signal.SIGTERM, graceful_shutdown)
    signal.signal(signal.SIGINT, graceful_shutdown)
    print(f"Tornado {SERVICE_NAME} prêt sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()`,
      expected:
        'Application Tornado complète avec gestionnaire SIGTERM gracieux, /livez, /readyz, /api/quote et /metrics.',
    },
    {
      id: 'cap-p3',
      phaseNumber: 3,
      dayRef: 'day-02',
      dayBadge: 'Essence Jour 2 · Qualité, Couverture de Branches & SAST',
      title: 'Phase 3 — Verrouiller le Portail CI Fail-Fast (Ruff + Bandit + Pytest Unitaires/Intégration >= 85 %)',
      whySenior:
        "Un ingénieur sérieux ne se fie jamais à un test manuel ni à un script Bash permissif. Nous écrivons à la fois les tests unitaires (cas nominaux + limites + erreurs attendues) et les tests d'intégration HTTP réels (y compris le cas dégradé HTTP 503 et l'exposition /metrics), puis nous assemblons un portail scripts/ci-gate.sh en mode strict (set -euo pipefail) qui mesure la vraie couverture de BRANCHES (--cov-branch).",
      gate: 'ruff check = 0 erreur, bandit SAST = 0 faille, 6 tests Pytest VERTS et couverture de branches >= 85 %.',
      commands: `cd ~/bootcamp-e2e/pulse-prod
source .venv/bin/activate

# Ouvrir pyproject.toml avec nano :
nano pyproject.toml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[tool.ruff]
line-length = 105
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "W", "B"]

[tool.pytest.ini_options]
pythonpath = ["."]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir tests/test_pricing.py avec nano :
nano tests/test_pricing.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import pytest

from src.pricing import calculate_order_summary


def test_nominal_order_with_shipping():
    res = calculate_order_summary([{"name": "Souris Pro", "price": 40.0, "quantity": 2}], tax_rate=0.10)
    assert res["subtotal"] == 80.0
    assert res["shipping"] == 12.0
    assert res["tax"] == 8.0
    assert res["total"] == 100.0
    assert res["applied_promo"] is None


def test_promo_code_case_insensitive_and_free_shipping():
    res = calculate_order_summary(
        [{"name": "Écran 4K", "price": 150.0, "quantity": 1}],
        promo_code="  devops20 ",
        tax_rate=0.08,
    )
    assert res["discounted_subtotal"] == 120.0
    assert res["shipping"] == 0.0
    assert res["total"] == 129.6
    assert res["applied_promo"] == "DEVOPS20"


def test_defensive_validation_rejects_bad_inputs():
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])
    with pytest.raises(ValueError, match="TVA"):
        calculate_order_summary([{"name": "A", "price": 10, "quantity": 1}], tax_rate=0.9)
    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Neg", "price": -5, "quantity": 1}])

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir tests/test_api_integration.py avec nano :
nano tests/test_api_integration.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json
import os

from tornado.testing import AsyncHTTPTestCase

from src.app import make_app


class TestTornadoProductionContract(AsyncHTTPTestCase):
    def get_app(self):
        return make_app()

    def tearDown(self):
        os.environ["CACHE_READY"] = "true"
        super().tearDown()

    def test_liveness_and_readiness_200(self):
        assert self.fetch("/livez").code == 200
        ready = self.fetch("/readyz")
        assert ready.code == 200
        assert json.loads(ready.body)["status"] == "ok"

    def test_readiness_returns_503_while_liveness_stays_200(self):
        os.environ["CACHE_READY"] = "false"
        # Le processus reste vivant (/livez = 200), mais refuse le trafic client (/readyz = 503) !
        assert self.fetch("/livez").code == 200
        assert self.fetch("/readyz").code == 503
        assert self.fetch("/api/quote", method="POST", body="{}").code == 503

    def test_quote_200_and_400_and_prometheus_metrics(self):
        ok_payload = {
            "items": [{"name": "SSD", "price": 60, "quantity": 2}],
            "promo_code": "BOOTCAMP10",
        }
        ok_resp = self.fetch("/api/quote", method="POST", body=json.dumps(ok_payload))
        assert ok_resp.code == 200
        assert json.loads(ok_resp.body)["quote"]["discounted_subtotal"] == 108.0

        bad_resp = self.fetch("/api/quote", method="POST", body=json.dumps({"items": []}))
        assert bad_resp.code == 400

        metrics_text = self.fetch("/metrics").body.decode("utf-8")
        assert "pulse_quotes_ok_total" in metrics_text
        assert "pulse_ready" in metrics_text

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir scripts/ci-gate.sh avec nano :
nano scripts/ci-gate.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail

echo "==> [1/3] Analyse Statique AST (Ruff)"
ruff check src/ tests/

echo "==> [2/3] Audit Sécurité SAST du Code Source (Bandit)"
bandit -q -r src/ -ll

echo "==> [3/3] Tests Unitaires + Intégration Tornado + Couverture de Branches >= 85%"
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=85

echo "==> [PORTAIL CI VERT] Qualité, Sécurité et Couverture validées !"

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x scripts/ci-gate.sh
./scripts/ci-gate.sh`,
      expected:
        '[PORTAIL CI VERT] 6 tests passed, 0 alerte Ruff/Bandit, couverture de branches > 85 %.',
    },
    {
      id: 'cap-p4',
      phaseNumber: 4,
      dayRef: 'day-01',
      dayBadge: 'Essence Jour 1 · Rituel Conscient, Revue & Release Tag',
      title: 'Phase 4 — Auditer son Diff, Fusionner Proprement (--no-ff) et Sceller la Release v1.0.0',
      whySenior:
        "Pas de git add . à l'aveugle : on vérifie la liste exacte des fichiers, on relit le diff dans l'Index, on crée un commit atomique conventionnel, on fusionne sur main avec un commit de fusion traçable (--no-ff, exactement comme une Pull Request approuvée sur Gitea/GitLab), puis on pose un Tag annoté immuable v1.0.0 qui déclenchera la construction de l'artefact.",
      gate: 'Historique Git propre, branche feature nettoyée et Tag annoté v1.0.0 poussé sur origin.',
      commands: `cd ~/bootcamp-e2e/pulse-prod

# 1. Rituel conscient de vérification avant commit :
git status -s
git add requirements.txt pyproject.toml src/ tests/ scripts/ci-gate.sh
git diff --staged --stat

# 2. Commit atomique conventionnel (le hook pre-commit s'exécute automatiquement !)
git commit -m "feat(api): API Tornado 12-Factor avec sondes /livez /readyz, /metrics et portail CI"
git push -u origin feature/tornado-prod

# 3. Intégration sur main (équivalent Merge Pull Request) + Tag immuable v1.0.0 :
git switch main
git merge --no-ff feature/tornado-prod -m "Merge branch 'feature/tornado-prod' into main"
git branch -d feature/tornado-prod
git tag -a v1.0.0 -m "Release v1.0.0 — API PulseOrder validée par CI"
git push origin main --tags
git log --oneline --graph --decorate -n 5`,
      expected:
        'Graphe Git lisible affichant la fusion sur main et l’ancre immuable (tag: v1.0.0).',
    },
    {
      id: 'cap-p5',
      phaseNumber: 5,
      dayRef: 'day-03',
      dayBadge: 'Essence Jour 3 · Build Once, Deploy Anywhere',
      title: 'Phase 5 — Construire l’Image Docker Durcie (Non-Root uid=10001, Cache Optimisé & PID 1 SIGTERM)',
      whySenior:
        "Nous appliquons le principe Build Once, Deploy Anywhere : l'image pulse-order-tornado:1.0.0 est construite une seule fois dans un moule Debian slim (glibc rapide pour Python), nettoyée via .dockerignore (ni .git/, ni .venv/, ni tests/), exécutée sous l'utilisateur non-root uid=10001, équipée d'un HEALTHCHECK natif et lancée en forme JSON exec (PID 1 recevant proprement SIGTERM lors des déploiements).",
      gate: 'Image construite, uid=10001(appuser) prouvé, et aucun fichier sensible embarqué dans les couches.',
      commands: `cd ~/bootcamp-e2e/pulse-prod

# 0. Installer Docker Engine automatiquement s'il n'est pas encore présent sur cette VM Ubuntu 24.04 :
if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
fi

# Ouvrir .dockerignore avec nano :
nano .dockerignore
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
.git
.gitignore
.venv
.env
.env.*
__pycache__
*.pyc
.pytest_cache
.ruff_cache
.coverage
tests
dist
*.md

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Ouvrir Dockerfile avec nano :
nano Dockerfile
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
FROM python:3.12.8-slim

ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1 \\
    PORT=8888

WORKDIR /app

RUN groupadd --system --gid 10001 appgroup && \\
    useradd --system --uid 10001 --gid appgroup --no-create-home appuser

# Couche dépendances mise en cache tant que requirements.txt ne bouge pas :
COPY requirements.txt ./
RUN pip install --no-cache-dir tornado==6.4.2

# Couche code source applicatif uniquement :
COPY --chown=appuser:appgroup src/ ./src/

USER appuser
EXPOSE 8888

HEALTHCHECK --interval=10s --timeout=2s --start-period=3s --retries=3 \\
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8888/readyz', timeout=2)" || exit 1

CMD ["python", "-m", "src.app"]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
docker build -t pulse-order-tornado:1.0.0 .

# Preuve immédiate du durcissement (doit afficher uid=10001(appuser) et un poids léger) :
docker run --rm pulse-order-tornado:1.0.0 id
docker images pulse-order-tornado:1.0.0

git add .dockerignore Dockerfile
git commit -m "build(docker): Dockerfile durci uid=10001 non-root et .dockerignore strict"
git push origin main`,
      expected:
        'uid=10001(appuser) gid=10001(appgroup) — zéro privilège root dans le conteneur.',
    },
    {
      id: 'cap-p6',
      phaseNumber: 6,
      dayRef: 'day-03',
      dayBadge: 'Essence Jour 3 · Sécurité Supply-Chain & Registry Privé',
      title: 'Phase 6 — Générer le SBOM, Scanner les CVE (Trivy), Publier au Registry Interne & Figer le Digest SHA-256',
      whySenior:
        "En entreprise réglementée, une image construite n'a pas le droit d'entrer en production tant qu'elle n'a pas son inventaire de composants (SBOM JSON en cas d'alerte type Log4Shell/OpenSSL), son rapport CVE Trivy, et son empreinte cryptographique SHA-256 publiée dans le Registry interne de l'entreprise (localhost:5000 / Harbor).",
      gate: 'dist/sbom.json généré, scan CVE exécuté et Digest immuable sha256:... enregistré sur localhost:5000.',
      commands: `cd ~/bootcamp-e2e/pulse-prod
mkdir -p dist

# 1. Démarrer le Registry Docker privé interne (:5000) s'il n'est pas déjà actif :
docker ps --format '{{.Names}}' | grep -qx 'registry-local' || \\
  docker run -d --name registry-local --restart unless-stopped -p 127.0.0.1:5000:5000 -v registry_data:/var/lib/registry registry:2

# 2. Générer l'inventaire SBOM officiel des paquets embarqués dans l'image :
# Ouvrir scripts/generate_sbom.py avec nano :
nano scripts/generate_sbom.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env python3
import datetime
import json
import os
import subprocess  # nosec B404

image = os.environ.get("IMAGE_NAME", "pulse-order-tornado:1.0.0")
os.makedirs("dist", exist_ok=True)
pkgs = subprocess.check_output(  # nosec
    ["docker", "run", "--rm", image, "pip", "freeze"], text=True
).strip().splitlines()
sbom = {
    "service": "pulse-order-prod",
    "image": image,
    "generated_at": datetime.datetime.now(datetime.UTC).isoformat(),
    "python_packages": pkgs,
}
with open("dist/sbom.json", "w", encoding="utf-8") as fh:
    json.dump(sbom, fh, indent=2)
print(f"[SBOM OK] dist/sbom.json généré ({len(pkgs)} paquets inventoriés).")

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
python3 scripts/generate_sbom.py
cat dist/sbom.json

# 3. Installer Trivy (si absent sur la VM) et scanner les vulnérabilités CVE HIGH/CRITICAL :
if ! command -v trivy >/dev/null 2>&1; then
  wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | gpg --dearmor | sudo tee /usr/share/keyrings/trivy.gpg > /dev/null
  echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee /etc/apt/sources.list.d/trivy.list > /dev/null
  sudo apt update && sudo apt install -y trivy
fi
trivy image --severity HIGH,CRITICAL pulse-order-tornado:1.0.0

# 4. Publier dans le Registry interne et extraire le Digest SHA-256 infalsifiable :
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.0.0
docker push localhost:5000/pulse-order-tornado:1.0.0
docker inspect --format='Digest immuable -> {{index .RepoDigests 0}}' localhost:5000/pulse-order-tornado:1.0.0
curl -fsS http://127.0.0.1:5000/v2/_catalog && echo ""`,
      expected:
        'SBOM écrit dans dist/sbom.json, image présente dans {"repositories":["pulse-order-tornado"]} avec son Digest sha256.',
    },
    {
      id: 'cap-p7',
      phaseNumber: 7,
      dayRef: 'day-04',
      dayBadge: 'Essence Jour 4 · Zero-Trust Secrets (HashiCorp Vault)',
      title: 'Phase 7 — Stocker les Secrets en Coffre-Fort Vault (:8200) avec Policy Moindre Privilège & AppRole',
      whySenior:
        "Où vit la clé secrète API_SIGNING_KEY de production ? Jamais dans Git, jamais dans le Dockerfile, jamais en texte clair dans un script ! Nous la plaçons dans HashiCorp Vault KV v2, créons une politique HCL en lecture seule strictement limitée à pulse-order, et générons une identité machine AppRole (RoleID + SecretID) qui délivre un jeton éphémère de 15 minutes au moment du déploiement.",
      gate: 'Secret chiffré dans Vault, Policy HCL appliquée et jeton éphémère AppRole testé avec succès.',
      commands: `cd ~/bootcamp-e2e/pulse-prod
mkdir -p vault

# 1. Démarrer Vault (:8200) s'il n'est pas déjà actif sur la VM :
docker ps --format '{{.Names}}' | grep -qx 'vault' || \\
  docker run -d --name vault --cap-add=IPC_LOCK -p 127.0.0.1:8200:8200 \\
    -e VAULT_DEV_ROOT_TOKEN_ID="bootcamp-root" \\
    -e VAULT_DEV_LISTEN_ADDRESS="0.0.0.0:8200" hashicorp/vault:1.18
sleep 2

# 2. Stocker la clé de signature de production dans Vault KV v2 :
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
  vault kv put secret/pulse-order/prod API_SIGNING_KEY="vault-hmac-prod-9f8e7d6c5b"

# 3. Écrire la Policy HCL de moindre privilège (lecture seule sur ce seul chemin) :
# Ouvrir vault/pulse-prod-read.hcl avec nano :
nano vault/pulse-prod-read.hcl
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
path "secret/data/pulse-order/prod" {
  capabilities = ["read"]
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
docker cp vault/pulse-prod-read.hcl vault:/tmp/pulse-prod-read.hcl
docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault sh -c '
  vault policy write pulse-prod-read /tmp/pulse-prod-read.hcl
  vault auth enable approle 2>/dev/null || true
  vault write auth/approle/role/pulse-deployer token_policies="pulse-prod-read" token_ttl=15m token_max_ttl=30m
'

# 4. Tester la récupération d'un secret via un jeton éphémère AppRole (exactement comme Jenkins) :
ROLE_ID=$(docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault vault read -field=role_id auth/approle/role/pulse-deployer/role-id)
SECRET_ID=$(docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault vault write -f -field=secret_id auth/approle/role/pulse-deployer/secret-id)
EPHEMERAL_TOKEN=$(curl -fsS --request POST --data "{\\"role_id\\":\\"\${ROLE_ID}\\",\\"secret_id\\":\\"\${SECRET_ID}\\"}" http://127.0.0.1:8200/v1/auth/approle/login | jq -r '.auth.client_token')
curl -fsS -H "X-Vault-Token: \${EPHEMERAL_TOKEN}" http://127.0.0.1:8200/v1/secret/data/pulse-order/prod | jq '.data.data'`,
      expected:
        '{"API_SIGNING_KEY": "vault-hmac-prod-9f8e7d6c5b"} récupéré en mémoire vive via un jeton AppRole éphémère de 15 min.',
    },
    {
      id: 'cap-p8',
      phaseNumber: 8,
      dayRef: 'day-04',
      dayBadge: 'Essence Jour 4 · Pipeline-as-Code Défensif',
      title: 'Phase 8 — Assembler le Jenkinsfile Industriel Complet (Timeout, Portail CI, Smoke Test Loopback & Nettoyage Garanti)',
      whySenior:
        "Nous codifions maintenant toute l'usine des Phases 3 à 6 dans un Jenkinsfile déclaratif versionné à la racine de Git. Remarquez les 4 signatures d'un ingénieur expérimenté : (1) timeout(10m) + disableConcurrentBuilds(), (2) réutilisation exacte de ./scripts/ci-gate.sh (zéro divergence entre le PC du dev et Jenkins !), (3) Smoke Test lié strictement à 127.0.0.1 sur un port dédié, et (4) bloc post { always } qui nettoie le conteneur temporaire quoi qu'il arrive.",
      gate: 'Jenkinsfile complet versionné dans Git et poussé vers ~/serveur-git/pulse-e2e.git.',
      commands: `cd ~/bootcamp-e2e/pulse-prod

# Ouvrir Jenkinsfile avec nano :
nano Jenkinsfile
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
pipeline {
    agent any

    options {
        timeout(time: 10, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    environment {
        IMAGE_NAME = 'localhost:5000/pulse-order-tornado'
        IMAGE_TAG  = "1.0.\${env.BUILD_NUMBER}"
        SMOKE_NAME = "e2e-smoke-\${env.BUILD_NUMBER}"
    }

    stages {
        stage('1. Portail CI (Ruff + Bandit + Pytest Branches >= 85%)') {
            steps {
                sh '''
                    set -euo pipefail
                    python3 -m venv .venv
                    . .venv/bin/activate
                    pip install --quiet -r requirements.txt
                    ./scripts/ci-gate.sh
                '''
            }
        }

        stage('2. Audit Dockerfile & Build Image Immuable') {
            steps {
                sh '''
                    set -euo pipefail
                    grep -qE '^USER appuser' Dockerfile
                    grep -qE '^HEALTHCHECK' Dockerfile
                    docker build -t "\${IMAGE_NAME}:\${IMAGE_TAG}" .
                '''
            }
        }

        stage('3. Smoke Test HTTP Isolé & Push Registry Privé') {
            when { branch 'main' }
            steps {
                sh '''
                    set -euo pipefail
                    docker run -d --name "\${SMOKE_NAME}" -p 127.0.0.1:18890:8888 "\${IMAGE_NAME}:\${IMAGE_TAG}"
                    sleep 2
                    curl -fsS http://127.0.0.1:18890/livez
                    curl -fsS http://127.0.0.1:18890/readyz
                    IMAGE_NAME="\${IMAGE_NAME}:\${IMAGE_TAG}" python3 scripts/generate_sbom.py
                    docker push "\${IMAGE_NAME}:\${IMAGE_TAG}"
                '''
            }
        }
    }

    post {
        always {
            sh 'docker rm -f "\${SMOKE_NAME}" 2>/dev/null || true'
            cleanWs()
        }
    }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
git add scripts/generate_sbom.py vault/pulse-prod-read.hcl Jenkinsfile
git commit -m "ci(pipeline): Jenkinsfile industriel complet avec SBOM, Vault policy et post always"
git push origin main
echo "Dépôt prêt pour Jenkins LTS (:8090) -> file://$HOME/serveur-git/pulse-e2e.git"`,
      expected:
        'Pipeline-as-Code complet poussé sur origin, exécutable tel quel par Jenkins LTS sur file://$HOME/serveur-git/pulse-e2e.git.',
    },
    {
      id: 'cap-p9',
      phaseNumber: 9,
      dayRef: 'day-05',
      dayBadge: 'Essence Jour 5 · Déploiement Blue/Green Zero-Downtime',
      title: 'Phase 9 — Déployer en Production derrière Nginx (Blue/Green :8881/:8882, Secret Vault & Zéro Coupure)',
      whySenior:
        "Le moment critique : mettre en ligne sans perdre une seule requête client ni exposer de port interne au réseau (contournement UFW évité grâce à -p 127.0.0.1:...). Le script deploy-blue-green.sh récupère la clé API en mémoire depuis Vault (si actif), démarre le nouveau slot, attend que /readyz ET un calcul métier POST /api/quote réussissent, vérifie nginx -t, puis exécute systemctl reload nginx tout en gardant l'ancien slot en Warm Standby !",
      gate: 'Production v1.0.0 servie sur http://127.0.0.1 (port 80 Nginx), puis basculée sans coupure vers v1.1.0 avec vault_key_loaded: true.',
      commands: `cd ~/bootcamp-e2e/pulse-prod

# 0. Installer et activer Nginx Reverse Proxy + jq s'ils ne sont pas encore présents sur la VM :
if ! command -v nginx >/dev/null 2>&1; then
  sudo apt update && sudo apt install -y nginx curl jq
  sudo systemctl enable --now nginx
fi

# 1. Préparer les images signées 1.0.0, 1.1.0 et 2.0.0 dans notre Registry local :
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:1.1.0
docker tag pulse-order-tornado:1.0.0 localhost:5000/pulse-order-tornado:2.0.0
docker push localhost:5000/pulse-order-tornado:1.1.0
docker push localhost:5000/pulse-order-tornado:2.0.0

# 2. Configurer Nginx Reverse Proxy avec en-têtes X-Forwarded-For et timeouts stricts :
echo "proxy_pass http://127.0.0.1:8881;" | sudo tee /etc/nginx/conf.d/pulse-upstream.inc >/dev/null

# Ouvrir /etc/nginx/sites-available/pulse-order avec sudo nano :
sudo nano /etc/nginx/sites-available/pulse-order
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
server {
    listen 80 default_server;
    server_name _;

    location / {
        include /etc/nginx/conf.d/pulse-upstream.inc;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_connect_timeout 3s;
        proxy_read_timeout 10s;
    }
}

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/pulse-order /etc/nginx/sites-enabled/pulse-order
sudo nginx -t && sudo systemctl reload nginx

# 3. Écrire le script industriel deploy-blue-green.sh (injection Vault en RAM + sondes + reload gracieux) :
# Ouvrir scripts/deploy-blue-green.sh avec nano :
nano scripts/deploy-blue-green.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail

VERSION="\${1:?Usage: $0 <version> [cache_ready:true|false]}"
CACHE_READY="\${2:-true}"
UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"

if grep -q "8881" "\${UPSTREAM_FILE}" 2>/dev/null; then
  ACTIVE_SLOT="blue";  ACTIVE_PORT="8881"
  NEXT_SLOT="green";   NEXT_PORT="8882"
else
  ACTIVE_SLOT="green"; ACTIVE_PORT="8882"
  NEXT_SLOT="blue";    NEXT_PORT="8881"
fi

# Lecture du secret en mémoire vive depuis Vault s'il est démarré :
SIGNING_KEY=""
if docker ps --format '{{.Names}}' | grep -qx 'vault'; then
  SIGNING_KEY=\$(docker exec -e VAULT_ADDR=http://127.0.0.1:8200 -e VAULT_TOKEN=bootcamp-root vault \\
    vault kv get -field=API_SIGNING_KEY secret/pulse-order/prod 2>/dev/null || true)
fi

echo "==> Déploiement v\${VERSION} sur slot \${NEXT_SLOT} (127.0.0.1:\${NEXT_PORT})..."
docker rm -f "pulse-\${NEXT_SLOT}" 2>/dev/null || true
docker run -d --name "pulse-\${NEXT_SLOT}" --restart unless-stopped \\
  --memory=256m --cpus=1.0 \\
  -p "127.0.0.1:\${NEXT_PORT}:8888" \\
  -e "APP_VERSION=\${VERSION}" \\
  -e "APP_ENV=production" \\
  -e "CACHE_READY=\${CACHE_READY}" \\
  -e "API_SIGNING_KEY=\${SIGNING_KEY}" \\
  "localhost:5000/pulse-order-tornado:\${VERSION}" >/dev/null

sleep 2

if curl -fsS "http://127.0.0.1:\${NEXT_PORT}/readyz" >/dev/null && \\
   curl -fsS -X POST "http://127.0.0.1:\${NEXT_PORT}/api/quote" \\
     -H "Content-Type: application/json" \\
     -d '{"items":[{"name":"Check","price":100,"quantity":1}]}' >/dev/null; then
  echo "proxy_pass http://127.0.0.1:\${NEXT_PORT};" | sudo tee "\${UPSTREAM_FILE}" >/dev/null
  sudo nginx -t && sudo systemctl reload nginx
  echo "[PROD LIVE] Trafic basculé sans coupure vers v\${VERSION} (\${NEXT_SLOT} :\${NEXT_PORT}). Slot \${ACTIVE_SLOT} gardé en Warm Standby."
else
  echo "[AUTO-STOP] Sonde /readyz en échec sur v\${VERSION} ! Destruction de la candidate, 0 impact client."
  docker rm -f "pulse-\${NEXT_SLOT}" 2>/dev/null || true
  exit 1
fi

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x scripts/deploy-blue-green.sh

# 4. Démarrer le slot initial Bleu v1.0.0 puis promouvoir v1.1.0 en Zero-Downtime !
docker rm -f pulse-blue pulse-green 2>/dev/null || true
docker run -d --name pulse-blue --restart unless-stopped -p 127.0.0.1:8881:8888 \\
  -e APP_VERSION=1.0.0 -e APP_ENV=production localhost:5000/pulse-order-tornado:1.0.0
sleep 2
./scripts/deploy-blue-green.sh 1.1.0 true
curl -fsS http://127.0.0.1/readyz | jq .
ss -tulpn | grep -E '8881|8882'`,
      expected:
        'Nginx sert {"status": "ok", "version": "1.1.0", "env": "production", "vault_key_loaded": true} et ss -tulpn confirme que 8881/8882 n’écoutent QUE sur 127.0.0.1 !',
    },
    {
      id: 'cap-p10',
      phaseNumber: 10,
      dayRef: 'day-05',
      dayBadge: 'Essence Jour 5 · Observabilité, Crise Simulée & Rollback < 1s',
      title: 'Phase 10 — Observer /metrics en Direct, Rejeter une Release Dégradée (503) & Exécuter un Rollback en < 1 Seconde',
      whySenior:
        "Un déploiement n'est terminé que lorsque l'observabilité confirme la santé réelle et que le plan de retour arrière a été prouvé sous le feu. Nous générons du vrai trafic client, lisons les compteurs Prometheus exposés sur /metrics, testons le rejet automatique d'une v2.0.0 mal initialisée (0 client impacté), puis exécutons un Rollback manuel en moins d'une seconde vers le slot en Warm Standby !",
      gate: 'Métriques Prometheus vérifiées, Auto-Stop 503 prouvé et Rollback < 1s validé en conditions réelles.',
      commands: `cd ~/bootcamp-e2e/pulse-prod

# 1. Créer le script d'urgence rollback-blue-green.sh (< 1 seconde) :
# Ouvrir scripts/rollback-blue-green.sh avec nano :
nano scripts/rollback-blue-green.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
set -euo pipefail

UPSTREAM_FILE="/etc/nginx/conf.d/pulse-upstream.inc"
if grep -q "8881" "\${UPSTREAM_FILE}" 2>/dev/null; then
  STANDBY_SLOT="green"; STANDBY_PORT="8882"
else
  STANDBY_SLOT="blue";  STANDBY_PORT="8881"
fi

curl -fsS "http://127.0.0.1:\${STANDBY_PORT}/readyz" >/dev/null
echo "proxy_pass http://127.0.0.1:\${STANDBY_PORT};" | sudo tee "\${UPSTREAM_FILE}" >/dev/null
sudo nginx -t && sudo systemctl reload nginx
echo "[ROLLBACK < 1s OK] Production restaurée sur le slot chaud \${STANDBY_SLOT} (:\${STANDBY_PORT}) :"
curl -fsS http://127.0.0.1/readyz && echo ""

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x scripts/rollback-blue-green.sh

# 2. Simuler du trafic client réel via Nginx (port 80) et lire la télémétrie Prometheus (/metrics) :
curl -fsS -X POST http://127.0.0.1/api/quote \\
  -H "Content-Type: application/json" \\
  -d '{"items":[{"name":"Serveur On-Prem","price":450,"quantity":1}],"promo_code":"DEVOPS20"}' | jq .
curl -fsS http://127.0.0.1/metrics

# 3. FILET N°1 — Tenter de déployer une v2.0.0 cassée (CACHE_READY=false -> HTTP 503) :
./scripts/deploy-blue-green.sh 2.0.0 false || echo "-> Sonde Readiness a sauvé la production (v1.1.0 toujours en ligne) !"
curl -fsS http://127.0.0.1/readyz | jq .

# 4. FILET N°2 — Déployer v2.0.0 saine, puis déclencher un Rollback d'urgence en < 1 seconde vers v1.1.0 :
./scripts/deploy-blue-green.sh 2.0.0 true
curl -fsS http://127.0.0.1/readyz | jq -c '{version, status}'
./scripts/rollback-blue-green.sh

# 5. Versionner les scripts d'exploitation finaux dans Git (zéro Configuration Drift !) :
git add scripts/deploy-blue-green.sh scripts/rollback-blue-green.sh
git commit -m "ops(cd): scripts Blue/Green Zero-Downtime avec Vault et Rollback < 1s"
git push origin main`,
      expected:
        'pulse_quotes_ok_total{version="1.1.0"} 1 sur /metrics, v2.0.0 dégradée bloquée avant bascule, puis Rollback < 1s de v2.0.0 -> v1.1.0 confirmé !',
    },
  ],

  amateurVsProTable: [
    {
      domaine: '1. Gestion du Code (Git)',
      amateur: 'Travaille sur main, tape git add . && git commit -m "fix" && git push -f en cas de pépin.',
      pro: 'Branche courte dédiée, hook pre-commit anti-secret, relecture git diff --staged, PR revue et Tag annoté.',
    },
    {
      domaine: '2. Architecture Applicative',
      amateur: 'Mélange SQL/calculs/HTTP dans 1 fichier, IP codées en dur, une route /health qui renvoie juste "OK".',
      pro: 'Logique pure isolée, config 12-Factor (ENV), arrêt SIGTERM gracieux, /livez != /readyz et /metrics natif.',
    },
    {
      domaine: '3. Tests & Couverture',
      amateur: '2 tests nominaux ou tout mocké, script Bash sans set -euo pipefail (« Faux Vert »).',
      pro: 'Pyramide AAA + cas d’erreur + intégration HTTP réelle, couverture de branches >= 85 % + SAST/SCA en Fail-Fast.',
    },
    {
      domaine: '4. Conteneurisation Docker',
      amateur: 'FROM python:latest, tourne en root (uid=0), COPY . . sans .dockerignore, -p 8888:8888 ouvert à tous.',
      pro: 'python:3.12.8-slim, USER appuser (uid=10001), cache en couches, CMD JSON PID 1 et -p 127.0.0.1:8881:8888.',
    },
    {
      domaine: '5. Traçabilité & Supply Chain',
      amateur: 'Refait docker build sur le serveur de prod ; aucune idée des versions CVE embarquées.',
      pro: 'Build Once : SBOM JSON + scan CVE Trivy + promotion du même Digest immuable @sha256 via Registry interne.',
    },
    {
      domaine: '6. Secrets & Certificats',
      amateur: 'Fichier .env commité par erreur ou mot de passe dans Jenkinsfile / Secret K8s Base64 dans Git.',
      pro: 'HashiCorp Vault KV v2 + Policy moindre privilège + jeton AppRole éphémère de 15 min injecté en RAM.',
    },
    {
      domaine: '7. Orchestration CI/CD',
      amateur: 'Job cliqué à la souris dans l’UI, pytest || true, conteneurs de test zombies saturant les ports.',
      pro: 'Jenkinsfile / YAML versionné, timeout(10m), branches protégées et nettoyage garanti post { always }.',
    },
    {
      domaine: '8. Mise en Production & SQL',
      amateur: 'docker stop && docker run (30s de 502 Bad Gateway) + systemctl restart nginx + DROP COLUMN direct.',
      pro: 'Blue/Green derrière Nginx (nginx -t && reload 0 coupure) + migrations SQL rétro-compatibles Expand & Contract.',
    },
    {
      domaine: '9. Supervision & Incident',
      amateur: 'Découvre la panne par un appel client furieux, puis bricole un fichier en SSH direct sur la prod.',
      pro: 'Alerting Prometheus sur SLI/SLO (5xx, latence p95), Rollback < 1s vers Warm Standby, puis correctif via Git.',
    },
    {
      domaine: '10. Culture d’Équipe',
      amateur: 'Cherche un coupable après la panne ; peur panique de livrer le vendredi.',
      pro: 'Post-Mortem sans blâme : chaque incident enrichit automatiquement le pipeline d’un nouveau test ou verrou.',
    },
  ],
};
