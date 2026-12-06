import test from 'node:test';
import assert from 'node:assert/strict';
import { createPricingApiServer } from '../src/apiServer.js';

function startServer(server) {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve(`http://127.0.0.1:${addr.port}`);
    });
  });
}

function stopServer(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

test('Integration: GET /healthz retourne HTTP 200 et status ok', async () => {
  const server = createPricingApiServer();
  const baseUrl = await startServer(server);
  try {
    const res = await fetch(`${baseUrl}/healthz`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
  } finally {
    await stopServer(server);
  }
});

test('Integration: POST /api/quote calcule un devis complet via HTTP', async () => {
  const server = createPricingApiServer();
  const baseUrl = await startServer(server);
  try {
    // Arrange
    const requestPayload = {
      items: [
        { name: 'Livre DevOps', price: 60, quantity: 2 },
      ],
      promoCode: 'BOOTCAMP10',
      taxRate: 0.1,
    };

    // Act
    const res = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestPayload),
    });
    const body = await res.json();

    // Assert (120 - 12 = 108 >= 100 -> port gratuit, TVA 10% = 10.8, total = 118.8)
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.quote.discountedSubtotal, 108);
    assert.equal(body.quote.shipping, 0);
    assert.equal(body.quote.total, 118.8);
  } finally {
    await stopServer(server);
  }
});

test('Integration: POST /api/quote rejette un panier vide avec HTTP 400', async () => {
  const server = createPricingApiServer();
  const baseUrl = await startServer(server);
  try {
    const res = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [] }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.ok, false);
    assert.match(body.error, /at least one item/i);
  } finally {
    await stopServer(server);
  }
});
