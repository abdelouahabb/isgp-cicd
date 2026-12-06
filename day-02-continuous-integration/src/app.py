import json
import os
import tornado.ioloop
import tornado.web
from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary

APP_VERSION = os.environ.get("APP_VERSION", "1.0.0")
CACHE_READY = os.environ.get("CACHE_READY", "true").lower() == "true"


class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
            self.set_status(503)
            self.write({
                "status": "unhealthy",
                "service": SERVICE_NAME,
                "version": APP_VERSION,
                "error": "Cache non initialisé (CACHE_READY=false)",
            })
            return
        self.set_status(200)
        self.write({"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION})


class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        if not CACHE_READY:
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
            self.set_status(200)
            self.write({"ok": True, "version": APP_VERSION, "quote": summary})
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
    print(f"Tornado {SERVICE_NAME} v{APP_VERSION} sur http://0.0.0.0:{port}")
    tornado.ioloop.IOLoop.current().start()
