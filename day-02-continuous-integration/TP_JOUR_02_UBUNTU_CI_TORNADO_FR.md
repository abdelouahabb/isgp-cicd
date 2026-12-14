# TP Jour 2 : Intégration Continue (CI) Réelle sur VM Ubuntu — Python 3, Tornado, Ruff & Pytest

> **Environnement :** Ubuntu 24.04 LTS · Python 3.12 · Tornado · Ruff · Pytest

100 % autonome (zéro dépendance bloquante au Jour 1) : vous construisez l’API web Tornado complète (config.py + pricing.py + app.py), installez Ruff et Pytest, et automatisez un portail CI Fail-Fast avec couverture >= 80 %.

## Prérequis

- Ce TP est 100 % indépendant : tous les fichiers nécessaires (y compris src/config.py) sont inclus dans ce Jour 2 !
- VM Ubuntu 24.04 LTS (pour installer Tornado, Ruff et Pytest via pip ou votre miroir Nexus).

## Étape 0 — Installer les paquets Python/Ubuntu, créer .venv et installer Ruff, Bandit & Pytest

**Objectif :** Garantir que python3-venv et git sont présents sur Ubuntu 24.04 (même si vous démarrez sur une VM neuve au Jour 2), isoler les dépendances dans .venv, installer la suite CI/DevSecOps et figer requirements.txt.

```bash
# 1. Installer les paquets système Ubuntu 24.04 requis (sans python3-venv, "python3 -m venv" échoue !) :
sudo apt update
sudo apt install -y git python3 python3-venv python3-pip curl jq ca-certificates nano

# 2. Initialiser le dossier du projet et créer l'environnement virtuel Python isolé (.venv) :
#    (-m venv exécute le module standard Python venv ; source activate bascule pip/python dans .venv)
mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order
[ -d .git ] || git init -b main
python3 -m venv .venv
source .venv/bin/activate

# 3. Installer et épingler le serveur Tornado + toute la suite CI/DevSecOps (Linter, SAST, SCA, Tests & Couverture) :
pip install --upgrade pip
pip install tornado==6.6.1 ruff==0.9.6 bandit==1.8.3 pip-audit==2.7.3 pytest==9.0.3 pytest-cov==6.0.0
pip freeze > requirements.txt

# 4. Vérifier que chaque outil CI/DevSecOps est bien installé dans .venv :
python --version && ruff --version && bandit --version | head -n 1 && pip-audit --version && pytest --version
cat requirements.txt
```

**Résultat attendu :** Votre invite affiche (.venv) et requirements.txt liste tornado==6.6.1, ruff==0.9.6, bandit==1.8.3, pip-audit==2.7.3, pytest==9.0.3 et pytest-cov==6.0.0.

## Étape 1 — Construire et comprendre l’architecture 2 couches (src/pricing.py + src/app.py)

**Objectif :** Ne JAMAIS tout mélanger dans un seul fichier ! Nous séparons le cerveau métier pur (src/pricing.py, testable en 1 ms sans réseau) de la couche web Tornado (src/app.py, qui gère uniquement HTTP/JSON).

```bash
mkdir -p src tests scripts
# __init__.py indique à Python que src/ et tests/ sont des packages importables (from src.pricing import ...)
touch src/__init__.py tests/__init__.py

# ==============================================================================
# FICHIER 0 : src/config.py — Constantes partagées (inclus ici pour rendre le Jour 2 100 % autonome !)
# ==============================================================================
# Ouvrir src/config.py avec nano :
nano src/config.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
SERVICE_NAME = "pulse-order"
REQUEST_TIMEOUT_MS = 5000
DEFAULT_TAX_RATE = 0.08
PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}

# ==============================================================================
# FICHIER 1 : src/pricing.py — Logique métier PURE (zéro dépendance HTTP/Tornado)
# ==============================================================================
# Ouvrir src/pricing.py avec nano :
nano src/pricing.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
from src.config import DEFAULT_TAX_RATE, PROMO_CODES

# Règles métier centralisées en constantes (faciles à modifier et à tester)
FREE_SHIPPING_THRESHOLD = 100.0
STANDARD_SHIPPING_FEE = 12.0


def calculate_order_summary(items, promo_code=None, tax_rate=DEFAULT_TAX_RATE):
    # 1. Validation défensive des entrées : rejeter immédiatement toute donnée incohérente
    if not isinstance(items, list) or len(items) == 0:
        raise ValueError("La commande doit contenir au moins un article.")
    if tax_rate < 0 or tax_rate > 0.5:
        raise ValueError("Le taux de TVA doit être compris entre 0 et 0.5.")

    # 2. Calcul du sous-total brut en vérifiant chaque article (prix >= 0, quantité > 0)
    subtotal = 0.0
    for item in items:
        price = item.get("price", -1)
        qty = item.get("quantity", 0)
        if not isinstance(price, int | float) or price < 0 or qty <= 0:
            raise ValueError(f"Article invalide : {item.get('name', 'inconnu')}")
        subtotal += price * qty

    # 3. Normalisation du code promo (" devops20 " -> "DEVOPS20") pour tolérer la saisie humaine
    normalized = promo_code.strip().upper() if promo_code else None
    discount_rate = PROMO_CODES.get(normalized, 0.0) if normalized else 0.0
    discount_amount = round(subtotal * discount_rate, 2)
    discounted_subtotal = round(subtotal - discount_amount, 2)

    # 4. Frais de port offerts dès 100 € APRÈS remise, puis TVA et total arrondis au centime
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

# ==============================================================================
# FICHIER 2 : src/app.py — Couche HTTP Tornado (traduit HTTP <-> src/pricing.py)
# ==============================================================================
# Ouvrir src/app.py avec nano :
nano src/app.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json
import os

import tornado.ioloop
import tornado.web

from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary


# Handler 1 : Sonde de santé GET /healthz (utilisée par Docker, Nginx et Kubernetes !)
class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        self.write({"status": "ok", "service": SERVICE_NAME})


# Handler 2 : API métier POST /api/quote (lit le JSON, appelle pricing.py, renvoie HTTP 200 ou 400)
class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        try:
            # Décode le corps JSON envoyé par le client (ex: curl -d '{"items":[...]}')
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"),
                payload.get("promo_code"),
                payload.get("tax_rate", 0.08),
            )
            self.set_status(200)
            self.write({"ok": True, "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            # Transforme une erreur de saisie client en HTTP 400 propre (et NON en crash HTTP 500 !)
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})


# Fonction factory make_app() : indispensable pour que les tests d'intégration puissent
# instancier l'API Tornado en mémoire SANS bloquer sur IOLoop.start() !
def make_app():
    return tornado.web.Application(
        [
            (r"/healthz", HealthHandler),
            (r"/api/quote", QuoteHandler),
        ]
    )


if __name__ == "__main__":
    # Port configurable par variable d'environnement (principe 12-Factor, Jour 5)
    port = int(os.environ.get("PORT", "8888"))
    app = make_app()
    # address="0.0.0.0" : obligatoire pour accepter le trafic dans un conteneur Docker (Jour 3)
    app.listen(port, address="0.0.0.0")  # nosec B104
    print(f"Serveur Tornado {SERVICE_NAME} démarré sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()
```

> **Note :** Pourquoi cette séparation est-elle une règle d’or DevOps ? Parce que 70 % de vos bugs viennent de la logique métier (src/pricing.py) : en l’isolant de Tornado, on peut exécuter 100 tests unitaires en 50 millisecondes. Et grâce à make_app(), src/app.py reste testable en intégration HTTP sans lancer de vrai serveur à la main.

**Résultat attendu :** Les deux modules commentés src/pricing.py et src/app.py sont créés proprement.

## Étape 2 — Démarrer votre serveur Tornado et vérifier avec curl

**Objectif :** Constater que votre serveur Tornado répond en direct sur Ubuntu avant d’écrire les tests automatisés.

```bash
# Démarrer Tornado en arrière-plan (&) et capturer son PID ($!) pour l'arrêter proprement ensuite
python -m src.app &
TORNADO_PID=$!
sleep 1

# 1. Tester la sonde de santé (doit renvoyer HTTP 200 + {"status": "ok"})
curl -s http://127.0.0.1:8888/healthz && echo ""

# 2. Tester le calcul d'une vraie commande (3 x 50€ = 150€ - 20% = 120€ + 0€ port + 8% TVA = 129.6€)
#    (curl : -s = silencieux | -X POST = méthode HTTP | -H = en-tête HTTP | -d = corps JSON envoyé)
curl -s -X POST http://127.0.0.1:8888/api/quote \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Livre DevOps","price":50,"quantity":3}],"promo_code":"DEVOPS20"}' && echo ""

# Arrêter proprement le serveur de test manuel (libère le port 8888 ; wait absorbe le message "Terminated")
kill "$TORNADO_PID" && wait "$TORNADO_PID" 2>/dev/null || true
```

**Résultat attendu :** {"status": "ok", "service": "pulse-order"} puis {"ok": true, "quote": {..., "total": 129.6, "applied_promo": "DEVOPS20"}}.

## Étape 3 — Configurer le Linter Statique Ruff et Pytest (pyproject.toml)

**Objectif :** Comprendre chaque famille de règles activées dans pyproject.toml (le fichier de configuration standard moderne en Python).

```bash
# Ouvrir pyproject.toml avec nano :
nano pyproject.toml
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
[tool.ruff]
line-length = 100          # Longueur max lisible d'une ligne en Code Review
target-version = "py312"   # Cible explicitement Python 3.12 (Ubuntu 24.04)

[tool.ruff.lint]
# Familles de règles activées :
#   E = Erreurs de style PEP 8 (pycodestyle)
#   F = Imports inutilisés, variables non définies (Pyflakes)
#   W = Avertissements d'espaces/formatage
#   B = Bugs subtils Python (flake8-bugbear, ex: argument mutable par défaut)
select = ["E", "F", "W", "B"]

[tool.pytest.ini_options]
# Ajoute la racine du projet au PYTHONPATH pour que "from src.pricing import ..." fonctionne partout
pythonpath = ["."]

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# Lancer l'analyse statique (check) ET la vérification de formatage (--check = lecture seule, sans modifier) :
ruff check .
ruff format --check .
# (Si un fichier était mal mis en page : "ruff format ." le reformate automatiquement ; "ruff check --fix ." nettoie les imports morts !)
```

**Résultat attendu :** All checks passed! et "files already formatted" (code de sortie 0).

## Étape 4 — Tests Unitaires Pro : AAA, @pytest.fixture, @pytest.mark.parametrize, monkeypatch & Flags Pytest

**Objectif :** Protéger chaque règle métier critique avec les 3 patrons indispensables de Pytest (Fixture, Paramétrage multi-cas, Monkeypatch) et pratiquer les drapeaux de débogage rapide (-v, -k, -x, --lf, --durations=5).

```bash
# Ouvrir tests/test_pricing.py avec nano :
nano tests/test_pricing.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import pytest

import src.pricing as pricing_module
from src.pricing import calculate_order_summary


# 1. FIXTURE (@pytest.fixture) : fournit un panier propre et réutilisable sans duplication
@pytest.fixture
def sample_cart():
    return [{"name": "Livre Cloud", "price": 50, "quantity": 3}]


def test_standard_order_below_free_shipping():
    # Modèle AAA — Contrat : sous 100 €, les frais de port de 12 € DOIVENT être facturés
    # 1. ARRANGE (données d'entrée fixes et déterministes)
    items = [{"name": "Clavier", "price": 60, "quantity": 1}]
    # 2. ACT (appel direct à la fonction pure)
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    # 3. ASSERT (vérification de chaque champ calculé)
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0


# 2. PARAMÉTRAGE (@pytest.mark.parametrize) : 1 seule fonction -> 4 scénarios promo exécutés !
@pytest.mark.parametrize(
    "code,expected_promo,expected_discounted,expected_total",
    [
        ("devops20", "DEVOPS20", 120.0, 129.6),
        ("  BOOTCAMP10 ", "BOOTCAMP10", 135.0, 145.8),
        ("INCONNU", None, 150.0, 162.0),
        (None, None, 150.0, 162.0),
    ],
)
def test_promo_codes_parametrized(
    sample_cart, code, expected_promo, expected_discounted, expected_total
):
    result = calculate_order_summary(sample_cart, promo_code=code, tax_rate=0.08)
    assert result["applied_promo"] == expected_promo
    assert result["discounted_subtotal"] == expected_discounted
    assert result["shipping"] == 0.0
    assert result["total"] == expected_total


# 3. MONKEYPATCH : modifie une constante pour UN seul test sans polluer les autres
def test_custom_shipping_fee_with_monkeypatch(monkeypatch):
    monkeypatch.setattr(pricing_module, "STANDARD_SHIPPING_FEE", 25.0)
    result = calculate_order_summary([{"name": "Câble", "price": 20, "quantity": 1}], tax_rate=0.0)
    assert result["shipping"] == 25.0
    assert result["total"] == 45.0


def test_rejects_empty_cart_and_negative_price():
    # Contrat d'erreur : les entrées invalides doivent lever ValueError (jamais un total négatif !)
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])

    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Bug", "price": -5, "quantity": 1}])

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
# 1. Lancer tous les tests unitaires (-v = --verbose : affiche le nom de chaque cas paramétré) :
pytest -v tests/test_pricing.py

# 2. Pratiquer les drapeaux de productivité Pytest :
#    -k "promo"      : filtre uniquement les tests dont le nom contient "promo"
#    --durations=5   : affiche les 5 tests les plus lents (repère les time.sleep() parasites)
pytest -k "promo" -v tests/test_pricing.py
pytest --durations=5 -v tests/test_pricing.py
```

**Résultat attendu :** 7 passed in ~0.05s (dont les 4 cas paramétrés et le test monkeypatch), et pytest -k "promo" n’exécute que les 4 cas promo.

## Étape 5 — Écrire les Tests d’Intégration HTTP Tornado (tests/test_api_integration.py)

**Objectif :** Vérifier le câblage complet (routage URL + JSON + codes HTTP 200/400) grâce à tornado.testing.AsyncHTTPTestCase qui démarre un vrai serveur éphémère en local.

```bash
# Ouvrir tests/test_api_integration.py avec nano :
nano tests/test_api_integration.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import json

from tornado.testing import AsyncHTTPTestCase

from src.app import make_app


class TestPulseOrderTornadoApi(AsyncHTTPTestCase):
    # Tornado démarre automatiquement make_app() sur un port local aléatoire libre avant chaque test
    def get_app(self):
        return make_app()

    def test_healthz_returns_200(self):
        # self.fetch() envoie une VRAIE requête HTTP GET vers le serveur Tornado de test
        response = self.fetch("/healthz")
        assert response.code == 200
        body = json.loads(response.body)
        assert body["status"] == "ok"

    def test_quote_endpoint_calculates_valid_order(self):
        # Vérifie la chaîne complète : JSON POST -> QuoteHandler -> pricing.py -> JSON HTTP 200
        payload = json.dumps(
            {
                "items": [{"name": "Dock USB-C", "price": 60, "quantity": 2}],
                "promo_code": "BOOTCAMP10",
                "tax_rate": 0.10,
            }
        )
        response = self.fetch("/api/quote", method="POST", body=payload)
        assert response.code == 200
        body = json.loads(response.body)
        assert body["ok"] is True
        assert body["quote"]["discounted_subtotal"] == 108.0
        assert body["quote"]["shipping"] == 0.0
        assert body["quote"]["total"] == 118.8

    def test_quote_endpoint_rejects_empty_items_with_400(self):
        # Vérifie qu'une ValueError métier est convertie en HTTP 400 propre (pas HTTP 500 !)
        response = self.fetch("/api/quote", method="POST", body=json.dumps({"items": []}))
        assert response.code == 400
        body = json.loads(response.body)
        assert body["ok"] is False

    def test_quote_response_respects_json_api_contract(self):
        # CONTRAT D'API : vérifie les clés JSON et types exacts attendus par le Frontend
        payload = json.dumps({"items": [{"name": "Audit", "price": 40, "quantity": 1}]})
        response = self.fetch("/api/quote", method="POST", body=payload)
        assert response.code == 200
        assert "application/json" in response.headers.get("Content-Type", "")
        body = json.loads(response.body)
        assert {"ok", "quote"}.issubset(body.keys())
        expected_fields = {
            "subtotal",
            "discount_amount",
            "discounted_subtotal",
            "shipping",
            "tax",
            "total",
            "applied_promo",
        }
        assert set(body["quote"].keys()) == expected_fields
        assert isinstance(body["quote"]["total"], int | float)

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
pytest -v tests/test_api_integration.py
```

**Résultat attendu :** 4 passed — les routes HTTP Tornado /healthz, /api/quote et le contrat JSON strict sont vérifiés automatiquement.

## Étape 5 bis — (Spécial Data & Forecast) Mock Data Déterministes : Série Temporelle (Seed 42), Mock Warehouse, Anti-Leakage & Seuil MAPE

**Objectif :** Construire un vrai module de prévision de demande (src/forecast.py) et le tester à 100 % hors-ligne avec des Mock Data synthétiques déterministes (graine fixe), des données « poison » (None, négatifs, fuite du futur) et un seuil MAPE.

```bash
# 1. Créer le module métier src/forecast.py (100 % Python standard, zéro dépendance lourde !) :
nano src/forecast.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
from datetime import date


def validate_demand_series(rows: list[dict], forecast_date: date) -> list[dict]:
    """Valide l'intégrité d'une série temporelle avant entraînement/prévision."""
    if len(rows) < 7:
        raise ValueError("Historique insuffisant : au moins 7 jours requis.")
    seen_dates = set()
    cleaned = []
    for row in rows:
        row_date = row.get("date")
        demand = row.get("demand")
        if row_date is None or demand is None:
            raise ValueError("Valeur manquante (date ou demand = None) détectée.")
        if row_date >= forecast_date:
            raise ValueError(f"Data Leakage détecté : {row_date} >= {forecast_date} !")
        if row_date in seen_dates:
            raise ValueError(f"Timestamp dupliqué détecté : {row_date}")
        if demand < 0:
            raise ValueError(f"Demande négative interdite : {demand}")
        seen_dates.add(row_date)
        cleaned.append({"date": row_date, "demand": float(demand)})
    return sorted(cleaned, key=lambda r: r["date"])


def forecast_next_day(warehouse_client, sku: str, forecast_date: date) -> float:
    """Prévoit la demande de forecast_date via moyenne mobile 7 jours sur le client injecté."""
    raw_rows = warehouse_client.fetch_daily_demand(sku=sku, days=28)
    valid = validate_demand_series(raw_rows, forecast_date=forecast_date)
    last_7 = [r["demand"] for r in valid[-7:]]
    return round(sum(last_7) / len(last_7), 2)


def compute_mape(actuals: list[float], predictions: list[float]) -> float:
    """Calcule le MAPE (Mean Absolute Percentage Error) entre réels et prévisions."""
    if not actuals or len(actuals) != len(predictions):
        raise ValueError("actuals et predictions doivent avoir la même taille non nulle.")
    if any(a <= 0 for a in actuals):
        raise ValueError("MAPE indéfini si une valeur réelle est <= 0.")
    errors = [abs(a - p) / a for a, p in zip(actuals, predictions, strict=True)]
    return round(sum(errors) / len(actuals), 4)

# --- Après Ctrl+O, Entrée, Ctrl+X, créer la suite Pytest Mock Data : ---
nano tests/test_forecast_mock_data.py
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
import random
from datetime import date, timedelta
from unittest.mock import MagicMock

import pytest

from src.forecast import compute_mape, forecast_next_day, validate_demand_series


@pytest.fixture
def synthetic_demand_28d():
    """Série synthétique 100 % déterministe (seed=42) : tendance + baisse week-end + bruit."""
    rng = random.Random(42)
    start = date(2026, 1, 5)
    rows = []
    for i in range(28):
        day = start + timedelta(days=i)
        base = 120.0 + i * 0.4
        weekend = -20.0 if day.weekday() >= 5 else 0.0
        rows.append({"date": day, "demand": round(base + weekend + rng.uniform(-2.0, 2.0), 2)})
    return rows


def test_forecast_uses_mock_warehouse_without_prod_db(synthetic_demand_28d):
    fake_dw = MagicMock()
    fake_dw.fetch_daily_demand.return_value = synthetic_demand_28d
    pred = forecast_next_day(fake_dw, sku="PULSE-SKU-01", forecast_date=date(2026, 2, 2))
    fake_dw.fetch_daily_demand.assert_called_once_with(sku="PULSE-SKU-01", days=28)
    assert 115.0 <= pred <= 135.0


def test_golden_seasonal_forecast_meets_mape_sla(synthetic_demand_28d):
    # Backtest sur les 7 derniers jours (prévision saisonnière J-7) : contrat MAPE <= 5 %
    actuals = [r["demand"] for r in synthetic_demand_28d[21:28]]
    preds = [r["demand"] for r in synthetic_demand_28d[14:21]]
    assert compute_mape(actuals, preds) <= 0.05


@pytest.mark.parametrize(
    "poison_row, expected_msg",
    [
        pytest.param({"date": date(2026, 2, 1), "demand": None}, "manquante", id="none-demand"),
        pytest.param({"date": date(2026, 2, 1), "demand": -5.0}, "négative", id="negative-demand"),
        pytest.param({"date": date(2026, 1, 5), "demand": 100.0}, "dupliqué", id="duplicate-date"),
        pytest.param({"date": date(2026, 2, 2), "demand": 110.0}, "Leakage", id="future-leakage"),
    ],
)
def test_poison_data_is_blocked_immediately(synthetic_demand_28d, poison_row, expected_msg):
    corrupted = synthetic_demand_28d[:-1] + [poison_row]
    with pytest.raises(ValueError, match=expected_msg):
        validate_demand_series(corrupted, forecast_date=date(2026, 2, 2))


def test_edge_cases_short_history_and_invalid_mape():
    with pytest.raises(ValueError, match="7 jours"):
        validate_demand_series([], forecast_date=date(2026, 2, 2))
    with pytest.raises(ValueError, match="même taille"):
        compute_mape([100.0], [100.0, 105.0])
    with pytest.raises(ValueError, match="<= 0"):
        compute_mape([0.0], [10.0])

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
pytest -v tests/test_forecast_mock_data.py
```

**Résultat attendu :** 7 passed en < 0.1s (couverture branches 100 % sur src/forecast.py !) : Mock Warehouse, Golden Backtest (MAPE <= 5 %), 4 données poison (None, négatif, doublon, Data Leakage) et garde-fous validés hors-ligne !

## Étape 6 — Assembler le Portail CI/DevSecOps 3 Étages (Ruff + Bandit SAST + Pytest --cov-branch >= 80 %) & SCA pip-audit

**Objectif :** Réunir Analyse Statique (Ruff), Formatage, Sécurité SAST (Bandit) et Couverture Lignes+Branches (Pytest) dans scripts/ci-gate.sh (Fail-Fast), puis lancer l’audit SCA CVE (pip-audit).

```bash
# Ouvrir scripts/ci-gate.sh avec nano :
nano scripts/ci-gate.sh
# Coller le contenu ci-dessous, puis enregistrer (Ctrl+O, Entrée, Ctrl+X) :
#!/usr/bin/env bash
# Mode strict Bash : -e arrête le script au 1er exit != 0 (Fail-Fast !), -u interdit variables vides, -o pipefail protège les pipes
set -euo pipefail

# Étape 1 (la plus rapide : ~0.2s) -> bloque les erreurs de syntaxe/lint et formatage avant tout le reste
echo "==> [1/3] Analyse Statique & Formatage Python (Ruff)"
ruff check .
ruff format --check .

# Étape 2 -> Scanner SAST Bandit (-r = récursif dans src/, -ll = bloque sévérités Moyenne & Haute)
echo "==> [2/3] Audit Sécurité Statique SAST (Bandit)"
bandit -r src/ -ll

# Étape 3 -> lance tous les tests + mesure couverture LIGNES & BRANCHES (--cov-branch) >= 80 %
#   --cov=src                 : mesure src/
#   --cov-branch              : vérifie aussi que les 2 côtés Vrai/Faux de chaque "if" sont testés !
#   --cov-report=term-missing : affiche les numéros exacts des lignes oubliées
#   --cov-fail-under=80       : renvoie exit code 1 (ROUGE) si la couverture tombe sous 80 % !
echo "==> [3/3] Tests Unitaires + Intégration Tornado + Couverture >= 80% (--cov-branch)"
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80

echo "==> [CI VERT] Code Python/Tornado propre, audité SAST, testé et couvert >= 80% !"

# --- Après Ctrl+O, Entrée, Ctrl+X (retour dans le terminal) : ---
chmod +x scripts/ci-gate.sh
./scripts/ci-gate.sh
echo "Code de sortie UNIX du portail CI : $?"    # Doit afficher 0 (= SUCCÈS) !

# Audit SCA complémentaire (vérifie si nos versions Python dans requirements.txt ont une faille CVE connue) :
pip-audit -r requirements.txt
```

**Résultat attendu :** 11 passed, Bandit 0 issue (Medium/High), couverture Lignes+Branches >= 80 %, exit code 0, et pip-audit sans vulnérabilité critique.

## Étape 7 — Expérience « Casser & Réparer » (Linter Ruff + Faille SAST Bandit + Régression Pytest -x --lf) & Push

**Objectif :** Prouver en direct que votre portail CI/DevSecOps bloque 3 classes d’incidents différentes (lint, faille sécurité eval, régression métier) et pratiquer ruff check --fix et pytest -x --lf.

```bash
# 1. TEST FAIL-FAST N°1 (Linter Ruff) : injecter un import inutilisé puis réparer auto avec "ruff check --fix" !
sed -i '1i import os' src/pricing.py
./scripts/ci-gate.sh || echo "[OK] Ruff a bloqué le pipeline avant Bandit et Pytest !"
ruff check --fix src/pricing.py

# 2. TEST FAIL-FAST N°2 (Sécurité SAST Bandit) : injecter une faille d'exécution arbitraire eval() !
#    (On sauvegarde src/pricing.py + on ajoute 2 lignes vides \n\n pour passer Ruff format afin que Bandit B307 bloque !)
cp src/pricing.py /tmp/pricing.py.bak
printf '\n\nDANGEROUS_TEST = eval("1 + 1")\n' >> src/pricing.py
./scripts/ci-gate.sh || echo "[OK] Bandit SAST (B307) a bloqué la faille de sécurité avant Pytest !"
mv /tmp/pricing.py.bak src/pricing.py

# 3. TEST FAIL-FAST N°3 (Régression Métier) : casser FREE_SHIPPING_THRESHOLD (100 -> 500) + cibler avec -x --lf
sed -i 's/FREE_SHIPPING_THRESHOLD = 100.0/FREE_SHIPPING_THRESHOLD = 500.0/' src/pricing.py
# (-x = --exitfirst stoppe dès la 1re assertion fausse)
pytest -x -v || echo "[OK] Pytest -x a stoppé net sur la régression !"
sed -i 's/FREE_SHIPPING_THRESHOLD = 500.0/FREE_SHIPPING_THRESHOLD = 100.0/' src/pricing.py
# (--lf = --last-failed ne relance QUE le test qui venait d'échouer pour confirmer la réparation en 0,03s !)
pytest --lf -v

# 4. Validation finale au vert et commit Git (diff --cached --quiet vérifie silencieusement s'il y a du neuf à commiter)
./scripts/ci-gate.sh
git config user.email >/dev/null 2>&1 || (git config --global user.name "DevOps Bootcamp" && git config --global user.email "devops@pulse.local")
git remote get-url origin >/dev/null 2>&1 || (mkdir -p ~/serveur-git && [ -d ~/serveur-git/pulse-order.git ] || git init --bare ~/serveur-git/pulse-order.git && git remote add origin ~/serveur-git/pulse-order.git)
git add requirements.txt pyproject.toml src/ tests/ scripts/ci-gate.sh
git diff --cached --quiet || git commit -m "feat(ci): ajout API Tornado, Ruff, Bandit SAST, Pytest paramétré/contrat et couverture >= 80%"
git push -u origin main
```

**Résultat attendu :** Chacune des 3 pannes (Ruff, Bandit B307, Pytest) est bloquée avec exit != 0, pytest --lf valide la réparation, puis tout passe au vert et est poussé sur origin.

## Étape 8 — (Cap On-Premise Air-Gap) Bundle PyPI Hors-Ligne (wheels) & Rapport coverage.xml (SonarQube)

**Objectif :** Prouver que vous pouvez installer les dépendances Python sans Internet (mode Air-Gap / Nexus) et générer le rapport XML de couverture attendu par SonarQube.

```bash
cd ~/bootcamp-cicd/pulse-order
source .venv/bin/activate

# 1. Pré-télécharger toutes les roues Python (.whl) pour un serveur sans Internet (Air-Gap)
#    (-r = lire la liste requirements.txt | -d = dossier de destination des fichiers .whl | ls -lh = tailles lisibles Ko/Mo)
mkdir -p ~/offline-wheels
pip download -r requirements.txt -d ~/offline-wheels
ls -lh ~/offline-wheels | head -n 10

# 2. Tester l'installation 100 % hors-ligne dans un venv temporaire :
#    (--no-index interdit tout accès Internet à PyPI.org | --find-links lit uniquement notre dossier local !)
python3 -m venv /tmp/venv-offline
/tmp/venv-offline/bin/pip install --no-index --find-links=~/offline-wheels -r requirements.txt
rm -rf /tmp/venv-offline

# 3. Générer les rapports CI standards : Cobertura coverage.xml (SonarQube) + junit-report.xml (Jenkins / GitLab / GitHub)
pytest --cov=src --cov-branch --cov-report=xml:coverage.xml --junitxml=junit-report.xml
ls -lh coverage.xml junit-report.xml
```

**Résultat attendu :** Installation réussie en mode --no-index (zéro requête Internet) et fichiers coverage.xml + junit-report.xml générés.

## Checklist de Validation de Fin de Journée

- [ ] Environnement virtuel .venv créé et Tornado, Ruff, Bandit, pip-audit, Pytest & pytest-cov figés dans requirements.txt.
- [ ] Serveur web Tornado (/healthz et POST /api/quote) testé en direct avec curl (-s, -X POST, -H, -d).
- [ ] Ruff configuré dans pyproject.toml et vérifié avec ruff check . et ruff format --check .
- [ ] Tests unitaires pro (@pytest.fixture, @pytest.mark.parametrize, monkeypatch, pytest -k / --durations) + intégration Tornado + Contrat JSON verts.
- [ ] Portail DevSecOps 3 étages (./scripts/ci-gate.sh : Ruff + Bandit SAST -ll + Pytest --cov-branch >= 80 %) et SCA pip-audit validés.
- [ ] 3 pannes injectées et bloquées (Linter + ruff check --fix, faille eval() Bandit B307, régression métier + pytest -x / --lf), puis poussées sur Git.
- [ ] (On-Premise) Bundle wheels hors-ligne (--no-index --find-links) et rapports coverage.xml + junit-report.xml générés.
