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
