import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Play,
  RotateCcw,
  Save,
  Plus,
  FileText,
  AlertCircle,
  Check,
  Loader2,
  Shield,
  Users,
  GitMerge,
  EyeOff,
  Compass,
} from 'lucide-react';
import {
  GIT_THEORY_CHAPTERS_FR,
  GIT_COMMAND_GROUPS_FR,
  GIT_CONFLICT_COURSE_FR,
} from './curriculumFr.js';

const QUICK_GIT_COMMANDS = [
  'git status',
  'git diff',
  'git add .',
  'git commit -m "feat: mise a jour config"',
  'git switch -c feature/essai',
  'git switch main',
  'git branch -a',
  'git log --oneline --graph --decorate --all',
  'git fetch origin',
  'git pull origin main',
  'git push -u origin main',
  'git merge --abort',
];

export function GitReferenceView({ onRunCommandInLab, onOpenConflictTab, onLaunchScenario }) {
  return (
    <div className="p-6 overflow-y-auto text-sm leading-relaxed">
      <div className="max-w-4xl space-y-8">
        {/* Chapitres théoriques en français accessible */}
        {GIT_THEORY_CHAPTERS_FR.map((ch) => (
          <section key={ch.id} className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-default)]">
              {ch.title}
            </h2>

            {ch.paragraphs?.map((p, idx) => (
              <p key={idx} className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {p}
              </p>
            ))}

            {ch.callout && (
              <div className="p-3.5 bg-[var(--bg-surface)] border-l-2 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md">
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  {ch.callout.title}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  {ch.callout.body}
                </p>
              </div>
            )}

            {ch.asciiDiagram && (
              <pre className="p-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded font-mono text-[11px] text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                {ch.asciiDiagram}
              </pre>
            )}

            {ch.areasTable && (
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Zone Git</th>
                      <th className="px-3 py-2 font-medium">Image simple</th>
                      <th className="px-3 py-2 font-medium">À quoi elle sert</th>
                      <th className="px-3 py-2 font-medium">Commandes clés</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {ch.areasTable.map((row) => (
                      <tr key={row.zone}>
                        <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{row.zone}</td>
                        <td className="px-3 py-2.5 text-[var(--text-primary)] whitespace-nowrap">
                          {row.analogie}
                        </td>
                        <td className="px-3 py-2.5 text-[var(--text-secondary)] leading-relaxed">
                          {row.explication}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px]">{row.commandes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {ch.comparisonTable && (
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-3 py-2 font-medium w-48">Méthode</th>
                      <th className="px-3 py-2 font-medium">Comment ça marche</th>
                      <th className="px-3 py-2 font-medium">Quand l’utiliser</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {ch.comparisonTable.map((row) => (
                      <tr key={row.methode}>
                        <td className="px-3 py-2.5 font-mono font-semibold text-[var(--text-primary)]">
                          {row.methode}
                        </td>
                        <td className="px-3 py-2.5 text-[var(--text-secondary)] leading-relaxed">
                          {row.principe}
                        </td>
                        <td className="px-3 py-2.5 text-[var(--text-secondary)] leading-relaxed">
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
          </section>
        ))}

        {/* Boutons de passage rapide aux scénarios pratiques */}
        <div className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[var(--text-secondary)]">
            Prêt à tester ces notions sur le vrai dépôt Git interactif ?
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => onLaunchScenario('gitignore-leak')} className="btn">
              <EyeOff className="w-3.5 h-3.5" />
              <span>Tester le piège .env / .gitignore</span>
            </button>
            <button onClick={() => onLaunchScenario('detached-head')} className="btn">
              <Compass className="w-3.5 h-3.5" />
              <span>Tester HEAD détaché</span>
            </button>
            <button onClick={onOpenConflictTab} className="btn btn-primary">
              <span>Lire la suite : Conflits & Guide de Survie</span>
            </button>
          </div>
        </div>

        {/* Dictionnaire complet des commandes Git */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-default)]">
            6. Référence Complète des Commandes Git
          </h2>
          {GIT_COMMAND_GROUPS_FR.map((group) => (
            <div key={group.category} className="space-y-1.5">
              <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                {group.category}
              </h3>
              <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-[var(--border-muted)]">
                    {group.commands.map((c) => (
                      <tr key={c.cmd} className="hover:bg-[var(--bg-surface)]">
                        <td className="px-3 py-2 font-mono font-medium text-[var(--text-primary)] whitespace-nowrap w-64">
                          {c.cmd}
                        </td>
                        <td className="px-3 py-2 text-[var(--text-secondary)] leading-relaxed">
                          {c.description}
                        </td>
                        <td className="px-3 py-2 text-right whitespace-nowrap w-28">
                          <button
                            onClick={() => onRunCommandInLab(c.example)}
                            className="btn"
                            title={`Charger '${c.example}' dans le dépôt Git en direct`}
                          >
                            Tester
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export function GitConflictsGuideView({ onLaunchScenario }) {
  const c = GIT_CONFLICT_COURSE_FR;

  return (
    <div className="p-6 overflow-y-auto text-sm leading-relaxed">
      <div className="max-w-4xl space-y-8">
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-default)]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{c.introTitle}</h2>
            <button onClick={() => onLaunchScenario('trigger-conflict')} className="btn btn-primary">
              <GitMerge className="w-3.5 h-3.5" />
              <span>Déclencher un vrai conflit dans le labo</span>
            </button>
          </div>
          {c.introParagraphs.map((p, i) => (
            <p key={i} className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {p}
            </p>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-default)]">
            Comment lire les balises d’un conflit ligne par ligne
          </h2>
          <pre className="p-3.5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-xs overflow-x-auto leading-relaxed">
            {c.markerExample}
          </pre>

          <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2 font-medium w-52">Balise insérée par Git</th>
                  <th className="px-3 py-2 font-medium">Signification concrète</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {c.markerLegend.map((m) => (
                  <tr key={m.marker}>
                    <td className="px-3 py-2 font-mono font-semibold text-[var(--danger-fg)]">
                      {m.marker}
                    </td>
                    <td className="px-3 py-2 text-[var(--text-secondary)] leading-relaxed">
                      {m.meaning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-default)]">
            La méthode en 5 étapes pour résoudre n’importe quel conflit
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-xs text-[var(--text-primary)]">
            {c.steps.map((step, idx) => (
              <li
                key={idx}
                className="px-3.5 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md leading-relaxed"
              >
                {step}
              </li>
            ))}
          </ol>
        </section>

        {/* Guide de Survie */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-default)]">
            Guide de Survie : « Au secours, comment réparer ma bêtise dans Git ? »
          </h2>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2 font-medium">Situation rencontrée</th>
                  <th className="px-3 py-2 font-medium">Commande exacte à taper</th>
                  <th className="px-3 py-2 font-medium">Effet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {c.rescueMatrix.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2.5 text-[var(--text-primary)] leading-relaxed">
                      {row.panic}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--accent-fg)]">
                      {row.fix}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)] leading-relaxed">
                      {row.note}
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

export function LiveGitWorkbench({
  pendingAction,
  onClearPendingAction,
  onProgressUpdated,
}) {
  const [gitState, setGitState] = useState(null);
  const [loading, setLoading] = useState(true);

  // État éditeur fichier du dépôt réel
  const [activeFile, setActiveFile] = useState('src/config.js');
  const [fileContent, setFileContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [savingFile, setSavingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [creatingFile, setCreatingFile] = useState(false);

  // État terminal Git interactif
  const [cmdInput, setCmdInput] = useState('git status');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [executing, setExecuting] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [editorNotice, setEditorNotice] = useState(null);

  const logEndRef = useRef(null);

  const loadRepoFile = useCallback(async (relPath) => {
    try {
      const res = await fetch(`/api/git-lab/file?path=${encodeURIComponent(relPath)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Impossible de lire le fichier');
      setActiveFile(data.path);
      setFileContent(data.content);
      setSavedContent(data.content);
    } catch (err) {
      setEditorNotice({ tone: 'danger', text: err.message });
    }
  }, []);

  const refreshGitState = useCallback(
    async (fileToReload = null) => {
      try {
        const res = await fetch('/api/git-lab/state');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Impossible d'inspecter le dépôt Git");
        setGitState(data);
        const target =
          fileToReload ||
          (data.files.some((f) => f.path === activeFile)
            ? activeFile
            : data.files[0]?.path || 'src/config.js');
        await loadRepoFile(target);
      } catch (err) {
        setEditorNotice({ tone: 'danger', text: err.message });
      } finally {
        setLoading(false);
      }
    },
    [activeFile, loadRepoFile]
  );

  useEffect(() => {
    refreshGitState('src/config.js');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (pendingAction) {
      if (pendingAction.type === 'scenario') {
        const focusMap = {
          'trigger-conflict': 'src/config.js',
          'gitignore-leak': '.env',
        };
        handleScenario(pendingAction.value, focusMap[pendingAction.value] || null);
      } else if (pendingAction.type === 'command') {
        setCmdInput(pendingAction.value);
      }
      onClearPendingAction();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAction]);

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript.length]);

  const executeGitCommand = async (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed || executing) return;
    setExecuting(true);
    setEditorNotice(null);

    try {
      const res = await fetch('/api/git-lab/exec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTranscript((prev) => [
          ...prev,
          { command: trimmed, exitCode: 1, durationMs: 0, output: `Erreur : ${data.error}\n` },
        ]);
      } else {
        setTranscript((prev) => [
          ...prev,
          {
            command: data.command,
            exitCode: data.exitCode,
            durationMs: data.durationMs,
            output: data.output,
          },
        ]);
        setGitState(data.gitState);
        if (data.gitState.files.some((f) => f.path === activeFile)) {
          await loadRepoFile(activeFile);
        } else if (data.gitState.files[0]) {
          await loadRepoFile(data.gitState.files[0].path);
        }
        onProgressUpdated?.();
      }
      setCmdHistory((prev) => [trimmed, ...prev.filter((c) => c !== trimmed)].slice(0, 30));
      setHistoryIdx(-1);
    } catch (err) {
      setTranscript((prev) => [
        ...prev,
        { command: trimmed, exitCode: 1, durationMs: 0, output: `Erreur réseau : ${err.message}\n` },
      ]);
    } finally {
      setExecuting(false);
    }
  };

  const handleScenario = async (scenarioId, focusFile = null) => {
    if (executing) return;
    setExecuting(true);
    setEditorNotice(null);
    try {
      const res = await fetch(`/api/git-lab/scenario/${scenarioId}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Échec du scénario');
      setTranscript((prev) => [
        ...prev,
        {
          command: data.command,
          exitCode: data.exitCode,
          durationMs: data.durationMs,
          output: data.output,
        },
      ]);
      setGitState(data.gitState);
      const nextFile =
        focusFile && data.gitState.files.some((f) => f.path === focusFile)
          ? focusFile
          : data.gitState.files.find((f) => f.gitCategory === 'conflict')?.path ||
            data.gitState.files[0]?.path ||
            activeFile;
      await loadRepoFile(nextFile);
    } catch (err) {
      setEditorNotice({ tone: 'danger', text: err.message });
    } finally {
      setExecuting(false);
    }
  };

  const handleSaveRepoFile = async () => {
    if (!activeFile) return;
    setSavingFile(true);
    setEditorNotice(null);
    try {
      const res = await fetch('/api/git-lab/file', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: activeFile, content: fileContent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Échec de sauvegarde');
      setSavedContent(fileContent);
      setGitState(data.gitState);
      setEditorNotice({
        tone: 'success',
        text: `Fichier ${activeFile} enregistré dans le Dossier de travail. Tapez 'git status' ou 'git add ${activeFile}' ensuite.`,
      });
    } catch (err) {
      setEditorNotice({ tone: 'danger', text: err.message });
    } finally {
      setSavingFile(false);
    }
  };

  const handleCreateFile = async (e) => {
    e.preventDefault();
    const cleaned = newFileName.trim().replace(/^\/+/, '');
    if (!cleaned) return;
    setSavingFile(true);
    try {
      const starter =
        cleaned === '.gitignore'
          ? '.env\n*.log\nnode_modules/\n'
          : `// ${cleaned}\nexport const creeEnDirect = true;\n`;
      const res = await fetch('/api/git-lab/file', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: cleaned, content: starter }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Impossible de créer le fichier');
      setGitState(data.gitState);
      setActiveFile(cleaned);
      setFileContent(starter);
      setSavedContent(starter);
      setNewFileName('');
      setCreatingFile(false);
    } catch (err) {
      setEditorNotice({ tone: 'danger', text: err.message });
    } finally {
      setSavingFile(false);
    }
  };

  const handleCommandKeyDown = (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const next = Math.min(historyIdx + 1, cmdHistory.length - 1);
      setHistoryIdx(next);
      setCmdInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setCmdInput('');
      } else {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setCmdInput(cmdHistory[next]);
      }
    }
  };

  if (loading || !gitState) {
    return (
      <div className="p-8 flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Initialisation du vrai dépôt Git (.sandbox/live-git-lab/student-repo)...</span>
      </div>
    );
  }

  const hasUnsaved = fileContent !== savedContent;
  const bufferHasMarkers = /^(<<<<<<<|=======|>>>>>>>)/m.test(fileContent);
  const lineCount = fileContent ? fileContent.split('\n').length : 1;
  const conflictedFiles = gitState.statusItems.filter((s) => s.category === 'conflict');

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-canvas)]">
      {/* Barre d'état du dépôt + Scénarios pédagogiques en 1 clic */}
      <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            <span className="text-[var(--text-secondary)]">Branche : </span>
            <code
              className={`font-mono font-semibold ${
                gitState.detached ? 'text-[var(--warn-fg)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {gitState.branch}
            </code>
          </span>
          <span className="text-[var(--border-default)]">|</span>
          <span>
            <span className="text-[var(--text-secondary)]">Commit HEAD : </span>
            <code className="font-mono text-[var(--text-primary)]">{gitState.headSha}</code>
          </span>
          {gitState.merging && (
            <>
              <span className="text-[var(--border-default)]">|</span>
              <span className="font-semibold text-[var(--danger-fg)]">FUSION EN PAUSE (Conflit)</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => handleScenario('trigger-conflict', 'src/config.js')}
            disabled={executing}
            className="btn"
            title="Crée deux commits concurrents sur src/config.js et lance git merge"
          >
            <GitMerge className="w-3.5 h-3.5" />
            <span>Scénario : Conflit</span>
          </button>

          <button
            onClick={() => handleScenario('teammate-push')}
            disabled={executing}
            className="btn"
            title="Simule un collègue poussant un commit sur origin/main"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Scénario : Push Collègue</span>
          </button>

          <button
            onClick={() => handleScenario('gitignore-leak', '.env')}
            disabled={executing}
            className="btn"
            title="Commite un fichier .env par erreur pour pratiquer .gitignore + git rm --cached"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Scénario : Piège .env</span>
          </button>

          <button
            onClick={() => handleScenario('detached-head')}
            disabled={executing}
            className="btn"
            title="Place le dépôt en mode HEAD détaché sur un ancien commit"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Scénario : HEAD Détaché</span>
          </button>

          <button
            onClick={() => handleScenario('toggle-hook')}
            disabled={executing}
            className="btn"
            title="Activer ou désactiver .git/hooks/pre-commit dans ce dépôt"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Hook : {gitState.hookInstalled ? 'Actif' : 'Inactif'}</span>
          </button>

          <button
            onClick={() => handleScenario('reset-repo', 'src/config.js')}
            disabled={executing}
            className="btn"
            title="Remettre à neuf origin.git et student-repo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {/* Bandeau d'aide contextuelle : Conflit actif */}
      {(gitState.merging || conflictedFiles.length > 0) && (
        <div className="px-4 py-2 bg-[var(--danger-subtle)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--danger-fg)]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Conflit de fusion détecté :</strong> Ouvrez{' '}
              <code className="font-mono font-semibold">
                {conflictedFiles.map((f) => f.path).join(', ') || activeFile}
              </code>
              , supprimez les lignes <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>,{' '}
              <code>=======</code> et <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>, cliquez sur{' '}
              <strong>Enregistrer</strong>, puis exécutez{' '}
              <code>git add {conflictedFiles[0]?.path || 'src/config.js'}</code> suivi de{' '}
              <code>git commit -m "fix: resolution conflit"</code>.
            </span>
          </div>
          {conflictedFiles[0] && activeFile !== conflictedFiles[0].path && (
            <button onClick={() => loadRepoFile(conflictedFiles[0].path)} className="btn">
              Ouvrir {conflictedFiles[0].path}
            </button>
          )}
        </div>
      )}

      {/* Bandeau d'aide contextuelle : HEAD détaché */}
      {gitState.detached && !gitState.merging && (
        <div className="px-4 py-2 bg-[var(--warn-subtle)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--warn-fg)]">
          <span>
            <strong>Mode HEAD détaché :</strong> Vous inspectez un commit passé hors de toute
            branche. Exécutez <code>git switch main</code> pour revenir au présent, ou{' '}
            <code>git switch -c nouvelle-branche</code> pour créer une branche ici.
          </span>
          <button onClick={() => executeGitCommand('git switch main')} className="btn">
            Exécuter git switch main
          </button>
        </div>
      )}

      {/* Atelier 3 colonnes */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 min-h-[540px]">
        {/* Colonne 1 : Fichiers du Dossier de Travail + Zone de préparation */}
        <div className="xl:col-span-3 border-b xl:border-b-0 xl:border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col">
          <div className="px-3 py-2 border-b border-[var(--border-default)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              1. Dossier de travail (student-repo/)
            </span>
            <button
              onClick={() => setCreatingFile((v) => !v)}
              className="btn"
              title="Créer un nouveau fichier (ex: .gitignore ou src/panier.js)"
            >
              <Plus className="w-3 h-3" />
              <span>Nouveau</span>
            </button>
          </div>

          {creatingFile && (
            <form
              onSubmit={handleCreateFile}
              className="p-2 border-b border-[var(--border-default)] flex items-center gap-1.5 bg-[var(--bg-canvas)]"
            >
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder=".gitignore ou src/test.js"
                className="flex-1 min-w-0 px-2 py-1 text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-default)] rounded focus:outline-none"
              />
              <button type="submit" className="btn btn-primary">
                Créer
              </button>
            </form>
          )}

          <ul className="py-1 border-b border-[var(--border-default)]">
            {gitState.files.map((file) => {
              const selected = file.path === activeFile;
              return (
                <li key={file.path}>
                  <button
                    onClick={() => loadRepoFile(file.path)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-left text-xs cursor-pointer ${
                      selected
                        ? 'bg-[var(--bg-active)] font-medium text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <FileText className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
                      <span className="font-mono truncate">{file.path}</span>
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold shrink-0 ${
                        file.gitCategory === 'conflict'
                          ? 'text-[var(--danger-fg)]'
                          : file.gitCategory === 'staged'
                          ? 'text-[var(--success-fg)]'
                          : file.gitCategory === 'clean'
                          ? 'text-[var(--text-muted)]'
                          : 'text-[var(--warn-fg)]'
                      }`}
                    >
                      {file.gitXY.trim() || ''}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Zone de préparation / Statut Git */}
          <div className="px-3 py-2 border-b border-[var(--border-muted)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              2. Zone de préparation (git status)
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {gitState.statusItems.length === 0
                ? 'propre'
                : `${gitState.statusItems.length} fichier(s)`}
            </span>
          </div>

          <div className="p-3 space-y-2 text-xs flex-1 overflow-y-auto">
            {gitState.statusItems.length === 0 ? (
              <p className="text-[var(--text-muted)] leading-relaxed">
                Aucune modification en attente. Modifiez un fichier au centre ou lancez un scénario
                en haut à droite.
              </p>
            ) : (
              gitState.statusItems.map((item) => (
                <div
                  key={`${item.xy}-${item.path}`}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded"
                >
                  <div className="min-w-0">
                    <span
                      className={`font-mono font-semibold mr-2 ${
                        item.category === 'conflict'
                          ? 'text-[var(--danger-fg)]'
                          : item.category === 'staged'
                          ? 'text-[var(--success-fg)]'
                          : 'text-[var(--warn-fg)]'
                      }`}
                    >
                      {item.xy}
                    </span>
                    <span className="font-mono truncate">{item.path}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.category !== 'staged' && (
                      <button
                        onClick={() => executeGitCommand(`git add ${item.path}`)}
                        disabled={executing}
                        className="btn"
                        title={`Exécuter : git add ${item.path}`}
                      >
                        git add
                      </button>
                    )}
                    {item.category === 'staged' && (
                      <button
                        onClick={() => executeGitCommand(`git restore --staged ${item.path}`)}
                        disabled={executing}
                        className="btn"
                        title={`Exécuter : git restore --staged ${item.path}`}
                      >
                        retirer
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Colonne 2 : Éditeur en direct du dépôt */}
        <div className="xl:col-span-4 border-b xl:border-b-0 xl:border-r border-[var(--border-default)] flex flex-col min-w-0">
          <div className="px-3 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <code className="font-mono text-xs text-[var(--text-primary)] truncate">
                student-repo/{activeFile}
              </code>
              {bufferHasMarkers && (
                <span className="text-[11px] font-medium text-[var(--danger-fg)]">
                  (Balises de conflit présentes)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {hasUnsaved && <span className="text-xs text-[var(--warn-fg)]">Non enregistré</span>}
              <button
                onClick={handleSaveRepoFile}
                disabled={savingFile || !hasUnsaved}
                className="btn btn-primary"
              >
                {savingFile ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Enregistrer</span>
              </button>
            </div>
          </div>

          {editorNotice && (
            <div
              className={`px-3 py-1.5 text-xs border-b border-[var(--border-default)] ${
                editorNotice.tone === 'danger'
                  ? 'bg-[var(--danger-subtle)] text-[var(--danger-fg)]'
                  : 'bg-[var(--success-subtle)] text-[var(--success-fg)]'
              }`}
            >
              {editorNotice.text}
            </div>
          )}

          <div className="flex-1 flex min-h-[360px] overflow-auto bg-[var(--bg-canvas)]">
            <div
              aria-hidden="true"
              className="select-none py-3 px-2.5 text-right font-mono text-xs leading-5 text-[var(--text-muted)] bg-[var(--bg-surface)] border-r border-[var(--border-muted)]"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx + 1}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 's') {
                  e.preventDefault();
                  if (hasUnsaved) handleSaveRepoFile();
                }
              }}
              spellCheck={false}
              className="code-editor flex-1 w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] p-3 text-xs leading-5 focus:outline-none resize-none"
            />
          </div>
        </div>

        {/* Colonne 3 : Terminal Git interactif + Graphe des Commits */}
        <div className="xl:col-span-5 flex flex-col min-w-0 bg-[var(--bg-canvas)]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeGitCommand(cmdInput);
            }}
            className="p-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center gap-2"
          >
            <span className="font-mono text-xs text-[var(--text-muted)] select-none pl-1">$</span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              onKeyDown={handleCommandKeyDown}
              placeholder="git status"
              spellCheck={false}
              className="flex-1 min-w-0 px-2.5 py-1.5 font-mono text-xs bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--accent-fg)]"
            />
            <button
              type="submit"
              disabled={executing || !cmdInput.trim()}
              className="btn btn-primary"
            >
              {executing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3 h-3" />
              )}
              <span>Exécuter</span>
            </button>
          </form>

          {/* Raccourcis de commandes Git */}
          <div className="px-3 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap gap-1.5">
            {QUICK_GIT_COMMANDS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setCmdInput(q);
                  executeGitCommand(q);
                }}
                disabled={executing}
                className="px-2 py-0.5 text-[11px] font-mono bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] rounded cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Sortie terminal */}
          <div className="flex-1 bg-[var(--log-bg)] text-[var(--log-fg)] p-3 font-mono text-xs leading-relaxed overflow-y-auto min-h-[210px] max-h-[300px] border-b border-[var(--border-default)]">
            {transcript.length === 0 ? (
              <div className="text-[var(--text-muted)] font-sans leading-relaxed">
                Tapez n’importe quelle commande <code>git</code> ci-dessus ou cliquez sur un bouton
                rapide pour l’exécuter en direct sur le vrai dépôt{' '}
                <code>.sandbox/live-git-lab/student-repo</code>.
              </div>
            ) : (
              <div className="space-y-3">
                {transcript.map((item, i) => (
                  <div key={i} className="whitespace-pre-wrap break-words">
                    <div className="flex items-center justify-between gap-2 text-[var(--text-secondary)]">
                      <span>$ {item.command}</span>
                      <span
                        className={
                          item.exitCode === 0
                            ? 'text-[var(--success-fg)]'
                            : 'text-[var(--danger-fg)]'
                        }
                      >
                        code {item.exitCode} ({item.durationMs}ms)
                      </span>
                    </div>
                    <div className="mt-0.5 text-[var(--log-fg)]">{item.output}</div>
                  </div>
                ))}
                <div ref={logEndRef} />
              </div>
            )}
          </div>

          {/* Graphe des commits en temps réel */}
          <div className="px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              3 & 4. Historique Local & Distant (git log --graph --oneline --all)
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--success-fg)]">
              <Check className="w-3 h-3" />
              <span>Relié à origin.git</span>
            </span>
          </div>
          <pre className="p-3 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-xs leading-5 overflow-auto min-h-[140px] max-h-[190px] m-0">
            {gitState.commitGraph || '(aucun commit)'}
          </pre>
        </div>
      </div>
    </div>
  );
}
