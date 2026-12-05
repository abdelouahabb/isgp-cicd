import http from 'node:http';

const VERSION = process.env.APP_VERSION || '1.0.0';

export function buildPayload() {
  return {
    service: 'pulse-order-api',
    version: VERSION,
    packaged: true,
    uptimeSeconds: Math.round(process.uptime()),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 8091);
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(buildPayload()));
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`PulseOrder packaged service listening on http://127.0.0.1:${port}`);
  });
}
