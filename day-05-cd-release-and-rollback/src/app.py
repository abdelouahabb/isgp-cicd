# src/app.py (Prod Jour 5) — Sondes /healthz (CACHE_READY), APP_VERSION & /metrics Prometheus
import json
import os

import tornado.ioloop
import tornado.web

from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary

APP_VERSION = os.environ.get("APP_VERSION", "1.0.0")
CACHE_READY = os.environ.get("CACHE_READY", "true").lower() == "true"
METRICS = {"quotes_total": 0, "errors_5xx_total": 0}


class HealthHandler(tornado.web.RequestHandler):
    """Sonde Liveness/Readiness interrogée par Docker HEALTHCHECK, Nginx et deploy-blue-green.sh."""

    def get(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
            METRICS["errors_5xx_total"] += 1
            self.set_status(503)
            self.write(
                {
                    "status": "unhealthy",
                    "service": SERVICE_NAME,
                    "version": APP_VERSION,
                    "error": "Cache non initialisé (CACHE_READY=false)",
                }
            )
            return
        self.set_status(200)
        self.write({"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION})


class QuoteHandler(tornado.web.RequestHandler):
    """Route métier POST /api/quote protégée par la sonde de disponibilité."""

    def post(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
            METRICS["errors_5xx_total"] += 1
            self.set_status(503)
            self.write({"ok": False, "error": "Service indisponible"})
            return
        try:
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"),
                payload.get("promo_code"),
                payload.get("tax_rate", 0.08),
            )
            METRICS["quotes_total"] += 1
            self.set_status(200)
            self.write({"ok": True, "version": APP_VERSION, "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})


class MetricsHandler(tornado.web.RequestHandler):
    """Endpoint /metrics au format texte Prometheus (scrape toutes les 10-15s)."""

    def get(self):
        self.set_header("Content-Type", "text/plain; version=0.0.4")
        ready_val = 1 if CACHE_READY else 0
        self.write(
            f"# HELP pulse_cache_ready Indique si le slot est pret (1) ou en erreur (0)\n"
            f"# TYPE pulse_cache_ready gauge\n"
            f'pulse_cache_ready{{version="{APP_VERSION}"}} {ready_val}\n'
            f"# HELP pulse_quotes_total Nombre total de devis calcules\n"
            f"# TYPE pulse_quotes_total counter\n"
            f'pulse_quotes_total{{version="{APP_VERSION}"}} {METRICS["quotes_total"]}\n'
            f"# HELP pulse_errors_5xx_total Nombre total d erreurs HTTP 5xx\n"
            f"# TYPE pulse_errors_5xx_total counter\n"
            f'pulse_errors_5xx_total{{version="{APP_VERSION}"}} {METRICS["errors_5xx_total"]}\n'
        )


def make_app():
    return tornado.web.Application(
        [
            (r"/healthz", HealthHandler),
            (r"/api/quote", QuoteHandler),
            (r"/metrics", MetricsHandler),
        ]
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8888"))
    app = make_app()
    # 0.0.0.0 requis dans Docker ; sur Ubuntu, -p 127.0.0.1:8881:8888 isole derrière Nginx
    app.listen(port, address="0.0.0.0")  # nosec B104
    print(f"Tornado {SERVICE_NAME} v{APP_VERSION} sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()
