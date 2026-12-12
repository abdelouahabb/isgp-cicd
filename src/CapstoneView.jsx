import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Copy,
  Check,
  RotateCcw,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  List,
} from 'lucide-react';
import { CAPSTONE_E2E_FR } from './capstoneDataFr.js';
import { WAR_ROOM_INCIDENTS_FR } from './warRoomDataFr.js';
import { MermaidDiagram } from './MermaidDiagram.jsx';
import { CodePre } from './CodeBlock.jsx';
import { InlineCodeText } from './RichProse.jsx';
import { extractNanoFiles } from './nanoExtractor.js';
import { notifyProgressUpdated } from './progressStore.js';

const CAPSTONE_STORAGE_KEY = 'bootcamp_capstone_e2e_v1';

function CopyActionButton({ text, label = 'Copier' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <button type="button" onClick={handleCopy} className="btn text-xs" title={`Copier : ${label}`}>
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
          <span>Copié</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function CapstoneView({ onNavigate }) {
  const [donePhases, setDonePhases] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(CAPSTONE_STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });

  const togglePhase = (id) => {
    setDonePhases((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(CAPSTONE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      queueMicrotask(notifyProgressUpdated);
      return next;
    });
  };

  const resetCapstone = () => {
    setDonePhases({});
    try {
      localStorage.removeItem(CAPSTONE_STORAGE_KEY);
    } catch {
      // ignore
    }
    notifyProgressUpdated();
  };

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const totalPhases = CAPSTONE_E2E_FR.phases.length;
  const doneCount = CAPSTONE_E2E_FR.phases.filter((p) => Boolean(donePhases[p.id])).length;
  const pct = totalPhases > 0 ? Math.round((doneCount / totalPhases) * 100) : 0;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        {/* Top Progress & Intro Banner */}
        <section
          id="cap-overview"
          className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4 scroll-mt-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                <span>{CAPSTONE_E2E_FR.badge}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {CAPSTONE_E2E_FR.title}
              </h2>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-sm text-[var(--text-secondary)]">
                Phases validées :{' '}
                <strong className="font-mono text-[var(--text-primary)]">
                  {doneCount}/{totalPhases} ({pct} %)
                </strong>
              </span>
              {doneCount > 0 && (
                <button type="button" onClick={resetCapstone} className="btn text-xs">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réinitialiser</span>
                </button>
              )}
            </div>
          </div>

          <div className="w-full h-2 bg-[var(--bg-subtle)] rounded overflow-hidden border border-[var(--border-muted)]">
            <div
              className="h-full bg-[var(--success-fg)] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>

          <p className="text-[16.5px] text-[var(--text-primary)] leading-[1.75]">
            <InlineCodeText text={CAPSTONE_E2E_FR.intro} />
          </p>
        </section>

        {/* Quick Phase Jump TOC */}
        <nav
          aria-label="Sommaire Du Code à la Production"
          className="p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] mb-3">
            <List className="w-4 h-4 text-[var(--accent-fg)]" />
            <span>Accès direct aux 10 Phases de la Chaîne « From Code to Production »</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-[15px]">
            {CAPSTONE_E2E_FR.phases.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => jumpTo(p.id)}
                className="text-left text-[var(--text-secondary)] hover:text-[var(--accent-fg)] truncate py-0.5 cursor-pointer"
                title={p.title}
              >
                {p.title}
              </button>
            ))}
            <button
              type="button"
              onClick={() => jumpTo('cap-amateur-vs-pro')}
              className="text-left font-medium text-[var(--text-primary)] hover:text-[var(--accent-fg)] truncate py-0.5 cursor-pointer md:col-span-2 mt-1"
            >
              Synthèse Finale — Amateur vs Ingénieur DevOps Professionnel (Les 10 Différences Décisives)
            </button>
          </div>
        </nav>

        {/* End-to-End Architecture Diagram & Executive Value-Stream Matrix */}
        <section id="cap-valuestream" className="space-y-6 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            Vue d’Ensemble : La Chaîne Logistique Complète d’une Release Professionnelle
          </h2>

          <MermaidDiagram
            chart={CAPSTONE_E2E_FR.valueStreamMermaid}
            caption={CAPSTONE_E2E_FR.valueStreamCaption}
          />

          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[14.5px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-44">Phase</th>
                  <th className="px-4 py-3 font-semibold w-28">Module</th>
                  <th className="px-4 py-3 font-semibold">Responsabilité DevOps</th>
                  <th className="px-4 py-3 font-semibold w-56">Outils exécutés</th>
                  <th className="px-4 py-3 font-semibold w-72">Verrou Bloquant (Gate)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {CAPSTONE_E2E_FR.executiveMatrix.map((row) => (
                  <tr key={row.phase} className="hover:bg-[var(--bg-surface)] align-top">
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                      {row.phase}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[var(--accent-fg)] whitespace-nowrap">
                      {row.day}
                    </td>
                    <td className="px-4 py-3.5 text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
                      <InlineCodeText text={row.mission} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[13.5px] text-[var(--text-primary)]">
                      {row.outil}
                    </td>
                    <td className="px-4 py-3.5 text-[14.5px] text-[var(--success-fg)] font-medium leading-snug">
                      <InlineCodeText text={row.gate} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 10 Executable Real-World Phases */}
        <section className="space-y-8">
          <div className="pb-2.5 border-b border-[var(--border-default)]">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Fil Rouge Exécutable Pas-à-Pas sur votre VM Ubuntu 24.04 (Phases 1 à 10)
            </h2>
            <p className="text-base text-[var(--text-secondary)] mt-1">
              Exécutez ces 10 phases dans l’ordre dans le dossier isolé <code className="font-mono text-sm">~/bootcamp-e2e/pulse-prod</code> (zéro interférence avec vos dossiers des Jours 1 à 5, zéro heredoc — boutons 1-clic <code className="font-mono text-sm">Copier &lt;fichier&gt; (nano)</code> inclus).
            </p>
          </div>

          {CAPSTONE_E2E_FR.phases.map((phase) => {
            const isDone = Boolean(donePhases[phase.id]);
            const nanoFiles = extractNanoFiles(phase.commands);

            return (
              <article
                key={phase.id}
                id={phase.id}
                className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden scroll-mt-6"
              >
                <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => togglePhase(phase.id)}
                    className="flex items-start gap-3 text-left cursor-pointer flex-1 min-w-[240px]"
                  >
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 text-[var(--success-fg)] shrink-0 mt-1" />
                    ) : (
                      <Square className="w-5 h-5 text-[var(--text-muted)] shrink-0 mt-1" />
                    )}
                    <div>
                      <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold">
                        {phase.dayBadge}
                      </div>
                      <h3
                        className={`text-lg sm:text-xl font-bold mt-0.5 ${
                          isDone
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {phase.title}
                      </h3>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {onNavigate && phase.dayRef && (
                      <button
                        type="button"
                        onClick={() => onNavigate(phase.dayRef, 'theory')}
                        className="btn text-xs"
                        title="Revoir le cours théorique correspondant"
                      >
                        <span>Revoir le cours</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {nanoFiles.map((nf, idx) => (
                      <CopyActionButton
                        key={`${nf.fullPath}-${idx}`}
                        text={nf.content}
                        label={`Copier ${nf.shortName} (nano)`}
                      />
                    ))}
                    <CopyActionButton text={phase.commands} label="Copier les commandes" />
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <div className="space-y-1.5">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      Pourquoi un Ingénieur DevOps Senior procède ainsi :
                    </div>
                    <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                      <InlineCodeText text={phase.whySenior} />
                    </p>
                  </div>

                  <div className="px-4 py-3 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md flex items-start gap-2.5 text-[15px]">
                    <ShieldCheck className="w-4 h-4 text-[var(--success-fg)] shrink-0 mt-1" />
                    <div>
                      <strong className="text-[var(--text-primary)]">
                        Verrou de passage (Quality / Security Gate) :{' '}
                      </strong>
                      <span className="text-[var(--text-secondary)]">
                        <InlineCodeText text={phase.gate} />
                      </span>
                    </div>
                  </div>

                  <CodePre
                    code={phase.commands}
                    className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-[14.5px] overflow-x-auto leading-7 m-0"
                  />

                  <div className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
                    <strong className="text-[var(--success-fg)]">Preuve attendue : </strong>
                    <span className="font-mono text-[14.5px]">
                      <InlineCodeText text={phase.expected} />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Final Wrap-Up Table: Amateur vs Professional DevOps Engineer */}
        <section id="cap-amateur-vs-pro" className="space-y-4 scroll-mt-6">
          <div className="pb-2.5 border-b border-[var(--border-default)]">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Synthèse Finale du Bootcamp : Amateur vs Ingénieur DevOps Professionnel
            </h2>
            <p className="text-base text-[var(--text-secondary)] mt-1">
              Les 10 réflexes concrets qui résument votre transformation entre le Jour 1 matin et la mise en production du Jour 5.
            </p>
          </div>

          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-56">Domaine</th>
                  <th className="px-4 py-3 font-semibold">Pratique Bricolée / Amateur (Risque de panne)</th>
                  <th className="px-4 py-3 font-semibold">Standard Ingénieur DevOps Professionnel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {CAPSTONE_E2E_FR.amateurVsProTable.map((row) => (
                  <tr key={row.domaine} className="hover:bg-[var(--bg-surface)] align-top">
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                      {row.domaine}
                    </td>
                    <td className="px-4 py-3.5 text-[15px] text-[var(--danger-fg)] leading-relaxed">
                      <InlineCodeText text={row.amateur} />
                    </td>
                    <td className="px-4 py-3.5 text-[15px] text-[var(--text-primary)] leading-relaxed">
                      <InlineCodeText text={row.pro} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {onNavigate && (
            <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-semibold text-[var(--text-primary)]">
                    Outils d’Architecture Compagnons, War Room SRE &amp; Soutenance Certifiante
                  </div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    Prolongez ce fil rouge dans les 3 simulateurs d’ingénierie (Cartographie DORA/SLO, Auditeur DevSecOps 28 règles, 6 Arbres de Décision), puis validez vos réflexes sur les {WAR_ROOM_INCIDENTS_FR.length} incidents de la War Room SRE et les 25 scénarios d’Oral Senior.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-muted)]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('capstone', 'concepts')}
                    className="btn text-sm"
                  >
                    <span>Cartographie &amp; DORA/SLO</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('capstone', 'auditor')}
                    className="btn text-sm"
                  >
                    <span>Auditeur DevSecOps</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('capstone', 'decisions')}
                    className="btn text-sm"
                  >
                    <span>Arbres de Décision</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('mastery', 'war-room')}
                    className="btn btn-primary text-sm"
                  >
                    <span>Ouvrir la War Room SRE</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('mastery', 'oral-trainer')}
                    className="btn text-sm"
                  >
                    <span>Oral Senior (25 Cas)</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('mastery', 'certification')}
                    className="btn text-sm"
                  >
                    <span>Bilan &amp; Attestation PDF</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
