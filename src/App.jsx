import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Workflow,
  GitBranch,
  ShieldCheck,
  Package,
  Layers,
  Rocket,
  Play,
  RotateCcw,
  Save,
  FileCode,
  BookOpen,
  Terminal,
  CheckCircle2,
  XCircle,
  Clock,
  FolderTree,
  Loader2,
  ChevronRight,
  AlertTriangle,
  Activity,
  Hash,
} from 'lucide-react';

const DAY_ICONS = {
  'day-01': GitBranch,
  'day-02': ShieldCheck,
  'day-03': Package,
  'day-04': Layers,
  'day-05': Rocket,
};

export default function App() {
  const [curriculum, setCurriculum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [selectedDayId, setSelectedDayId] = useState('day-01');
  const [activeTab, setActiveTab] = useState('guide'); // 'guide' | 'editor'

  // File editor state
  const [selectedFilePath, setSelectedFilePath] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [fileLoading, setFileLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [editorBanner, setEditorBanner] = useState(null);

  // Live runner state
  const [runningActionId, setRunningActionId] = useState(null);
  const [runState, setRunState] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const terminalEndRef = useRef(null);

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
    setEditorBanner(null);
    try {
      const res = await fetch(`/api/days/${dayId}/file?path=${encodeURIComponent(relPath)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setSelectedFilePath(data.path);
      setFileContent(data.content);
      setSavedContent(data.content);
    } catch (err) {
      setEditorBanner({ type: 'error', text: err.message });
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

  // Live elapsed timer while a real lab command is running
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

  const handleSelectDay = (day) => {
    setSelectedDayId(day.id);
    setEditorBanner(null);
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
    setEditorBanner(null);
    try {
      const res = await fetch(`/api/days/${currentDay.id}/file`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: selectedFilePath, content: fileContent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save file');
      setSavedContent(fileContent);
      setEditorBanner({
        type: 'success',
        text: `Saved ${currentDay.folder}/${selectedFilePath} to disk. Run a lab command on the right to test your edit!`,
      });
      await fetchCurriculum();
    } catch (err) {
      setEditorBanner({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDay = async () => {
    if (!currentDay) return;
    setResetting(true);
    setEditorBanner(null);
    try {
      const res = await fetch(`/api/days/${currentDay.id}/reset`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      await fetchCurriculum();
      await loadDayFile(currentDay.id, selectedFilePath || currentDay.defaultFile);
      setEditorBanner({
        type: 'info',
        text: `Restored all starter files in ${currentDay.folder}/`,
      });
    } catch (err) {
      setEditorBanner({ type: 'error', text: err.message });
    } finally {
      setResetting(false);
    }
  };

  const handleRunAction = async (action) => {
    if (!currentDay || runningActionId) return;

    // Auto-save unsaved edits if the student edited a file and clicked Run immediately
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
        throw new Error(`Runner request failed with HTTP ${response.status}`);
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
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
        <span>Loading 5-Day CI/CD Bootcamp workspace...</span>
      </div>
    );
  }

  if (loadError || !curriculum || !currentDay) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-rose-500/40 rounded-xl p-6 text-slate-200">
          <div className="flex items-center gap-2 text-rose-400 font-semibold mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span>Unable to connect to Bootcamp Runner API</span>
          </div>
          <p className="text-sm text-slate-400 mb-4">{loadError || 'Curriculum payload unavailable.'}</p>
          <button
            onClick={fetchCurriculum}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium rounded-lg transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const completedCount = curriculum.days.filter((d) => d.progress?.completed).length;
  const activeProdVersion = curriculum.telemetry?.day5Deployments?.activeVersion || 'v1.0.0';
  const DayIcon = DAY_ICONS[currentDay.id] || Workflow;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
              <Workflow className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                5-Day DevOps & CI/CD Bootcamp
              </h1>
              <p className="text-xs text-slate-400">
                Interactive Beginner Lab Environment — Real Git, Node Tests, Tarball Checksums, YAML & Live Rollbacks
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">Live Prod Slot:</span>
              <span className="font-mono font-semibold text-emerald-300">{activeProdVersion}</span>
            </div>

            <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700">
              <div className="text-xs">
                <span className="text-slate-400">Bootcamp Progress: </span>
                <span className="font-semibold text-white">{completedCount} / 5 Days</span>
              </div>
              <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all duration-300"
                  style={{ width: `${(completedCount / 5) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive 5-Day DevOps Pipeline Stage Bar */}
        <div className="border-t border-slate-800/80 bg-slate-950/60">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2.5 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              {curriculum.days.map((day, idx) => {
                const Icon = DAY_ICONS[day.id] || Workflow;
                const isSelected = day.id === currentDay.id;
                const isRunningThisDay = runningActionId && runState?.dayId === day.id;
                const isCompleted = day.progress?.completed;
                const lastFailed = day.progress?.lastStatus === 'failed';

                return (
                  <React.Fragment key={day.id}>
                    <button
                      onClick={() => handleSelectDay(day)}
                      className={`flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/15 border-cyan-500/50 text-white shadow-sm'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                          Day {day.dayNumber}
                        </div>
                        <div className="text-xs font-semibold whitespace-nowrap">{day.phase}</div>
                      </div>
                      {isRunningThisDay ? (
                        <Loader2 className="w-4 h-4 text-cyan-400 animate-spin ml-1" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 ml-1" />
                      ) : lastFailed ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400 ml-1" />
                      ) : null}
                    </button>
                    {idx < curriculum.days.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main 3-Column Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Column 1: Day Folder Explorer */}
        <aside className="xl:col-span-3 flex flex-col gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <FolderTree className="w-4 h-4 text-cyan-400" />
                <span>Day {currentDay.dayNumber} Folder</span>
              </div>
              <button
                onClick={handleResetDay}
                disabled={resetting || Boolean(runningActionId)}
                title="Restore starter files for this day"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 disabled:opacity-50 transition cursor-pointer"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
                <span>Reset Day</span>
              </button>
            </div>

            <div className="px-2.5 py-1.5 mb-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 break-all">
              ./{currentDay.folder}/
            </div>

            <div className="space-y-1">
              {currentDay.files.map((file) => {
                const active = selectedFilePath === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => handleSelectFile(file.path)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition cursor-pointer ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/40'
                        : 'text-slate-300 hover:bg-slate-800/70 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCode className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="font-mono truncate">{file.path}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {file.modified && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-medium">
                          Edited
                        </span>
                      )}
                      <span className="text-[10px] text-slate-500">{file.sizeBytes}B</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* All 5 Days Quick Directory Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Repository Day Folders
            </h2>
            <div className="space-y-2">
              {curriculum.days.map((d) => {
                const selected = d.id === currentDay.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => handleSelectDay(d)}
                    className={`w-full text-left p-2.5 rounded-lg border transition cursor-pointer ${
                      selected
                        ? 'bg-slate-800 border-cyan-500/40'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        Day {d.dayNumber}: {d.phase}
                      </span>
                      {d.progress?.completed ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          Verified
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                          {d.files.length} files
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-1 truncate">
                      {d.folder}/
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Column 2: Concept Guide & Live Code Editor */}
        <section className="xl:col-span-5 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          {/* Day Title Banner */}
          <div className="p-5 border-b border-slate-800 bg-slate-900">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
              <DayIcon className="w-4 h-4" />
              <span>
                Day {currentDay.dayNumber} of 5 — {currentDay.phase}
              </span>
            </div>
            <h2 className="text-lg font-bold text-white leading-snug">{currentDay.title}</h2>
            <p className="text-sm text-slate-400 mt-1">{currentDay.subtitle}</p>

            {/* Sub-navigation Tabs */}
            <div className="flex items-center gap-2 mt-4">
              <button
                onClick={() => setActiveTab('guide')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'guide'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>DevOps Lesson & Exercises</span>
              </button>
              <button
                onClick={() => setActiveTab('editor')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'editor'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Live Code Editor</span>
                {hasUnsavedChanges && (
                  <span className="w-2 h-2 rounded-full bg-amber-400" title="Unsaved changes" />
                )}
              </button>
            </div>
          </div>

          {activeTab === 'guide' ? (
            <div className="p-5 space-y-5 overflow-y-auto">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1.5">
                  Why This Matters in Real DevOps Teams
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{currentDay.whyItMatters}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Core Concepts
                </h3>
                <div className="space-y-2.5">
                  {currentDay.keyConcepts.map((c) => (
                    <div
                      key={c.term}
                      className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/90"
                    >
                      <div className="text-sm font-semibold text-white">{c.term}</div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{c.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Hands-On Lab Steps
                </h3>
                <ol className="space-y-2.5">
                  {currentDay.exercises.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/90 text-xs text-slate-200 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Day-Specific Live Artifact / Deployment Telemetry */}
              {currentDay.id === 'day-03' && curriculum.telemetry?.day3Manifest && (
                <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <Hash className="w-4 h-4" />
                    <span>Latest Built Release Artifact (.artifacts/day-03/)</span>
                  </div>
                  <div className="text-xs font-mono text-slate-300 space-y-1 break-all">
                    <div>File: {curriculum.telemetry.day3Manifest.artifact}</div>
                    <div>Size: {curriculum.telemetry.day3Manifest.sizeBytes} bytes</div>
                    <div>SHA-256: {curriculum.telemetry.day3Manifest.sha256}</div>
                  </div>
                </div>
              )}

              {currentDay.id === 'day-04' && curriculum.telemetry?.day4Report && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-xs font-semibold text-cyan-300">
                    Latest Multi-Stage Run ({curriculum.telemetry.day4Report.totalDurationMs}ms)
                  </div>
                  <div className="space-y-1.5">
                    {curriculum.telemetry.day4Report.stages.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800"
                      >
                        <span className="text-slate-200">{st.name}</span>
                        <span
                          className={`font-mono font-semibold ${
                            st.status === 'passed'
                              ? 'text-emerald-400'
                              : st.status === 'failed'
                              ? 'text-rose-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {st.status.toUpperCase()} ({st.durationMs}ms)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentDay.id === 'day-05' && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyan-300">
                      Production Deployment & Rollback Log
                    </span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Active: {activeProdVersion}
                    </span>
                  </div>
                  {curriculum.telemetry?.day5Deployments?.history?.length ? (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {curriculum.telemetry.day5Deployments.history.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 text-xs px-2.5 py-2 rounded bg-slate-900 border border-slate-800"
                        >
                          <div>
                            <span className="font-mono font-semibold text-white">
                              {item.requestedVersion}
                            </span>
                            <span className="text-slate-400 ml-2">
                              -&gt; Active: {item.activeAfter}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              item.outcome === 'promoted'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {item.outcome === 'promoted' ? 'PROMOTED' : 'AUTO-ROLLED BACK'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Run a Day 5 deployment command on the right to record live smoke probe & rollback history.
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-[460px]">
              {/* Editor Toolbar */}
              <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-xs text-slate-300 truncate">
                  {currentDay.folder}/{selectedFilePath}
                </div>
                <div className="flex items-center gap-2">
                  {hasUnsavedChanges && (
                    <span className="text-[11px] text-amber-300 font-medium">Unsaved edits</span>
                  )}
                  <button
                    onClick={handleSaveFile}
                    disabled={saving || !hasUnsavedChanges}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save File</span>
                  </button>
                </div>
              </div>

              {editorBanner && (
                <div
                  className={`px-4 py-2 text-xs border-b ${
                    editorBanner.type === 'error'
                      ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                      : editorBanner.type === 'success'
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                      : 'bg-cyan-950/40 border-cyan-500/40 text-cyan-200'
                  }`}
                >
                  {editorBanner.text}
                </div>
              )}

              {fileLoading ? (
                <div className="flex-1 flex items-center justify-center text-slate-400 text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Reading file from disk...</span>
                </div>
              ) : (
                <textarea
                  value={fileContent}
                  onChange={(e) => setFileContent(e.target.value)}
                  spellCheck={false}
                  className="code-editor flex-1 w-full bg-slate-950 text-slate-100 p-4 text-xs leading-relaxed focus:outline-none resize-none min-h-[380px]"
                />
              )}
            </div>
          )}
        </section>

        {/* Column 3: Live Lab Runner & Real-Time Terminal */}
        <section className="xl:col-span-4 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-3">
              <Terminal className="w-4 h-4" />
              <span>Day {currentDay.dayNumber} Live Lab Actions</span>
            </div>

            <div className="space-y-2.5">
              {currentDay.actions.map((action) => {
                const isRunning = runningActionId === action.id;
                return (
                  <div
                    key={action.id}
                    className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white">{action.label}</div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{action.description}</p>
                      </div>
                      <button
                        onClick={() => handleRunAction(action)}
                        disabled={Boolean(runningActionId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 shrink-0 transition cursor-pointer"
                      >
                        {isRunning ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Running</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Run</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="mt-2 px-2.5 py-1 rounded bg-slate-900 border border-slate-800/80 font-mono text-[11px] text-slate-400 truncate">
                      $ {action.commandDisplay}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Execution Status Banner */}
          <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">Live Execution Output</span>
            {runningActionId ? (
              <div className="inline-flex items-center gap-1.5 text-xs text-cyan-300 font-mono">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Executing... {(elapsedMs / 1000).toFixed(1)}s</span>
              </div>
            ) : runState?.finished ? (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  runState.passed
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                }`}
              >
                {runState.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span>
                  {runState.passed ? 'PASSED' : 'FAILED / BLOCKED'} (exit {runState.exitCode} •{' '}
                  {runState.durationMs}ms)
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                <span>Ready</span>
              </div>
            )}
          </div>

          {/* Streaming Output Console */}
          <div className="flex-1 bg-slate-950 p-4 font-mono text-xs overflow-y-auto min-h-[300px] max-h-[520px]">
            {!runState ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-12 px-4">
                <Terminal className="w-8 h-8 mb-2 text-slate-600" />
                <p className="text-xs">
                  Select any lab command above to execute it live against{' '}
                  <span className="text-slate-300">{currentDay.folder}/</span>.
                </p>
              </div>
            ) : (
              <div className="space-y-0.5 whitespace-pre-wrap break-words">
                <div className="text-cyan-400 pb-2 mb-2 border-b border-slate-800/80">
                  $ {runState.command}
                </div>
                {runState.logs.map((entry, idx) => (
                  <span
                    key={idx}
                    className={entry.stream === 'stderr' ? 'text-rose-300' : 'text-slate-200'}
                  >
                    {entry.text}
                  </span>
                ))}
                <div ref={terminalEndRef} />
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
