import json

from tornado.testing import AsyncHTTPTestCase

from src.app import make_app


class TestPulseOrderTornadoApi(AsyncHTTPTestCase):
    # Tornado démarre automatiquement make_app() sur un port local éphémère avant chaque test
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
        # Vérifie qu'une ValueError métier est convertie en HTTP 400 propre (pas HTTP 500)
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
