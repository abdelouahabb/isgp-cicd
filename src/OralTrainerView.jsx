import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Check,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  Search,
  Shuffle,
  X,
  XCircle,
} from 'lucide-react';
import { ORAL_SCENARIOS_FR, TRAINER_RUNBOOK_FR } from './oralTrainerDataFr.js';
import { InlineCodeText } from './RichProse.jsx';
import { notifyProgressUpdated } from './progressStore.js';

const ORAL_STORAGE_KEY = 'bootcamp_oral_prep_v1';
const ORAL_RUBRIC_STORAGE_KEY = 'bootcamp_oral_rubric_v1';

const DAY_FILTER_OPTIONS = [
  { id: 'all', label: 'Tous' },
  { id: 'day-01', label: 'Jour 1' },
  { id: 'day-02', label: 'Jour 2' },
  { id: 'day-03', label: 'Jour 3' },
  { id: 'day-04', label: 'Jour 4' },
  { id: 'day-05', label: 'Jour 5' },
];

const DIFFICULTY_OPTIONS = ['Tous', 'Intermédiaire', 'Senior', 'Staff / Architecte'];

const STATUS_OPTIONS = [
  { id: 'all', label: 'Tous' },
  { id: 'todo', label: 'À pratiquer' },
  { id: 'mastered', label: 'Maîtrisés' },
];

function loadMasteredMap() {
  try {
    const raw = localStorage.getItem(ORAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean = {};
    for (const sc of ORAL_SCENARIOS_FR) {
      if (parsed[sc.id] === true) clean[sc.id] = true;
    }
    return clean;
  } catch {
    return {};
  }
}

function loadRubricScores() {
  try {
    const raw = localStorage.getItem(ORAL_RUBRIC_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean = {};
    (TRAINER_RUNBOOK_FR.gradingRubric || []).forEach((row, idx) => {
      const val = parsed[idx];
      if (typeof val === 'number' && val >= 0 && val <= row.bareme) {
        clean[idx] = val;
      }
    });
    return clean;
  } catch {
    return {};
  }
}

export function OralTrainerView({ onNavigate }) {
  const [mode, setMode] = useState(() =>
    typeof window !== 'undefined' && window.__bootcampPendingAnchor === 'trainer-runbook'
      ? 'trainer'
      : 'oral'
  ); // 'oral' | 'trainer'
  const [masteredMap, setMasteredMap] = useState(loadMasteredMap);
  const [revealedMap, setRevealedMap] = useState(() => {
    const pending = typeof window !== 'undefined' ? window.__bootcampPendingAnchor : null;
    if (pending && ORAL_SCENARIOS_FR.some((sc) => sc.id === pending)) {
      return { [pending]: true };
    }
    return {};
  });
  const [dayFilter, setDayFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  const [trainerDayFilter, setTrainerDayFilter] = useState('all');
  const [copiedGoldenCmd, setCopiedGoldenCmd] = useState(false);
  const [rubricScores, setRubricScores] = useState(loadRubricScores);

  useEffect(() => {
    const onOpenChapter = (e) => {
      const targetId = e.detail?.id;
      if (!targetId) return;
      if (targetId === 'trainer-runbook') {
        setMode('trainer');
        setTrainerDayFilter('all');
        return;
      }
      if (targetId === 'oral-scenarios') {
        setMode('oral');
        setDayFilter('all');
        setDifficultyFilter('Tous');
        setStatusFilter('all');
        setQuery('');
        return;
      }
      if (ORAL_SCENARIOS_FR.some((sc) => sc.id === targetId)) {
        setMode('oral');
        setDayFilter('all');
        setDifficultyFilter('Tous');
        setStatusFilter('all');
        setQuery('');
        setRevealedMap((prev) => ({ ...prev, [targetId]: true }));
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenChapter);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenChapter);
  }, []);

  const persistMastered = (next) => {
    setMasteredMap(next);
    try {
      localStorage.setItem(ORAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    notifyProgressUpdated();
  };

  const persistRubricScores = (next) => {
    setRubricScores(next);
    try {
      localStorage.setItem(ORAL_RUBRIC_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    notifyProgressUpdated();
  };

  const toggleMastered = (id) => {
    const next = { ...masteredMap };
    if (next[id]) delete next[id];
    else next[id] = true;
    persistMastered(next);
  };

  const resetMastered = () => {
    persistMastered({});
  };

  const toggleRevealed = (id) => {
    setRevealedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const masteredCount = useMemo(
    () => ORAL_SCENARIOS_FR.filter((sc) => Boolean(masteredMap[sc.id])).length,
    [masteredMap]
  );

  const visibleScenarios = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ORAL_SCENARIOS_FR.filter((item) => {
      if (dayFilter !== 'all' && item.dayId !== dayFilter) return false;
      if (difficultyFilter !== 'Tous' && item.difficulty !== difficultyFilter) return false;
      const isMastered = Boolean(masteredMap[item.id]);
      if (statusFilter === 'todo' && isMastered) return false;
      if (statusFilter === 'mastered' && !isMastered) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.dayLabel.toLowerCase().includes(q) ||
        item.difficulty.toLowerCase().includes(q) ||
        item.question.toLowerCase().includes(q) ||
        item.redFlag.toLowerCase().includes(q) ||
        item.seniorAnswer.toLowerCase().includes(q) ||
        item.followUp.toLowerCase().includes(q)
      );
    });
  }, [dayFilter, difficultyFilter, statusFilter, query, masteredMap]);

  const allVisibleRevealed =
    visibleScenarios.length > 0 && visibleScenarios.every((sc) => Boolean(revealedMap[sc.id]));

  const toggleRevealAllVisible = () => {
    if (allVisibleRevealed) {
      const next = { ...revealedMap };
      for (const sc of visibleScenarios) {
        delete next[sc.id];
      }
      setRevealedMap(next);
    } else {
      const next = { ...revealedMap };
      for (const sc of visibleScenarios) {
        next[sc.id] = true;
      }
      setRevealedMap(next);
    }
  };

  const pickRandomScenario = () => {
    const pool = ORAL_SCENARIOS_FR.filter((sc) => !masteredMap[sc.id]);
    const candidates = pool.length > 0 ? pool : ORAL_SCENARIOS_FR;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    if (!picked) return;
    setMode('oral');
    setDayFilter('all');
    setDifficultyFilter('Tous');
    setStatusFilter('all');
    setQuery('');
    setRevealedMap((prev) => {
      const next = { ...prev };
      delete next[picked.id];
      return next;
    });
    requestAnimationFrame(() => {
      document.getElementById(picked.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const visibleRunbookDays = useMemo(() => {
    if (trainerDayFilter === 'all') return TRAINER_RUNBOOK_FR.days;
    return TRAINER_RUNBOOK_FR.days.filter((d) => d.dayId === trainerDayFilter);
  }, [trainerDayFilter]);

  const rubricStats = useMemo(() => {
    let totalEarned = 0;
    let totalMax = 0;
    let answeredCount = 0;
    let eliminatoireTriggered = false;

    TRAINER_RUNBOOK_FR.gradingRubric.forEach((row, idx) => {
      totalMax += row.bareme;
      const val = rubricScores[idx];
      if (typeof val === 'number') {
        answeredCount += 1;
        totalEarned += val;
        if (row.eliminatoire && val === 0) {
          eliminatoireTriggered = true;
        }
      }
    });

    return {
      totalEarned,
      totalMax,
      answeredCount,
      eliminatoireTriggered,
      passed:
        answeredCount === TRAINER_RUNBOOK_FR.gradingRubric.length &&
        totalEarned >= 16 &&
        !eliminatoireTriggered,
    };
  }, [rubricScores]);

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-8">
        {/* Barre de sélection des 2 modes internes */}
        <section className="p-5 sm:p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4" />
                <span>
                  Soutenance Technique Senior ({ORAL_SCENARIOS_FR.length} Scénarios) &amp; Ingénierie Pédagogique 35h
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Entretiens Techniques DevOps / SRE &amp; Guide Formateur Certifiant
              </h2>
              <p className="text-[15px] text-[var(--text-secondary)] max-w-4xl leading-relaxed">
                Entraînez-vous à défendre vos choix d’architecture face à un Principal SRE ou un CTO (identification du <strong>Drapeau Rouge</strong> éliminatoire, mécanique exacte sous le capot et question de relance), ou basculez sur le <strong>Runbook Formateur 35h</strong> et sa grille jury officielle sur 20 points.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="px-3 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-sm">
                Scénarios maîtrisés :{' '}
                <span className="font-mono font-bold text-[var(--text-primary)]">
                  {masteredCount}/{ORAL_SCENARIOS_FR.length}
                </span>
              </div>
              <button
                type="button"
                onClick={pickRandomScenario}
                className="btn text-xs"
                title="Tirer au sort une question non maîtrisée pour s'entraîner à froid"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Tirage Jury à froid</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-muted)]">
            <button
              type="button"
              onClick={() => setMode('oral')}
              className={`btn text-sm ${
                mode === 'oral'
                  ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)] text-[var(--text-primary)]'
                  : ''
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>1. Préparation Oral &amp; Entretiens Senior (25 Scénarios)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('trainer')}
              className={`btn text-sm ${
                mode === 'trainer'
                  ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)] text-[var(--text-primary)]'
                  : ''
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>2. Guide Formateur 35h &amp; Grille Jury</span>
            </button>
          </div>
        </section>

        {/* ================================================================== */}
        {/* MODE 1 — PRÉPARATION ORAL & ENTRETIENS SENIOR (25 SCÉNARIOS)       */}
        {/* ================================================================== */}
        {mode === 'oral' && (
        <section id="oral-scenarios" className="space-y-6 scroll-mt-6">
          {/* Barre de progression et filtres */}
          <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                Progression personnelle d’entraînement oral :{' '}
                <span className="font-mono">
                  {masteredCount} / {ORAL_SCENARIOS_FR.length}
                </span>{' '}
                ({Math.round((masteredCount / ORAL_SCENARIOS_FR.length) * 100)} %)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleRevealAllVisible}
                  className="btn text-xs"
                  disabled={visibleScenarios.length === 0}
                >
                  {allVisibleRevealed ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Tout masquer</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Tout révéler</span>
                    </>
                  )}
                </button>
                {masteredCount > 0 && (
                  <button type="button" onClick={resetMastered} className="btn text-xs">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Réinitialiser les acquis</span>
                  </button>
                )}
              </div>
            </div>

            <div className="w-full h-2 bg-[var(--bg-subtle)] rounded overflow-hidden border border-[var(--border-muted)]">
              <div
                className="h-full bg-[var(--success-fg)] transition-all duration-200"
                style={{ width: `${(masteredCount / ORAL_SCENARIOS_FR.length) * 100}%` }}
              />
            </div>

            {/* Recherche texte */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[260px]">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filtrer par sujet, commande ou piège (ex : reflog, tfstate, liveness, Expand, Vault, Cosign)..."
                  aria-label="Rechercher dans les 25 scénarios d'entretien"
                  className="w-full pl-9 pr-8 py-2 text-sm bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Effacer le filtre texte"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {visibleScenarios.length} / {ORAL_SCENARIOS_FR.length} scénarios affichés
              </span>
            </div>

            {/* Filtres Jour / Difficulté / Statut */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-mono text-[var(--text-secondary)] mr-1">Jour :</span>
                {DAY_FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDayFilter(opt.id)}
                    className={`btn text-xs py-1 px-2.5 ${
                      dayFilter === opt.id
                        ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]'
                        : ''
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-mono text-[var(--text-secondary)] mr-1">
                  Niveau :
                </span>
                {DIFFICULTY_OPTIONS.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={`btn text-xs py-1 px-2.5 ${
                      difficultyFilter === diff
                        ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]'
                        : ''
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-mono text-[var(--text-secondary)] mr-1">
                  Statut :
                </span>
                {STATUS_OPTIONS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`btn text-xs py-1 px-2.5 ${
                      statusFilter === st.id
                        ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]'
                        : ''
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Liste des 25 cartes scénarios */}
          <div className="space-y-6">
            {visibleScenarios.map((item) => {
              const isRevealed = Boolean(revealedMap[item.id]);
              const isMastered = Boolean(masteredMap[item.id]);

              return (
                <article
                  key={item.id}
                  id={item.id}
                  className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden scroll-mt-6"
                >
                  <div className="px-5 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                        <span className="font-semibold text-[var(--text-secondary)]">
                          {item.id.toUpperCase()}
                        </span>
                        <span className="text-[var(--border-default)]">·</span>
                        <span className="text-[var(--accent-fg)] font-semibold">
                          {item.dayLabel}
                        </span>
                        <span className="text-[var(--border-default)]">·</span>
                        <span className="px-2 py-0.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-semibold">
                          {item.difficulty}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">{item.topic}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleMastered(item.id)}
                        className={`btn text-xs ${
                          isMastered
                            ? 'border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)] font-semibold'
                            : ''
                        }`}
                      >
                        {isMastered ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Maîtrisé</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-3.5 h-3.5" />
                            <span>Marquer comme maîtrisé</span>
                          </>
                        )}
                      </button>

                      {item.link && onNavigate && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(
                              item.link.dayId,
                              item.link.tab,
                              item.link.subTab,
                              item.link.anchorId
                            )
                          }
                          className="btn text-xs"
                        >
                          <span>Revoir le chapitre</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono font-semibold text-[var(--text-secondary)]">
                        Mise en situation posée par le Jury / Principal SRE :
                      </div>
                      <p className="text-base text-[var(--text-primary)] leading-relaxed">
                        <InlineCodeText text={item.question} />
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleRevealed(item.id)}
                        className={`btn text-xs ${!isRevealed ? 'btn-primary' : ''}`}
                      >
                        {isRevealed ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Masquer la réponse Senior &amp; le Drapeau Rouge</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Révéler la réponse Senior &amp; le Drapeau Rouge</span>
                          </>
                        )}
                      </button>
                      {!isRevealed && (
                        <span className="text-xs text-[var(--text-muted)]">
                          Formulez d’abord votre diagnostic à voix haute pendant 60 secondes avant de révéler.
                        </span>
                      )}
                    </div>

                    {isRevealed && (
                      <div className="space-y-4 pt-2 border-t border-[var(--border-muted)]">
                        {/* Drapeau Rouge */}
                        <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--danger-fg)] border border-[var(--border-default)] rounded-r-md space-y-1.5">
                          <div className="flex items-center gap-2 text-sm font-bold text-[var(--danger-fg)]">
                            <XCircle className="w-4 h-4 shrink-0" />
                            <span>
                              Drapeau Rouge — La réponse superficielle ou dangereuse qui échoue à l’entretien
                            </span>
                          </div>
                          <p className="text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
                            <InlineCodeText text={item.redFlag} />
                          </p>
                        </div>

                        {/* Réponse Senior */}
                        <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--success-fg)] border border-[var(--border-default)] rounded-r-md space-y-1.5">
                          <div className="flex items-center gap-2 text-sm font-bold text-[var(--success-fg)]">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>
                              Réponse d’Ingénieur Senior / Architecte (Mécanique sous le capot &amp; Remédiation)
                            </span>
                          </div>
                          <p className="text-[15.5px] text-[var(--text-primary)] leading-7">
                            <InlineCodeText text={item.seniorAnswer} />
                          </p>
                        </div>

                        {/* Relance Jury */}
                        <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md space-y-1.5">
                          <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent-fg)]">
                            <HelpCircle className="w-4 h-4 shrink-0" />
                            <span>Relance immédiate du Jury (Follow-up)</span>
                          </div>
                          <p className="text-[15.5px] text-[var(--text-secondary)] leading-7">
                            <InlineCodeText text={item.followUp} />
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}

            {visibleScenarios.length === 0 && (
              <div className="p-8 text-center border border-[var(--border-default)] rounded-md bg-[var(--bg-surface)] space-y-3">
                <p className="text-base text-[var(--text-primary)] font-semibold">
                  Aucun scénario ne correspond aux filtres sélectionnés.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDayFilter('all');
                    setDifficultyFilter('Tous');
                    setStatusFilter('all');
                    setQuery('');
                  }}
                  className="btn text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réinitialiser tous les filtres</span>
                </button>
              </div>
            )}
          </div>
        </section>
        )}

        {/* ================================================================== */}
        {/* MODE 2 — GUIDE FORMATEUR 35H & GRILLE D'ÉVALUATION JURY /20        */}
        {/* ================================================================== */}
        {mode === 'trainer' && (
        <section id="trainer-runbook" className="space-y-10 scroll-mt-6">
          {/* 1. Philosophie pédagogique & Checklist pré-requis salle VM */}
          <div className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden">
            <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)]">
              <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                1. Philosophie d’Animation Pédagogique &amp; Pré-requis Salle VM Ubuntu (35 Heures · 5 × 7h)
              </h3>
            </div>
            <div className="p-5 sm:p-6 space-y-4">
              <p className="text-[16px] text-[var(--text-primary)] leading-relaxed">
                <InlineCodeText text={TRAINER_RUNBOOK_FR.overview} />
              </p>

              <div className="pt-3 border-t border-[var(--border-muted)] space-y-2.5">
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  Checklist Formateur Lundi 08h30 (Vérification Infrastructure Salle Hors-Ligne) :
                </div>
                <ul className="space-y-2 text-[15px] text-[var(--text-secondary)] list-disc pl-5">
                  {TRAINER_RUNBOOK_FR.vmPrerequisites.map((req, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <InlineCodeText text={req} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[var(--border-muted)] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      Script Automatisé « Master VM / OVA Ubuntu 24.04 » (Veille de Formation — Anti Rate-Limit Docker Hub &amp; Sysprep DHCP) :
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Pré-installe les 13 outils CLI, pré-tire les 8 images Docker + roues Python hors-ligne, puis réinitialise <code className="font-mono">/etc/machine-id</code> avant export OVA.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const base = typeof window !== 'undefined' ? new URL('.', window.location.href).href : 'https://abdelouahabb.github.io/isgp-cicd/';
                      const cmd = `curl -fsSL ${base}prepare-golden-vm.sh -o prepare-golden-vm.sh && chmod +x prepare-golden-vm.sh && ./prepare-golden-vm.sh`;
                      try {
                        await navigator.clipboard.writeText(cmd);
                        setCopiedGoldenCmd(true);
                        setTimeout(() => setCopiedGoldenCmd(false), 1800);
                      } catch {
                        // ignore
                      }
                    }}
                    className="btn text-xs"
                  >
                    {copiedGoldenCmd ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                        <span>Commande copiée</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier la commande Master VM</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded font-mono text-[13.5px] overflow-x-auto leading-6 m-0">
{`# 1. Sur votre VM Ubuntu 24.04 fraîche (pré-chauffage complet outils + images Docker + wheels PyPI) :
curl -fsSL https://abdelouahabb.github.io/isgp-cicd/prepare-golden-vm.sh -o prepare-golden-vm.sh
chmod +x prepare-golden-vm.sh
./prepare-golden-vm.sh

# 2. Juste avant d'éteindre pour exporter l'OVA aux étudiants (nettoie ~/.gitconfig et /etc/machine-id DHCP) :
./prepare-golden-vm.sh --seal-for-ova && sudo poweroff`}
                </pre>
              </div>
            </div>
          </div>

          {/* 2. Conducteur Horaire 5 Jours + Top 3 Pièges VM par Journée */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[var(--border-default)]">
              <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                2. Conducteur Minute par Minute (35h) &amp; Dépannage VM en 30 Secondes
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {DAY_FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrainerDayFilter(opt.id)}
                    className={`btn text-xs py-1 px-2.5 ${
                      trainerDayFilter === opt.id
                        ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]'
                        : ''
                    }`}
                  >
                    {opt.id === 'all' ? 'Les 5 Jours (35h)' : opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              {visibleRunbookDays.map((day) => (
                <div
                  key={day.dayNumber}
                  className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden"
                >
                  <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h4 className="text-lg font-bold text-[var(--text-primary)]">{day.title}</h4>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-4xl">
                        <strong className="text-[var(--text-primary)]">Objectif de fin de journée :</strong>{' '}
                        <InlineCodeText text={day.objective} />
                      </p>
                    </div>
                    {onNavigate && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onNavigate(day.dayId, 'theory')}
                          className="btn text-xs"
                        >
                          <span>Cours J{day.dayNumber}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(day.dayId, 'practical')}
                          className="btn text-xs"
                        >
                          <span>TP J{day.dayNumber}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Tableau des 4 créneaux horaires */}
                  <div className="overflow-x-auto border-b border-[var(--border-default)]">
                    <table className="w-full text-left border-collapse text-[15px]">
                      <thead className="bg-[var(--bg-subtle)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-xs font-mono">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold w-36">Créneau</th>
                          <th className="px-4 py-2.5 font-semibold">
                            Activité Pédagogique &amp; Manipulations Live
                          </th>
                          <th className="px-4 py-2.5 font-semibold w-80">
                            Livrable Stagiaire Attendu
                          </th>
                          <th className="px-4 py-2.5 font-semibold w-44">Support Slides</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-muted)]">
                        {day.slots.map((slot) => (
                          <tr key={slot.time} className="hover:bg-[var(--bg-surface)]">
                            <td className="px-4 py-3.5 font-mono text-sm font-semibold text-[var(--accent-fg)] whitespace-nowrap align-top">
                              {slot.time}
                            </td>
                            <td className="px-4 py-3.5 text-[var(--text-primary)] leading-relaxed align-top">
                              <InlineCodeText text={slot.activity} />
                            </td>
                            <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                              <InlineCodeText text={slot.deliverable} />
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs text-[var(--text-secondary)] align-top">
                              {slot.slidesRange}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Top 3 Blocages VM Stagiaires & Fix 30s */}
                  <div className="p-5 space-y-3 bg-[var(--bg-canvas)]">
                    <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                      <AlertTriangle className="w-4 h-4 text-[var(--warn-fg)] shrink-0" />
                      <span>
                        Top 3 Blocages VM Stagiaires en Salle (Jour {day.dayNumber}) &amp; Remédiation Formateur en 30 Secondes
                      </span>
                    </div>
                    <div className="border border-[var(--border-default)] rounded-md overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-xs">
                          <tr>
                            <th className="px-3.5 py-2.5 font-semibold w-72">
                              Erreur / Blocage observé sur l’écran
                            </th>
                            <th className="px-3.5 py-2.5 font-semibold w-72">Cause racine exacte</th>
                            <th className="px-3.5 py-2.5 font-semibold">
                              Intervention Formateur (30s)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-muted)]">
                          {day.classroomTraps.map((trap, tIdx) => (
                            <tr key={tIdx}>
                              <td className="px-3.5 py-3 font-mono text-xs text-[var(--danger-fg)] align-top leading-relaxed">
                                <InlineCodeText text={trap.blocker} />
                              </td>
                              <td className="px-3.5 py-3 text-[var(--text-secondary)] align-top leading-relaxed">
                                <InlineCodeText text={trap.cause} />
                              </td>
                              <td className="px-3.5 py-3 text-[var(--text-primary)] align-top leading-relaxed">
                                <InlineCodeText text={trap.fix} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Grille d'Évaluation Pratique & Jury Final (/20 points — 10 critères) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[var(--border-default)]">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                  3. Grille Officielle d’Évaluation Pratique &amp; Soutenance Jury (/20 Points · 10 Critères)
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                  Seuil de validation : <strong>16 / 20 (80 %)</strong> sans aucun zéro sur un critère marqué <strong>Éliminatoire</strong> (fuite de secret Git / `.tfstate`, conteneur root non sécurisé). Cliquez sur `0`, `1` ou `2` pour simuler ou noter un passage candidat en direct.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="px-3.5 py-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-sm">
                  Note Jury :{' '}
                  <strong className="text-[var(--text-primary)]">
                    {rubricStats.totalEarned} / {rubricStats.totalMax}
                  </strong>
                  {rubricStats.answeredCount > 0 && (
                    <span
                      className={`ml-2 font-semibold ${
                        rubricStats.eliminatoireTriggered
                          ? 'text-[var(--danger-fg)]'
                          : rubricStats.passed
                          ? 'text-[var(--success-fg)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {rubricStats.eliminatoireTriggered
                        ? '· ÉLIMINATOIRE DÉCLENCHÉ'
                        : rubricStats.answeredCount === TRAINER_RUNBOOK_FR.gradingRubric.length
                        ? rubricStats.passed
                          ? '· CERTIFIÉ (>= 16/20)'
                          : '· AJOURNÉ (< 16/20)'
                        : `· (${rubricStats.answeredCount}/10 notés)`}
                    </span>
                  )}
                </div>
                {rubricStats.answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => persistRubricScores({})}
                    className="btn text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Vider la grille</span>
                  </button>
                )}
              </div>
            </div>

            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto bg-[var(--bg-canvas)]">
              <table className="w-full text-left border-collapse text-[15px]">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-xs font-mono">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-72">Critère d’Évaluation</th>
                    <th className="px-4 py-3 font-semibold">Attendu Technique Vérifiable sur VM</th>
                    <th className="px-4 py-3 font-semibold w-32 text-center">Criticité</th>
                    <th className="px-4 py-3 font-semibold w-24 text-center">Barème</th>
                    <th className="px-4 py-3 font-semibold w-36 text-right no-print">
                      Notation Live
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {TRAINER_RUNBOOK_FR.gradingRubric.map((row, idx) => {
                    const selected = rubricScores[idx];
                    return (
                      <tr key={row.critere} className="hover:bg-[var(--bg-surface)]">
                        <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                          {row.critere}
                        </td>
                        <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                          <InlineCodeText text={row.attendu} />
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-xs align-top">
                          {row.eliminatoire ? (
                            <span className="px-2 py-0.5 rounded border border-[var(--danger-fg)] text-[var(--danger-fg)] font-semibold">
                              Éliminatoire
                            </span>
                          ) : (
                            <span className="text-[var(--text-muted)]">Standard</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-sm font-bold text-[var(--text-primary)] align-top">
                          / {row.bareme} pts
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap align-top no-print">
                          <div className="inline-flex items-center gap-1">
                            {[0, 1, 2].map((pt) => {
                              const active = selected === pt;
                              let activeCls = '';
                              if (active) {
                                if (pt === 0 && row.eliminatoire) {
                                  activeCls =
                                    'border-[var(--danger-fg)] text-[var(--danger-fg)] bg-[var(--danger-subtle)] font-bold';
                                } else if (pt === row.bareme) {
                                  activeCls =
                                    'border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)] font-bold';
                                } else {
                                  activeCls =
                                    'bg-[var(--bg-active)] border-[var(--accent-fg)] font-bold';
                                }
                              }
                              return (
                                <button
                                  key={pt}
                                  type="button"
                                  onClick={() =>
                                    persistRubricScores({ ...rubricScores, [idx]: pt })
                                  }
                                  className={`btn text-xs py-1 px-2 font-mono ${activeCls}`}
                                  title={`Attribuer ${pt} / ${row.bareme} pt`}
                                >
                                  {pt}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        )}
      </div>
    </div>
  );
}
