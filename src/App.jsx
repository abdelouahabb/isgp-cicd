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
  PanelLeft,
  PanelRight,
} from 'lucide-react';
import {
  GitReferenceView,
  GitConflictsGuideView,
  LiveGitWorkbench,
} from './GitLabWorkbench.jsx';
import { Day2TheoryView, Day2ScenariosView } from './Day2CiViews.jsx';
import { Day3TheoryView, Day3LabView } from './Day3BuildViews.jsx';
import { MermaidDiagram } from './MermaidDiagram.jsx';
import { OTHER_DAYS_THEORY_FR } from './curriculumFr.js';

const DAY_SHORT_LABELS_FR = {
  'day-01': 'Git & Versions',
  'day-02': 'Intégration Continue (CI)',
  'day-03': 'Build & Conteneurs',
  'day-04': 'Pipelines YAML',
  'day-05': 'Déploiement & Rollback',
};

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
  const [pendingGitAction, setPendingGitAction] = useState(null);
  const [showLeftSidebar, setShowLeftSidebar] = useState(false);
  const [showRightSidebar, setShowRightSidebar] = useState(false);

  // Éditeur des fichiers du dossier du jour
  const [selectedFilePath, setSelectedFilePath] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [fileLoading, setFileLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);

  // Exécuteur des cibles TP (Jours 1-5)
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
      // ignore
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
  const isDay2 = currentDay?.id === 'day-02';
  const isDay3 = currentDay?.id === 'day-03';
  const isFullWidthLiveGit = isDay1 && activeTab === 'live-git';
  const dayFrMeta = currentDay ? OTHER_DAYS_THEORY_FR[currentDay.id] : null;

  const displayedTitle = isDay1
    ? 'Jour 1 : Comprendre et Maîtriser Git de A à Z (Théorie & Vrai Dépôt)'
    : dayFrMeta?.titleFr || currentDay?.title;

  const displayedSubtitle = isDay1
    ? 'Du fonctionnement interne des sauvegardes Git jusqu’à la résolution de vrais conflits de fusion en direct.'
    : dayFrMeta?.subtitleFr || currentDay?.subtitle;

  const handleSelectDay = (day) => {
    setSelectedDayId(day.id);
    setStatusNotice(null);
    if (
      (day.id !== 'day-01' && (activeTab === 'conflicts' || activeTab === 'live-git')) ||
      (day.id !== 'day-02' && activeTab === 'ci-lab') ||
      (day.id !== 'day-03' && activeTab === 'build-lab')
    ) {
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
      if (!res.ok) throw new Error(data.error || 'Échec de sauvegarde');
      setSavedContent(fileContent);
      setStatusNotice({
        tone: 'success',
        text: `Fichier enregistré : ${currentDay.folder}/${selectedFilePath}`,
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
      if (!res.ok) throw new Error(data.error || 'Échec de réinitialisation');
      await fetchCurriculum();
      await loadDayFile(currentDay.id, selectedFilePath || currentDay.defaultFile);
      setStatusNotice({
        tone: 'neutral',
        text: `Fichiers d'origine restaurés dans ${currentDay.folder}/`,
      });
    } catch (err) {
      setStatusNotice({ tone: 'danger', text: err.message });
    } finally {
      setResetting(false);
    }
  };

  const handleRunAction = async (action) => {
    if (!currentDay || runningActionId) return;
    setShowRightSidebar(true);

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
        throw new Error(`Erreur HTTP ${response.status}`);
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
        logs: [...(prev?.logs || []), { stream: 'stderr', text: `\nErreur : ${err.message}\n` }],
      }));
    } finally {
      setRunningActionId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Chargement de la plateforme de formation...</span>
      </div>
    );
  }

  if (loadError || !curriculum || !currentDay) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[var(--border-default)] rounded-md p-5 bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--danger-fg)] mb-2">
            <AlertCircle className="w-4 h-4" />
            <span>Serveur inaccessible</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mb-4">
            {loadError || 'Impossible de charger les données du programme.'}
          </p>
          <button onClick={fetchCurriculum} className="btn btn-primary">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const completedCount = curriculum.days.filter((d) => d.progress?.completed).length;
  const activeProdVersion = curriculum.telemetry?.day5Deployments?.activeVersion || 'v1.0.0';
  const lineCount = fileContent ? fileContent.split('\n').length : 1;

  const renderSubTabs = () => (
    <div className="flex flex-wrap items-center gap-6 mt-4">
      <button
        onClick={() => setActiveTab('guide')}
        className={`pb-2.5 text-sm border-b-2 cursor-pointer ${
          activeTab === 'guide'
            ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
            : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        {isDay1
          ? '1. Cours Théorique & Commandes Git'
          : isDay2
          ? '1. Cours Complet CI & Pyramide des Tests'
          : isDay3
          ? '1. Cours Complet Build, Conteneurs & Sécurité'
          : '1. Cours Théorique & Travaux Pratiques'}
      </button>

      {isDay2 && (
        <button
          onClick={() => setActiveTab('ci-lab')}
          className={`pb-2.5 text-sm border-b-2 cursor-pointer ${
            activeTab === 'ci-lab'
              ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          2. Atelier Casser & Réparer (Scénarios CI)
        </button>
      )}

      {isDay3 && (
        <button
          onClick={() => setActiveTab('build-lab')}
          className={`pb-2.5 text-sm border-b-2 cursor-pointer ${
            activeTab === 'build-lab'
              ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          2. Atelier Sécurité Docker & Intégrité SHA-256
        </button>
      )}

      {isDay1 && (
        <>
          <button
            onClick={() => setActiveTab('conflicts')}
            className={`pb-2.5 text-sm border-b-2 cursor-pointer ${
              activeTab === 'conflicts'
                ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            2. Conflits de Fusion & Guide de Survie
          </button>

          <button
            onClick={() => setActiveTab('live-git')}
            className={`pb-2.5 text-sm border-b-2 cursor-pointer ${
              activeTab === 'live-git'
                ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            3. Pratique Git en Direct (Vrai Dépôt)
          </button>
        </>
      )}

      <button
        onClick={() => setActiveTab('editor')}
        className={`pb-2.5 text-sm border-b-2 flex items-center gap-1.5 cursor-pointer ${
          activeTab === 'editor'
            ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
            : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <span>
          {isDay1
            ? '4. Fichiers du Dossier Jour 1'
            : isDay2 || isDay3
            ? '3. Éditeur de Code'
            : '2. Éditeur de Code'}
        </span>
        {selectedFilePath && (
          <code className="font-mono text-xs text-[var(--text-muted)]">
            ({selectedFilePath})
          </code>
        )}
        {hasUnsavedChanges && (
          <span className="text-[var(--warn-fg)] font-semibold" title="Modifications non enregistrées">
            *
          </span>
        )}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* En-tête supérieur sobre */}
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="h-14 px-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-base font-semibold tracking-tight truncate">
              Bootcamp DevOps & CI/CD
            </span>
            <span className="text-[var(--border-default)] hidden sm:inline">/</span>
            <span className="text-sm text-[var(--text-secondary)] hidden sm:inline truncate">
              Formation Pratique Débutants en 5 Jours
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-sm">
            <div className="hidden lg:flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span>Version en Prod :</span>
              <code className="font-mono font-semibold text-[var(--text-primary)]">
                {activeProdVersion}
              </code>
            </div>

            <div className="hidden md:flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span>Validés :</span>
              <span className="font-medium text-[var(--text-primary)]">{completedCount}/5</span>
            </div>

            {!isFullWidthLiveGit && (
              <>
                <button
                  onClick={() => setShowLeftSidebar((v) => !v)}
                  aria-pressed={showLeftSidebar}
                  title="Afficher ou masquer l'explorateur de fichiers"
                  className={`btn ${showLeftSidebar ? 'bg-[var(--bg-active)] font-semibold' : ''}`}
                >
                  <PanelLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Fichiers</span>
                </button>

                <button
                  onClick={() => setShowRightSidebar((v) => !v)}
                  aria-pressed={showRightSidebar}
                  title="Afficher ou masquer les commandes TP et le terminal"
                  className={`btn ${showRightSidebar ? 'bg-[var(--bg-active)] font-semibold' : ''}`}
                >
                  <PanelRight className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Terminal TP</span>
                </button>
              </>
            )}

            <button
              onClick={toggleTheme}
              aria-label={`Passer en mode ${theme === 'light' ? 'Nuit' : 'Jour'}`}
              className="btn"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Mode Nuit</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Mode Jour</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation par Jour */}
        <nav
          aria-label="Jours du Bootcamp"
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
                  className={`flex items-center gap-2 px-3.5 py-3 text-sm border-b-2 transition cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)]'
                  }`}
                >
                  <span>
                    Jour {day.dayNumber} : {DAY_SHORT_LABELS_FR[day.id] || day.phase}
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

      {/* Mode Pleine Largeur pour le Laboratoire Git en Direct */}
      {isFullWidthLiveGit ? (
        <div className="flex-1 flex flex-col">
          <div className="px-6 pt-5 border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
            <div className="text-sm text-[var(--text-secondary)] mb-1">
              Jour 1 sur 5 · Dépôt réel :{' '}
              <code className="font-mono text-[13px]">.sandbox/live-git-lab/student-repo</code>
            </div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              {displayedTitle}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">{displayedSubtitle}</p>
            {renderSubTabs()}
          </div>

          <LiveGitWorkbench
            pendingAction={pendingGitAction}
            onClearPendingAction={() => setPendingGitAction(null)}
            onProgressUpdated={fetchCurriculum}
          />
        </div>
      ) : (
        /* Disposition flexible : Panneau central pleine largeur par défaut, panneaux latéraux masquables */
        <div className="flex-1 flex flex-col lg:flex-row min-w-0">
          {/* Panneau 1 (Optionnel) : Explorateur de fichiers du jour */}
          {showLeftSidebar && (
            <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col">
              <div className="px-3 py-2.5 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Dossier Jour {currentDay.dayNumber}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleResetDay}
                    disabled={resetting || Boolean(runningActionId)}
                    title="Restaurer les fichiers de départ de ce jour"
                    className="btn"
                  >
                    <RotateCcw className={`w-3 h-3 ${resetting ? 'animate-spin' : ''}`} />
                    <span>Réinitialiser</span>
                  </button>
                  <button
                    onClick={() => setShowLeftSidebar(false)}
                    title="Masquer le panneau Fichiers"
                    className="btn px-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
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
                              title="Fichier modifié par rapport au modèle initial"
                            >
                              M
                            </span>
                          )}
                          <span className="text-[var(--text-muted)]">{file.sizeBytes}o</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>
          )}

          {/* Panneau 2 (Principal) : Cours Théorique en Français ou Éditeur de Code */}
          <main className="flex-1 flex flex-col min-w-0 bg-[var(--bg-canvas)]">
            <div className="px-6 pt-5 border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
              <div className="text-sm text-[var(--text-secondary)] mb-1">
                Jour {currentDay.dayNumber} sur 5 ·{' '}
                <code className="font-mono text-[13px]">{currentDay.folder}</code>
              </div>
              <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
                {displayedTitle}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{displayedSubtitle}</p>
              {renderSubTabs()}
            </div>

            {isDay1 && activeTab === 'guide' ? (
              <GitReferenceView
                onRunCommandInLab={(cmd) => {
                  setPendingGitAction({ type: 'command', value: cmd });
                  setActiveTab('live-git');
                }}
                onLaunchScenario={(scenarioId) => {
                  setPendingGitAction({ type: 'scenario', value: scenarioId });
                  setActiveTab('live-git');
                }}
                onOpenConflictTab={() => setActiveTab('conflicts')}
              />
            ) : isDay1 && activeTab === 'conflicts' ? (
              <GitConflictsGuideView
                onLaunchScenario={(scenarioId) => {
                  setPendingGitAction({ type: 'scenario', value: scenarioId });
                  setActiveTab('live-git');
                }}
              />
            ) : isDay2 && activeTab === 'guide' ? (
              <Day2TheoryView
                onOpenScenariosTab={() => setActiveTab('ci-lab')}
                onRunCiGate={() => {
                  const gateAction = currentDay.actions.find((a) => a.id === 'run-ci-gate');
                  if (gateAction) handleRunAction(gateAction);
                }}
              />
            ) : isDay2 && activeTab === 'ci-lab' ? (
              <Day2ScenariosView
                report={curriculum.telemetry?.day2Report}
                running={Boolean(runningActionId)}
                onRunCiGate={() => {
                  const gateAction = currentDay.actions.find((a) => a.id === 'run-ci-gate');
                  if (gateAction) handleRunAction(gateAction);
                }}
                onOpenFileInEditor={(relPath) => handleSelectFile(relPath)}
                onRefreshCurriculum={fetchCurriculum}
              />
            ) : isDay3 && activeTab === 'guide' ? (
              <Day3TheoryView
                onOpenLabTab={() => setActiveTab('build-lab')}
                onRunActionById={(actionId) => {
                  const act = currentDay.actions.find((a) => a.id === actionId);
                  if (act) handleRunAction(act);
                }}
              />
            ) : isDay3 && activeTab === 'build-lab' ? (
              <Day3LabView
                auditReport={curriculum.telemetry?.day3Audit}
                manifest={curriculum.telemetry?.day3Manifest}
                sbom={curriculum.telemetry?.day3Sbom}
                running={Boolean(runningActionId)}
                onRunActionById={(actionId) => {
                  const act = currentDay.actions.find((a) => a.id === actionId);
                  if (act) handleRunAction(act);
                }}
                onOpenFileInEditor={(relPath) => handleSelectFile(relPath)}
                onRefreshCurriculum={fetchCurriculum}
              />
            ) : activeTab === 'guide' ? (
              <div className="p-6 sm:p-8 overflow-y-auto text-base leading-7">
                <div className="w-full space-y-8">
                  {dayFrMeta?.mermaidDiagram && (
                    <MermaidDiagram
                      chart={dayFrMeta.mermaidDiagram}
                      caption={dayFrMeta.mermaidCaption}
                    />
                  )}

                  {dayFrMeta?.theorySections?.map((sec, idx) => (
                    <section key={idx} className="space-y-3">
                      <h2 className="text-lg font-semibold text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
                        {sec.heading}
                      </h2>
                      {sec.paragraphs.map((p, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-base text-[var(--text-secondary)] leading-7"
                        >
                          {p}
                        </p>
                      ))}
                    </section>
                  ))}

                  <section className="space-y-3">
                    <h2 className="text-lg font-semibold text-[var(--text-primary)] pb-2 border-b border-[var(--border-default)]">
                      Travaux Pratiques guidés pas-à-pas
                    </h2>
                    <ol className="list-decimal list-inside space-y-2.5 text-[15px] text-[var(--text-primary)]">
                      {(dayFrMeta?.exercisesFr || currentDay.exercises).map((step, i) => (
                        <li
                          key={i}
                          className="px-4 py-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md leading-relaxed"
                        >
                          {step}
                        </li>
                      ))}
                    </ol>
                  </section>

                  {/* Tableau Provenance Jour 3 */}
                  {currentDay.id === 'day-03' && curriculum.telemetry?.day3Manifest && (
                    <section className="space-y-2">
                      <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-muted)]">
                        Dernier Certificat d’Artefact Généré (.artifacts/day-03/build-manifest.json)
                      </h2>
                      <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
                        <table className="w-full text-left border-collapse">
                          <tbody className="divide-y divide-[var(--border-muted)] font-mono">
                            <tr>
                              <th className="px-3 py-2 bg-[var(--bg-surface)] font-sans font-medium text-[var(--text-secondary)] w-32">
                                Archive
                              </th>
                              <td className="px-3 py-2">
                                {curriculum.telemetry.day3Manifest.artifact}
                              </td>
                            </tr>
                            <tr>
                              <th className="px-3 py-2 bg-[var(--bg-surface)] font-sans font-medium text-[var(--text-secondary)]">
                                Version
                              </th>
                              <td className="px-3 py-2">
                                {curriculum.telemetry.day3Manifest.version}
                              </td>
                            </tr>
                            <tr>
                              <th className="px-3 py-2 bg-[var(--bg-surface)] font-sans font-medium text-[var(--text-secondary)]">
                                Taille
                              </th>
                              <td className="px-3 py-2">
                                {curriculum.telemetry.day3Manifest.sizeBytes} octets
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

                  {/* Tableau Étapes Pipeline Jour 4 */}
                  {currentDay.id === 'day-04' && curriculum.telemetry?.day4Report && (
                    <section className="space-y-2">
                      <h2 className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-muted)]">
                        Dernière Exécution du Pipeline ({curriculum.telemetry.day4Report.totalDurationMs}ms)
                      </h2>
                      <div className="border border-[var(--border-default)] rounded-md overflow-hidden text-xs">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)]">
                            <tr>
                              <th className="px-3 py-2 font-medium">Étape</th>
                              <th className="px-3 py-2 font-medium">Statut</th>
                              <th className="px-3 py-2 font-medium text-right">Durée</th>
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
                                  {st.status === 'passed'
                                    ? 'RÉUSSI'
                                    : st.status === 'failed'
                                    ? 'ÉCHEC'
                                    : 'IGNORÉ'}
                                </td>
                                <td className="px-3 py-2 font-mono text-right">{st.durationMs}ms</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}

                  {/* Journal d'Audit Déploiements Jour 5 */}
                  {currentDay.id === 'day-05' && (
                    <section className="space-y-2">
                      <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border-muted)]">
                        <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                          Journal d’Audit des Déploiements & Rollbacks
                        </h2>
                        <span className="text-xs text-[var(--text-secondary)]">
                          En ligne :{' '}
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
                                <th className="px-3 py-2 font-medium">Version candidate</th>
                                <th className="px-3 py-2 font-medium">Décision</th>
                                <th className="px-3 py-2 font-medium">Production après</th>
                                <th className="px-3 py-2 font-medium text-right">Latence sonde</th>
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
                                    {item.outcome === 'promoted'
                                      ? 'Promue en prod'
                                      : 'Rollback auto'}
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
                          Aucun déploiement enregistré pour l’instant. Lancez une commande dans le
                          panneau de droite.
                        </p>
                      )}
                    </section>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-[460px]">
                <div className="px-3.5 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex items-center justify-between gap-2">
                  <code className="font-mono text-xs text-[var(--text-secondary)] truncate">
                    {currentDay.folder}/{selectedFilePath}
                  </code>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {hasUnsavedChanges && (
                      <span className="text-xs text-[var(--warn-fg)]">Non enregistré</span>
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
                      <span>Enregistrer</span>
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
                    <span>Lecture du fichier...</span>
                  </div>
                ) : (
                  <div className="flex-1 flex min-h-[400px] overflow-auto bg-[var(--bg-canvas)]">
                    <div
                      aria-hidden="true"
                      className="select-none py-3 px-2.5 text-right font-mono text-sm leading-6 text-[var(--text-muted)] bg-[var(--bg-surface)] border-r border-[var(--border-muted)]"
                    >
                      {Array.from({ length: lineCount }, (_, idx) => (
                        <div key={idx + 1}>{idx + 1}</div>
                      ))}
                    </div>
                    <textarea
                      value={fileContent}
                      onChange={(e) => setFileContent(e.target.value)}
                      spellCheck={false}
                      className="code-editor flex-1 w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] p-3 text-sm leading-6 focus:outline-none resize-none"
                    />
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Panneau 3 (Optionnel) : Actions TP & Console de Sortie */}
          {showRightSidebar && (
            <section className="w-full lg:w-[390px] xl:w-[430px] shrink-0 border-t lg:border-t-0 lg:border-l border-[var(--border-default)] flex flex-col min-w-0 bg-[var(--bg-canvas)]">
              <div className="px-4 py-2.5 border-b border-[var(--border-default)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                  Commandes TP du Jour {currentDay.dayNumber}
                </h2>
                <div className="flex items-center gap-1.5">
                  {isDay1 && (
                    <button onClick={() => setActiveTab('live-git')} className="btn btn-primary">
                      <span>Dépôt Git</span>
                    </button>
                  )}
                  <button
                    onClick={() => setShowRightSidebar(false)}
                    title="Masquer le panneau Terminal TP"
                    className="btn px-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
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
                              <span>En cours</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3" />
                              <span>Exécuter</span>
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
                <span className="font-semibold text-[var(--text-primary)]">Sortie Terminal</span>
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
                      code {runState.exitCode} · {runState.durationMs}ms
                    </span>
                  </span>
                ) : (
                  <span className="text-[var(--text-muted)]">Prêt</span>
                )}
              </div>

              <div className="flex-1 bg-[var(--log-bg)] text-[var(--log-fg)] p-4 font-mono text-[13px] leading-relaxed overflow-y-auto min-h-[300px]">
                {!runState ? (
                  <p className="font-sans text-xs text-[var(--text-muted)]">
                    Cliquez sur « Exécuter » ci-dessus pour lancer la vérification réelle dans{' '}
                    <code>{currentDay.folder}/</code>.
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
          )}
        </div>
      )}
    </div>
  );
}
