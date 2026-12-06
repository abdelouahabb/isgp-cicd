import http from 'node:http';
import { calculateOrderSummary } from './orderPricing.js';

export function createPricingApiServer() {
  return http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', service: 'pulse-pricing-api' }));
      return;
    }

    if (req.method === 'POST' && req.url === '/api/quote') {
      try {
        const chunks = [];
        for await (const chunk of req) {
          chunks.push(chunk);
        }
        const rawBody = Buffer.concat(chunks).toString('utf8');
        const payload = rawBody ? JSON.parse(rawBody) : {};

        const summary = calculateOrderSummary(
          payload.items,
          payload.promoCode ?? null,
          payload.taxRate ?? 0.08
        );

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, quote: summary }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'Route introuvable' }));
  });
}
