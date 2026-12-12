import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Server,
  Terminal,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  List,
  BookOpen,
} from 'lucide-react';
import { DEVOPS_GLOSSARY_FR } from './addendumDataFr.js';
import { notifyProgressUpdated } from './progressStore.js';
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
import { ParagraphList, SubTopicList, InlineCodeText } from './RichProse.jsx';
import { extractNanoFiles } from './nanoExtractor.js';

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

function ChapterToc({ chapters }) {
  if (!chapters || chapters.length < 3) return null;
  const jumpTo = (id) => {
    window.dispatchEvent(new CustomEvent('bootcamp:open-chapter', { detail: { id } }));
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <nav
      aria-label="Sommaire du cours"
      className="p-4 sm:p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] mb-3">
        <List className="w-4 h-4 text-[var(--accent-fg)]" />
        <span>Sommaire rapide du cours ({chapters.length} chapitres)</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-[15px]">
        {chapters.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => jumpTo(ch.id)}
            className="text-left text-[var(--text-secondary)] hover:text-[var(--accent-fg)] truncate py-0.5 cursor-pointer transition-colors"
            title={ch.title}
          >
            {ch.title}
          </button>
        ))}
      </div>
    </nav>
  );
}

function ChapterBlock({ ch }) {
  const [open, setOpen] = useState(() =>
    Boolean(
      ch.collapsible &&
        typeof window !== 'undefined' &&
        window.__bootcampPendingAnchor === ch.id
    )
  );

  useEffect(() => {
    if (!ch.collapsible) return undefined;
    const onOpenChapter = (e) => {
      if (e.detail?.id === ch.id) {
        setOpen(true);
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenChapter);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenChapter);
  }, [ch.collapsible, ch.id]);

  const bodyContent = (
    <>
      {ch.paragraphs && <ParagraphList paragraphs={ch.paragraphs} />}

      {ch.callout && (
        <div className="p-5 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md">
          <div className="text-[17px] font-semibold text-[var(--text-primary)]">
            <InlineCodeText text={ch.callout.title} />
          </div>
          <p className="text-base text-[var(--text-secondary)] mt-2 leading-7">
            <InlineCodeText text={ch.callout.body} />
          </p>
        </div>
      )}

      {(ch.mermaidDiagram || ch.mermaid) && (
        <MermaidDiagram chart={ch.mermaidDiagram || ch.mermaid} caption={ch.mermaidCaption} />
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

      {ch.misconceptionsTable && (
        <div className="space-y-2.5">
          <div className="text-[15.5px] font-semibold text-[var(--text-primary)]">
            Vrai / Faux — Déconstruire les idées reçues &amp; fausses croyances :
          </div>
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
                {ch.misconceptionsTable.map((row) => (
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
        </div>
      )}

      {ch.blindTrapsTable && (
        <div className="space-y-2.5">
          <div className="text-[15.5px] font-semibold text-[var(--text-primary)]">
            Erreurs classiques de débutant en pratique (Commandes &amp; Configurations pièges) :
          </div>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-64">Erreur de débutant (À bannir)</th>
                  <th className="px-4 py-3 font-semibold">Ce qui casse vraiment sous le capot (Le Danger)</th>
                  <th className="px-4 py-3 font-semibold w-72">Réflexe d’Ingénieur Conscient</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {ch.blindTrapsTable.map((row) => (
                  <tr key={row.aveugle} className="hover:bg-[var(--bg-surface)]">
                    <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--danger-fg)] align-top whitespace-pre-line">
                      {row.aveugle}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                      <InlineCodeText text={row.danger} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[14.5px] text-[var(--success-fg)] align-top whitespace-pre-line">
                      {row.ingenieur}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

      {ch.subTopics && <SubTopicList items={ch.subTopics} />}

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
    </>
  );

  if (ch.collapsible) {
    return (
      <section
        id={ch.id}
        className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--bg-canvas)] scroll-mt-6"
      >
        <div className="px-5 py-4 bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
          >
            {open ? (
              <ChevronDown className="w-5 h-5 text-[var(--accent-fg)] shrink-0" />
            ) : (
              <ChevronRight className="w-5 h-5 text-[var(--accent-fg)] shrink-0" />
            )}
            <span className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {ch.title}
            </span>
            <span className="font-mono text-sm text-[var(--text-secondary)] shrink-0">
              ({ch.collapsibleSummary || 'Guide détaillé'} · {open ? 'Masquer' : 'Afficher'})
            </span>
          </button>
        </div>
        {open && (
          <div className="p-5 border-t border-[var(--border-default)] space-y-5">
            {bodyContent}
          </div>
        )}
      </section>
    );
  }

  return (
    <section id={ch.id} className="space-y-5 scroll-mt-6">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
        {ch.title}
      </h2>
      {bodyContent}
    </section>
  );
}

function DiagnosticTable({ id, rowIdPrefix, title, rows }) {
  return (
    <section id={id} className="space-y-4 scroll-mt-6">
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
              <tr
                key={idx}
                id={rowIdPrefix ? `${rowIdPrefix}-${idx}` : undefined}
                className="scroll-mt-6"
              >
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

function CollapsibleCheatsheet({ cheatsheetId, cmdIdPrefix, title, commandGroups, actionSlot }) {
  const [open, setOpen] = useState(() => {
    const pending = typeof window !== 'undefined' ? window.__bootcampPendingAnchor : null;
    return Boolean(
      pending &&
        ((cheatsheetId && pending === cheatsheetId) ||
          (cmdIdPrefix && pending.startsWith(`cmd-${cmdIdPrefix}-`)))
    );
  });
  const totalCommands = commandGroups.reduce((acc, g) => acc + g.commands.length, 0);

  useEffect(() => {
    const onOpenTarget = (e) => {
      const targetId = e.detail?.id;
      if (!targetId) return;
      if (
        (cheatsheetId && targetId === cheatsheetId) ||
        (cmdIdPrefix && targetId.startsWith(`cmd-${cmdIdPrefix}-`))
      ) {
        setOpen(true);
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenTarget);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenTarget);
  }, [cheatsheetId, cmdIdPrefix]);

  return (
    <section
      id={cheatsheetId}
      className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--bg-canvas)] scroll-mt-6"
    >
      <div className="px-5 py-4 bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
        >
          {open ? (
            <ChevronDown className="w-5 h-5 text-[var(--accent-fg)] shrink-0" />
          ) : (
            <ChevronRight className="w-5 h-5 text-[var(--accent-fg)] shrink-0" />
          )}
          <span className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {title}
          </span>
          <span className="font-mono text-sm text-[var(--text-secondary)] shrink-0">
            ({totalCommands} commandes · {open ? 'Masquer' : 'Afficher'})
          </span>
        </button>
        {actionSlot}
      </div>

      {open && (
        <div className="p-5 sm:p-6 border-t border-[var(--border-default)] space-y-8">
          {commandGroups.map((group, gi) => {
            const hasExamples = group.commands.some((c) => Boolean(c.example));
            return (
              <div key={group.category} className="space-y-3">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  {group.category}
                </h3>
                <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
                  <table className="w-full text-left border-collapse">
                    {hasExamples && (
                      <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[14px]">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold w-72">Syntaxe</th>
                          <th className="px-4 py-2.5 font-semibold">Rôle & Quand l’utiliser</th>
                          <th className="px-4 py-2.5 font-semibold">
                            Exemple concret (PulseOrder) & Résultat
                          </th>
                          <th className="px-4 py-2.5 font-semibold text-right w-32">Action</th>
                        </tr>
                      </thead>
                    )}
                    <tbody className="divide-y divide-[var(--border-muted)]">
                      {group.commands.map((c, ci) => (
                        <tr
                          key={c.cmd}
                          id={cmdIdPrefix ? `cmd-${cmdIdPrefix}-${gi}-${ci}` : undefined}
                          className="hover:bg-[var(--bg-surface)] align-top scroll-mt-6"
                        >
                          <td className="px-4 py-3 font-mono text-[14.5px] font-semibold text-[var(--text-primary)] w-72">
                            {c.cmd}
                          </td>
                          <td className="px-4 py-3 text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
                            <InlineCodeText text={c.description} />
                          </td>
                          {hasExamples && (
                            <td className="px-4 py-3">
                              {c.example && (
                                <div className="font-mono text-[14px] font-semibold text-[var(--accent-fg)] break-words">
                                  {c.example}
                                </div>
                              )}
                              {c.output && (
                                <div className="font-mono text-[13px] text-[var(--text-secondary)] mt-1 leading-snug">
                                  {'-> '}
                                  {c.output}
                                </div>
                              )}
                            </td>
                          )}
                          <td className="px-4 py-3 text-right whitespace-nowrap w-32">
                            <CopyButton
                              text={c.example || c.cmd}
                              label={c.example ? 'Copier ex.' : 'Copier'}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {group.sessionCode && (
                  <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
                    <div className="px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--text-primary)]">
                        Scénario concret en terminal — {group.sessionTitle}
                      </span>
                      <CopyButton text={group.sessionCode} label="Copier le scénario" />
                    </div>
                    <CodePre
                      code={group.sessionCode}
                      className="p-4 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[14px] overflow-x-auto leading-6 m-0"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function CollapsibleDayGlossary({ dayId, dayNumber, onOpenGlossary }) {
  const [open, setOpen] = useState(
    () => typeof window !== 'undefined' && window.__bootcampPendingAnchor === `glossary-${dayId}`
  );
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const onOpenTarget = (e) => {
      if (e.detail?.id === `glossary-${dayId}`) {
        setOpen(true);
        setFilter('');
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenTarget);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenTarget);
  }, [dayId]);

  const dayItems = DEVOPS_GLOSSARY_FR.filter((item) => item.days?.includes(dayId));
  if (dayItems.length === 0) return null;

  const q = filter.trim().toLowerCase();
  const visibleItems = q
    ? dayItems.filter(
        (i) =>
          i.term.toLowerCase().includes(q) ||
          i.def.toLowerCase().includes(q) ||
          (i.analogie || '').toLowerCase().includes(q)
      )
    : dayItems;

  return (
    <section
      id={`glossary-${dayId}`}
      className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--bg-canvas)] scroll-mt-6"
    >
      <div className="px-5 py-4 bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
        >
          {open ? (
            <ChevronDown className="w-5 h-5 text-[var(--accent-fg)] shrink-0" />
          ) : (
            <ChevronRight className="w-5 h-5 text-[var(--accent-fg)] shrink-0" />
          )}
          <BookOpen className="w-4 h-4 text-[var(--accent-fg)] shrink-0" />
          <span className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Définitions, Fondations &amp; Acronymes du Jour {dayNumber}
          </span>
          <span className="font-mono text-sm text-[var(--text-secondary)] shrink-0">
            ({dayItems.length} notions · {open ? 'Masquer' : 'Afficher'})
          </span>
        </button>
        {onOpenGlossary && (
          <button type="button" onClick={onOpenGlossary} className="btn shrink-0">
            <span>Glossaire complet ({DEVOPS_GLOSSARY_FR.length})</span>
          </button>
        )}
      </div>

      {open && (
        <div className="p-5 sm:p-6 border-t border-[var(--border-default)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`Filtrer les ${dayItems.length} définitions du Jour ${dayNumber}...`}
              aria-label={`Filtrer les définitions du Jour ${dayNumber}`}
              className="flex-1 min-w-[240px] px-3 py-1.5 text-[15px] bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
            />
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              Source unique synchronisée avec le Glossaire A–Z
            </span>
          </div>

          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[14.5px]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold w-64">Terme / Acronyme</th>
                  <th className="px-4 py-2.5 font-semibold w-60">Analogie simple</th>
                  <th className="px-4 py-2.5 font-semibold">Définition claire</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {visibleItems.map((item) => (
                  <tr key={item.term} className="hover:bg-[var(--bg-surface)] align-top">
                    <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                      {item.term}
                    </td>
                    <td className="px-4 py-3 text-[15px] text-[var(--text-primary)]">
                      {item.analogie || '—'}
                    </td>
                    <td className="px-4 py-3 text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
                      <InlineCodeText text={item.def} />
                    </td>
                  </tr>
                ))}
                {visibleItems.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-5 text-center text-[var(--text-muted)]">
                      Aucune notion trouvée pour « {filter} » dans le Jour {dayNumber}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export function Day1TheoryView({ onOpenConflictsTab, onOpenPracticalTab, onOpenGlossary }) {
  const [introChapter, ...deepChapters] = GIT_THEORY_CHAPTERS_FR;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <ChapterToc chapters={GIT_THEORY_CHAPTERS_FR} />

        {/* 1. Courte introduction à Git */}
        {introChapter && <ChapterBlock ch={introChapter} />}

        {/* Panneau standardisé : Définitions & Acronymes du Jour 1 (Source Unique) */}
        <CollapsibleDayGlossary
          key="day-01-glossary"
          dayId="day-01"
          dayNumber={1}
          onOpenGlossary={onOpenGlossary}
        />

        {/* Aide-Mémoire & Référence Complète des Commandes Git (repliable) */}
        <CollapsibleCheatsheet
          key="day-01-cheatsheet"
          cheatsheetId="cheatsheet-day-01"
          cmdIdPrefix="day-01"
          title="Aide-Mémoire & Référence Complète des Commandes Git (Cheatsheet)"
          commandGroups={GIT_COMMAND_GROUPS_FR}
          actionSlot={
            <button onClick={onOpenConflictsTab} className="btn btn-primary shrink-0">
              <span>Conflits, Catastrophes &amp; Survie</span>
            </button>
          }
        />

        {/* Chapitres détaillés */}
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
  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <nav
          aria-label="Sommaire Conflits & Catastrophes"
          className="p-4 sm:p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] mb-3">
            <List className="w-4 h-4 text-[var(--accent-fg)]" />
            <span>Accès rapide — Conflits, Catastrophes d’Entreprise & Sauvetage</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-[15px]">
            <button
              type="button"
              onClick={() => jumpTo('sec-conflicts')}
              className="text-left text-[var(--text-secondary)] hover:text-[var(--accent-fg)] truncate py-0.5 cursor-pointer"
            >
              A. Comprendre & résoudre un Conflit de Fusion en 5 étapes
            </button>
            <button
              type="button"
              onClick={() => jumpTo('sec-catastrophes')}
              className="text-left font-medium text-[var(--text-primary)] hover:text-[var(--accent-fg)] truncate py-0.5 cursor-pointer"
            >
              B. Les 8 Grandes Catastrophes Git & Playbooks de Sauvetage
            </button>
            {c.catastrophes?.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => jumpTo(cat.id)}
                className="text-left text-[var(--text-secondary)] hover:text-[var(--accent-fg)] truncate py-0.5 cursor-pointer"
                title={cat.title}
              >
                {cat.title}
              </button>
            ))}
            <button
              type="button"
              onClick={() => jumpTo('sec-rescue-matrix')}
              className="text-left text-[var(--text-secondary)] hover:text-[var(--accent-fg)] truncate py-0.5 cursor-pointer"
            >
              C. Matrice Rapide : « Comment réparer ma bêtise en 1 commande ? »
            </button>
          </div>
        </nav>

        <section id="sec-conflicts" className="space-y-4 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            {c.introTitle}
          </h2>
          <ParagraphList paragraphs={c.introParagraphs} />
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
                      <InlineCodeText text={m.meaning} />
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
                <InlineCodeText text={step} />
              </li>
            ))}
          </ol>
        </section>

        {c.catastrophes && (
          <section id="sec-catastrophes" className="space-y-6 scroll-mt-6">
            <div className="space-y-2 pb-2.5 border-b border-[var(--border-default)]">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Dossier Noir : Les 8 Grandes Catastrophes Git d’Entreprise & Playbooks de Sauvetage
              </h2>
              <p className="text-base text-[var(--text-secondary)]">
                Historique écrasé par un force-push, rebase malheureux sur une branche d’équipe, branche supprimée avant fusion, secret poussé en clair : voici exactement ce qui se passe sous le capot et comment sauver la situation.
              </p>
            </div>

            {c.forcePushRescueDiagram && (
              <MermaidDiagram
                chart={c.forcePushRescueDiagram}
                caption="Pourquoi Git distribué sauve votre entreprise après un git push --force destructeur sur main."
              />
            )}

            <div className="space-y-6">
              {c.catastrophes.map((cat) => (
                <article
                  key={cat.id}
                  id={cat.id}
                  className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--bg-canvas)] scroll-mt-6"
                >
                  <div className="px-5 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      <InlineCodeText text={cat.title} />
                    </h3>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded border border-[var(--border-default)] text-[var(--danger-fg)] bg-[var(--bg-canvas)]">
                      {cat.severity}
                    </span>
                  </div>

                  <div className="p-5 space-y-4 text-base">
                    <div>
                      <div className="font-semibold text-[var(--text-primary)] mb-1">
                        Le scénario réel en entreprise :
                      </div>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        <InlineCodeText text={cat.story} />
                      </p>
                    </div>

                    <div>
                      <div className="font-semibold text-[var(--text-primary)] mb-1">
                        Ce qui se passe vraiment sous le capot (.git/) :
                      </div>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        <InlineCodeText text={cat.underTheHood} />
                      </p>
                    </div>

                    <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
                      <div className="px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
                        <span className="font-medium text-[var(--text-primary)]">
                          Protocole de sauvetage pas-à-pas
                        </span>
                        <CopyButton text={cat.rescueCommands} label="Copier le sauvetage" />
                      </div>
                      <CodePre
                        code={cat.rescueCommands}
                        className="p-4 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[14.5px] overflow-x-auto leading-7 m-0"
                      />
                    </div>

                    <div className="pt-2 border-t border-[var(--border-muted)] text-[15px] text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--success-fg)]">
                        Bouclier préventif :{' '}
                      </span>
                      <InlineCodeText text={cat.prevention} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section id="sec-rescue-matrix" className="space-y-4 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            Matrice Rapide : « Au secours, comment réparer ma bêtise en 1 commande ? »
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
                      <InlineCodeText text={row.panic} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--accent-fg)]">
                      {row.fix}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      <InlineCodeText text={row.note} />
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
    diagnosticTitle: `${CI_THEORY_CHAPTERS_FR.length + 1}. Guide de Diagnostic : « Mon pipeline CI est ROUGE, comment lire l’erreur ? »`,
    diagnostics: CI_DIAGNOSTIC_MATRIX_FR,
  },
  'day-03': {
    dayNumber: 3,
    chapters: DAY3_THEORY_CHAPTERS_FR,
    cheatsheetTitle: 'Aide-Mémoire & Référence des Commandes Docker, Registry & SHA-256',
    commandGroups: DAY3_COMMAND_GROUPS_FR,
    diagnosticTitle: `${DAY3_THEORY_CHAPTERS_FR.length + 1}. Guide de Diagnostic : Erreurs d’Audit Docker & Intégrité SHA-256`,
    diagnostics: DAY3_DIAGNOSTIC_MATRIX_FR,
  },
  'day-04': {
    dayNumber: 4,
    chapters: DAY4_THEORY_CHAPTERS_FR,
    cheatsheetTitle: 'Aide-Mémoire & Référence : Jenkins LTS, Pipelines YAML, GitHub CLI & Runner',
    commandGroups: DAY4_COMMAND_GROUPS_FR,
    diagnosticTitle: `${DAY4_THEORY_CHAPTERS_FR.length + 1}. Guide de Diagnostic : Erreurs fréquentes dans un Pipeline (YAML & Jenkins)`,
    diagnostics: DAY4_DIAGNOSTIC_MATRIX_FR,
  },
  'day-05': {
    dayNumber: 5,
    chapters: DAY5_THEORY_CHAPTERS_FR,
    cheatsheetTitle: 'Aide-Mémoire & Référence Production : Nginx, Blue/Green, Rollback & Observabilité',
    commandGroups: DAY5_COMMAND_GROUPS_FR,
    diagnosticTitle: `${DAY5_THEORY_CHAPTERS_FR.length + 1}. Guide de Diagnostic en Production : Sondes, Nginx, SQL & Rollback`,
    diagnostics: DAY5_DIAGNOSTIC_MATRIX_FR,
  },
};

export function StandardDayTheoryView({ dayId, onOpenPracticalTab, onOpenGlossary }) {
  const cfg = DAY_THEORY_CONFIG[dayId];
  if (!cfg) return null;

  const [introChapter, ...restChapters] = cfg.chapters;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <ChapterToc chapters={cfg.chapters} />

        {introChapter && <ChapterBlock ch={introChapter} />}

        {/* Panneau standardisé : Définitions & Acronymes du Jour (Source Unique) */}
        <CollapsibleDayGlossary
          key={`${dayId}-glossary`}
          dayId={dayId}
          dayNumber={cfg.dayNumber}
          onOpenGlossary={onOpenGlossary}
        />

        {cfg.commandGroups && (
          <CollapsibleCheatsheet
            key={`${dayId}-cheatsheet`}
            cheatsheetId={`cheatsheet-${dayId}`}
            cmdIdPrefix={dayId}
            title={cfg.cheatsheetTitle}
            commandGroups={cfg.commandGroups}
          />
        )}

        {restChapters.map((ch) => (
          <ChapterBlock key={ch.id} ch={ch} />
        ))}

        <DiagnosticTable
          id={`diag-${dayId}`}
          rowIdPrefix={`diag-${dayId}`}
          title={cfg.diagnosticTitle}
          rows={cfg.diagnostics}
        />

        <UbuntuVmNotice dayNumber={cfg.dayNumber} onOpenPracticalTab={onOpenPracticalTab} />
      </div>
    </div>
  );
}

export function PracticalLabView({ dayId, isStaticHosting = false }) {
  const lab = PRACTICAL_LABS_FR[dayId];
  const baseUrl = typeof window !== 'undefined' ? new URL('.', window.location.href).href : './';
  const staticMode =
    isStaticHosting ||
    (typeof window !== 'undefined' &&
      (window.location.hostname.endsWith('github.io') ||
        window.location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '') !== ''));
  const bootstrapBundleUrl = staticMode
    ? `${baseUrl}static-api/bundles/${dayId}-flat.tar.gz`
    : `${baseUrl}api/days/${dayId}/bundle.tar.gz?flat=1`;
  const [doneSteps, setDoneSteps] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('cicd-ubuntu-tp-steps') || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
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
      queueMicrotask(notifyProgressUpdated);
      return next;
    });
  };

  const completedCount = lab.steps.filter((s) => doneSteps[s.id]).length;
  const pct = lab.steps.length > 0 ? Math.round((completedCount / lab.steps.length) * 100) : 0;

  const resetDaySteps = () => {
    setDoneSteps((prev) => {
      const next = { ...prev };
      lab.steps.forEach((s) => {
        delete next[s.id];
      });
      try {
        localStorage.setItem('cicd-ubuntu-tp-steps', JSON.stringify(next));
      } catch {
        // ignore
      }
      queueMicrotask(notifyProgressUpdated);
      return next;
    });
  };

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
            <div className="flex items-center gap-3 text-[15px] font-medium text-[var(--text-secondary)]">
              <span>
                Progression :{' '}
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {completedCount}/{lab.steps.length} ({pct} %)
                </span>
              </span>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={resetDaySteps}
                  className="btn text-xs"
                  title="Réinitialiser les cases cochées de ce TP"
                >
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

          {dayId !== 'day-01' && (
            <div className="pt-3 border-t border-[var(--border-muted)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Démarrage 100 % Autonome (si vous commencez directement à ce Jour sans les précédents) :
                </div>
                <CopyButton
                  label="Copier l'initialisation autonome"
                  text={`mkdir -p ~/bootcamp-cicd/pulse-order ~/serveur-git && cd ~/bootcamp-cicd/pulse-order\ncurl -fsSL ${bootstrapBundleUrl} | tar -xz\ngit config user.email >/dev/null 2>&1 || (git config --global user.name "DevOps Bootcamp" && git config --global user.email "devops@pulse.local")\n[ -d .git ] || git init -b main\n[ -d ~/serveur-git/pulse-order.git ] || git init --bare ~/serveur-git/pulse-order.git\ngit remote get-url origin >/dev/null 2>&1 || git remote add origin ~/serveur-git/pulse-order.git\ngit add . && (git diff --cached --quiet || git commit -m "chore: bootstrap autonome ${dayId}") && git push -u --force origin main`}
                />
              </div>
              <CodePre
                code={`# Récupère en 1 seconde tous les fichiers requis par ce Jour (Dockerfile, src/, tests/, scripts/) sans chercher dans les autres jours :
mkdir -p ~/bootcamp-cicd/pulse-order ~/serveur-git && cd ~/bootcamp-cicd/pulse-order
curl -fsSL ${bootstrapBundleUrl} | tar -xz
git config user.email >/dev/null 2>&1 || (git config --global user.name "DevOps Bootcamp" && git config --global user.email "devops@pulse.local")
[ -d .git ] || git init -b main
[ -d ~/serveur-git/pulse-order.git ] || git init --bare ~/serveur-git/pulse-order.git
git remote get-url origin >/dev/null 2>&1 || git remote add origin ~/serveur-git/pulse-order.git
git add . && (git diff --cached --quiet || git commit -m "chore: bootstrap autonome ${dayId}") && git push -u --force origin main`}
                className="p-4 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-[13.5px] overflow-x-auto leading-6 m-0"
              />
            </div>
          )}
        </section>

        <div className="space-y-6">
          {lab.steps.map((step) => {
            const isDone = Boolean(doneSteps[step.id]);
            const nanoFiles = extractNanoFiles(step.commands);
            return (
              <section
                id={step.id}
                key={step.id}
                className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--bg-canvas)] scroll-mt-6"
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
                  <div className="flex flex-wrap items-center gap-2">
                    {nanoFiles.map((nf, nfIdx) => (
                      <CopyButton
                        key={`${nf.fullPath}-${nfIdx}`}
                        text={nf.content}
                        label={
                          nanoFiles.length > 1 &&
                          nanoFiles.filter((x) => x.shortName === nf.shortName).length > 1
                            ? `Copier ${nf.shortName} #${nfIdx + 1} (nano)`
                            : `Copier ${nf.shortName} (nano)`
                        }
                      />
                    ))}
                    <CopyButton text={step.commands} label="Copier tout" />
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
                      <strong className="text-[var(--text-primary)]">Action manuelle :</strong>{' '}
                      <InlineCodeText text={step.note} />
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
