import React, { useState, useEffect } from 'react';
import { Copy, Check, CheckSquare, Square, RotateCcw } from 'lucide-react';
import { IAC_SQL_WORKSHOP_FR } from './iacSqlDataFr.js';
import { MermaidDiagram } from './MermaidDiagram.jsx';
import { CodePre } from './CodeBlock.jsx';
import { InlineCodeText } from './RichProse.jsx';
import { extractNanoFiles } from './nanoExtractor.js';
import { notifyProgressUpdated } from './progressStore.js';

const STORAGE_KEY = 'cicd-iac-sql-tp-steps';

function readStoredObject(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function CopyBtn({ text, label = 'Copier' }) {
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
    <button type="button" onClick={handleCopy} className="btn" title={`Copier : ${label}`}>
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

function WorkshopStepCard({ step, isDone, onToggle }) {
  const nanoFiles = extractNanoFiles(step.commands);

  return (
    <div
      id={step.id}
      className="border border-[var(--border-default)] rounded-md overflow-hidden scroll-mt-6"
    >
      <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onToggle(step.id)}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          {isDone ? (
            <CheckSquare className="w-4 h-4 text-[var(--success-fg)] shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          )}
          <span
            className={`text-lg font-semibold ${
              isDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {step.title}
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {nanoFiles.map((nf, idx) => (
            <CopyBtn
              key={`${nf.fullPath}-${idx}`}
              text={nf.content}
              label={`Copier ${nf.shortName} (nano)`}
            />
          ))}
          <CopyBtn text={step.commands} label="Copier les commandes" />
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        <p className="text-base text-[var(--text-secondary)] leading-7">
          <strong className="text-[var(--text-primary)]">Objectif :</strong>{' '}
          <InlineCodeText text={step.goal} />
        </p>

        <CodePre
          code={step.commands}
          className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-[15px] overflow-x-auto leading-7 m-0"
        />

        {step.note && (
          <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md text-base text-[var(--text-secondary)] leading-7">
            <strong className="text-[var(--text-primary)]">Note d’ingénierie :</strong>{' '}
            <InlineCodeText text={step.note} />
          </div>
        )}

        <div className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
          <strong className="text-[var(--success-fg)]">Résultat attendu :</strong>{' '}
          <span className="font-mono text-[15px]">{step.expected}</span>
        </div>
      </div>
    </div>
  );
}

export function AddendumIacSqlView() {
  const [doneSteps, setDoneSteps] = useState(() => readStoredObject(STORAGE_KEY));

  useEffect(() => {
    const onOpenChapter = (e) => {
      const targetId = e?.detail?.id;
      if (!targetId) return;
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    };
    window.addEventListener('bootcamp:open-chapter', onOpenChapter);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenChapter);
  }, []);

  const toggleStep = (id) => {
    setDoneSteps((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      queueMicrotask(notifyProgressUpdated);
      return next;
    });
  };

  const resetProgress = () => {
    setDoneSteps({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    queueMicrotask(notifyProgressUpdated);
  };

  const allSteps = [...IAC_SQL_WORKSHOP_FR.tofuSteps, ...IAC_SQL_WORKSHOP_FR.sqlSteps];
  const completedCount = allSteps.filter((s) => Boolean(doneSteps[s.id])).length;
  const pct = allSteps.length > 0 ? Math.round((completedCount / allSteps.length) * 100) : 0;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        {/* En-tête de l'atelier & barre de progression sobre */}
        <header className="space-y-3 pb-6 border-b border-[var(--border-default)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {IAC_SQL_WORKSHOP_FR.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <span className="font-mono text-sm text-[var(--text-secondary)]">
                Progression TP : {completedCount} / {allSteps.length} étapes validées ({pct} %)
              </span>
              <button
                type="button"
                onClick={resetProgress}
                disabled={completedCount === 0}
                className="btn text-xs"
                title="Réinitialiser les étapes validées de cet atelier OpenTofu & SQL"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser la progression</span>
              </button>
            </div>
          </div>
          <div className="w-full h-2 bg-[var(--bg-subtle)] rounded overflow-hidden border border-[var(--border-muted)]">
            <div
              className="h-full bg-[var(--success-fg)] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            {IAC_SQL_WORKSHOP_FR.subtitle}
          </p>
          <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
            <InlineCodeText text={IAC_SQL_WORKSHOP_FR.intro} />
          </p>
        </header>

        {/* PARTIE 1 : OpenTofu / Terraform (IaC) vs Ansible (CaC) vs ArgoCD (GitOps) */}
        <section id="add-iac-tofu" className="space-y-6 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            1. Infrastructure as Code (OpenTofu / Terraform) vs Ansible (CaC) vs ArgoCD (GitOps)
          </h2>

          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-52">Critère d’architecture</th>
                  <th className="px-4 py-3 font-semibold">
                    OpenTofu / Terraform (IaC déclaratif à état .tfstate)
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    Ansible (CaC configuration OS sans fichier d’état)
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    ArgoCD (GitOps réconciliation Kubernetes)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {IAC_SQL_WORKSHOP_FR.iacVsCacTable.map((row) => (
                  <tr key={row.critere} className="hover:bg-[var(--bg-surface)]">
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                      {row.critere}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                      <InlineCodeText text={row.iac} />
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                      <InlineCodeText text={row.cac} />
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                      <InlineCodeText text={row.complement} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <MermaidDiagram
            chart={IAC_SQL_WORKSHOP_FR.iacMermaid}
            caption={IAC_SQL_WORKSHOP_FR.iacMermaidCaption}
          />

          <div className="space-y-6 pt-2">
            <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
              TP Pratique OpenTofu sur VM Ubuntu 24.04 (Provider Docker Local, 5 Étapes)
            </h3>
            {IAC_SQL_WORKSHOP_FR.tofuSteps.map((step) => (
              <WorkshopStepCard
                key={step.id}
                step={step}
                isDone={Boolean(doneSteps[step.id])}
                onToggle={toggleStep}
              />
            ))}
          </div>
        </section>

        {/* PARTIE 2 : Migrations SQL Zero-Downtime (Expand -> Dual-Write & Backfill -> Cutover -> Contract) */}
        <section id="add-sql-expand-contract" className="space-y-6 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            2. Migrations SQL Zero-Downtime : Protocole Expand, Dual-Write &amp; Contract
          </h2>

          <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
            <InlineCodeText text={IAC_SQL_WORKSHOP_FR.sqlIntro} />
          </p>

          <MermaidDiagram
            chart={IAC_SQL_WORKSHOP_FR.sqlMermaid}
            caption={IAC_SQL_WORKSHOP_FR.sqlMermaidCaption}
          />

          <div className="space-y-6 pt-2">
            <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
              TP Pratique Python 3.12 + SQLite (100 % Hors-Ligne, 4 Étapes Exécutables)
            </h3>
            {IAC_SQL_WORKSHOP_FR.sqlSteps.map((step) => (
              <WorkshopStepCard
                key={step.id}
                step={step}
                isDone={Boolean(doneSteps[step.id])}
                onToggle={toggleStep}
              />
            ))}
          </div>
        </section>

        {/* PARTIE 3 : Idées Reçues & Fausses Croyances (Vrai / Faux) */}
        <section id="add-iac-sql-misconceptions" className="space-y-4 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            3. Idées Reçues &amp; Pièges Critiques en IaC (.tfstate) et Migrations SQL (Vrai / Faux)
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-72">Idée reçue / Fausse croyance</th>
                  <th className="px-4 py-3 font-semibold">La réalité technique sous le capot</th>
                  <th className="px-4 py-3 font-semibold w-72">Impact concret &amp; Bon réflexe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {IAC_SQL_WORKSHOP_FR.misconceptionsTable.map((row) => (
                  <tr key={row.croyance} className="hover:bg-[var(--bg-surface)]">
                    <td className="px-4 py-3.5 font-semibold text-[var(--danger-fg)] leading-snug align-top">
                      <InlineCodeText text={row.croyance} />
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                      <InlineCodeText text={row.realite} />
                    </td>
                    <td className="px-4 py-3.5 text-[15px] text-[var(--text-primary)] leading-relaxed align-top">
                      <InlineCodeText text={row.reflexe} />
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
