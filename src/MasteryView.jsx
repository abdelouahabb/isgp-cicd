import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Printer,
  Download,
  ArrowUpRight,
  Terminal,
  ShieldAlert,
} from 'lucide-react';
import { WAR_ROOM_INCIDENTS_FR } from './warRoomDataFr.js';
import { computeBootcampProgress, notifyProgressUpdated } from './progressStore.js';
import { CodePre } from './CodeBlock.jsx';
import { InlineCodeText } from './RichProse.jsx';

const WARROOM_KEY = 'bootcamp_warroom_v1';
const LEARNER_NAME_KEY = 'bootcamp_learner_name';

export function WarRoomView({ onNavigate }) {
  const [state, setState] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(WARROOM_KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'todo'

  useEffect(() => {
    const onOpenIncident = (e) => {
      const targetId = e.detail?.id;
      if (targetId && WAR_ROOM_INCIDENTS_FR.some((inc) => inc.id === targetId)) {
        setFilterMode('all');
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenIncident);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenIncident);
  }, []);

  const persist = (next) => {
    setState(next);
    try {
      localStorage.setItem(WARROOM_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    notifyProgressUpdated();
  };

  const selectStepAnswer = (incId, field, optIdx) => {
    const current = state[incId] || {};
    if (current[field] !== undefined) return;
    persist({
      ...state,
      [incId]: { ...current, [field]: optIdx },
    });
  };

  const resetSingleIncident = (incId) => {
    const next = { ...state };
    delete next[incId];
    persist(next);
  };

  const resetFailedOnly = () => {
    const next = { ...state };
    for (const inc of WAR_ROOM_INCIDENTS_FR) {
      const entry = next[inc.id];
      if (!entry) continue;
      const perfect = entry.rc === inc.correctRootCause && entry.ac === inc.correctAction;
      if (!perfect) delete next[inc.id];
    }
    persist(next);
  };

  const resetAll = () => {
    persist({});
  };

  const solvedCount = WAR_ROOM_INCIDENTS_FR.filter((inc) => {
    const e = state[inc.id];
    return e?.rc === inc.correctRootCause && e?.ac === inc.correctAction;
  }).length;

  const completedBothStepsCount = WAR_ROOM_INCIDENTS_FR.filter((inc) => {
    const e = state[inc.id];
    return e?.rc !== undefined && e?.ac !== undefined;
  }).length;

  const hasFailures = completedBothStepsCount > solvedCount;

  const visibleIncidents =
    filterMode === 'todo'
      ? WAR_ROOM_INCIDENTS_FR.filter((inc) => {
          const e = state[inc.id];
          return !(e?.rc === inc.correctRootCause && e?.ac === inc.correctAction);
        })
      : WAR_ROOM_INCIDENTS_FR;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-8">
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Mise en Situation d’Astreinte SRE · {WAR_ROOM_INCIDENTS_FR.length} Incidents Réels (Diagnostic + Remédiation)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                War Room SRE — Investigation d’Incidents &amp; Post-Mortems Sans Blâme
              </h2>
              <p className="text-[15px] text-[var(--text-secondary)] max-w-4xl leading-relaxed">
                En entreprise, mémoriser une définition ne suffit pas : face à un vrai journal d’erreur à 02h30 du matin, vous devez d’abord identifier la <strong>vraie cause racine sous le capot</strong> (sans tomber dans les fausses croyances), puis choisir la <strong>remédiation chirurgicale</strong> qui rétablit le service sans aggraver la panne.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="px-3 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-sm">
                Incidents résolus :{' '}
                <span className="font-mono font-bold text-[var(--text-primary)]">
                  {solvedCount}/{WAR_ROOM_INCIDENTS_FR.length}
                </span>
              </div>
              {hasFailures && (
                <button type="button" onClick={resetFailedOnly} className="btn text-xs">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réessayer les erreurs</span>
                </button>
              )}
              {Object.keys(state).length > 0 && (
                <button type="button" onClick={resetAll} className="btn text-xs">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tout réinitialiser</span>
                </button>
              )}
            </div>
          </div>

          <div className="w-full h-2 bg-[var(--bg-subtle)] rounded overflow-hidden border border-[var(--border-muted)]">
            <div
              className="h-full bg-[var(--success-fg)] transition-all duration-200"
              style={{ width: `${(solvedCount / WAR_ROOM_INCIDENTS_FR.length) * 100}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`btn text-xs ${
                  filterMode === 'all' ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]' : ''
                }`}
              >
                Tous les incidents ({WAR_ROOM_INCIDENTS_FR.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('todo')}
                className={`btn text-xs ${
                  filterMode === 'todo' ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]' : ''
                }`}
              >
                À résoudre / À revoir ({WAR_ROOM_INCIDENTS_FR.length - solvedCount})
              </button>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('mastery', 'oral-trainer')}
                className="btn text-xs"
              >
                <span>Oral Senior (25 Cas) &amp; Guide Formateur</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </section>

        <div className="space-y-8">
          {visibleIncidents.map((inc) => {
            const entry = state[inc.id] || {};
            const rcAnswered = entry.rc !== undefined;
            const acAnswered = entry.ac !== undefined;
            const rcCorrect = entry.rc === inc.correctRootCause;
            const acCorrect = entry.ac === inc.correctAction;
            const bothDone = rcAnswered && acAnswered;
            const bothPerfect = rcCorrect && acCorrect;

            return (
              <article
                key={inc.id}
                id={inc.id}
                className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden scroll-mt-6"
              >
                <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="px-2 py-0.5 rounded border border-[var(--danger-fg)] text-[var(--danger-fg)] font-semibold">
                        {inc.severity}
                      </span>
                      <span className="text-[var(--accent-fg)] font-semibold">{inc.dayLabel}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                      {inc.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {bothDone && (
                      <span
                        className={`font-mono text-xs px-2.5 py-1 rounded border font-semibold ${
                          bothPerfect
                            ? 'border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)]'
                            : 'border-[var(--warn-fg)] text-[var(--warn-fg)]'
                        }`}
                      >
                        {bothPerfect ? 'INCIDENT MAÎTRISÉ (2/2)' : 'DIAGNOSTIC PARTIEL'}
                      </span>
                    )}
                    {(rcAnswered || acAnswered) && (
                      <button
                        type="button"
                        onClick={() => resetSingleIncident(inc.id)}
                        className="btn text-xs"
                        title="Rejouer cet incident"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Rejouer</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
                  <p className="text-base text-[var(--text-primary)] leading-relaxed">
                    <InlineCodeText text={inc.context} />
                  </p>

                  <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
                    <div className="px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                      <Terminal className="w-3.5 h-3.5 text-[var(--accent-fg)]" />
                      <span>Extrait forensique de la console / journaux serveur</span>
                    </div>
                    <CodePre
                      code={inc.terminalLog}
                      className="p-4 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[14px] overflow-x-auto leading-6 m-0"
                    />
                  </div>

                  {/* Stage 1: Root Cause */}
                  <div className="space-y-2.5">
                    <div className="font-semibold text-base text-[var(--text-primary)]">
                      <InlineCodeText text={inc.rootCauseQuestion} />
                    </div>
                    <div className="space-y-2">
                      {inc.rootCauseOptions.map((opt, idx) => {
                        const picked = entry.rc === idx;
                        const right = idx === inc.correctRootCause;
                        let cls =
                          'border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] cursor-pointer';
                        if (rcAnswered) {
                          if (right) cls = 'border-[var(--success-fg)] bg-[var(--success-subtle)] cursor-default';
                          else if (picked) cls = 'border-[var(--danger-fg)] bg-[var(--danger-subtle)] cursor-default';
                          else cls = 'border-[var(--border-muted)] opacity-70 cursor-default';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={rcAnswered}
                            onClick={() => selectStepAnswer(inc.id, 'rc', idx)}
                            className={`w-full text-left px-4 py-3 rounded border flex items-start gap-3 text-[15.5px] transition-colors ${cls}`}
                          >
                            <span className="font-mono text-sm font-semibold text-[var(--text-muted)] mt-0.5 shrink-0">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <span className="flex-1 text-[var(--text-primary)] leading-relaxed">
                              <InlineCodeText text={opt} />
                            </span>
                            {rcAnswered && right && (
                              <CheckCircle2 className="w-5 h-5 text-[var(--success-fg)] shrink-0 mt-0.5" />
                            )}
                            {rcAnswered && picked && !right && (
                              <XCircle className="w-5 h-5 text-[var(--danger-fg)] shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Stage 2: Safe Remediation */}
                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-muted)]">
                    <div className="font-semibold text-base text-[var(--text-primary)]">
                      <InlineCodeText text={inc.actionQuestion} />
                    </div>
                    <div className="space-y-2">
                      {inc.actionOptions.map((opt, idx) => {
                        const picked = entry.ac === idx;
                        const right = idx === inc.correctAction;
                        let cls =
                          'border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] cursor-pointer';
                        if (acAnswered) {
                          if (right) cls = 'border-[var(--success-fg)] bg-[var(--success-subtle)] cursor-default';
                          else if (picked) cls = 'border-[var(--danger-fg)] bg-[var(--danger-subtle)] cursor-default';
                          else cls = 'border-[var(--border-muted)] opacity-70 cursor-default';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={acAnswered}
                            onClick={() => selectStepAnswer(inc.id, 'ac', idx)}
                            className={`w-full text-left px-4 py-3 rounded border flex items-start gap-3 text-[15.5px] transition-colors ${cls}`}
                          >
                            <span className="font-mono text-sm font-semibold text-[var(--text-muted)] mt-0.5 shrink-0">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <span className="flex-1 text-[var(--text-primary)] leading-relaxed">
                              <InlineCodeText text={opt} />
                            </span>
                            {acAnswered && right && (
                              <CheckCircle2 className="w-5 h-5 text-[var(--success-fg)] shrink-0 mt-0.5" />
                            )}
                            {acAnswered && picked && !right && (
                              <XCircle className="w-5 h-5 text-[var(--danger-fg)] shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {bothDone && (
                    <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md text-[15.5px] text-[var(--text-secondary)] leading-7">
                      <strong className="text-[var(--text-primary)]">
                        Post-Mortem Sans Blâme —{' '}
                      </strong>
                      <InlineCodeText text={inc.postMortem} />
                    </div>
                  )}
                </div>
              </article>
            );
          })}

          {visibleIncidents.length === 0 && (
            <div className="p-8 text-center border border-[var(--border-default)] rounded-md bg-[var(--bg-surface)] text-[var(--text-primary)]">
              <strong>Félicitations !</strong> Les {WAR_ROOM_INCIDENTS_FR.length} incidents de production de la War Room SRE sont intégralement maîtrisés ({WAR_ROOM_INCIDENTS_FR.length}/{WAR_ROOM_INCIDENTS_FR.length}).
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const DAY_TITLES_SHORT = {
  'day-01': 'Jour 1 — Git, Gouvernance & Sauvetage',
  'day-02': 'Jour 2 — Intégration Continue, Tests & Sécurité',
  'day-03': 'Jour 3 — Conteneurs Docker, Images & Registry',
  'day-04': 'Jour 4 — Orchestration Jenkins LTS, YAML & Vault',
  'day-05': 'Jour 5 — Production Zero-Downtime, SQL & SRE',
};

export function CertificationDashboardView({ onNavigate }) {
  const [progress, setProgress] = useState(computeBootcampProgress);
  const [learnerName, setLearnerName] = useState(() => {
    try {
      return localStorage.getItem(LEARNER_NAME_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const refresh = () => setProgress(computeBootcampProgress());
    window.addEventListener('bootcamp:progress-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('bootcamp:progress-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const handleNameChange = (val) => {
    setLearnerName(val);
    try {
      localStorage.setItem(LEARNER_NAME_KEY, val);
    } catch {
      // ignore
    }
  };

  const exportProgressJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      learnerName: learnerName || 'Participant Bootcamp',
      summary: progress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progression-bootcamp-devops-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const todayFr = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-10">
        {/* Global Score Summary */}
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-5 no-print">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold">
                Suivi Local 100 % Hors-Ligne · Seuil de Certification Finale : 80 %
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
                Tableau de Bord de Maîtrise &amp; Certification 5 Jours
              </h2>
              <p className="text-[15px] text-[var(--text-secondary)] mt-1">
                Agrégation en temps réel de vos TPs Ubuntu ({progress.totalLabDone}/{progress.totalLabSteps}), Quiz quotidiens ({progress.totalQuizCorrect}/{progress.totalQuizQuestions}), Synthèse Du Code à la Prod ({progress.capstoneDone}/{progress.capstoneTotal}), Incidents War Room SRE ({progress.warRoomPoints}/{progress.warRoomMaxPoints} pts) et Scénarios d’Oral Senior ({progress.oralMastered}/{progress.oralTotal}).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('mastery', 'oral-trainer')}
                className="btn text-xs"
              >
                <span>Ouvrir l’Oral Senior</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mastery', 'oral-trainer', undefined, 'trainer-runbook')}
                className="btn text-xs"
              >
                <span>Guide Formateur 35h</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={exportProgressJson} className="btn text-xs">
                <Download className="w-3.5 h-3.5" />
                <span>Exporter JSON</span>
              </button>
              <button type="button" onClick={() => window.print()} className="btn btn-primary text-xs">
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimer / PDF le Bilan</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-sm">
            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md">
              <div className="text-[var(--text-secondary)]">Score Global Certifiant</div>
              <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {progress.corePct} %
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
                {progress.coreEarned} / {progress.coreMax} points validés
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md">
              <div className="text-[var(--text-secondary)]">TPs Réels VM Ubuntu</div>
              <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {progress.totalLabDone} / {progress.totalLabSteps}
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
                Étapes cochées (Jours 1 à 5)
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md">
              <div className="text-[var(--text-secondary)]">Quiz de Validation</div>
              <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {progress.totalQuizCorrect} / {progress.totalQuizQuestions}
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
                {progress.totalQuizAnswered} questions répondues
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md">
              <div className="text-[var(--text-secondary)]">Du Code à la Prod</div>
              <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {progress.capstoneDone} / {progress.capstoneTotal}
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
                Phases fil rouge validées
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md">
              <div className="text-[var(--text-secondary)]">War Room SRE (Incidents)</div>
              <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {progress.warRoomSolved} / {progress.warRoomTotal}
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
                {progress.warRoomPoints} / {progress.warRoomMaxPoints} décisions exactes
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md">
              <div className="text-[var(--text-secondary)]">Oral Senior &amp; Jury</div>
              <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {progress.oralMastered} / {progress.oralTotal}
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)] mt-1">
                {progress.oralRubricAnswered > 0
                  ? `Jury : ${progress.oralRubricEarned}/${progress.oralRubricMax} pts`
                  : 'Scénarios maîtrisés'}
              </div>
            </div>
          </div>
        </section>

        {/* Per-Day Breakdown Table */}
        <section className="space-y-3 no-print">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            1. Progression détaillée par Journée (TP Ubuntu + Quiz)
          </h3>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[14px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Module</th>
                  <th className="px-4 py-3 font-semibold">TP Réel Ubuntu</th>
                  <th className="px-4 py-3 font-semibold">Quiz Certifiant</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 font-semibold text-right">Accès rapide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {progress.days.map((d) => (
                  <tr key={d.dayId} className="hover:bg-[var(--bg-surface)]">
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                      {DAY_TITLES_SHORT[d.dayId]}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm">
                      <span className={d.labComplete ? 'text-[var(--success-fg)] font-semibold' : 'text-[var(--text-secondary)]'}>
                        {d.labDone}/{d.labTotal} étapes
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm">
                      <span className={d.quizPassed ? 'text-[var(--success-fg)] font-semibold' : 'text-[var(--text-secondary)]'}>
                        {d.quizCorrect}/{d.quizTotal} (seuil {d.passingScore}/{d.quizTotal})
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">
                      {d.dayCertified ? (
                        <span className="px-2 py-0.5 rounded border border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)] font-semibold">
                          VALIDÉ
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded border border-[var(--border-default)] text-[var(--text-muted)]">
                          EN COURS
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => onNavigate(d.dayId, 'practical')}
                        className="btn text-xs"
                      >
                        <span>TP</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(d.dayId, 'quiz')}
                        className="btn text-xs"
                      >
                        <span>Quiz</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Capstone End-to-End Wrap-Up */}
        <section className="space-y-3 no-print">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            2. Synthèse Fil Rouge « Du Code à la Production » ({progress.capstoneDone}/{progress.capstoneTotal} phases)
          </h3>
          <div className="p-4 border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-semibold text-[var(--text-primary)]">
                  Parcours Réel Bout-en-Bout : Application Tornado de git init au Blue/Green Zero-Downtime &amp; Rollback &lt; 1s
                </span>
                {progress.capstoneTotal > 0 && progress.capstoneDone === progress.capstoneTotal ? (
                  <span className="px-2 py-0.5 rounded border border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)] font-mono text-xs font-semibold">
                    VALIDÉ
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded border border-[var(--border-default)] text-[var(--text-muted)] font-mono text-xs">
                    EN COURS
                  </span>
                )}
              </div>
              <div className="text-sm text-[var(--text-secondary)]">
                10 phases professionnelles : gouvernance Git, code 12-Factor (/livez, /readyz, /metrics), portail CI, Tag annoté, image Docker non-root + SBOM, Vault AppRole, pipeline déclaratif, bascule Nginx Blue/Green et rejet automatique HTTP 503.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('capstone', 'e2e')}
                className="btn text-xs"
              >
                <span>Fil Rouge (10 Phases)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('capstone', 'concepts')}
                className="btn text-xs"
              >
                <span>Cartographie &amp; DORA / SLO</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('capstone', 'auditor')}
                className="btn text-xs"
              >
                <span>Auditeur DevSecOps (28 Règles)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('capstone', 'decisions')}
                className="btn text-xs"
              >
                <span>Arbres de Décision (6 Choix)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Oral Senior & Jury d'Architecture Readiness */}
        <section className="space-y-3 no-print">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            3. Préparation Oral Senior &amp; Jury d’Architecture ({progress.oralMastered} / {progress.oralTotal} scénarios maîtrisés)
          </h3>
          <div className="p-4 border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-semibold text-[var(--text-primary)]">
                  Soutenance Technique DevOps / SRE : 25 Mises en Situation Jury (Drapeau Rouge, Mécanique Sous le Capot &amp; Relance) + Grille Officielle /20
                </span>
                {progress.oralTotal > 0 && progress.oralMastered === progress.oralTotal ? (
                  <span className="px-2 py-0.5 rounded border border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)] font-mono text-xs font-semibold">
                    VALIDÉ
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded border border-[var(--border-default)] text-[var(--text-muted)] font-mono text-xs">
                    {progress.oralMastered} / {progress.oralTotal} MAÎTRISÉS
                  </span>
                )}
                {progress.oralRubricAnswered > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded border font-mono text-xs font-semibold ${
                      progress.oralRubricEliminatoire
                        ? 'border-[var(--danger-fg)] text-[var(--danger-fg)]'
                        : progress.oralRubricPassed
                        ? 'border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)]'
                        : 'border-[var(--border-default)] text-[var(--text-primary)]'
                    }`}
                  >
                    Note Jury : {progress.oralRubricEarned} / {progress.oralRubricMax}
                  </span>
                )}
              </div>
              <div className="text-sm text-[var(--text-secondary)]">
                Entraînement oral couvrant les Jours 1 à 5 (sauvetage Git, contrats d’API &amp; tests flaky, couches OverlayFS &amp; Cosign, Vault AppRole &amp; OpenTofu .tfstate, sondes Kubernetes, migrations SQL Expand &amp; Contract et gouvernance SLO), accompagné du conducteur formateur 35h minute par minute.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('mastery', 'oral-trainer')}
                className="btn btn-primary text-xs"
              >
                <span>Ouvrir l’Oral Senior</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mastery', 'oral-trainer', undefined, 'trainer-runbook')}
                className="btn text-xs"
              >
                <span>Guide Formateur 35h</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Addendum & Sovereign Stack Workshops */}
        <section className="space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
              4. Ateliers Compagnons &amp; Usine Logicielle On-Premise ({progress.addendumDone}/{progress.addendumTotal} étapes bonus)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {progress.addendumLabs.map((w) => (
              <div
                key={w.id}
                className="px-4 py-3 border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">{w.label}</div>
                  <div className="font-mono text-xs text-[var(--text-secondary)] mt-0.5">
                    {w.done} / {w.total} étapes pratiquées
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('addendum', w.tab, w.subTab)}
                  className="btn text-xs shrink-0"
                >
                  <span>Ouvrir</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Printable Attestation / Official Summary Sheet */}
        <section className="border-2 border-[var(--border-default)] rounded-md p-6 sm:p-8 bg-[var(--bg-canvas)] space-y-6 print-certificate">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-default)]">
            <div>
              <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold">
                BILAN D’ÉVALUATION &amp; ATTESTATION DE PARCOURS · BOOTCAMP DEVOPS &amp; CI/CD (35H)
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
                Ingénierie DevOps, CI/CD &amp; Usine Logicielle Souveraine (On-Premise)
              </h3>
            </div>
            <div className="flex items-center gap-2 font-mono text-sm">
              <Award
                className={`w-5 h-5 ${
                  progress.certified ? 'text-[var(--success-fg)]' : 'text-[var(--text-muted)]'
                }`}
              />
              <span className="font-bold text-[var(--text-primary)]">
                {progress.certified ? 'CERTIFIÉ (>= 80 %)' : `PROGRESSION : ${progress.corePct} %`}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <label
                htmlFor="learner-full-name"
                className="block text-sm font-semibold text-[var(--text-secondary)]"
              >
                Nom &amp; Prénom du participant (affiché à l’impression PDF) :
              </label>
              <input
                id="learner-full-name"
                type="text"
                value={learnerName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ex : Nadia Benali — Ingénieure Logiciel / SRE"
                className="w-full px-3.5 py-2 text-base font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
              />
            </div>
            <div className="text-sm text-[var(--text-secondary)] md:text-right font-mono">
              Date d’édition : {todayFr} · Environnement : Ubuntu 24.04 LTS (Python / Docker / Jenkins / Nginx / K8s)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm pt-2">
            <div className="p-3.5 border border-[var(--border-default)] rounded bg-[var(--bg-surface)]">
              <div className="text-[var(--text-secondary)]">Travaux Pratiques Ubuntu</div>
              <div className="font-mono font-bold text-lg text-[var(--text-primary)]">
                {progress.totalLabDone} / {progress.totalLabSteps} étapes validées
              </div>
            </div>
            <div className="p-3.5 border border-[var(--border-default)] rounded bg-[var(--bg-surface)]">
              <div className="text-[var(--text-secondary)]">Quiz Théorie &amp; Pièges</div>
              <div className="font-mono font-bold text-lg text-[var(--text-primary)]">
                {progress.totalQuizCorrect} / {progress.totalQuizQuestions} réponses exactes
              </div>
            </div>
            <div className="p-3.5 border border-[var(--border-default)] rounded bg-[var(--bg-surface)]">
              <div className="text-[var(--text-secondary)]">Fil Rouge Code &rarr; Prod</div>
              <div className="font-mono font-bold text-lg text-[var(--text-primary)]">
                {progress.capstoneDone} / {progress.capstoneTotal} phases validées
              </div>
            </div>
            <div className="p-3.5 border border-[var(--border-default)] rounded bg-[var(--bg-surface)]">
              <div className="text-[var(--text-secondary)]">War Room SRE (Astreinte)</div>
              <div className="font-mono font-bold text-lg text-[var(--text-primary)]">
                {progress.warRoomSolved} / {progress.warRoomTotal} incidents résolus
              </div>
            </div>
          </div>

          <div className="text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-muted)] leading-relaxed">
            Compétences couvertes : Contrôle de version Git distribué &amp; sauvetage forensique · Intégration Continue Python (Ruff, Bandit, pip-audit, Pytest, couverture de branches) · Conteneurisation Docker durcie, Registry privé &amp; Trivy Air-Gap · Orchestration Jenkins LTS (Jenkinsfile), Pipelines YAML, Infrastructure as Code OpenTofu &amp; HashiCorp Vault · Mise en production Nginx Blue/Green Zero-Downtime, migrations SQL Expand &amp; Contract, Rollback &lt; 1s, Ansible, Kubernetes/ArgoCD &amp; Observabilité Prometheus/Grafana.
          </div>
        </section>
      </div>
    </div>
  );
}
