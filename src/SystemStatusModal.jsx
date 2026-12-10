import React, { useEffect, useState } from 'react';
import {
  X,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Server,
  Terminal,
  Copy,
  Check,
  Globe,
} from 'lucide-react';

const UBUNTU_DIAG_CMD = `echo "=== 12 Outils CLI Bootcamp ===" && for b in git python3 ruff pytest bandit docker nginx ansible trivy vault minikube kubectl; do if command -v "$b" >/dev/null 2>&1; then printf "  [OK]      %-10s -> %s\\n" "$b" "$(command -v "$b")"; else printf "  [ABSENT]  %-10s\\n" "$b"; fi; done && echo "=== 10 Ports Services On-Premise (TCP Listen) ===" && (ss -tln | grep -E ':(3000|3001|5000|8081|8090|8200|8881|8882|9000|9090)\\b' || echo "  Aucun des 10 services On-Premise en écoute actuellement.")`;

const LOCAL_LAUNCH_CMD = [
  'git clone https://github.com/abdelouahabb/isgp-cicd.git && cd isgp-cicd',
  'npm install && npm run build',
  'npm start',
].join('\n');

const EXPECTED_PORTS = [
  { port: 3000, name: 'Gitea (Forge Git)', dayHint: 'Jour 1 / Addendum' },
  { port: 8081, name: 'Sonatype Nexus (PyPI)', dayHint: 'Jour 2 / Addendum' },
  { port: 9000, name: 'SonarQube Community', dayHint: 'Jour 2 / Addendum' },
  { port: 5000, name: 'Registry Docker Privé', dayHint: 'Jour 3' },
  { port: 8090, name: 'Jenkins LTS', dayHint: 'Jour 4' },
  { port: 8200, name: 'HashiCorp Vault', dayHint: 'Jour 4' },
  { port: 8881, name: 'PulseOrder Slot Bleu', dayHint: 'Jour 5' },
  { port: 8882, name: 'PulseOrder Slot Vert', dayHint: 'Jour 5' },
  { port: 9090, name: 'Prometheus', dayHint: 'Jour 5' },
  { port: 3001, name: 'Grafana OSS', dayHint: 'Jour 5' },
];

export function SystemStatusModal({ open, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [staticPortalMode, setStaticPortalMode] = useState(false);
  const [copiedDiag, setCopiedDiag] = useState(false);
  const [copiedLocal, setCopiedLocal] = useState(false);

  const runCheck = async () => {
    setLoading(true);
    setErr(null);

    if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
      setStaticPortalMode(true);
      setData(null);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('./api/system-check');
      const isJson = (res.headers.get('content-type') || '').includes('application/json');
      if (res.ok && isJson) {
        const json = await res.json();
        setStaticPortalMode(false);
        setData(json);
      } else {
        setStaticPortalMode(true);
        setData(null);
      }
    } catch {
      setStaticPortalMode(true);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) runCheck();
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Diagnostic en direct de la machine et de la stack On-Premise"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Server className="w-4 h-4 text-[var(--accent-fg)]" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              État Réel de l’Hôte &amp; Stack On-Premise Locale
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!staticPortalMode && (
              <button type="button" onClick={runCheck} disabled={loading} className="btn text-xs">
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Actualiser</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="btn text-xs px-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-6 text-sm">
          {err && (
            <div className="p-3 rounded border border-[var(--danger-fg)] bg-[var(--danger-subtle)] text-[var(--danger-fg)] font-mono">
              Erreur : {err}
            </div>
          )}

          {staticPortalMode && (
            <>
              <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md flex items-start gap-3">
                <Globe className="w-4 h-4 text-[var(--accent-fg)] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold text-[var(--text-primary)]">
                    Mode Portail Web Statique (GitHub Pages) — Un navigateur distant ne peut pas
                    sonder directement les binaires ni les ports loopback (127.0.0.1) de votre VM
                    Ubuntu.
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Exécutez la sonde CLI ci-dessous directement dans le terminal de votre VM Ubuntu
                    24.04, ou démarrez le serveur Express local sur le port{' '}
                    <code className="font-mono">:8080</code> pour activer l’inspection TCP en
                    direct.
                  </p>
                </div>
              </div>

              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                    <Terminal className="w-4 h-4 text-[var(--accent-fg)]" />
                    <span>Diagnostic terminal VM Ubuntu (12 outils CLI + 10 ports TCP)</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(UBUNTU_DIAG_CMD);
                        setCopiedDiag(true);
                        setTimeout(() => setCopiedDiag(false), 1800);
                      } catch {
                        // ignore
                      }
                    }}
                    className="btn btn-primary text-xs"
                  >
                    {copiedDiag ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Diagnostic copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier le diagnostic Ubuntu (12 CLI + 10 ports)</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md font-mono text-xs text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                  <code>{UBUNTU_DIAG_CMD}</code>
                </pre>
              </section>

              <section className="space-y-2.5">
                <div className="font-semibold text-[var(--text-primary)]">
                  Référentiel des 10 ports On-Premise vérifiés sur la VM
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXPECTED_PORTS.map((s) => (
                    <div
                      key={s.port}
                      className="px-3 py-2 border border-[var(--border-default)] rounded bg-[var(--bg-canvas)] flex items-center justify-between gap-2"
                    >
                      <span className="font-medium text-[var(--text-primary)] truncate">
                        {s.name}
                      </span>
                      <code className="font-mono text-xs text-[var(--text-secondary)] shrink-0">
                        :{s.port} ({s.dayHint})
                      </code>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                    <Server className="w-4 h-4 text-[var(--accent-fg)]" />
                    <span>Activer la sonde navigateur en direct en local (:8080)</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(LOCAL_LAUNCH_CMD);
                        setCopiedLocal(true);
                        setTimeout(() => setCopiedLocal(false), 1800);
                      } catch {
                        // ignore
                      }
                    }}
                    className="btn text-xs"
                  >
                    {copiedLocal ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                        <span>Commandes copiées</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier le lancement local</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md font-mono text-xs text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                  <code>{LOCAL_LAUNCH_CMD}</code>
                </pre>
              </section>
            </>
          )}

          {data && !staticPortalMode && (
            <>
              <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    Hôte : <code className="font-mono">{data.hostname}</code> · {data.platform}
                  </div>
                  {data.lanIps?.length > 0 && (
                    <div className="text-xs text-[var(--text-secondary)] mt-1">
                      Partage LAN salle de cours (sans Internet) :{' '}
                      {data.lanIps.map((ip) => (
                        <code
                          key={ip}
                          className="font-mono font-bold px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--accent-fg)] mr-2"
                        >
                          http://{ip}:8080
                        </code>
                      ))}
                    </div>
                  )}
                </div>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  Vérifié à {new Date(data.checkedAt).toLocaleTimeString('fr-FR')}
                </span>
              </div>

              <section className="space-y-2.5">
                <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                  <Terminal className="w-4 h-4 text-[var(--accent-fg)]" />
                  <span>Outils CLI détectés sur cette machine</span>
                </div>
                <div className="border border-[var(--border-default)] rounded-md divide-y divide-[var(--border-muted)]">
                  {data.tools.map((t) => (
                    <div
                      key={t.bin}
                      className="px-4 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5">
                        {t.installed ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--success-fg)] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        )}
                        <span className="font-medium text-[var(--text-primary)]">{t.label}</span>
                      </div>
                      <code className="font-mono text-xs text-[var(--text-secondary)] truncate max-w-md">
                        {t.installed ? t.version : 'non installé'}
                      </code>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2.5">
                <div className="font-semibold text-[var(--text-primary)]">
                  Services On-Premise locaux (sonde TCP 127.0.0.1 en direct)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {data.services.map((s) => (
                    <div
                      key={s.port}
                      className="px-3.5 py-2.5 border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-[var(--text-primary)] truncate">
                          {s.name}
                        </div>
                        <div className="font-mono text-xs text-[var(--text-muted)]">
                          :{s.port} · {s.dayHint}
                        </div>
                      </div>
                      <span
                        className={`font-mono text-xs px-2 py-0.5 rounded border shrink-0 ${
                          s.up
                            ? 'border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)] font-semibold'
                            : 'border-[var(--border-default)] text-[var(--text-muted)]'
                        }`}
                      >
                        {s.up ? 'ACTIF' : 'ARRÊTÉ'}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
