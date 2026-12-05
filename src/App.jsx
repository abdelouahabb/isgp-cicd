import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Play,
  RotateCcw,
  Save,
  FileText,
  Check,
  X,
  Loader2,
  Sun,
  Moon,
  AlertCircle,
} from 'lucide-react';
import {
  GitReferenceView,
  GitConflictsGuideView,
  LiveGitWorkbench,
} from './GitLabWorkbench.jsx';

export default function App() {
  const [theme, setTheme] = useState(() => {
    const attr = document.documentElement.getAttribute('data-theme');
    return attr === 'dark' ? 'dark' : 'light';
  });

  const [curriculum, setCurriculum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [selectedDayId, setSelectedDayId] = useState('day-01');
  // 'guide' | 'conflicts' | 'live-git' | 'editor'
  const [activeTab, setActiveTab] = useState('guide');
  const [pendingGitCommand, setPendingGitCommand] = useState(null);

  // Day folder editor state
  const [selectedFilePath, setSelectedFilePath] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [fileLoading, setFileLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);

  // Day script runner state
  const [runningActionId, setRunningActionId] = useState(null);
  const [runState, setRunState] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const terminalEndRef = useRef(null);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('cicd-theme', next);
    } catch {
      // ignore storage restrictions
    }
  };

  const fetchCurriculum = useCallback(async () => {
    try {
      const res = await fetch('/api/curriculum');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCurriculum(data);
      setLoadError(null);
      return data;
    } catch (err) {
      setLoadError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDayFile = useCallback(async (dayId, relPath) => {
    setFileLoading(true);
    setStatusNotice(null);
    try {
      const res = await fetch(`/api/days/${dayId}/file?path=${encodeURIComponent(relPath)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setSelectedFilePath(data.path);
      setFileContent(data.content);
      setSavedContent(data.content);
    } catch (err) {
      setStatusNotice({ tone: 'danger', text: err.message });
    } finally {
      setFileLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurriculum().then((data) => {
      if (data?.days?.length) {
        const firstDay = data.days[0];
        loadDayFile(firstDay.id, firstDay.defaultFile);
      }
    });
  }, [fetchCurriculum, loadDayFile]);

  useEffect(() => {
    if (!runningActionId) return undefined;
    const t0 = Date.now();
    setElapsedMs(0);
    const id = setInterval(() => {
      setElapsedMs(Date.now() - t0);
    }, 100);
    return () => clearInterval(id);
  }, [runningActionId]);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [runState?.logs?.length, runState?.finished]);

  const currentDay = curriculum?.days?.find((d) => d.id === selectedDayId) || curriculum?.days?.[0];
  const hasUnsavedChanges = fileContent !== savedContent;
  const isDay1 = currentDay?.id === 'day-01';
  const isFullWidthLiveGit = isDay1 && activeTab === 'live-git';

  const handleSelectDay = (day) => {
    setSelectedDayId(day.id);
    setStatusNotice(null);
    if (day.id !== 'day-01' && (activeTab === 'conflicts' || activeTab === 'live-git')) {
      setActiveTab('guide');
    }
    loadDayFile(day.id, day.defaultFile);
  };

  const handleSelectFile = (relPath) => {
    if (!currentDay) return;
    setActiveTab('editor');
    loadDayFile(currentDay.id, relPath);
  };

  const handleSaveFile = async () => {
    if (!currentDay || !selectedFilePath) return;
    setSaving(true);
    setStatusNotice(null);
    try {
      const res = await fetch(`/api/days/${currentDay.id}/file`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: selectedFilePath, content: fileContent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save file');
      setSavedContent(fileContent);
      setStatusNotice({
        tone: 'success',
        text: `Saved ${currentDay.folder}/${selectedFilePath}`,
      });
      await fetchCurriculum();
    } catch (err) {
      setStatusNotice({ tone: 'danger', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDay = async () => {
    if (!currentDay) return;
    setResetting(true);
    setStatusNotice(null);
    try {
      const res = await fetch(`/api/days/${currentDay.id}/reset`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      await fetchCurriculum();
      await loadDayFile(currentDay.id, selectedFilePath || currentDay.defaultFile);
      setStatusNotice({
        tone: 'neutral',
        text: `Restored baseline files in ${currentDay.folder}/`,
      });
    } catch (err) {
      setStatusNotice({ tone: 'danger', text: err.message });
    } finally {
      setResetting(false);
    }
  };

  const handleRunAction = async (action) => {
    if (!currentDay || runningActionId) return;

    if (hasUnsavedChanges && selectedFilePath) {
      await handleSaveFile();
    }

    setRunningActionId(action.id);
    setRunState({
      dayId: currentDay.id,
      actionId: action.id,
      label: action.label,
      command: action.commandDisplay,
      logs: [],
      finished: false,
      exitCode: null,
      passed: null,
      durationMs: null,
    });

    try {
      const response = await fetch(`/api/days/${currentDay.id}/run/${action.id}`, {
        method: 'POST',
      });

      if (!response.ok || !response.body) {
        throw new Error(`Runner failed with HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          if (!rawLine.trim()) continue;
          const evt = JSON.parse(rawLine);
          if (evt.type === 'chunk') {
            setRunState((prev) => ({
              ...prev,
              logs: [...(prev?.logs || []), { stream: evt.stream, text: evt.text }],
            }));
          } else if (evt.type === 'exit') {
            setRunState((prev) => ({
              ...prev,
              finished: true,
              exitCode: evt.exitCode,
              passed: evt.passed,
              durationMs: evt.durationMs,
            }));
          }
        }
      }

      await fetchCurriculum();
    } catch (err) {
      setRunState((prev) => ({
        ...prev,
        finished: true,
        exitCode: 1,
        passed: false,
        durationMs: elapsedMs,
        logs: [...(prev?.logs || []), { stream: 'stderr', text: `\nError: ${err.message}\n` }],
      }));
    } finally {
      setRunningActionId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading workspace...</span>
      </div>
    );
  }

  if (loadError || !curriculum || !currentDay) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[var(--border-default)] rounded-md p-5 bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--danger-fg)] mb-2">
            <AlertCircle className="w-4 h-4" />
            <span>Backend API unreachable</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mb-4">
            {loadError || 'Curriculum metadata could not be loaded.'}
          </p>
          <button onClick={fetchCurriculum} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const completedCount = curriculum.days.filter((d) => d.progress?.completed).length;
  const activeProdVersion = curriculum.telemetry?.day5Deployments?.activeVersion || 'v1.0.0';
  const lineCount = fileContent ? fileContent.split('\n').length : 1;

  const renderSubTabs = () => (
    <div className="flex flex-wrap items-center gap-5 mt-3">
      <button
        onClick={() => setActiveTab('guide')}
        className={`pb-2 text-xs border-b-2 cursor-pointer ${
          activeTab === 'guide'
            ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
            : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        {isDay1 ? 'Git Architecture & Commands' : 'Lesson & Instructions'}
      </button>

      {isDay1 && (
        <>
          <button
            onClick={() => setActiveTab('conflicts')}
            className={`pb-2 text-xs border-b-2 cursor-pointer ${
              activeTab === 'conflicts'
                ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Merge Conflicts Guide
          </button>

          <button
            onClick={() => setActiveTab('live-git')}
            className={`pb-2 text-xs border-b-2 cursor-pointer ${
              activeTab === 'live-git'
                ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Live Git Repo Lab (Interactive)
          </button>
        </>
      )}

      <button
        onClick={() => setActiveTab('editor')}
        className={`pb-2 text-xs border-b-2 flex items-center gap-1.5 cursor-pointer ${
          activeTab === 'editor'
            ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
            : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <span>{isDay1 ? 'Day 1 Folder Files' : 'Code Editor'}</span>
        {selectedFilePath && (
          <code className="font-mono text-[11px] text-[var(--text-muted)]">
            ({selectedFilePath})
          </code>
        )}
        {hasUnsavedChanges && (
          <span className="text-[var(--warn-fg)] font-semibold" title="Unsaved changes">
            *
          </span>
        )}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Application Bar */}
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="h-12 px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-sm font-semibold tracking-tight truncate">
              CI/CD Engineering Bootcamp
            </span>
            <span className="text-[var(--border-default)] hidden sm:inline">/</span>
            <span className="text-xs text-[var(--text-secondary)] hidden sm:inline truncate">
              5-Day DevOps Lab Workbench
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-xs">
            <div className="hidden md:flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span>Active Release:</span>
              <code className="font-mono font-semibold text-[var(--text-primary)]">
                {activeProdVersion}
              </code>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span>Completed:</span>
              <span className="font-medium text-[var(--text-primary)]">{completedCount}/5</span>
            </div>

            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'Night' : 'Day'} mode`}
              className="btn"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Night Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Day Mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Flat Day Navigation Tabs */}
        <nav
          aria-label="Bootcamp Days"
          className="px-4 border-t border-[var(--border-muted)] bg-[var(--bg-canvas)] overflow-x-auto"
        >
          <div className="flex items-center gap-1 min-w-max">
            {curriculum.days.map((day) => {
              const isSelected = day.id === currentDay.id;
              const isRunningThisDay = runningActionId && runState?.dayId === day.id;
              const isCompleted = day.progress?.completed;
              const lastFailed = day.progress?.lastStatus === 'failed';

              return (
                <button
                  key={day.id}
                  onClick={() => handleSelectDay(day)}
                  className={`flex items-center gap-2 px-3 py-2.5 text-xs border-b-2 transition cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)]'
                  }`}
                >
                  <span>
                    Day {day.dayNumber}: {day.phase}
                  </span>
                  {isRunningThisDay ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-fg)]" />
                  ) : isCompleted ? (
                    <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                  ) : lastFailed ? (
                    <X className="w-3.5 h-3.5 text-[var(--danger-fg)]" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Full-Width Interactive Live Git Workbench when Day 1 -> Live Git Repo Lab is selected */}
      {isFullWidthLiveGit ? (
        <div className="flex-1 flex flex-col">
          <div className="px-5 pt-4 border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
            <div className="text-xs text-[var(--text-secondary)] mb-0.5">
              Day 1 of 5 · <code className="font-mono">.sandbox/live-git-lab/student-repo</code>
            </div>
            <h1 className="text-base font-semibold text-[var(--text-primary)]">
              {currentDay.title}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{currentDay.subtitle}</p>
            {renderSubTabs()}
          </div>

          <LiveGitWorkbench
            pendingCommand={pendingGitCommand}
            onClearPendingCommand={() => setPendingGitCommand(null)}
            onProgressUpdated={fetchCurriculum}
          />
        </div>
      ) : (
        /* Standard 3-Pane Split Layout */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
          {/* Pane 1: File Explorer */}
          <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col">
            <div className="px-3 py-2.5 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">Files</span>
              <button
                onClick={handleResetDay}
                disabled={resetting || Boolean(runningActionId)}
                title="Restore starter files for this day"
                className="btn"
              >
                <RotateCcw className={`w-3 h-3 ${resetting ? 'animate-spin' : ''}`} />
                <span>Reset</span>
              </button>
            </div>

            <div className="px-3 py-1.5 border-b border-[var(--border-muted)] font-mono text-[11px] text-[var(--text-secondary)] truncate">
              {currentDay.folder}/
            </div>

            <ul className="py-1 flex-1 overflow-y-auto">
              {currentDay.files.map((file) => {
                const active = selectedFilePath === file.path && activeTab === 'editor';
                return (
                  <li key={file.path}>
                    <button
                      onClick={() => handleSelectFile(file.path)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-left text-xs cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-active)] font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <FileText className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
                        <span className="font-mono truncate">{file.path}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                        {file.modified && (
                          <span
                            className="font-semibold text-[var(--warn-fg)]"
                            title="Modified from starter baseline"
                          >
                            M
                          </span>
                        )}
                        <span className="text-[var(--text-muted)]">{file.sizeBytes}B</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Pane 2: Documentation / Git Guides / Day Folder Code Editor */}
          <main className="lg:col-span-5 xl:col-span-6 border-b lg:border-b-0 lg:border-r border-[var(--border-default)] flex flex-col min-w-0 bg-[var(--bg-canvas)]">
            <div className="px-5 pt-4 border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
              <div className="text-xs text-[var(--text-secondary)] mb-0.5">
                Day {currentDay.dayNumber} of 5 · <code className="font-mono">{currentDay.folder}</code>
              </div>
              <h1 className="text-base font-semibold text-[var(--text-primary)]">
                {currentDay.title}
              </h1>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{currentDay.subtitle}</p>
              {renderSubTabs()}
            </div>

            {isDay1 && activeTab === 'guide' ? (
              <GitReferenceView
                day={currentDay}
                onRunCommandInLab={(cmd) => {
                  setPendingGitCommand(cmd);
                  setActiveTab('live-git');
                }}
                onOpenConflictTab={() => setActiveTab('conflicts')}
              />
            ) : isDay1 && activeTab === 'conflicts' ? (
              <GitConflictsGuideView
                conflictGuide={currentDay.conflictGuide}
                onLaunchConflictLab={() => {
                  setPendingGitCommand('__SCENARIO_CONFLICT__');
                  setActiveTab('live-git');
                }}
              />
            ) : activeTab === 'guide' ? (
              <div className="p-5 space-y-6 overflow-y-auto text-sm leading-relaxed">
                <section>
                  <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2 border-b border-[var(--border-muted)]">
                    Overview
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {currentDay.whyItMatters}
                  </p>
                </section>

                <section>
                  <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
                    Key Engineering Concepts
                  </h2>
                  <dl className="divide-y divide-[var(--border-muted)] border border-[var(--border-default)] rounded-md">
                    {currentDay.keyConcepts.map((c) => (
                      <div key={c.term} className="px-3.5 py-2.5">
                        <dt className="text-xs font-semibold text-[var(--text-primary)]">{c.term}</dt>
                        <dd className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                          {c.explanation}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section>
                  <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
                    Lab Procedure
                  </h2>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-[var(--text-primary)]">
                    {currentDay.exercises.map((step, i) => (
                      <li
                        key={i}
                        className="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md leading-relaxed"
                      >
                        {step}
                      </li>
                    ))}
                  </ol>
                </section>

                {currentDay.id === 'day-03' && curriculum.telemetry?.day3Manifest && (
                  <section>
                    <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
                      Latest Artifact Provenance (.artifacts/day-03/build-manifest.json)
                    </h2>
                    <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
                      <table className="w-full text-left border-collapse">
                        <tbody className="divide-y divide-[var(--border-muted)] font-mono">
                          <tr>
                            <th className="px-3 py-2 bg-[var(--bg-surface)] font-sans font-medium text-[var(--text-secondary)] w-28">
                              Archive
                            </th>
                            <td className="px-3 py-2">{curriculum.telemetry.day3Manifest.artifact}</td>
                          </tr>
                          <tr>
                            <th className="px-3 py-2 bg-[var(--bg-surface)] font-sans font-medium text-[var(--text-secondary)]">
                              Version
                            </th>
                            <td className="px-3 py-2">{curriculum.telemetry.day3Manifest.version}</td>
                          </tr>
                          <tr>
                            <th className="px-3 py-2 bg-[var(--bg-surface)] font-sans font-medium text-[var(--text-secondary)]">
                              Size
                            </th>
                            <td className="px-3 py-2">
                              {curriculum.telemetry.day3Manifest.sizeBytes} bytes
                            </td>
                          </tr>
                          <tr>
                            <th className="px-3 py-2 bg-[var(--bg-surface)] font-sans font-medium text-[var(--text-secondary)]">
                              SHA-256
                            </th>
                            <td className="px-3 py-2 break-all">
                              {curriculum.telemetry.day3Manifest.sha256}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {currentDay.id === 'day-04' && curriculum.telemetry?.day4Report && (
                  <section>
                    <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
                      Latest Pipeline Run ({curriculum.telemetry.day4Report.totalDurationMs}ms)
                    </h2>
                    <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                          <tr>
                            <th className="px-3 py-2 font-medium">Stage</th>
                            <th className="px-3 py-2 font-medium">Status</th>
                            <th className="px-3 py-2 font-medium text-right">Duration</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-muted)]">
                          {curriculum.telemetry.day4Report.stages.map((st) => (
                            <tr key={st.id}>
                              <td className="px-3 py-2">{st.name}</td>
                              <td
                                className={`px-3 py-2 font-mono font-semibold ${
                                  st.status === 'passed'
                                    ? 'text-[var(--success-fg)]'
                                    : st.status === 'failed'
                                    ? 'text-[var(--danger-fg)]'
                                    : 'text-[var(--text-muted)]'
                                }`}
                              >
                                {st.status}
                              </td>
                              <td className="px-3 py-2 font-mono text-right">{st.durationMs}ms</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {currentDay.id === 'day-05' && (
                  <section>
                    <div className="flex items-center justify-between pb-1.5 mb-2.5 border-b border-[var(--border-muted)]">
                      <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                        Deployment & Rollback Audit Log
                      </h2>
                      <span className="text-xs text-[var(--text-secondary)]">
                        Active:{' '}
                        <code className="font-mono font-semibold text-[var(--text-primary)]">
                          {activeProdVersion}
                        </code>
                      </span>
                    </div>
                    {curriculum.telemetry?.day5Deployments?.history?.length ? (
                      <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                            <tr>
                              <th className="px-3 py-2 font-medium">Candidate</th>
                              <th className="px-3 py-2 font-medium">Outcome</th>
                              <th className="px-3 py-2 font-medium">Active Slot</th>
                              <th className="px-3 py-2 font-medium text-right">Probe</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-muted)] font-mono">
                            {curriculum.telemetry.day5Deployments.history.map((item, idx) => (
                              <tr key={idx}>
                                <td className="px-3 py-2">{item.requestedVersion}</td>
                                <td
                                  className={`px-3 py-2 font-sans font-medium ${
                                    item.outcome === 'promoted'
                                      ? 'text-[var(--success-fg)]'
                                      : 'text-[var(--warn-fg)]'
                                  }`}
                                >
                                  {item.outcome === 'promoted' ? 'Promoted' : 'Rolled back'}
                                </td>
                                <td className="px-3 py-2">{item.activeAfter}</td>
                                <td className="px-3 py-2 text-right">{item.probeLatencyMs}ms</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)]">
                        No deployments recorded yet. Run a deployment target in the right-hand pane.
                      </p>
                    )}
                  </section>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-[460px]">
                <div className="px-3.5 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2">
                  <code className="font-mono text-xs text-[var(--text-secondary)] truncate">
                    {currentDay.folder}/{selectedFilePath}
                  </code>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {hasUnsavedChanges && (
                      <span className="text-xs text-[var(--warn-fg)]">Modified</span>
                    )}
                    <button
                      onClick={handleSaveFile}
                      disabled={saving || !hasUnsavedChanges}
                      className="btn btn-primary"
                    >
                      {saving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>Save</span>
                    </button>
                  </div>
                </div>

                {statusNotice && (
                  <div
                    className={`px-3.5 py-1.5 text-xs border-b border-[var(--border-default)] ${
                      statusNotice.tone === 'danger'
                        ? 'bg-[var(--danger-subtle)] text-[var(--danger-fg)]'
                        : statusNotice.tone === 'success'
                        ? 'bg-[var(--success-subtle)] text-[var(--success-fg)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {statusNotice.text}
                  </div>
                )}

                {fileLoading ? (
                  <div className="flex-1 flex items-center justify-center text-xs text-[var(--text-secondary)] gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading file...</span>
                  </div>
                ) : (
                  <div className="flex-1 flex min-h-[400px] overflow-auto bg-[var(--bg-canvas)]">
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
                      spellCheck={false}
                      className="code-editor flex-1 w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] p-3 text-xs leading-5 focus:outline-none resize-none"
                    />
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Pane 3: Lab Runner & Output Console */}
          <section className="lg:col-span-4 xl:col-span-4 flex flex-col min-w-0 bg-[var(--bg-canvas)]">
            <div className="px-4 py-2.5 border-b border-[var(--border-default)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">Lab Targets</h2>
              {isDay1 && (
                <button onClick={() => setActiveTab('live-git')} className="btn btn-primary">
                  <span>Open Live Git Repo Lab</span>
                </button>
              )}
            </div>

            <div className="divide-y divide-[var(--border-muted)] border-b border-[var(--border-default)]">
              {currentDay.actions.map((action) => {
                const isRunning = runningActionId === action.id;
                return (
                  <div key={action.id} className="px-4 py-3 bg-[var(--bg-canvas)]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {action.label}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          {action.description}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRunAction(action)}
                        disabled={Boolean(runningActionId)}
                        className="btn btn-primary shrink-0"
                      >
                        {isRunning ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Running</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>Run</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="mt-2 px-2.5 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-muted)] font-mono text-[11px] text-[var(--text-secondary)] truncate">
                      $ {action.commandDisplay}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--text-primary)]">Command Output</span>
              {runningActionId ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-[var(--accent-fg)]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{(elapsedMs / 1000).toFixed(1)}s</span>
                </span>
              ) : runState?.finished ? (
                <span
                  className={`inline-flex items-center gap-1 font-mono font-semibold ${
                    runState.passed ? 'text-[var(--success-fg)]' : 'text-[var(--danger-fg)]'
                  }`}
                >
                  {runState.passed ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <X className="w-3.5 h-3.5" />
                  )}
                  <span>
                    exit {runState.exitCode} · {runState.durationMs}ms
                  </span>
                </span>
              ) : (
                <span className="text-[var(--text-muted)]">Idle</span>
              )}
            </div>

            <div className="flex-1 bg-[var(--log-bg)] text-[var(--log-fg)] p-4 font-mono text-xs leading-relaxed overflow-y-auto min-h-[300px]">
              {!runState ? (
                <p className="font-sans text-xs text-[var(--text-muted)]">
                  Select a target above to execute it against <code>{currentDay.folder}/</code>.
                </p>
              ) : (
                <div className="whitespace-pre-wrap break-words">
                  <div className="pb-2 mb-2 border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                    $ {runState.command}
                  </div>
                  {runState.logs.map((entry, idx) => (
                    <span
                      key={idx}
                      className={entry.stream === 'stderr' ? 'text-[var(--log-err)]' : ''}
                    >
                      {entry.text}
                    </span>
                  ))}
                  <div ref={terminalEndRef} />
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
