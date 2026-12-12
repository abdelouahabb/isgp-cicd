import React, { useEffect, useRef, useState } from 'react';
import { X, BookOpen, ArrowUpRight, Search } from 'lucide-react';
import { DEVOPS_GLOSSARY_FR } from './addendumDataFr.js';

const STANDARD_DAY_IDS = new Set(['day-01', 'day-02', 'day-03', 'day-04', 'day-05']);

export function normalizeGlossaryDayFilter(dayId) {
  return STANDARD_DAY_IDS.has(dayId) ? dayId : 'all';
}

export function GlossaryDrawer({ open, currentDayId, onClose, onOpenFullPage }) {
  const [query, setQuery] = useState('');
  const [dayFilter, setDayFilter] = useState('all'); // 'all' | 'day-01'..'day-05'
  const inputRef = useRef(null);

  const normalizedCurrentDay = normalizeGlossaryDayFilter(currentDayId);
  const isStandardDay = normalizedCurrentDay !== 'all';
  const currentDayNum = isStandardDay ? normalizedCurrentDay.replace('day-0', '') : null;

  useEffect(() => {
    if (open) {
      if (!STANDARD_DAY_IDS.has(dayFilter)) {
        setDayFilter('all');
      }
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open, dayFilter]);

  useEffect(() => {
    // When switching to virtual modules (capstone, mastery, addendum) or another day, reset day filter cleanly to 'all'
    setDayFilter('all');
  }, [currentDayId]);

  if (!open) return null;

  const effectiveDayFilter = STANDARD_DAY_IDS.has(dayFilter) ? dayFilter : 'all';
  const q = query.trim().toLowerCase();
  const filtered = DEVOPS_GLOSSARY_FR.filter((item) => {
    if (effectiveDayFilter !== 'all' && !(item.days || []).includes(effectiveDayFilter)) {
      return false;
    }
    if (!q) return true;
    return (
      item.term.toLowerCase().includes(q) ||
      item.def.toLowerCase().includes(q) ||
      (item.analogie || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lexique rapide DevOps & Fondations IT"
      className="fixed inset-0 z-50 flex justify-end bg-black/40 no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-full bg-[var(--bg-canvas)] border-l border-[var(--border-default)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-[var(--accent-fg)] shrink-0" />
            <h2 className="text-base font-bold text-[var(--text-primary)] truncate">
              Glossaire Express ({DEVOPS_GLOSSARY_FR.length} définitions · Alt+G)
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullPage();
              }}
              className="btn text-xs"
              title="Ouvrir le tableau complet sur toute la largeur"
            >
              <span>Pleine page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le glossaire"
              className="btn text-xs px-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 border-b border-[var(--border-default)] bg-[var(--bg-surface)] space-y-3">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chercher un terme ou acronyme (ex: SAST, OverlayFS, p95, mTLS, Vault)..."
              aria-label="Filtrer le glossaire express"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDayFilter('all')}
                className={`btn text-xs py-1 px-2.5 ${
                  effectiveDayFilter === 'all'
                    ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]'
                    : ''
                }`}
              >
                Tous ({DEVOPS_GLOSSARY_FR.length})
              </button>
              {isStandardDay && (
                <button
                  type="button"
                  onClick={() => setDayFilter(normalizedCurrentDay)}
                  className={`btn text-xs py-1 px-2.5 ${
                    effectiveDayFilter === normalizedCurrentDay
                      ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]'
                      : ''
                  }`}
                >
                  Jour {currentDayNum} uniquement
                </button>
              )}
            </div>
            <span className="font-mono text-[var(--text-secondary)]">
              {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-muted)]">
          {filtered.map((item) => (
            <div key={item.term} className="p-4 hover:bg-[var(--bg-surface)] space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-bold text-[15.5px] text-[var(--text-primary)]">
                  {item.term}
                </span>
                <span className="font-mono text-xs text-[var(--accent-fg)]">
                  {item.category}
                </span>
              </div>
              {item.analogie && (
                <div className="text-xs font-medium text-[var(--text-primary)]">
                  Image simple : <span className="text-[var(--text-secondary)]">{item.analogie}</span>
                </div>
              )}
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.def}</p>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="p-8 text-center text-sm text-[var(--text-muted)]">
              Aucune définition trouvée pour « {query} ».
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
