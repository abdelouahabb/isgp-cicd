import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(dayDir, '..');
const runtimeDir = path.join(rootDir, '.runtime');
const stateFile = path.join(runtimeDir, 'day-05-deployments.json');

fs.mkdirSync(runtimeDir, { recursive: true });

const targetVersion = process.argv[2] || 'v1.1.0';
const releasesDir = path.join(dayDir, 'releases');
const candidateEntry = path.join(releasesDir, targetVersion, 'server.js');

if (!fs.existsSync(candidateEntry)) {
  console.error(`[ERROR] Release '${targetVersion}' not found at ${candidateEntry}`);
  process.exit(1);
}

function loadState() {
  if (fs.existsSync(stateFile)) {
    try {
      return JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    } catch {
      // ignore corrupt state
    }
  }
  return {
    activeVersion: 'v1.0.0',
    history: [],
  };
}

function saveState(state) {
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
}

function bootReleaseInstance(entryPath) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [entryPath], {
      env: { ...process.env, PORT: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const timeout = setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error('Timed out waiting for release server to bind port'));
    }, 5000);

    let buffer = '';
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(/LISTENING_PORT=(\d+)/);
      if (match) {
        clearTimeout(timeout);
        resolve({ child, port: Number(match[1]) });
      }
    });

    child.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    child.on('exit', (code) => {
      clearTimeout(timeout);
      if (!buffer.includes('LISTENING_PORT=')) {
        reject(new Error(`Server exited prematurely with code ${code}`));
      }
    });
  });
}

async function runSmokeProbes(port, label) {
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`  -> Probing ${label} health endpoint: GET ${baseUrl}/healthz`);
  const t0 = performance.now();
  const healthRes = await fetch(`${baseUrl}/healthz`);
  const healthLatencyMs = Math.round((performance.now() - t0) * 100) / 100;
  const healthBody = await healthRes.json();

  console.log(`     HTTP ${healthRes.status} (${healthLatencyMs}ms): ${JSON.stringify(healthBody)}`);
  if (healthRes.status !== 200 || healthBody.status !== 'ok') {
    return {
      ok: false,
      reason: `/healthz returned HTTP ${healthRes.status}: ${healthBody.error || 'unhealthy'}`,
      latencyMs: healthLatencyMs,
    };
  }

  console.log(`  -> Running functional smoke test: GET ${baseUrl}/api/orders`);
  const t1 = performance.now();
  const ordersRes = await fetch(`${baseUrl}/api/orders`);
  const ordersLatencyMs = Math.round((performance.now() - t1) * 100) / 100;
  const ordersBody = await ordersRes.json();

  console.log(`     HTTP ${ordersRes.status} (${ordersLatencyMs}ms): ${ordersBody.sampleOrders?.length || 0} sample order(s) verified`);
  if (ordersRes.status !== 200 || !Array.isArray(ordersBody.sampleOrders)) {
    return {
      ok: false,
      reason: `/api/orders smoke test failed with HTTP ${ordersRes.status}`,
      latencyMs: ordersLatencyMs,
    };
  }

  return {
    ok: true,
    latencyMs: Math.round((healthLatencyMs + ordersLatencyMs) * 100) / 100,
    features: ordersBody.features || [],
  };
}

async function main() {
  const state = loadState();
  const previousVersion = state.activeVersion || 'v1.0.0';

  console.log('==================================================');
  console.log(`[CD Controller] Deploying Candidate: ${targetVersion}`);
  console.log(`Current Active Production Release : ${previousVersion}`);
  console.log('==================================================');

  let candidateInstance;
  try {
    console.log(`\n[1/3] Starting candidate instance (${targetVersion}) in green slot...`);
    candidateInstance = await bootReleaseInstance(candidateEntry);
    console.log(`      Candidate bound on 127.0.0.1:${candidateInstance.port} (PID ${candidateInstance.child.pid})`);

    console.log(`\n[2/3] Executing live HTTP readiness & smoke probes...`);
    const probe = await runSmokeProbes(candidateInstance.port, targetVersion);

    candidateInstance.child.kill('SIGTERM');

    if (probe.ok) {
      console.log(`\n[3/3] Smoke tests PASSED! Switching production traffic to ${targetVersion}.`);
      state.activeVersion = targetVersion;
      state.history.unshift({
        timestamp: new Date().toISOString(),
        requestedVersion: targetVersion,
        outcome: 'promoted',
        activeAfter: targetVersion,
        probeLatencyMs: probe.latencyMs,
      });
      state.history = state.history.slice(0, 15);
      saveState(state);

      console.log('--------------------------------------------------');
      console.log(`[DEPLOY SUCCESS] Active Production Release is now ${targetVersion}`);
      process.exit(0);
    }

    console.error(`\n[ALERT] Candidate ${targetVersion} FAILED smoke gate: ${probe.reason}`);
    console.log(`[ROLLBACK] Initiating automatic rollback to last healthy release (${previousVersion})...`);

    const fallbackEntry = path.join(releasesDir, previousVersion, 'server.js');
    const fallbackInstance = await bootReleaseInstance(fallbackEntry);
    const fallbackProbe = await runSmokeProbes(fallbackInstance.port, `${previousVersion} [rollback]`);
    fallbackInstance.child.kill('SIGTERM');

    state.activeVersion = previousVersion;
    state.history.unshift({
      timestamp: new Date().toISOString(),
      requestedVersion: targetVersion,
      outcome: 'rolled_back',
      reason: probe.reason,
      activeAfter: previousVersion,
      probeLatencyMs: fallbackProbe.latencyMs,
    });
    state.history = state.history.slice(0, 15);
    saveState(state);

    console.log('--------------------------------------------------');
    console.log(`[ROLLBACK COMPLETE] Production traffic safely retained on ${previousVersion}.`);
    console.log(`Tip: Edit releases/${targetVersion}/server.js to fix the health failure and redeploy!`);
    process.exit(1);
  } catch (err) {
    if (candidateInstance?.child) candidateInstance.child.kill('SIGTERM');
    console.error(`[DEPLOY ERROR] ${err.message}`);
    process.exit(1);
  }
}

main();
