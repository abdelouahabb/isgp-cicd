import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { DAY_QUIZZES_FR } from './quizDataFr.js';
import { InlineCodeText } from './RichProse.jsx';
import { notifyProgressUpdated } from './progressStore.js';

export function DayQuizView({ dayId }) {
  const quiz = DAY_QUIZZES_FR[dayId];
  const storageKey = `bootcamp_quiz_${dayId}`;

  const [answers, setAnswers] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'wrong'

  useEffect(() => {
    if (!quiz) return undefined;
    const onOpenQuestion = (e) => {
      const targetId = e.detail?.id;
      if (targetId && quiz.questions.some((q) => q.id === targetId)) {
        setFilterMode('all');
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenQuestion);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenQuestion);
  }, [quiz]);

  if (!quiz) return null;

  const persist = (next) => {
    setAnswers(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
    notifyProgressUpdated();
  };

  const selectOption = (qId, optIdx) => {
    if (answers[qId] !== undefined) return; // Lock first genuine attempt until retry/reset
    persist({ ...answers, [qId]: optIdx });
  };

  const resetWrongOnly = () => {
    const next = { ...answers };
    for (const q of quiz.questions) {
      if (next[q.id] !== undefined && next[q.id] !== q.correctIndex) {
        delete next[q.id];
      }
    }
    setFilterMode('all');
    persist(next);
  };

  const resetQuiz = () => {
    setAnswers({});
    setFilterMode('all');
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    notifyProgressUpdated();
  };

  const total = quiz.questions.length;
  const answeredCount = quiz.questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const wrongCount = answeredCount - correctCount;
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed = answeredCount === total && correctCount >= quiz.passingScore;

  const visibleQuestions =
    filterMode === 'wrong'
      ? quiz.questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex)
      : quiz.questions;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-8">
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold">
                Auto-Évaluation &amp; Certification · Seuil de réussite : {quiz.passingScore}/{total}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
                {quiz.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="text-[15px] text-[var(--text-secondary)]">
                Score :{' '}
                <span className="font-mono font-bold text-[var(--text-primary)]">
                  {correctCount}/{total}
                </span>{' '}
                <span className="text-sm">({answeredCount} répondues)</span>
              </div>
              {wrongCount > 0 && (
                <button
                  type="button"
                  onClick={resetWrongOnly}
                  className="btn text-xs"
                  title="Effacer uniquement vos réponses erronées pour les retenter sans perdre vos bonnes réponses"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réessayer les erreurs ({wrongCount})</span>
                </button>
              )}
              {answeredCount > 0 && (
                <button type="button" onClick={resetQuiz} className="btn text-xs">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tout recommencer</span>
                </button>
              )}
            </div>
          </div>

          <div className="w-full h-2 bg-[var(--bg-subtle)] rounded overflow-hidden border border-[var(--border-muted)]">
            <div
              className="h-full bg-[var(--success-fg)] transition-all duration-200"
              style={{ width: `${(answeredCount / total) * 100}%` }}
            />
          </div>

          {wrongCount > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`btn text-xs ${
                  filterMode === 'all' ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]' : ''
                }`}
              >
                Toutes les questions ({total})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('wrong')}
                className={`btn text-xs ${
                  filterMode === 'wrong' ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]' : ''
                }`}
              >
                À revoir uniquement ({wrongCount})
              </button>
            </div>
          )}

          {answeredCount === total && (
            <div
              className={`p-4 rounded border flex items-center justify-between gap-3 text-base ${
                passed
                  ? 'bg-[var(--success-subtle)] border-[var(--success-fg)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-default)] text-[var(--text-primary)]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Award
                  className={`w-5 h-5 shrink-0 ${
                    passed ? 'text-[var(--success-fg)]' : 'text-[var(--warn-fg)]'
                  }`}
                />
                <span>
                  {passed ? (
                    <>
                      <strong>Module validé ({pct} %) !</strong> Vous maîtrisez les concepts et
                      pièges de production de cette journée.
                    </>
                  ) : (
                    <>
                      <strong>Score final : {correctCount}/{total} ({pct} %).</strong> Relisez les
                      explications ci-dessous puis cliquez sur « Réessayer les erreurs » pour viser{' '}
                      {quiz.passingScore}/{total}.
                    </>
                  )}
                </span>
              </div>
            </div>
          )}
        </section>

        <div className="space-y-6">
          {visibleQuestions.map((q) => {
            const qIdx = quiz.questions.indexOf(q);
            const picked = answers[q.id];
            const isAnswered = picked !== undefined;
            const isCorrect = picked === q.correctIndex;

            return (
              <section
                id={q.id}
                key={q.id}
                className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden scroll-mt-6"
              >
                <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-start justify-between gap-3">
                  <div className="font-semibold text-[17px] text-[var(--text-primary)] leading-relaxed">
                    <span className="font-mono text-sm text-[var(--text-muted)] mr-2">
                      Q{qIdx + 1}.
                    </span>
                    <InlineCodeText text={q.question} />
                  </div>
                  {isAnswered && (
                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded border shrink-0 ${
                        isCorrect
                          ? 'border-[var(--success-fg)] text-[var(--success-fg)]'
                          : 'border-[var(--danger-fg)] text-[var(--danger-fg)]'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'À revoir'}
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isThisPicked = picked === optIdx;
                    const isThisRight = optIdx === q.correctIndex;

                    let rowStyle =
                      'border-[var(--border-default)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] cursor-pointer';
                    if (isAnswered) {
                      if (isThisRight) {
                        rowStyle =
                          'border-[var(--success-fg)] bg-[var(--success-subtle)] cursor-default';
                      } else if (isThisPicked && !isThisRight) {
                        rowStyle =
                          'border-[var(--danger-fg)] bg-[var(--danger-subtle)] cursor-default';
                      } else {
                        rowStyle =
                          'border-[var(--border-muted)] bg-[var(--bg-canvas)] opacity-70 cursor-default';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => selectOption(q.id, optIdx)}
                        className={`w-full text-left px-4 py-3 rounded border flex items-start gap-3 transition-colors text-base ${rowStyle}`}
                      >
                        <span className="font-mono text-sm font-semibold text-[var(--text-muted)] mt-0.5 shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="flex-1 text-[var(--text-primary)] leading-relaxed">
                          <InlineCodeText text={opt} />
                        </span>
                        {isAnswered && isThisRight && (
                          <CheckCircle2 className="w-5 h-5 text-[var(--success-fg)] shrink-0 mt-0.5" />
                        )}
                        {isAnswered && isThisPicked && !isThisRight && (
                          <XCircle className="w-5 h-5 text-[var(--danger-fg)] shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}

                  {isAnswered && (
                    <div className="mt-4 p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md text-[15px] text-[var(--text-secondary)] leading-7">
                      <strong className="text-[var(--text-primary)]">Explication :</strong>{' '}
                      <InlineCodeText text={q.explanation} />
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
