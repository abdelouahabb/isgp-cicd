import http from 'node:http';

// DAY 5 EXERCISE:
// By default, CACHE_WARMED_UP is set to false, simulating a broken release
// whose /healthz endpoint returns HTTP 503 Service Unavailable.
// Change `false` to `true`, save the file, and redeploy v2.0.0-canary!
const CACHE_WARMED_UP = false;

const port = Number(process.env.PORT || 0);

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') {
    if (!CACHE_WARMED_UP) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          status: 'unhealthy',
          version: 'v2.0.0-canary',
          error: 'Distributed pricing cache failed initialization (CACHE_WARMED_UP=false)',
        })
      );
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'ok',
        version: 'v2.0.0-canary',
        checks: { router: 'up', pricingEngine: 'up', distributedCache: 'up' },
      })
    );
    return;
  }

  if (req.url === '/api/orders') {
    if (!CACHE_WARMED_UP) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal Server Error: cache offline' }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        version: 'v2.0.0-canary',
        features: ['basic-checkout', 'promo-codes', 'instant-express-cache'],
        sampleOrders: [
          { id: 'ORD-201', total: 129.6, promo: 'DEVOPS20', status: 'shipped' },
        ],
      })
    );
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(port, '127.0.0.1', () => {
  const addr = server.address();
  console.log(`LISTENING_PORT=${addr.port}`);
});
