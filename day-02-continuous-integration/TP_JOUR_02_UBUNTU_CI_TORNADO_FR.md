# TP Jour 2 : Intégration Continue (CI) Réelle sur VM Ubuntu — Python 3, Tornado, Ruff & Pytest

Ce guide prolonge directement le dépôt `~/bootcamp-cicd/pulse-order` créé au Jour 1 sur votre VM **Ubuntu 24.04 LTS (VMware Workstation)**, en utilisant **Python 3 + Tornado** (déjà vu dans vos travaux précédents !).

---

## Étape 0 : Installer les Prérequis Python sur Ubuntu 24.04 & Créer l'Environnement Virtuel (`.venv`)

Sur Ubuntu 24.04 LTS, on installe `python3-venv` et `python3-pip`, puis on isole les dépendances du projet dans `.venv` (pour ne jamais polluer le Python système d'Ubuntu) :

```bash
sudo apt update
sudo apt install -y python3 python3-venv python3-pip

cd ~/bootcamp-cicd/pulse-order
python3 -m venv .venv
source .venv/bin/activate
python --version
```

Installez **Tornado** (serveur web asynchrone), **Ruff** (linter Python ultra-rapide), **Pytest** et **pytest-cov** (tests + mesure de couverture) :

```bash
pip install --upgrade pip
pip install tornado==6.4.2 ruff==0.9.6 pytest==8.3.4 pytest-cov==6.0.0
pip freeze > requirements.txt
cat requirements.txt
```

---

## Étape 1 : Écrire le Moteur Métier (`src/pricing.py`) & l'API Tornado (`src/app.py`)

Créez le package `src/` et la logique métier de calcul de commande :

```bash
mkdir -p src tests scripts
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
```

Créez l'application HTTP **Tornado** (`src/app.py`) exposant `GET /healthz` et `POST /api/quote` :

```bash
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
EOF
```

---

## Étape 2 : Tester l'API Tornado manuellement avec `curl`

Dans un premier terminal, démarrez Tornado :
```bash
python -m src.app
```

Dans un second terminal Ubuntu, testez vos deux routes :
```bash
curl -s http://127.0.0.1:8888/healthz
curl -s -X POST http://127.0.0.1:8888/api/quote \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Livre DevOps","price":50,"quantity":3}],"promo_code":"DEVOPS20"}'
```
*(Arrêtez le serveur avec `Ctrl+C` une fois vérifié.)*

---

## Étape 3 : Configurer l'Analyse Statique avec Ruff (`pyproject.toml`)

```bash
cat << 'EOF' > pyproject.toml
[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "W", "B"]

[tool.pytest.ini_options]
pythonpath = ["."]
EOF

ruff check .
```

---

## Étape 4 : Écrire les Tests Unitaires (Modèle AAA — `tests/test_pricing.py`)

```bash
cat << 'EOF' > tests/test_pricing.py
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

pytest -v tests/test_pricing.py
```

---

## Étape 5 : Écrire les Tests d'Intégration HTTP Tornado (`tests/test_api_integration.py`)

Grâce à `tornado.testing.AsyncHTTPTestCase`, Tornado démarre un vrai serveur HTTP sur un port libre pour chaque test puis l'arrête proprement :

```bash
cat << 'EOF' > tests/test_api_integration.py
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

pytest -v tests/test_api_integration.py
```

---

## Étape 6 : Créer le Portail CI Fail-Fast avec Couverture >= 80 % (`scripts/ci-gate.sh`)

```bash
cat << 'EOF' > scripts/ci-gate.sh
#!/usr/bin/env bash
set -euo pipefail

echo "==> [1/3] Analyse Statique (Ruff)"
ruff check .

echo "==> [2/3] Tests Unitaires & Intégration Tornado + Couverture >= 80%"
pytest -v --cov=src --cov-report=term-missing --cov-fail-under=80

echo "==> [CI VERT] Code Python/Tornado propre, testé et couvert >= 80% !"
EOF

chmod +x scripts/ci-gate.sh
./scripts/ci-gate.sh
```

---

## Étape 7 : Expérience « Casser & Réparer » en Direct sur votre VM Ubuntu

1. **Testez le Fail-Fast du Linter** : Ajoutez `import os` inutilisé en haut de `src/pricing.py`, lancez `./scripts/ci-gate.sh` -> Ruff bloque dès l'étape `[1/3]` (`F401`). Retirez la ligne.
2. **Testez une Régression Métier** : Changez `FREE_SHIPPING_THRESHOLD = 100.0` en `500.0` dans `src/pricing.py`, lancez `./scripts/ci-gate.sh` -> Ruff passe, mais `test_promo_devops20_and_free_shipping` échoue ! Remettez `100.0`.
3. **Commitez votre travail proprement sur Git** :

```bash
git add .gitignore requirements.txt pyproject.toml src/ tests/ scripts/ci-gate.sh
git commit -m "feat(ci): ajout API Tornado, linter Ruff, tests Pytest et couverture 80%"
git push origin main
```
