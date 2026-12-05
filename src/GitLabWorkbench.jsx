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
} from 'lucide-react';

const QUICK_GIT_COMMANDS = [
  'git status',
  'git diff',
  'git add .',
  'git commit -m "feat: update config"',
  'git switch -c feature/timeout',
  'git switch main',
  'git branch -a',
  'git log --oneline --graph --decorate --all',
  'git fetch origin',
  'git pull origin main',
  'git push -u origin main',
  'git merge --abort',
];

export function GitReferenceView({ day, onRunCommandInLab, onOpenConflictTab }) {
  return (
    <div className="p-5 space-y-7 overflow-y-auto text-sm leading-relaxed">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            1. What Is Git & Why Version Control Exists
          </h2>
          <button onClick={() => onRunCommandInLab('git status')} className="btn btn-primary">
            <Play className="w-3 h-3" />
            <span>Open Live Git Repo Lab</span>
          </button>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          {day.whyItMatters}
        </p>
        <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
          Unlike cloud file drives that overwrite a single file in place, Git records{' '}
          <strong className="font-semibold text-[var(--text-primary)]">atomic project snapshots</strong>{' '}
          (commits) identified by cryptographic SHA hashes. Every developer clone holds the entire
          repository history locally, enabling instant offline branching, line-by-line blame/diffs,
          and safe experimentation before pushing to shared CI/CD branches.
        </p>
      </section>

      {/* The 4 Git Areas */}
      {day.gitAreas && (
        <section>
          <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
            2. The Four Git Areas (Data Flow Model)
          </h2>
          <div className="mb-3 px-3 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded font-mono text-[11px] text-[var(--text-primary)] overflow-x-auto whitespace-pre">
{`Working Directory  ──(git add)──▶  Staging Index  ──(git commit)──▶  Local Repo (.git)  ──(git push)──▶  Remote (origin)
                   ◀─(restore)───                 ◀─(reset/amend)──                     ◀─(fetch/pull)──`}
          </div>
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2 font-medium">Area</th>
                  <th className="px-3 py-2 font-medium">Where It Lives</th>
                  <th className="px-3 py-2 font-medium">Purpose</th>
                  <th className="px-3 py-2 font-medium">Primary Commands</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)]">
                {day.gitAreas.map((item) => (
                  <tr key={item.area}>
                    <td className="px-3 py-2 font-semibold whitespace-nowrap">{item.area}</td>
                    <td className="px-3 py-2 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {item.location}
                    </td>
                    <td className="px-3 py-2 text-[var(--text-secondary)]">{item.role}</td>
                    <td className="px-3 py-2 font-mono text-[11px]">{item.commands}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Categorized Git Command Reference */}
      {day.gitCommandGroups && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-3 border-b border-[var(--border-muted)]">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              3. Essential Git Commands Reference
            </h2>
            <button onClick={onOpenConflictTab} className="btn">
              <span>Next: Merge Conflicts Guide</span>
            </button>
          </div>
          <div className="space-y-4">
            {day.gitCommandGroups.map((group) => (
              <div key={group.category}>
                <h3 className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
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
                          <td className="px-3 py-2 text-[var(--text-secondary)]">
                            {c.description}
                          </td>
                          <td className="px-3 py-2 text-right whitespace-nowrap w-24">
                            <button
                              onClick={() => onRunCommandInLab(c.example)}
                              className="btn"
                              title={`Load '${c.example}' in Live Git Repo Lab`}
                            >
                              Try Live
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function GitConflictsGuideView({ conflictGuide, onLaunchConflictLab }) {
  if (!conflictGuide) return null;

  return (
    <div className="p-5 space-y-6 overflow-y-auto text-sm leading-relaxed">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Why Merge Conflicts Happen
          </h2>
          <button onClick={onLaunchConflictLab} className="btn btn-primary">
            <GitMerge className="w-3.5 h-3.5" />
            <span>Practice Real Conflict in Live Repo</span>
          </button>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          {conflictGuide.summary}
        </p>
      </section>

      <section>
        <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
          Anatomy of Conflict Markers in a File
        </h2>
        <pre className="p-3.5 bg-[var(--log-bg)] text-[var(--log-fg)] border border-[var(--border-default)] rounded-md font-mono text-xs overflow-x-auto leading-relaxed">
          {conflictGuide.markerExample}
        </pre>

        <div className="mt-3 border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2 font-medium w-48">Marker Line</th>
                <th className="px-3 py-2 font-medium">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-muted)]">
              {conflictGuide.markerLegend.map((m) => (
                <tr key={m.marker}>
                  <td className="px-3 py-2 font-mono font-semibold text-[var(--danger-fg)]">
                    {m.marker}
                  </td>
                  <td className="px-3 py-2 text-[var(--text-secondary)]">{m.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
          Standard 5-Step Conflict Resolution Protocol
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-xs text-[var(--text-primary)]">
          {conflictGuide.resolutionSteps.map((step, idx) => (
            <li
              key={idx}
              className="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md leading-relaxed"
            >
              {step}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export function LiveGitWorkbench({ pendingCommand, onClearPendingCommand, onProgressUpdated }) {
  const [gitState, setGitState] = useState(null);
  const [loading, setLoading] = useState(true);

  // Working tree file editor state
  const [activeFile, setActiveFile] = useState('src/config.js');
  const [fileContent, setFileContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [savingFile, setSavingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [creatingFile, setCreatingFile] = useState(false);

  // Git CLI state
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
      if (!res.ok) throw new Error(data.error || 'Unable to read file');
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
        if (!res.ok) throw new Error(data.error || 'Failed to load live Git state');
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
    if (pendingCommand) {
      if (pendingCommand === '__SCENARIO_CONFLICT__') {
        handleScenario('trigger-conflict', 'src/config.js');
      } else {
        setCmdInput(pendingCommand);
      }
      onClearPendingCommand();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCommand]);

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
          { command: trimmed, exitCode: 1, durationMs: 0, output: `Error: ${data.error}\n` },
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
        // Reload active editor file in case checkout/switch/merge/restore modified it on disk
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
        { command: trimmed, exitCode: 1, durationMs: 0, output: `Network error: ${err.message}\n` },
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
      if (!res.ok) throw new Error(data.error || 'Scenario failed');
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
        focusFile ||
        (data.gitState.files.find((f) => f.gitCategory === 'conflict')?.path ?? activeFile);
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
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      setSavedContent(fileContent);
      setGitState(data.gitState);
      setEditorNotice({
        tone: 'success',
        text: `Saved ${activeFile} to Working Directory. Run 'git status' or 'git add ${activeFile}' next.`,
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
      const starter = `// ${cleaned}\nexport const createdInLiveLab = true;\n`;
      const res = await fetch('/api/git-lab/file', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: cleaned, content: starter }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create file');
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
        <span>Initializing real Git repository (.sandbox/live-git-lab/student-repo)...</span>
      </div>
    );
  }

  const hasUnsaved = fileContent !== savedContent;
  const bufferHasMarkers = /^(<<<<<<<|=======|>>>>>>>)/m.test(fileContent);
  const lineCount = fileContent ? fileContent.split('\n').length : 1;
  const conflictedFiles = gitState.statusItems.filter((s) => s.category === 'conflict');

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-canvas)]">
      {/* Top Repo Status & Guided Scenarios Bar */}
      <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            <span className="text-[var(--text-secondary)]">Branch: </span>
            <code className="font-mono font-semibold text-[var(--text-primary)]">
              {gitState.branch}
            </code>
          </span>
          <span className="text-[var(--border-default)]">|</span>
          <span>
            <span className="text-[var(--text-secondary)]">HEAD: </span>
            <code className="font-mono text-[var(--text-primary)]">{gitState.headSha}</code>
          </span>
          {gitState.merging && (
            <>
              <span className="text-[var(--border-default)]">|</span>
              <span className="font-semibold text-[var(--danger-fg)]">MERGING (Conflict Active)</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleScenario('trigger-conflict', 'src/config.js')}
            disabled={executing}
            className="btn"
            title="Creates feature/regional-tax and a competing commit on main, then runs git merge"
          >
            <GitMerge className="w-3.5 h-3.5" />
            <span>Trigger Merge Conflict</span>
          </button>

          <button
            onClick={() => handleScenario('teammate-push')}
            disabled={executing}
            className="btn"
            title="Pushes a new commit from teammate-repo to origin/main so you can test git fetch & pull"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Simulate Teammate Push</span>
          </button>

          <button
            onClick={() => handleScenario('toggle-hook')}
            disabled={executing}
            className="btn"
            title="Install or remove .git/hooks/pre-commit in student-repo"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Pre-Commit Hook: {gitState.hookInstalled ? 'On' : 'Off'}</span>
          </button>

          <button
            onClick={() => handleScenario('reset-repo', 'src/config.js')}
            disabled={executing}
            className="btn"
            title="Re-initialize clean origin.git remote and student-repo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Repo</span>
          </button>
        </div>
      </div>

      {/* Active Merge Conflict Banner */}
      {(gitState.merging || conflictedFiles.length > 0) && (
        <div className="px-4 py-2 bg-[var(--danger-subtle)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--danger-fg)]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Merge conflict in progress:</strong> Edit{' '}
              <code className="font-mono font-semibold">
                {conflictedFiles.map((f) => f.path).join(', ') || activeFile}
              </code>{' '}
              to remove <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, and{' '}
              <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>, click <strong>Save</strong>, then run{' '}
              <code>git add {conflictedFiles[0]?.path || 'src/config.js'}</code> and{' '}
              <code>git commit -m "fix: resolve conflict"</code>.
            </span>
          </div>
          {conflictedFiles[0] && activeFile !== conflictedFiles[0].path && (
            <button
              onClick={() => loadRepoFile(conflictedFiles[0].path)}
              className="btn"
            >
              Open {conflictedFiles[0].path}
            </button>
          )}
        </div>
      )}

      {/* 3-Column Live Repo Split */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 min-h-[540px]">
        {/* Col 1: Working Tree Files + Staging Status */}
        <div className="xl:col-span-3 border-b xl:border-b-0 xl:border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col">
          <div className="px-3 py-2 border-b border-[var(--border-default)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Working Tree (student-repo/)
            </span>
            <button
              onClick={() => setCreatingFile((v) => !v)}
              className="btn"
              title="Create a new file in student-repo"
            >
              <Plus className="w-3 h-3" />
              <span>New</span>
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
                placeholder="src/health.js"
                className="flex-1 min-w-0 px-2 py-1 text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-default)] rounded focus:outline-none"
              />
              <button type="submit" className="btn btn-primary">
                Create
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

          {/* Live git status --short Inspector */}
          <div className="px-3 py-2 border-b border-[var(--border-muted)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Git Index & Status
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {gitState.statusItems.length === 0 ? 'clean' : `${gitState.statusItems.length} changed`}
            </span>
          </div>

          <div className="p-3 space-y-2 text-xs flex-1 overflow-y-auto">
            {gitState.statusItems.length === 0 ? (
              <p className="text-[var(--text-muted)]">
                Working tree clean — edit a file or trigger a scenario to create changes.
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
                        title={`Run: git add ${item.path}`}
                      >
                        git add
                      </button>
                    )}
                    {item.category === 'staged' && (
                      <button
                        onClick={() => executeGitCommand(`git restore --staged ${item.path}`)}
                        disabled={executing}
                        className="btn"
                        title={`Run: git restore --staged ${item.path}`}
                      >
                        unstage
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Col 2: Live Repo Code Editor */}
        <div className="xl:col-span-4 border-b xl:border-b-0 xl:border-r border-[var(--border-default)] flex flex-col min-w-0">
          <div className="px-3 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <code className="font-mono text-xs text-[var(--text-primary)] truncate">
                student-repo/{activeFile}
              </code>
              {bufferHasMarkers && (
                <span className="text-[11px] font-medium text-[var(--danger-fg)]">
                  (Conflict markers present)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {hasUnsaved && <span className="text-xs text-[var(--warn-fg)]">Unsaved</span>}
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
                <span>Save</span>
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

        {/* Col 3: Interactive Git CLI + Live Commit Graph */}
        <div className="xl:col-span-5 flex flex-col min-w-0 bg-[var(--bg-canvas)]">
          {/* Interactive git command prompt */}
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
            <button type="submit" disabled={executing || !cmdInput.trim()} className="btn btn-primary">
              {executing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3 h-3" />}
              <span>Execute</span>
            </button>
          </form>

          {/* Quick Command Shortcut Strip */}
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

          {/* Interactive Git Transcript */}
          <div className="flex-1 bg-[var(--log-bg)] text-[var(--log-fg)] p-3 font-mono text-xs leading-relaxed overflow-y-auto min-h-[210px] max-h-[300px] border-b border-[var(--border-default)]">
            {transcript.length === 0 ? (
              <div className="text-[var(--text-muted)] font-sans">
                Type any <code>git</code> command above or click a quick command button to execute against{' '}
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
                          item.exitCode === 0 ? 'text-[var(--success-fg)]' : 'text-[var(--danger-fg)]'
                        }
                      >
                        exit {item.exitCode} ({item.durationMs}ms)
                      </span>
                    </div>
                    <div className="mt-0.5 text-[var(--log-fg)]">{item.output}</div>
                  </div>
                ))}
                <div ref={logEndRef} />
              </div>
            )}
          </div>

          {/* Live Commit Graph (Always Synced) */}
          <div className="px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Live Commit Graph (git log --graph --oneline --all)
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--success-fg)]">
              <Check className="w-3 h-3" />
              <span>origin.git linked</span>
            </span>
          </div>
          <pre className="p-3 bg-[var(--log-bg)] text-[var(--log-fg)] font-mono text-xs leading-5 overflow-auto min-h-[140px] max-h-[190px] m-0">
            {gitState.commitGraph || '(no commits yet)'}
          </pre>
        </div>
      </div>
    </div>
  );
}
