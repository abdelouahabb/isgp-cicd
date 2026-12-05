import http from 'node:http';

const port = Number(process.env.PORT || 0);

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', version: 'v1.0.0', checks: { router: 'up' } }));
    return;
  }

  if (req.url === '/api/orders') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        version: 'v1.0.0',
        features: ['basic-checkout'],
        sampleOrders: [{ id: 'ORD-101', total: 78.0, status: 'confirmed' }],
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
