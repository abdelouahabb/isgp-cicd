import React, { useEffect, useState } from 'react';
import { X, RefreshCw, CheckCircle2, XCircle, Server, Terminal } from 'lucide-react';

export function SystemStatusModal({ open, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const runCheck = async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch('/api/system-check');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (e) {
      setErr(e.message || 'Impossible de contacter /api/system-check');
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
              État Réel de l’Hôte & Stack On-Premise Locale
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={runCheck} disabled={loading} className="btn text-xs">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualiser</span>
            </button>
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

          {data && (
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
