import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  ShieldAlert,
  Check,
  X,
  FileCode,
  Loader2,
  Package,
  Hash,
} from 'lucide-react';
import { DAY3_THEORY_CHAPTERS_FR, DAY3_DIAGNOSTIC_MATRIX_FR } from './curriculumFr.js';
import { MermaidDiagram } from './MermaidDiagram.jsx';

export function Day3TheoryView({ onOpenLabTab, onRunActionById }) {
  return (
    <div className="p-6 sm:p-8 overflow-y-auto text-base leading-7">
      <div className="w-full space-y-10">
        {DAY3_THEORY_CHAPTERS_FR.map((ch) => (
          <section key={ch.id} className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
              {ch.title}
            </h2>

            {ch.paragraphs?.map((p, idx) => (
              <p key={idx} className="text-base text-[var(--text-secondary)] leading-7">
                {p}
              </p>
            ))}

            {ch.vocabTable && (
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold w-44">Terme</th>
                      <th className="px-4 py-2.5 font-semibold w-64">Image simple</th>
                      <th className="px-4 py-2.5 font-semibold">Rôle technique</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {ch.vocabTable.map((row) => (
                      <tr key={row.terme}>
                        <td className="px-4 py-3 font-mono text-[13px] font-semibold text-[var(--text-primary)]">
                          {row.terme}
                        </td>
                        <td className="px-4 py-3 text-[var(--text-primary)]">{row.analogie}</td>
                        <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                          {row.role}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {ch.mermaidDiagram && (
              <MermaidDiagram chart={ch.mermaidDiagram} caption={ch.mermaidCaption} />
            )}

            {ch.rulesTable && (
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Règle de sécurité</th>
                      <th className="px-4 py-2.5 font-semibold">Pourquoi c’est critique</th>
                      <th className="px-4 py-2.5 font-semibold">Bonne pratique</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {ch.rulesTable.map((row) => (
                      <tr key={row.regle}>
                        <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                          {row.regle}
                        </td>
                        <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                          {row.risque}
                        </td>
                        <td className="px-4 py-3 font-mono text-[13px] text-[var(--accent-fg)]">
                          {row.bonnePratique}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        {/* Guide de Diagnostic Jour 3 */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-default)]">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              5. Guide de Diagnostic : Erreurs d’Audit Docker & Intégrité SHA-256
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => onRunActionById('build-artifact')} className="btn">
                <Package className="w-4 h-4" />
                <span>Construire l’Artefact</span>
              </button>
              <button onClick={onOpenLabTab} className="btn btn-primary">
                <ShieldAlert className="w-4 h-4" />
                <span>Ouvrir l’Atelier Sécurité & SHA-256</span>
              </button>
            </div>
          </div>

          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Message d’alerte</th>
                  <th className="px-4 py-2.5 font-semibold">Explication</th>
                  <th className="px-4 py-2.5 font-semibold">Comment corriger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {DAY3_DIAGNOSTIC_MATRIX_FR.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 font-mono text-[13px] text-[var(--danger-fg)]">
                      {row.symptome}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                      {row.cause}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-primary)] leading-relaxed">
                      {row.action}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

const DAY3_SCENARIOS = [
  {
    id: 'inject-latest-tag',
    title: 'Faille 1 : Image de base non figée (FROM node:latest)',
    file: 'Dockerfile',
    whatBreaks: 'Remplace FROM node:22.14.0-alpine par FROM node:latest.',
    lesson: "L'audit bloque les tags flottants pour garantir des builds 100 % reproductibles.",
  },
  {
    id: 'inject-root-user',
    title: 'Faille 2 : Conteneur exécuté en super-administrateur root',
    file: 'Dockerfile',
    whatBreaks: 'Désactive la ligne USER appuser dans Dockerfile.',
    lesson: "L'audit refuse tout conteneur qui ne bascule pas sur un utilisateur non privilégié.",
  },
  {
    id: 'inject-env-secret',
    title: 'Faille 3 : Mot de passe gravé en dur dans ENV',
    file: 'Dockerfile',
    whatBreaks: 'Ajoute ENV DATABASE_PASSWORD="prod_secret_leak_12345" dans Dockerfile.',
    lesson: "L'audit détecte le secret gravé dans la couche Docker avant publication.",
  },
  {
    id: 'tamper-artifact',
    title: 'Attaque 4 : Altération de 1 octet sur l’archive .tar.gz après build',
    file: '.artifacts/day-03/pulse-order-api-1.0.0.tar.gz',
    whatBreaks: 'Ajoute 1 seul octet parasite dans l’archive sans mettre à jour sha256sums.txt.',
    lesson: 'La vérification sha256sum -c détecte immédiatement la corruption et refuse le déploiement !',
  },
];

export function Day3LabView({
  auditReport,
  manifest,
  sbom,
  running,
  onRunActionById,
  onOpenFileInEditor,
  onRefreshCurriculum,
}) {
  const [busyScenario, setBusyScenario] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const triggerScenario = async (scenarioId) => {
    setBusyScenario(scenarioId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/day3/scenario/${scenarioId}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Échec du scénario');
      setFeedback({
        tone: scenarioId === 'restore-clean' ? 'success' : 'warn',
        text: data.message,
        targetFile: data.targetFile,
        recommendedAction: data.recommendedAction,
      });
      await onRefreshCurriculum();
    } catch (err) {
      setFeedback({ tone: 'danger', text: err.message });
    } finally {
      setBusyScenario(null);
    }
  };

  return (
    <div className="p-6 sm:p-8 overflow-y-auto text-base leading-7">
      <div className="w-full space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-default)]">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Atelier Pratique : Audit Sécurité Dockerfile, Build SBOM & Intégrité SHA-256
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Testez de vraies failles de conteneurisation et une corruption d’archive, puis vérifiez
              comment les contrôles automatisés les bloquent.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => triggerScenario('restore-clean')}
              disabled={Boolean(busyScenario) || running}
              className="btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurer Dockerfile Sain</span>
            </button>
            <button
              onClick={() => onRunActionById('audit-dockerfile')}
              disabled={Boolean(busyScenario) || running}
              className="btn"
            >
              <Play className="w-3.5 h-3.5" />
              <span>1. Auditer</span>
            </button>
            <button
              onClick={() => onRunActionById('build-artifact')}
              disabled={Boolean(busyScenario) || running}
              className="btn btn-primary"
            >
              {running ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Package className="w-4 h-4" />
              )}
              <span>2. Construire Artefact + SBOM</span>
            </button>
            <button
              onClick={() => onRunActionById('verify-checksum')}
              disabled={Boolean(busyScenario) || running}
              className="btn"
            >
              <Hash className="w-3.5 h-3.5" />
              <span>3. Vérifier SHA-256</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`px-4 py-3 rounded-md border border-[var(--border-default)] text-sm flex flex-wrap items-center justify-between gap-3 ${
              feedback.tone === 'danger'
                ? 'bg-[var(--danger-subtle)] text-[var(--danger-fg)]'
                : feedback.tone === 'success'
                ? 'bg-[var(--success-subtle)] text-[var(--success-fg)]'
                : 'bg-[var(--warn-subtle)] text-[var(--warn-fg)]'
            }`}
          >
            <span className="leading-relaxed">{feedback.text}</span>
            <div className="flex items-center gap-2 shrink-0">
              {feedback.targetFile && (
                <button
                  onClick={() => onOpenFileInEditor(feedback.targetFile)}
                  className="btn"
                >
                  <FileCode className="w-4 h-4" />
                  <span>Ouvrir {feedback.targetFile}</span>
                </button>
              )}
              {feedback.recommendedAction && (
                <button
                  onClick={() => onRunActionById(feedback.recommendedAction)}
                  disabled={running}
                  className="btn btn-primary"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Lancer le contrôle</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Scénarios Jour 3 */}
        <section className="space-y-3">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            1. Scénarios d’audit & d’intégrité à provoquer
          </h3>
          <div className="divide-y divide-[var(--border-muted)] border border-[var(--border-default)] rounded-md">
            {DAY3_SCENARIOS.map((sc) => (
              <div
                key={sc.id}
                className="p-4 flex flex-wrap items-start justify-between gap-4 bg-[var(--bg-canvas)]"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {sc.title}
                  </div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    <strong>Action :</strong> {sc.whatBreaks} (
                    <code className="font-mono text-[13px]">{sc.file}</code>)
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">
                    <strong>Ce que vous allez observer :</strong> {sc.lesson}
                  </div>
                </div>
                <button
                  onClick={() => triggerScenario(sc.id)}
                  disabled={Boolean(busyScenario) || running}
                  className="btn shrink-0"
                >
                  {busyScenario === sc.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" />
                  )}
                  <span>Simuler cette faille</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Rapport d'Audit Dockerfile (6 règles) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              2. Résultat du dernier Audit Sécurité Dockerfile
            </h3>
            {auditReport && (
              <span
                className={`text-sm font-mono font-semibold ${
                  auditReport.status === 'passed'
                    ? 'text-[var(--success-fg)]'
                    : 'text-[var(--danger-fg)]'
                }`}
              >
                {auditReport.passedCount}/{auditReport.totalCount} contrôles validés
              </span>
            )}
          </div>

          {!auditReport ? (
            <p className="text-sm text-[var(--text-muted)]">
              Cliquez sur « 1. Auditer » ci-dessus pour analyser le Dockerfile en direct.
            </p>
          ) : (
            <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Contrôle de sécurité</th>
                    <th className="px-4 py-2.5 font-semibold w-36">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {auditReport.checks.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-2.5">
                        <div>{c.name}</div>
                        {!c.pass && (
                          <div className="text-xs text-[var(--danger-fg)] mt-0.5">
                            Correction : {c.remediation}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[13px] font-semibold">
                        {c.pass ? (
                          <span className="inline-flex items-center gap-1 text-[var(--success-fg)]">
                            <Check className="w-4 h-4" />
                            CONFORME
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[var(--danger-fg)]">
                            <X className="w-4 h-4" />
                            BLOQUÉ
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Provenance + SBOM */}
        {manifest && (
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              3. Certificat de Provenance & Inventaire SBOM (.artifacts/day-03/)
            </h3>
            <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-sm">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-[var(--border-muted)] font-mono text-[13px]">
                  <tr>
                    <th className="px-4 py-2.5 bg-[var(--bg-surface)] font-sans font-semibold text-[var(--text-secondary)] w-44">
                      Archive produite
                    </th>
                    <td className="px-4 py-2.5">{manifest.artifact}</td>
                  </tr>
                  <tr>
                    <th className="px-4 py-2.5 bg-[var(--bg-surface)] font-sans font-semibold text-[var(--text-secondary)]">
                      Version & Commit Git
                    </th>
                    <td className="px-4 py-2.5">{manifest.version}</td>
                  </tr>
                  <tr>
                    <th className="px-4 py-2.5 bg-[var(--bg-surface)] font-sans font-semibold text-[var(--text-secondary)]">
                      Taille exacte
                    </th>
                    <td className="px-4 py-2.5">{manifest.sizeBytes} octets</td>
                  </tr>
                  <tr>
                    <th className="px-4 py-2.5 bg-[var(--bg-surface)] font-sans font-semibold text-[var(--text-secondary)]">
                      Empreinte SHA-256
                    </th>
                    <td className="px-4 py-2.5 break-all">{manifest.sha256}</td>
                  </tr>
                  {sbom && (
                    <tr>
                      <th className="px-4 py-2.5 bg-[var(--bg-surface)] font-sans font-semibold text-[var(--text-secondary)]">
                        SBOM (Runtime & Paquets)
                      </th>
                      <td className="px-4 py-2.5">
                        {sbom.component?.runtime} ·{' '}
                        {sbom.dependencies?.map((d) => `${d.name}@${d.versionRange}`).join(', ')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
