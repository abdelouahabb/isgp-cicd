import React, { useState, useEffect } from 'react';
import { Copy, Check, CheckSquare, Square } from 'lucide-react';
import {
  SHELL_COURSE_FR,
  K8S_COURSE_FR,
  JENKINS_COURSE_FR,
  LINUX_COMPANION_FR,
  DEVOPS_GLOSSARY_FR,
  ONPREM_STACK_COURSE_FR,
} from './addendumDataFr.js';
import { ONPREM_TUTORIALS_FR } from './onpremTutorialsFr.js';
import { MermaidDiagram } from './MermaidDiagram.jsx';
import { CodePre } from './CodeBlock.jsx';
import { SubTopicList, InlineCodeText } from './RichProse.jsx';
import { extractNanoFiles } from './nanoExtractor.js';
import { notifyProgressUpdated } from './progressStore.js';

function AddendumMisconceptionsSection({ id, title, rows }) {
  if (!rows || rows.length === 0) return null;
  return (
    <section id={id} className="space-y-4 scroll-mt-6">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
        {title}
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
            {rows.map((row) => (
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
  );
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

export function AddendumShellView() {
  const vars = SHELL_COURSE_FR.variablesDeepDive;
  const conds = SHELL_COURSE_FR.conditionsDeepDive;
  const loops = SHELL_COURSE_FR.loopsAndFunctionsDeepDive;

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <section id="add-shell-intro" className="space-y-4 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            1. Pourquoi le Scripting Shell (Bash) est indispensable en DevOps
          </h2>
          <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
            {SHELL_COURSE_FR.intro}
          </p>
          {SHELL_COURSE_FR.evaluationMermaid && (
            <MermaidDiagram
              chart={SHELL_COURSE_FR.evaluationMermaid}
              caption={SHELL_COURSE_FR.evaluationCaption}
            />
          )}
          {SHELL_COURSE_FR.fundamentals && <SubTopicList items={SHELL_COURSE_FR.fundamentals} />}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            2. En-tête de Production : Shebang &amp; Mode Strict (set -euo pipefail)
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-60">Instruction</th>
                  <th className="px-4 py-3 font-semibold w-64">Rôle</th>
                  <th className="px-4 py-3 font-semibold">Pourquoi l’utiliser partout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {SHELL_COURSE_FR.strictModeTable.map((row) => (
                  <tr key={row.option}>
                    <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--accent-fg)]">
                      {row.option}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">{row.role}</td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      {row.why}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {vars && (
          <section id="add-shell-variables" className="space-y-4 scroll-mt-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              3. Les Variables, Tableaux &amp; Expansions Sûres ({'${...}'})
            </h2>
            <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">{vars.intro}</p>
            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-80">Syntaxe Bash</th>
                    <th className="px-4 py-3 font-semibold w-64">Ce que ça fait</th>
                    <th className="px-4 py-3 font-semibold">Explication &amp; Cas concret</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {vars.expansionsTable.map((row) => (
                    <tr key={row.syntax} className="hover:bg-[var(--bg-surface)]">
                      <td className="px-4 py-3.5 font-mono text-[14.5px] font-semibold text-[var(--accent-fg)] align-top">
                        {row.syntax}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                        {row.meaning}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                        <InlineCodeText text={row.example} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
              <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
                <span className="font-mono font-medium">{vars.codeLabel}</span>
                <CopyBtn text={vars.codeExample} label="Copier le script" />
              </div>
              <CodePre
                code={vars.codeExample}
                className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
              />
            </div>
          </section>
        )}

        {SHELL_COURSE_FR.dollarReferenceTable && (
          <section id="add-shell-dollars" className="space-y-4 scroll-mt-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              4. Tous les « Dollars » ($) en Bash Démystifiés de A à Z
            </h2>
            <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
              En Bash, le caractère <code className="font-mono text-[var(--accent-fg)]">$</code> ne sert pas uniquement à lire une variable : il donne accès aux arguments reçus, aux codes de retour, aux identifiants de processus (PID), à la capture de commandes et au calcul arithmétique.
            </p>
            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-56">Expression en $</th>
                    <th className="px-4 py-3 font-semibold w-64">Nom exact</th>
                    <th className="px-4 py-3 font-semibold">Fonctionnement sous le capot &amp; Bon réflexe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {SHELL_COURSE_FR.dollarReferenceTable.map((row) => (
                    <tr key={row.symbol} className="hover:bg-[var(--bg-surface)]">
                      <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--accent-fg)] align-top">
                        {row.symbol}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                        {row.name}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                        <InlineCodeText text={row.behavior} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {conds && (
          <section id="add-shell-conditions" className="space-y-4 scroll-mt-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              5. Les Conditions (if / elif / else, [[ ]] vs (( )) vs [ ] &amp; case / esac)
            </h2>
            <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">{conds.intro}</p>
            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-72">Syntaxe de test</th>
                    <th className="px-4 py-3 font-semibold w-60">Nature technique</th>
                    <th className="px-4 py-3 font-semibold">Quand l’utiliser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {conds.bracketsTable.map((row) => (
                    <tr key={row.construct} className="hover:bg-[var(--bg-surface)]">
                      <td className="px-4 py-3.5 font-mono text-[14.5px] font-semibold text-[var(--accent-fg)] align-top">
                        {row.construct}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                        {row.nature}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                        <InlineCodeText text={row.when} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-52">Famille de test</th>
                    <th className="px-4 py-3 font-semibold">Opérateurs clés</th>
                    <th className="px-4 py-3 font-semibold">Exemple idiomatique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {conds.operatorsTable.map((row) => (
                    <tr key={row.family} className="hover:bg-[var(--bg-surface)]">
                      <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                        {row.family}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] text-[var(--text-primary)] leading-relaxed align-top">
                        {row.operators}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] text-[var(--text-secondary)] leading-relaxed align-top">
                        {row.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
              <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
                <span className="font-mono font-medium">{conds.codeLabel}</span>
                <CopyBtn text={conds.codeExample} label="Copier le script" />
              </div>
              <CodePre
                code={conds.codeExample}
                className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
              />
            </div>
          </section>
        )}

        {loops && (
          <section id="add-shell-loops" className="space-y-4 scroll-mt-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              6. Les Boucles (for, while IFS= read -r, until) &amp; Fonctions Modulaires (local)
            </h2>
            <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">{loops.intro}</p>
            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-64">Structure de boucle</th>
                    <th className="px-4 py-3 font-semibold w-64">Cas d’usage</th>
                    <th className="px-4 py-3 font-semibold">Piège à éviter &amp; Bonne pratique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {loops.loopsTable.map((row) => (
                    <tr key={row.loopType} className="hover:bg-[var(--bg-surface)]">
                      <td className="px-4 py-3.5 font-mono text-[14.5px] font-semibold text-[var(--accent-fg)] align-top">
                        {row.loopType}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                        {row.purpose}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                        <InlineCodeText text={row.pitfall} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
              <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
                <span className="font-mono font-medium">{loops.codeLabel}</span>
                <CopyBtn text={loops.codeExample} label="Copier le script" />
              </div>
              <CodePre
                code={loops.codeExample}
                className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
              />
            </div>
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            7. Aide-Mémoire Syntaxe Rapide (Flux UNIX, Codes de Sortie &amp; bash -n)
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-56">Notion</th>
                  <th className="px-4 py-3 font-semibold">Syntaxe</th>
                  <th className="px-4 py-3 font-semibold">À retenir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {SHELL_COURSE_FR.syntaxReference.map((row) => (
                  <tr key={row.concept}>
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                      {row.concept}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--text-primary)]">
                      {row.syntax}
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

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            8. Les 6 Outils CLI DevOps à Connaître (grep, sed, awk, jq, curl, cron)
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-[var(--border-muted)]">
                {SHELL_COURSE_FR.devopsToolsTable.map((row, idx) => (
                  <tr
                    key={row.tool}
                    id={`add-shell-tool-${idx}`}
                    className="hover:bg-[var(--bg-surface)] scroll-mt-6"
                  >
                    <td className="px-4 py-3 font-mono text-[15px] font-medium text-[var(--text-primary)] whitespace-nowrap w-80">
                      {row.tool}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                      {row.use}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap w-28">
                      <CopyBtn text={row.tool} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            9. Scripts DevOps Prêts à Tester sur votre VM Ubuntu
          </h2>
          {SHELL_COURSE_FR.practicalScripts.map((sc, idx) => (
            <div
              key={sc.title}
              id={`add-shell-script-${idx}`}
              className="border border-[var(--border-default)] rounded-md overflow-hidden scroll-mt-6"
            >
              <div className="px-5 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-lg font-semibold text-[var(--text-primary)]">
                    {sc.title}
                  </div>
                  <div className="text-[15px] text-[var(--text-secondary)] mt-0.5">{sc.description}</div>
                </div>
                <CopyBtn text={sc.code} label="Copier le script" />
              </div>
              <CodePre
                code={sc.code}
                className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
              />
            </div>
          ))}
        </section>

        <AddendumMisconceptionsSection
          id="add-shell-misconceptions"
          title="10. Idées Reçues & Erreurs Classiques en Scripting Shell (Vrai / Faux)"
          rows={SHELL_COURSE_FR.misconceptionsTable}
        />
      </div>
    </div>
  );
}

function readStoredObject(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function AddendumKubernetesView() {
  const [doneSteps, setDoneSteps] = useState(() => readStoredObject('cicd-k8s-tp-steps'));

  const toggleStep = (id) => {
    setDoneSteps((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('cicd-k8s-tp-steps', JSON.stringify(next));
      } catch {
        // ignore
      }
      queueMicrotask(notifyProgressUpdated);
      return next;
    });
  };

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <section id="add-k8s-intro" className="space-y-4 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            1. Pourquoi Kubernetes ? (Orchestration de vos Conteneurs Tornado)
          </h2>
          <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">{K8S_COURSE_FR.intro}</p>
          <MermaidDiagram
            chart={K8S_COURSE_FR.mermaidDiagram}
            caption={K8S_COURSE_FR.mermaidCaption}
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            2. Les 6 Objets Fondamentaux de Kubernetes
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-56">Objet K8s</th>
                  <th className="px-4 py-3 font-semibold w-64">Image simple</th>
                  <th className="px-4 py-3 font-semibold">Rôle technique</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {K8S_COURSE_FR.objectsTable.map((row) => (
                  <tr key={row.obj}>
                    <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--text-primary)]">
                      {row.obj}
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
        </section>

        {/* Section dédiée : Images Docker Hôte vs Images Minikube */}
        {K8S_COURSE_FR.imageIsolation && (
          <section id="add-k8s-images" className="space-y-5 scroll-mt-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              {K8S_COURSE_FR.imageIsolation.title}
            </h2>

            {K8S_COURSE_FR.imageIsolation.paragraphs.map((p, idx) => (
              <p key={idx} className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
                {p}
              </p>
            ))}

            <MermaidDiagram
              chart={K8S_COURSE_FR.imageIsolation.mermaidDiagram}
              caption={K8S_COURSE_FR.imageIsolation.mermaidCaption}
            />

            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-60">Méthode</th>
                    <th className="px-4 py-3 font-semibold">Commande sur Ubuntu</th>
                    <th className="px-4 py-3 font-semibold">Comment ça fonctionne</th>
                    <th className="px-4 py-3 font-semibold w-28 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {K8S_COURSE_FR.imageIsolation.methodsTable.map((row) => (
                    <tr key={row.methode} className="hover:bg-[var(--bg-surface)]">
                      <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                        {row.methode}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--accent-fg)]">
                        {row.commande}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                        {row.explication}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <CopyBtn text={row.commande} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-5 bg-[var(--bg-surface)] border-l-3 border-l-[var(--warn-fg)] border border-[var(--border-default)] rounded-r-md text-base text-[var(--text-secondary)] leading-7">
              <strong className="text-[var(--text-primary)]">Règle YAML indispensable :</strong>{' '}
              {K8S_COURSE_FR.imageIsolation.pullPolicyNote}
            </div>
          </section>
        )}

        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            4. TP Réel Complet sur VM Ubuntu 24.04 : Déployer Tornado sur Minikube
          </h2>
          <div className="space-y-6">
            {K8S_COURSE_FR.minikubeSteps.map((step) => {
              const isDone = Boolean(doneSteps[step.id]);
              const nanoFiles = extractNanoFiles(step.commands);
              return (
                <div
                  key={step.id}
                  id={step.id}
                  className="border border-[var(--border-default)] rounded-md overflow-hidden scroll-mt-6"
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
                      <strong className="text-[var(--text-primary)]">Objectif :</strong> {step.goal}
                    </p>
                    <CodePre
                      code={step.commands}
                      className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-[15px] overflow-x-auto leading-7 m-0"
                    />
                    <div className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
                      <strong className="text-[var(--success-fg)]">Résultat attendu :</strong>{' '}
                      <span className="font-mono text-[15px]">{step.expected}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            5. Aide-Mémoire des Commandes kubectl & Minikube
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-[var(--border-muted)]">
                {K8S_COURSE_FR.kubectlCheatsheet.map((row, idx) => (
                  <tr
                    key={row.cmd}
                    id={`add-kubectl-${idx}`}
                    className="hover:bg-[var(--bg-surface)] scroll-mt-6"
                  >
                    <td className="px-4 py-3 font-mono text-[15px] font-medium text-[var(--text-primary)] whitespace-nowrap w-96">
                      {row.cmd}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                      {row.desc}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap w-28">
                      <CopyBtn text={row.cmd} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {K8S_COURSE_FR.troubleshootingTable && (
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              6. Guide de Diagnostic Kubernetes (Erreurs Fréquentes sur Minikube & en Production)
            </h2>
            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Statut / Erreur Pod</th>
                    <th className="px-4 py-3 font-semibold">Cause probable</th>
                    <th className="px-4 py-3 font-semibold">Commande / Réflexe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {K8S_COURSE_FR.troubleshootingTable.map((row, idx) => (
                    <tr key={idx} id={`add-k8s-diag-${idx}`} className="scroll-mt-6">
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
        )}

        <AddendumMisconceptionsSection
          id="add-k8s-misconceptions"
          title="7. Idées Reçues & Fausses Croyances sur Kubernetes (Pods, ConfigMaps, Limites & Sondes)"
          rows={K8S_COURSE_FR.misconceptionsTable}
        />
      </div>
    </div>
  );
}

export function AddendumJenkinsView() {
  const [doneSteps, setDoneSteps] = useState(() => readStoredObject('cicd-jenkins-tp-steps'));

  const toggleStep = (id) => {
    setDoneSteps((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('cicd-jenkins-tp-steps', JSON.stringify(next));
      } catch {
        // ignore
      }
      queueMicrotask(notifyProgressUpdated);
      return next;
    });
  };

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <section id="add-jenkins-intro" className="space-y-4 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            1. C’est quoi Jenkins ? (Architecture Controller / Agent & Vocabulaire)
          </h2>
          <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
            <InlineCodeText text={JENKINS_COURSE_FR.intro} />
          </p>
          <MermaidDiagram
            chart={JENKINS_COURSE_FR.mermaidDiagram}
            caption={JENKINS_COURSE_FR.mermaidCaption}
          />
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-56">Notion Jenkins</th>
                  <th className="px-4 py-3 font-semibold w-64">Image simple</th>
                  <th className="px-4 py-3 font-semibold">Rôle technique</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {JENKINS_COURSE_FR.vocabTable.map((row) => (
                  <tr key={row.terme}>
                    <td className="px-4 py-3.5 font-mono text-[15px] font-semibold text-[var(--text-primary)]">
                      {row.terme}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-primary)]">{row.analogie}</td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      <InlineCodeText text={row.role} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            2. Freestyle vs Declarative Pipeline vs Scripted Pipeline
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-64">Mode Jenkins</th>
                  <th className="px-4 py-3 font-semibold">Comment ça marche</th>
                  <th className="px-4 py-3 font-semibold">Quand l’utiliser</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {JENKINS_COURSE_FR.comparisonTable.map((row) => (
                  <tr key={row.methode}>
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                      {row.methode}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      <InlineCodeText text={row.principe} />
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      <InlineCodeText text={row.quand} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            3. TP Réel Complet sur VM Ubuntu 24.04 : Installer Jenkins & Exécuter un Jenkinsfile
          </h2>
          <div className="space-y-6">
            {JENKINS_COURSE_FR.steps.map((step) => {
              const isDone = Boolean(doneSteps[step.id]);
              const nanoFiles = extractNanoFiles(step.commands);
              return (
                <div
                  key={step.id}
                  id={step.id}
                  className="border border-[var(--border-default)] rounded-md overflow-hidden scroll-mt-6"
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
                        <strong className="text-[var(--text-primary)]">Action / Astuce :</strong>{' '}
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
            })}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            4. Aide-Mémoire des Commandes d’Administration Jenkins (Ubuntu)
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-[var(--border-muted)]">
                {JENKINS_COURSE_FR.cheatsheet.map((row, idx) => (
                  <tr
                    key={row.cmd}
                    id={`add-jenkins-cmd-${idx}`}
                    className="hover:bg-[var(--bg-surface)] scroll-mt-6"
                  >
                    <td className="px-4 py-3 font-mono text-[15px] font-medium text-[var(--text-primary)] whitespace-nowrap w-96">
                      {row.cmd}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                      {row.desc}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap w-28">
                      <CopyBtn text={row.cmd} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            5. Guide de Diagnostic Jenkins (Erreurs Fréquentes sur Ubuntu)
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Erreur rencontrée</th>
                  <th className="px-4 py-3 font-semibold">Cause probable</th>
                  <th className="px-4 py-3 font-semibold">Commande / Réflexe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {JENKINS_COURSE_FR.troubleshootingTable.map((row, idx) => (
                  <tr key={idx} id={`add-jenkins-diag-${idx}`} className="scroll-mt-6">
                    <td className="px-4 py-3.5 font-mono text-[15px] text-[var(--danger-fg)]">
                      {row.symptome}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                      {row.cause}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-primary)] leading-relaxed">
                      <InlineCodeText text={row.action} />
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

export function AddendumLinuxView() {
  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
          {LINUX_COMPANION_FR.intro}
        </p>

        {LINUX_COMPANION_FR.linuxConcepts && <SubTopicList items={LINUX_COMPANION_FR.linuxConcepts} />}

        {LINUX_COMPANION_FR.sections.map((sec, si) => (
          <section key={sec.title} className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
              {sec.title}
            </h2>
            <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-[var(--border-muted)]">
                  {sec.rows.map((r, ri) => (
                    <tr
                      key={r.cmd}
                      id={`add-linux-${si}-${ri}`}
                      className="hover:bg-[var(--bg-surface)] scroll-mt-6"
                    >
                      <td className="px-4 py-3 font-mono text-[15px] font-medium text-[var(--text-primary)] whitespace-nowrap w-96">
                        {r.cmd}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)] leading-relaxed">
                        {r.desc}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap w-28">
                        <CopyBtn text={r.cmd} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        <section id="add-docker-compose" className="space-y-4 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
            4. Orchestration locale multi-conteneurs : Docker Compose
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
            <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
              <span className="font-mono font-medium">docker-compose.yml</span>
              <CopyBtn text={LINUX_COMPANION_FR.dockerComposeExample} label="Copier le YAML" />
            </div>
            <CodePre
              code={LINUX_COMPANION_FR.dockerComposeExample}
              className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
            />
          </div>
        </section>

        <AddendumMisconceptionsSection
          id="add-linux-misconceptions"
          title="5. Idées Reçues & Pièges Classiques sous Linux, Réseau & Docker Compose (Vrai / Faux)"
          rows={LINUX_COMPANION_FR.misconceptionsTable}
        />
      </div>
    </div>
  );
}

function OnPremToolTutorial({ tutorial }) {
  const storageKey = `bootcamp_onprem_${tutorial.id}_done`;
  const [completed, setCompleted] = useState(() => readStoredObject(storageKey));

  const toggleStep = (id) => {
    setCompleted((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      queueMicrotask(notifyProgressUpdated);
      return next;
    });
  };

  const doneCount = tutorial.steps.filter((s) => completed[s.id]).length;

  return (
    <div className="w-full space-y-12">
      <section id={`add-onprem-tut-${tutorial.id}`} className="space-y-4 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[var(--border-default)]">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {tutorial.title}
          </h2>
          <span className="font-mono text-xs px-2.5 py-1 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
            {tutorial.badge}
          </span>
        </div>
        <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
          <InlineCodeText text={tutorial.intro} />
        </p>

        {tutorial.sessionMeta && (
          <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-3 text-base">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[15px] text-[var(--text-secondary)]">
              <span>
                <strong className="text-[var(--text-primary)]">Durée conseillée :</strong>{' '}
                {tutorial.sessionMeta.duration}
              </span>
              <span>
                <strong className="text-[var(--text-primary)]">Prérequis :</strong>{' '}
                <InlineCodeText text={tutorial.sessionMeta.prerequisites} />
              </span>
            </div>
            <div className="pt-2 border-t border-[var(--border-muted)]">
              <div className="font-semibold text-[var(--text-primary)] mb-1.5">
                Objectifs pédagogiques de la session :
              </div>
              <ul className="list-disc pl-5 space-y-1 text-[var(--text-secondary)]">
                {tutorial.sessionMeta.objectives.map((obj, idx) => (
                  <li key={idx}>
                    <InlineCodeText text={obj} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <MermaidDiagram chart={tutorial.mermaid} caption={tutorial.mermaidCaption} />
      </section>

      {tutorial.deepConcepts && tutorial.deepConcepts.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
            Concepts & Architecture d’Entreprise
          </h3>
          <SubTopicList items={tutorial.deepConcepts} />
        </section>
      )}

      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
          Notions clés à maîtriser
        </h3>
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold w-64">Concept</th>
                <th className="px-4 py-3 font-semibold">Rôle en environnement On-Premise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {tutorial.vocabTable.map((row) => (
                <tr key={row.terme}>
                  <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                    {row.terme}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    <InlineCodeText text={row.role} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-default)]">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Travaux Pratiques pas à pas sur VM Ubuntu 24.04 LTS
          </h3>
          <span className="font-mono text-sm text-[var(--text-secondary)]">
            Progression : {doneCount} / {tutorial.steps.length} étapes
          </span>
        </div>

        <div className="space-y-6">
          {tutorial.steps.map((step) => {
            const isDone = Boolean(completed[step.id]);
            const nanoFiles = extractNanoFiles(step.commands);
            return (
              <div
                id={step.id}
                key={step.id}
                className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--bg-canvas)] scroll-mt-6"
              >
                <div className="px-5 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-4">
                  <button
                    onClick={() => toggleStep(step.id)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 text-[var(--success-fg)] shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span
                      className={`font-semibold text-base ${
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
                      <CopyBtn
                        key={`${nf.fullPath}-${nfIdx}`}
                        text={nf.content}
                        label={`Copier ${nf.shortName} (nano)`}
                      />
                    ))}
                    <CopyBtn text={step.commands} label="Copier tout" />
                  </div>
                </div>

                <div className="p-5 space-y-4">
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
                  {step.expected && (
                    <div className="text-[15px] text-[var(--text-secondary)] leading-relaxed">
                      <strong className="text-[var(--success-fg)]">Résultat attendu :</strong>{' '}
                      <InlineCodeText text={step.expected} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
          Aide-mémoire des commandes
        </h3>
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold">Commande</th>
                <th className="px-4 py-3 font-semibold">Utilité</th>
                <th className="px-4 py-3 font-semibold w-28 text-right">Copier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {tutorial.cheatsheet.map((row) => (
                <tr key={row.cmd}>
                  <td className="px-4 py-3.5 font-mono text-[14px] text-[var(--text-primary)]">
                    {row.cmd}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    <InlineCodeText text={row.desc} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <CopyBtn text={row.cmd} label="Copier" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
          Dépannage rapide (Erreurs fréquentes)
        </h3>
        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold w-1/3">Symptôme / Erreur</th>
                <th className="px-4 py-3 font-semibold w-1/3">Cause</th>
                <th className="px-4 py-3 font-semibold">Action corrective</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {tutorial.troubleshooting.map((row, ti) => (
                <tr
                  key={row.symptome}
                  id={`add-onprem-trouble-${tutorial.id}-${ti}`}
                  className="scroll-mt-6"
                >
                  <td className="px-4 py-3.5 font-mono text-[14px] text-[var(--danger-fg)]">
                    {row.symptome}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                    <InlineCodeText text={row.cause} />
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-primary)] leading-relaxed">
                    <InlineCodeText text={row.action} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {tutorial.checklist && tutorial.checklist.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
            Checklist de validation de la session
          </h3>
          <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md">
            <ul className="list-disc pl-5 space-y-2 text-base text-[var(--text-primary)]">
              {tutorial.checklist.map((item, idx) => (
                <li key={idx}>
                  <InlineCodeText text={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

export function AddendumOnPremStackView({ activeSubTab = 'overview', onSelectSubTab }) {
  const [localSubTab, setLocalSubTab] = useState(activeSubTab);
  const currentSubTab = onSelectSubTab ? activeSubTab : localSubTab;
  const setSubTab = onSelectSubTab || setLocalSubTab;

  const activeTutorial = ONPREM_TUTORIALS_FR.find((t) => t.id === currentSubTab);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Sub-navigation bar for Overview + 6 dedicated on-premise tool tutorials */}
      <div className="px-6 sm:px-10 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center gap-2 shrink-0">
        <button
          onClick={() => setSubTab('overview')}
          className={`px-3 py-1.5 text-sm rounded border cursor-pointer transition-colors ${
            currentSubTab === 'overview'
              ? 'bg-[var(--accent-fg)] text-white border-[var(--accent-fg)] font-semibold'
              : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
          }`}
        >
          Vue d’ensemble & Stack
        </button>
        {ONPREM_TUTORIALS_FR.map((tut, idx) => (
          <button
            key={tut.id}
            onClick={() => setSubTab(tut.id)}
            className={`px-3 py-1.5 text-sm rounded border cursor-pointer transition-colors ${
              currentSubTab === tut.id
                ? 'bg-[var(--accent-fg)] text-white border-[var(--accent-fg)] font-semibold'
                : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
            }`}
          >
            {idx + 1}. {tut.tabLabel}
          </button>
        ))}
      </div>

      <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75] flex-1">
        {activeTutorial ? (
          <OnPremToolTutorial key={activeTutorial.id} tutorial={activeTutorial} />
        ) : (
          <div className="w-full space-y-12">
            <section id="add-onprem-intro" className="space-y-4 scroll-mt-6">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
                1. Pourquoi Git et Jenkins ne suffisent pas en On-Premise (Usine Logicielle Souveraine)
              </h2>
              <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
                <InlineCodeText text={ONPREM_STACK_COURSE_FR.intro} />
              </p>
              <MermaidDiagram
                chart={ONPREM_STACK_COURSE_FR.architectureMermaid}
                caption={ONPREM_STACK_COURSE_FR.architectureCaption}
              />
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
                2. Cartographie Complète : Services Cloud vs Équivalents Souverains On-Premise
              </h2>
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                    <tr>
                      <th className="px-4 py-3 font-semibold w-52">Maillon CI/CD</th>
                      <th className="px-4 py-3 font-semibold w-52">Option Cloud (SaaS)</th>
                      <th className="px-4 py-3 font-semibold w-64">Outil On-Premise (Offline)</th>
                      <th className="px-4 py-3 font-semibold">Pourquoi indispensable en réseau privé</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {ONPREM_STACK_COURSE_FR.equivalenceTable.map((row) => (
                      <tr key={row.maillon}>
                        <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                          {row.maillon}
                        </td>
                        <td className="px-4 py-3.5 text-[var(--text-secondary)]">{row.cloud}</td>
                        <td className="px-4 py-3.5 font-semibold text-[var(--accent-fg)]">
                          {row.onprem}
                        </td>
                        <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                          <InlineCodeText text={row.why} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="add-onprem-pillars" className="space-y-4 scroll-mt-6">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
                3. Les 6 Briques Clés au-delà de Git & Jenkins (cliquez un onglet ci-dessus pour le tutoriel complet)
              </h2>
              <SubTopicList items={ONPREM_STACK_COURSE_FR.pillars} />
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
                4. Labo Pratique : {ONPREM_STACK_COURSE_FR.composeLabTitle}
              </h2>
              <p className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
                <InlineCodeText text={ONPREM_STACK_COURSE_FR.composeLabIntro} />
              </p>
              <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
                <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex items-center justify-between text-sm text-[var(--text-secondary)]">
                  <span className="font-mono font-medium">~/onprem-stack/docker-compose.yml</span>
                  <CopyBtn text={ONPREM_STACK_COURSE_FR.composeYaml} label="Copier le YAML" />
                </div>
                <CodePre
                  code={ONPREM_STACK_COURSE_FR.composeYaml}
                  className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
                />
              </div>
              <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
                <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-muted)] flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
                  <span className="font-mono font-medium">Lancement & Test du Registry Privé (Ubuntu)</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {extractNanoFiles(ONPREM_STACK_COURSE_FR.composeCommands).map((nf, idx) => (
                      <CopyBtn
                        key={`${nf.fullPath}-${idx}`}
                        text={nf.content}
                        label={`Copier ${nf.shortName} (nano)`}
                      />
                    ))}
                    <CopyBtn text={ONPREM_STACK_COURSE_FR.composeCommands} label="Copier les commandes" />
                  </div>
                </div>
                <CodePre
                  code={ONPREM_STACK_COURSE_FR.composeCommands}
                  className="p-5 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-[15px] overflow-x-auto leading-7 m-0"
                />
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] pb-2.5 border-b border-[var(--border-default)]">
                5. Aide-Mémoire des Commandes On-Premise (Nexus, Trivy, Ansible, Vault, Air-Gap)
              </h2>
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Commande / Configuration</th>
                      <th className="px-4 py-3 font-semibold w-96">Rôle en environnement hors-ligne</th>
                      <th className="px-4 py-3 font-semibold w-28 text-right">Copier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {ONPREM_STACK_COURSE_FR.offlineCheatsheet.map((row, idx) => (
                      <tr key={row.cmd} id={`add-onprem-cmd-${idx}`} className="scroll-mt-6">
                        <td className="px-4 py-3.5 font-mono text-[14px] text-[var(--text-primary)] whitespace-pre-wrap">
                          {row.cmd}
                        </td>
                        <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed">
                          <InlineCodeText text={row.desc} />
                        </td>
                        <td className="px-4 py-3.5 text-right align-top">
                          <CopyBtn text={row.cmd} label="Copier" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <AddendumMisconceptionsSection
              id="add-onprem-misconceptions"
              title="6. Idées Reçues & Fausses Croyances sur les Infrastructures On-Premise & Air-Gap"
              rows={ONPREM_STACK_COURSE_FR.misconceptionsTable}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function AddendumGlossaryView() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [activeDay, setActiveDay] = useState('all');

  useEffect(() => {
    const onOpenGlossaryTerm = (e) => {
      if (e.detail?.id?.startsWith('gloss-')) {
        setQuery('');
        setActiveCategory('Tous');
        setActiveDay('all');
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenGlossaryTerm);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenGlossaryTerm);
  }, []);

  const categories = ['Tous', ...Array.from(new Set(DEVOPS_GLOSSARY_FR.map((i) => i.category).filter(Boolean)))];
  const dayOptions = [
    { id: 'all', label: 'Tous les Jours' },
    { id: 'day-01', label: 'Jour 1' },
    { id: 'day-02', label: 'Jour 2' },
    { id: 'day-03', label: 'Jour 3' },
    { id: 'day-04', label: 'Jour 4' },
    { id: 'day-05', label: 'Jour 5' },
  ];
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = DEVOPS_GLOSSARY_FR.filter((item) => {
    const matchCat = activeCategory === 'Tous' || item.category === activeCategory;
    const matchDay = activeDay === 'all' || (item.days || []).includes(activeDay);
    if (!matchCat || !matchDay) return false;
    if (!normalizedQuery) return true;
    return (
      item.term.toLowerCase().includes(normalizedQuery) ||
      item.def.toLowerCase().includes(normalizedQuery) ||
      (item.analogie || '').toLowerCase().includes(normalizedQuery) ||
      (item.category || '').toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2.5 border-b border-[var(--border-default)]">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Glossaire Unifié — Fondations IT &amp; Acronymes DevOps ({DEVOPS_GLOSSARY_FR.length} notions)
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Source de vérité unique du bootcamp : chaque définition affichée dans les Jours 1 à 5 provient directement de ce référentiel.
            </p>
          </div>
          <a
            href="./slides.html?day=acronyms"
            className="btn btn-primary shrink-0"
            title="Ouvrir les 8 slides plein écran dédiées aux acronymes DevOps"
          >
            <span>Slides Acronymes (Plein Écran)</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer un acronyme, fondation ou analogie (ex : localhost, DORA, MTTR, mTLS, IaC, RTO, OWASP)..."
            aria-label="Filtrer le glossaire DevOps"
            className="flex-1 min-w-[260px] px-3.5 py-2 text-[15px] bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
          />
          <span className="font-mono text-sm text-[var(--text-secondary)]">
            {filtered.length} / {DEVOPS_GLOSSARY_FR.length} affichés
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {dayOptions.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveDay(d.id)}
                className={`btn text-sm ${
                  activeDay === d.id ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]' : ''
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`btn text-sm ${
                  activeCategory === cat ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]' : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-base">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[15px]">
              <tr>
                <th className="px-4 py-3 font-semibold w-64">Terme / Acronyme</th>
                <th className="px-4 py-3 font-semibold w-52">Analogie</th>
                <th className="px-4 py-3 font-semibold w-44">Domaine</th>
                <th className="px-4 py-3 font-semibold">Définition claire</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {filtered.map((item) => (
                <tr
                  key={item.term}
                  id={`gloss-${DEVOPS_GLOSSARY_FR.indexOf(item)}`}
                  className="hover:bg-[var(--bg-surface)] scroll-mt-6"
                >
                  <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)] align-top">
                    {item.term}
                  </td>
                  <td className="px-4 py-3.5 text-[15px] text-[var(--text-primary)] align-top">
                    {item.analogie || '—'}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-[var(--accent-fg)] whitespace-nowrap align-top">
                    {item.category || 'DevOps'}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] leading-relaxed align-top">
                    {item.def}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[var(--text-muted)]">
                    Aucun acronyme trouvé pour « {query} ».
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
