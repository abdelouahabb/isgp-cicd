import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  Bug,
  Check,
  X,
  AlertTriangle,
  FileCode,
  Loader2,
} from 'lucide-react';
import { CI_THEORY_CHAPTERS_FR, CI_DIAGNOSTIC_MATRIX_FR } from './curriculumFr.js';

export function Day2TheoryView({ onOpenScenariosTab, onRunCiGate }) {
  return (
    <div className="p-6 overflow-y-auto text-sm leading-relaxed">
      <div className="max-w-4xl space-y-8">
        {CI_THEORY_CHAPTERS_FR.map((ch) => (
          <section key={ch.id} className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-default)]">
              {ch.title}
            </h2>

            {ch.paragraphs?.map((p, idx) => (
              <p
                key={idx}
                className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed"
              >
                {p}
              </p>
            ))}

            {ch.asciiDiagram && (
              <pre className="p-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded font-mono text-[11px] text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                {ch.asciiDiagram}
              </pre>
            )}

            {ch.pyramidTable && (
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Niveau</th>
                      <th className="px-3 py-2 font-medium">Vitesse</th>
                      <th className="px-3 py-2 font-medium">Rôle concret</th>
                      <th className="px-3 py-2 font-medium">Dans notre projet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {ch.pyramidTable.map((row) => (
                      <tr key={row.niveau}>
                        <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{row.niveau}</td>
                        <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
                          {row.vitesse}
                        </td>
                        <td className="px-3 py-2.5 text-[var(--text-secondary)] leading-relaxed">
                          {row.role}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--accent-fg)]">
                          {row.fichier}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {ch.subTopics && (
              <div className="divide-y divide-[var(--border-muted)] border border-[var(--border-default)] rounded-md">
                {ch.subTopics.map((st, idx) => (
                  <div key={idx} className="p-3.5 space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {st.subtitle}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {st.text}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {ch.codeExample && (
              <pre className="p-3.5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-xs overflow-x-auto leading-relaxed">
                {ch.codeExample}
              </pre>
            )}
          </section>
        ))}

        {/* Tableau de diagnostic CI */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-default)]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              5. Guide de Diagnostic : « Mon pipeline CI est ROUGE, comment lire l’erreur ? »
            </h2>
            <div className="flex items-center gap-2">
              <button onClick={onRunCiGate} className="btn">
                <Play className="w-3 h-3" />
                <span>Lancer le Portail CI</span>
              </button>
              <button onClick={onOpenScenariosTab} className="btn btn-primary">
                <Bug className="w-3.5 h-3.5" />
                <span>Passer à l’Atelier Casser & Réparer</span>
              </button>
            </div>
          </div>

          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2 font-medium">Symptôme dans les logs</th>
                  <th className="px-3 py-2 font-medium">Cause probable</th>
                  <th className="px-3 py-2 font-medium">Réflexe à adopter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {CI_DIAGNOSTIC_MATRIX_FR.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--danger-fg)]">
                      {row.symptome}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)] leading-relaxed">
                      {row.cause}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-primary)] leading-relaxed">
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

const DAY2_SCENARIOS = [
  {
    id: 'inject-lint-bug',
    title: 'Bug 1 : Faute de qualité Linter (Fail-Fast à l’Étape 1)',
    file: 'src/orderPricing.js',
    whatBreaks: "Insère un 'debugger;' oublié dans src/orderPricing.js.",
    lesson:
      "L'Étape 1 (Linter) échoue en < 200ms et les Étapes 2, 3 et 4 sont immédiatement ignorées (Fail-Fast).",
  },
  {
    id: 'inject-business-bug',
    title: 'Bug 2 : Régression métier (Attrapée par les Tests Unitaires à l’Étape 2)',
    file: 'src/orderPricing.js',
    whatBreaks: 'Modifie FREE_SHIPPING_THRESHOLD de 100 à 500.',
    lesson:
      'Le code est syntaxiquement valide (Linter VERT), mais le test unitaire repère que la livraison gratuite est cassée !',
  },
  {
    id: 'inject-api-bug',
    title: "Bug 3 : Panne HTTP API (Attrapée uniquement par le Test d'Intégration à l'Étape 3)",
    file: 'src/apiServer.js',
    whatBreaks: 'Fait renvoyer HTTP 500 par POST /api/quote dans src/apiServer.js.',
    lesson:
      "Preuve en direct de la Pyramide des Tests : Linter VERT + Unitaires VERTS, mais le Test d'Intégration HTTP bloque la panne !",
  },
];

export function Day2ScenariosView({
  report,
  running,
  onRunCiGate,
  onOpenFileInEditor,
  onRefreshCurriculum,
}) {
  const [busyScenario, setBusyScenario] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const triggerScenario = async (scenarioId) => {
    setBusyScenario(scenarioId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/day2/scenario/${scenarioId}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Échec du scénario');
      setFeedback({
        tone: scenarioId === 'restore-clean' ? 'success' : 'warn',
        text: data.message,
        targetFile: data.targetFile,
      });
      await onRefreshCurriculum();
    } catch (err) {
      setFeedback({ tone: 'danger', text: err.message });
    } finally {
      setBusyScenario(null);
    }
  };

  return (
    <div className="p-6 overflow-y-auto text-sm leading-relaxed">
      <div className="max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[var(--border-default)]">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Atelier Pratique : Casser, Observer le Portail CI, puis Réparer
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Injectez un vrai défaut dans le code du Jour 2, exécutez le Portail CI à droite, puis
              réparez le bug dans l’éditeur.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => triggerScenario('restore-clean')}
              disabled={Boolean(busyScenario) || running}
              className="btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurer le Code Sain</span>
            </button>
            <button
              onClick={onRunCiGate}
              disabled={Boolean(busyScenario) || running}
              className="btn btn-primary"
            >
              {running ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3 h-3" />
              )}
              <span>Lancer le Portail CI (4 étapes)</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`px-3.5 py-2.5 rounded-md border border-[var(--border-default)] text-xs flex flex-wrap items-center justify-between gap-2 ${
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
                  <FileCode className="w-3.5 h-3.5" />
                  <span>Ouvrir {feedback.targetFile}</span>
                </button>
              )}
              <button onClick={onRunCiGate} disabled={running} className="btn btn-primary">
                <Play className="w-3 h-3" />
                <span>Tester avec CI</span>
              </button>
            </div>
          </div>
        )}

        {/* Scénarios d'injection réelle */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[var(--text-primary)]">
            1. Choisir un scénario de panne réelle à injecter
          </h3>
          <div className="divide-y divide-[var(--border-muted)] border border-[var(--border-default)] rounded-md">
            {DAY2_SCENARIOS.map((sc) => (
              <div
                key={sc.id}
                className="p-3.5 flex flex-wrap items-start justify-between gap-3 bg-[var(--bg-canvas)]"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">{sc.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    <strong>Modification :</strong> {sc.whatBreaks} (
                    <code className="font-mono text-[11px]">{sc.file}</code>)
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    <strong>Ce que vous allez observer :</strong> {sc.lesson}
                  </div>
                </div>
                <button
                  onClick={() => triggerScenario(sc.id)}
                  disabled={Boolean(busyScenario) || running}
                  className="btn shrink-0"
                >
                  {busyScenario === sc.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Bug className="w-3.5 h-3.5" />
                  )}
                  <span>Injecter ce bug</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Dernier rapport réel du Portail CI Jour 2 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[var(--text-primary)]">
              2. Résultat du dernier Portail CI (.artifacts/day-02/ci-report.json)
            </h3>
            {report && (
              <span
                className={`text-xs font-mono font-semibold ${
                  report.status === 'passed'
                    ? 'text-[var(--success-fg)]'
                    : 'text-[var(--danger-fg)]'
                }`}
              >
                {report.status === 'passed' ? 'CI VERT' : 'CI BLOQUÉ'} · {report.totalDurationMs}ms
              </span>
            )}
          </div>

          {!report ? (
            <p className="text-xs text-[var(--text-muted)]">
              Aucun rapport CI encore enregistré. Cliquez sur « Lancer le Portail CI (4 étapes) ».
            </p>
          ) : (
            <div className="space-y-3">
              <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Étape du Portail CI</th>
                      <th className="px-3 py-2 font-medium">Verdict</th>
                      <th className="px-3 py-2 font-medium text-right">Durée</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {report.stages.map((st) => (
                      <tr key={st.id}>
                        <td className="px-3 py-2">{st.name}</td>
                        <td className="px-3 py-2 font-mono font-semibold">
                          {st.status === 'passed' ? (
                            <span className="inline-flex items-center gap-1 text-[var(--success-fg)]">
                              <Check className="w-3.5 h-3.5" />
                              RÉUSSI
                            </span>
                          ) : st.status === 'failed' ? (
                            <span className="inline-flex items-center gap-1 text-[var(--danger-fg)]">
                              <X className="w-3.5 h-3.5" />
                              ÉCHEC (exit {st.exitCode})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              IGNORÉ (Fail-Fast)
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono text-right">{st.durationMs}ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {report.coverage && (
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md">
                    <div className="text-[var(--text-secondary)]">Couverture Lignes</div>
                    <div className="font-mono text-sm font-semibold mt-0.5 text-[var(--success-fg)]">
                      {report.coverage.linesPct}%
                    </div>
                  </div>
                  <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md">
                    <div className="text-[var(--text-secondary)]">Couverture Branches</div>
                    <div className="font-mono text-sm font-semibold mt-0.5 text-[var(--text-primary)]">
                      {report.coverage.branchesPct}%
                    </div>
                  </div>
                  <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md">
                    <div className="text-[var(--text-secondary)]">Couverture Fonctions</div>
                    <div className="font-mono text-sm font-semibold mt-0.5 text-[var(--text-primary)]">
                      {report.coverage.funcsPct}%
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
