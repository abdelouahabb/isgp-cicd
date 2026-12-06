import React, { useState } from 'react';
import { Copy, Check, Server, Terminal, CheckSquare, Square } from 'lucide-react';
import {
  GIT_THEORY_CHAPTERS_FR,
  GIT_COMMAND_GROUPS_FR,
  GIT_CONFLICT_COURSE_FR,
  CI_THEORY_CHAPTERS_FR,
  CI_COMMAND_GROUPS_FR,
  CI_DIAGNOSTIC_MATRIX_FR,
  DAY3_THEORY_CHAPTERS_FR,
  DAY3_COMMAND_GROUPS_FR,
  DAY3_DIAGNOSTIC_MATRIX_FR,
  DAY4_THEORY_CHAPTERS_FR,
  DAY4_COMMAND_GROUPS_FR,
  DAY4_DIAGNOSTIC_MATRIX_FR,
  DAY5_THEORY_CHAPTERS_FR,
  DAY5_COMMAND_GROUPS_FR,
  DAY5_DIAGNOSTIC_MATRIX_FR,
} from './curriculumFr.js';
import { PRACTICAL_LABS_FR } from './practicalDataFr.js';
import { MermaidDiagram } from './MermaidDiagram.jsx';
import { CodePre } from './CodeBlock.jsx';

function CopyButton({ text, label = 'Copier' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <button onClick={handleCopy} className="btn" title={`Copier : ${text}`}>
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

function UbuntuVmNotice({ dayNumber, onOpenPracticalTab }) {
  const hasLab = Boolean(PRACTICAL_LABS_FR[`day-0${dayNumber}`]);
  return (
    <section className="p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <Server className="w-5 h-5 text-[var(--accent-fg)] shrink-0 mt-1" />
        <div className="space-y-1">
          <div className="text-lg font-semibold text-[var(--text-primary)]">
            Travaux Pratiques Réels — Jour {dayNumber} (VM Ubuntu sur VMware Workstation)
          </div>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            {hasLab
              ? 'La fiche complète des commandes réelles (installation des prérequis sur Ubuntu 24.04 vierge et pratique pas-à-pas) est prête !'
              : 'La fiche de TP dédiée à ce jour (installation des prérequis sur Ubuntu vierge et commandes réelles pas-à-pas) sera ajoutée prochainement.'}
          </p>
        </div>
      </div>
      {hasLab && onOpenPracticalTab && (
        <button onClick={onOpenPracticalTab} className="btn btn-primary shrink-0">
          <Terminal className="w-4 h-4" />
          <span>Ouvrir le TP Réel Jour {dayNumber}</span>
        </button>
      )}
    </section>
  );
}

function ChapterBlock({ ch }) {
  return (
    <section className="space-y-5">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
        {ch.title}
      </h2>

      {ch.paragraphs?.map((p, idx) => (
        <p key={idx} className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
          {p}
        </p>
      ))}

      {ch.callout && (
        <div className="p-5 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md">
          <div className="text-[17px] font-semibold text-[var(--text-primary)]">
            {ch.callout.title}
          </div>
          <p className="text-base text-[var(--text-secondary)] mt-2 leading-7">
            {ch.callout.body}
          </p>
        </div>
      )}

      {ch.mermaidDiagram && (
        <MermaidDiagram chart={ch.mermaidDiagram} caption={ch.mermaidCaption} />
      )}

      {ch.areasTable && (
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold">Zone Git</th>
                <th className="px-4 py-3 font-semibold">Image simple</th>
                <th className="px-4 py-3 font-semibold">À quoi elle sert</th>
                <th className="px-4 py-3 font-semibold">Commandes clés</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {ch.areasTable.map((row) => (
                <tr key={row.zone}>
                  <td className="px-4 py-3.5 font-semibold whitespace-nowrap">{row.zone}</td>
                  <td className="px-4 py-3.5 text-[var(--text-primary)] whitespace-nowrap">
                    {row.analogie}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    {row.explication}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[15px]">{row.commandes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ch.vocabTable && (
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold w-56">Notion</th>
                <th className="px-4 py-3 font-semibold w-64">Image simple</th>
                <th className="px-4 py-3 font-semibold">Rôle concret</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {ch.vocabTable.map((row) => (
                <tr key={row.terme}>
                  <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--text-primary)]">
                    {row.terme}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-primary)]">{row.analogie}</td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    {row.role}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ch.pyramidTable && (
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold">Niveau</th>
                <th className="px-4 py-3 font-semibold">Vitesse</th>
                <th className="px-4 py-3 font-semibold">Rôle concret</th>
                <th className="px-4 py-3 font-semibold">Exemple</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {ch.pyramidTable.map((row) => (
                <tr key={row.niveau}>
                  <td className="px-4 py-3.5 font-semibold whitespace-nowrap">{row.niveau}</td>
                  <td className="px-4 py-3.5 font-mono text-[15px] whitespace-nowrap">
                    {row.vitesse}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    {row.role}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--accent-fg)]">
                    {row.fichier}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ch.rulesTable && (
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold">Règle de sécurité</th>
                <th className="px-4 py-3 font-semibold">Pourquoi c’est critique</th>
                <th className="px-4 py-3 font-semibold">Bonne pratique</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {ch.rulesTable.map((row) => (
                <tr key={row.regle}>
                  <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                    {row.regle}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    {row.risque}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--accent-fg)]">
                    {row.bonnePratique}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ch.comparisonTable && (
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold w-60">Approche / Outil</th>
                <th className="px-4 py-3 font-semibold">Comment ça marche</th>
                <th className="px-4 py-3 font-semibold">Quand l’utiliser</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {ch.comparisonTable.map((row) => (
                <tr key={row.methode}>
                  <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--text-primary)]">
                    {row.methode}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    {row.principe}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    {row.quand}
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
            <div key={idx} className="p-5 space-y-2">
              <div className="text-lg font-semibold text-[var(--text-primary)]">
                {st.subtitle}
              </div>
              <p className="text-base text-[var(--text-secondary)] leading-7">{st.text}</p>
            </div>
          ))}
        </div>
      )}

      {ch.codeExample && (
        <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
          <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
            <span className="font-medium">{ch.codeLabel || 'Exemple de code'}</span>
            <CopyButton text={ch.codeExample} />
          </div>
          <CodePre
            code={ch.codeExample}
            className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
          />
        </div>
      )}

      {ch.secondaryCodeExample && (
        <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
          <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
            <span className="font-medium">{ch.secondaryCodeLabel || 'Exemple alternatif'}</span>
            <CopyButton text={ch.secondaryCodeExample} />
          </div>
          <CodePre
            code={ch.secondaryCodeExample}
            className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
          />
        </div>
      )}
    </section>
  );
}

function DiagnosticTable({ title, rows }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
        {title}
      </h2>
      <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
            <tr>
              <th className="px-4 py-3 font-semibold">Symptôme / Erreur</th>
              <th className="px-4 py-3 font-semibold">Cause probable</th>
              <th className="px-4 py-3 font-semibold">Réflexe à adopter</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-muted)]">
            {rows.map((row, idx) => (
              <tr key={idx}>
                <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--danger-fg)]">
                  {row.symptome}
                </td>
                <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                  {row.cause}
                </td>
                <td className="px-4 py-3.5 text-[var(--text-primary)] leading-relaxed">
                  {row.action}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Day1TheoryView({ onOpenConflictsTab, onOpenPracticalTab }) {
  const [introChapter, ...deepChapters] = GIT_THEORY_CHAPTERS_FR;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        {/* 1. Courte introduction à Git */}
        {introChapter && <ChapterBlock ch={introChapter} />}

        {/* Aide-Mémoire & Référence Complète des Commandes Git juste après l'introduction */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-default)]">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Aide-Mémoire & Référence Complète des Commandes Git (Cheatsheet)
            </h2>
            <button onClick={onOpenConflictsTab} className="btn btn-primary">
              <span>Conflits & Guide de Survie</span>
            </button>
          </div>

          {GIT_COMMAND_GROUPS_FR.map((group) => (
            <div key={group.category} className="space-y-2.5">
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                {group.category}
              </h3>
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {group.commands.map((c) => (
                      <tr key={c.cmd} className="hover:bg-[var(--bg-surface)]">
                        <td className="px-4 py-3 font-mono text-[15px] font-medium text-[var(--text-primary)] whitespace-nowrap w-96">
                          {c.cmd}
                        </td>
                        <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                          {c.description}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap w-28">
                          <CopyButton text={c.cmd} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>

        {/* Chapitres détaillés 2 à 9 */}
        {deepChapters.map((ch) => (
          <ChapterBlock key={ch.id} ch={ch} />
        ))}

        <UbuntuVmNotice dayNumber={1} onOpenPracticalTab={onOpenPracticalTab} />
      </div>
    </div>
  );
}

export function Day1ConflictsView({ onOpenPracticalTab }) {
  const c = GIT_CONFLICT_COURSE_FR;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            {c.introTitle}
          </h2>
          {c.introParagraphs.map((p, i) => (
            <p key={i} className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
              {p}
            </p>
          ))}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            Comment lire les balises d’un conflit ligne par ligne
          </h2>
          <CodePre
            code={c.markerExample}
            className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-[15px] overflow-x-auto leading-7"
          />

          <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-64">Balise insérée par Git</th>
                  <th className="px-4 py-3 font-semibold">Signification concrète</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {c.markerLegend.map((m) => (
                  <tr key={m.marker}>
                    <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--danger-fg)]">
                      {m.marker}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      {m.meaning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            La méthode en 5 étapes pour résoudre n’importe quel conflit
          </h2>
          <ol className="list-decimal list-inside space-y-3 text-base text-[var(--text-primary)]">
            {c.steps.map((step, idx) => (
              <li
                key={idx}
                className="px-5 py-3.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md leading-7"
              >
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            Guide de Survie : « Au secours, comment réparer ma bêtise dans Git ? »
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Situation rencontrée</th>
                  <th className="px-4 py-3 font-semibold">Commande exacte à taper</th>
                  <th className="px-4 py-3 font-semibold">Effet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {c.rescueMatrix.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3.5 text-[var(--text-primary)] leading-relaxed">
                      {row.panic}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--accent-fg)]">
                      {row.fix}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <UbuntuVmNotice dayNumber={1} onOpenPracticalTab={onOpenPracticalTab} />
      </div>
    </div>
  );
}

const DAY_THEORY_CONFIG = {
  'day-02': {
    dayNumber: 2,
    chapters: CI_THEORY_CHAPTERS_FR,
    cheatsheetTitle: 'Aide-Mémoire & Référence des Commandes CI (Python, .venv, Ruff, Pytest & Sécurité)',
    commandGroups: CI_COMMAND_GROUPS_FR,
    diagnosticTitle: '8. Guide de Diagnostic : « Mon pipeline CI est ROUGE, comment lire l’erreur ? »',
    diagnostics: CI_DIAGNOSTIC_MATRIX_FR,
  },
  'day-03': {
    dayNumber: 3,
    chapters: DAY3_THEORY_CHAPTERS_FR,
    cheatsheetTitle: 'Aide-Mémoire & Référence des Commandes Docker, Registry & SHA-256',
    commandGroups: DAY3_COMMAND_GROUPS_FR,
    diagnosticTitle: '6. Guide de Diagnostic : Erreurs d’Audit Docker & Intégrité SHA-256',
    diagnostics: DAY3_DIAGNOSTIC_MATRIX_FR,
  },
  'day-04': {
    dayNumber: 4,
    chapters: DAY4_THEORY_CHAPTERS_FR,
    cheatsheetTitle: 'Aide-Mémoire & Référence des Commandes Pipelines YAML, GitHub CLI & Runner',
    commandGroups: DAY4_COMMAND_GROUPS_FR,
    diagnosticTitle: '6. Guide de Diagnostic : Erreurs fréquentes dans un Pipeline YAML',
    diagnostics: DAY4_DIAGNOSTIC_MATRIX_FR,
  },
  'day-05': {
    dayNumber: 5,
    chapters: DAY5_THEORY_CHAPTERS_FR,
    cheatsheetTitle: 'Aide-Mémoire & Référence Production : Nginx, Blue/Green, Rollback & Observabilité',
    commandGroups: DAY5_COMMAND_GROUPS_FR,
    diagnosticTitle: '6. Guide de Diagnostic en Production : Sondes, Nginx, SQL & Rollback',
    diagnostics: DAY5_DIAGNOSTIC_MATRIX_FR,
  },
};

export function StandardDayTheoryView({ dayId, onOpenPracticalTab }) {
  const cfg = DAY_THEORY_CONFIG[dayId];
  if (!cfg) return null;

  const [introChapter, ...restChapters] = cfg.chapters;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        {introChapter && <ChapterBlock ch={introChapter} />}

        {cfg.commandGroups && (
          <section className="space-y-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              {cfg.cheatsheetTitle}
            </h2>
            {cfg.commandGroups.map((group) => (
              <div key={group.category} className="space-y-2.5">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  {group.category}
                </h3>
                <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
                  <table className="w-full text-left border-collapse">
                    <tbody className="divide-y divide-[var(--border-muted)]">
                      {group.commands.map((c) => (
                        <tr key={c.cmd} className="hover:bg-[var(--bg-surface)]">
                          <td className="px-4 py-3 font-mono text-[15px] font-medium text-[var(--text-primary)] whitespace-nowrap w-96">
                            {c.cmd}
                          </td>
                          <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                            {c.description}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap w-28">
                            <CopyButton text={c.cmd} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        )}

        {restChapters.map((ch) => (
          <ChapterBlock key={ch.id} ch={ch} />
        ))}

        <DiagnosticTable title={cfg.diagnosticTitle} rows={cfg.diagnostics} />

        <UbuntuVmNotice dayNumber={cfg.dayNumber} onOpenPracticalTab={onOpenPracticalTab} />
      </div>
    </div>
  );
}

export function PracticalLabView({ dayId }) {
  const lab = PRACTICAL_LABS_FR[dayId];
  const [doneSteps, setDoneSteps] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cicd-ubuntu-tp-steps') || '{}');
    } catch {
      return {};
    }
  });

  if (!lab) return null;

  const toggleStep = (stepId) => {
    setDoneSteps((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      try {
        localStorage.setItem('cicd-ubuntu-tp-steps', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const completedCount = lab.steps.filter((s) => doneSteps[s.id]).length;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-9">
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-sm text-[var(--accent-fg)] font-semibold">
                {lab.environmentBadge}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
                {lab.title}
              </h2>
            </div>
            <div className="text-[15px] font-medium text-[var(--text-secondary)]">
              Progression :{' '}
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {completedCount}/{lab.steps.length} étapes
              </span>
            </div>
          </div>

          <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">{lab.intro}</p>

          <div className="pt-3 border-t border-[var(--border-muted)]">
            <div className="text-base font-semibold text-[var(--text-primary)] mb-2">
              Prérequis VMware Workstation :
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-base text-[var(--text-secondary)]">
              {lab.prerequisites.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </div>
        </section>

        <div className="space-y-6">
          {lab.steps.map((step) => {
            const isDone = Boolean(doneSteps[step.id]);
            return (
              <section
                key={step.id}
                className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--bg-canvas)]"
              >
                <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => toggleStep(step.id)}
                    className="flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 text-[var(--success-fg)] shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span
                      className={`text-lg font-semibold ${
                        isDone
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {step.title}
                    </span>
                  </button>
                  <CopyButton text={step.commands} label="Copier les commandes" />
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <p className="text-base text-[var(--text-secondary)] leading-7">
                    <strong className="text-[var(--text-primary)]">Objectif :</strong> {step.goal}
                  </p>

                  <CodePre
                    code={step.commands}
                    className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-[15px] overflow-x-auto leading-7 m-0"
                  />

                  {step.note && (
                    <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md text-base text-[var(--text-secondary)] leading-7">
                      <strong className="text-[var(--text-primary)]">Action manuelle :</strong>{' '}
                      {step.note}
                    </div>
                  )}

                  {step.followUpCommands && (
                    <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
                      <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
                        <span className="font-medium">Suite des commandes après édition</span>
                        <CopyButton text={step.followUpCommands} />
                      </div>
                      <CodePre
                        code={step.followUpCommands}
                        className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
                      />
                    </div>
                  )}

                  {step.expected && (
                    <div className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
                      <strong className="text-[var(--success-fg)]">Résultat attendu :</strong>{' '}
                      <span className="font-mono text-[15px]">{step.expected}</span>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {lab.checklist && (
          <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-3">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Checklist de validation de fin de journée
            </h3>
            <ul className="space-y-2 text-base text-[var(--text-secondary)]">
              {lab.checklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="w-5 h-5 text-[var(--success-fg)] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
