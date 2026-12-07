import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  FileText,
  X,
  Loader2,
  Sun,
  Moon,
  AlertCircle,
  PanelLeft,
  Search,
  Activity,
  Download,
  Copy,
  Check,
  Presentation,
  BookOpen,
} from 'lucide-react';
import { searchCurriculum, SEARCH_INDEX } from './searchIndex.js';
import {
  Day1TheoryView,
  Day1ConflictsView,
  StandardDayTheoryView,
  PracticalLabView,
} from './TheoryViews.jsx';
import { DayQuizView } from './QuizView.jsx';
import { SystemStatusModal } from './SystemStatusModal.jsx';
import { DAY_QUIZZES_FR } from './quizDataFr.js';
import {
  AddendumShellView,
  AddendumKubernetesView,
  AddendumJenkinsView,
  AddendumLinuxView,
  AddendumOnPremStackView,
  AddendumGlossaryView,
} from './AddendumView.jsx';
import { PRACTICAL_LABS_FR } from './practicalDataFr.js';
import { CodePre } from './CodeBlock.jsx';

const DAY_HEADERS_FR = {
  'day-01': {
    tabLabel: 'Jour 1 : Git & Gitea',
    title: 'Jour 1 : Git de A à Z & Forge Souveraine On-Premise (Gitea)',
    subtitle: 'Des 4 zones Git et conflits jusqu’à votre propre forge Git privée (Gitea :3000) avec Pull Requests et protection main hors-ligne.',
  },
  'day-02': {
    tabLabel: 'Jour 2 : CI, Sonar & Nexus',
    title: 'Jour 2 : Intégration Continue, Qualité (Ruff/Pytest/SonarQube) & Proxy Nexus',
    subtitle: 'Automatiser linting, tests, couverture, Quality Gates SonarQube et miroirs PyPI hors-ligne (Nexus / wheels).',
  },
  'day-03': {
    tabLabel: 'Jour 3 : Docker, Registry & Trivy',
    title: 'Jour 3 : Docker, Registry Privé (Harbor / :5000), Scan CVE Trivy & SBOM',
    subtitle: 'Construire une fois, sécuriser avec Trivy offline, signer en SHA-256 et publier sur votre Registry Docker interne.',
  },
  'day-04': {
    tabLabel: 'Jour 4 : Jenkins, Vault & YAML',
    title: 'Jour 4 : Orchestration CI/CD On-Premise (Jenkins LTS), HashiCorp Vault & Option YAML',
    subtitle: 'Pipelines déclaratifs Jenkinsfile, Webhooks Gitea, secrets chiffrés Vault (AppRole) et équivalent YAML.',
  },
  'day-05': {
    tabLabel: 'Jour 5 : Blue/Green, Ansible & Grafana',
    title: 'Jour 5 : Production Zero-Downtime (Nginx / Ansible / ArgoCD) & Observabilité (Prometheus / Grafana)',
    subtitle: 'Bascule Blue/Green, rollback < 1s, déploiement multi-serveurs Ansible, PKI TLS interne et alertes Prometheus/Grafana.',
  },
  addendum: {
    tabLabel: 'Addendum : Ateliers & K8s',
    title: 'Addendum : Ateliers Dédiés & Cours Compagnon (Bash, Kubernetes, Jenkins, Stack On-Premise & Glossaire)',
    subtitle: 'Ateliers demi-journée autonomes pour approfondir chaque outil souverain (Gitea, Nexus, SonarQube, Vault, Ansible, Grafana) + Bash & Minikube.',
  },
};

export default function App() {
  const [theme, setTheme] = useState(() => {
    const attr = document.documentElement.getAttribute('data-theme');
    return attr === 'dark' ? 'dark' : 'light';
  });

  const [curriculum, setCurriculum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const parseInitialHash = () => {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return { dayId: 'day-01', tab: 'theory', subTab: 'overview' };
    const [d, t, sub] = raw.split('/');
    const validDays = ['day-01', 'day-02', 'day-03', 'day-04', 'day-05', 'addendum'];
    return {
      dayId: validDays.includes(d) ? d : 'day-01',
      tab: t || (d === 'addendum' ? 'add-shell' : 'theory'),
      subTab: sub || 'overview',
    };
  };

  const initialRoute = useMemo(parseInitialHash, []);

  const [selectedDayId, setSelectedDayId] = useState(initialRoute.dayId);
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [onPremSubTab, setOnPremSubTab] = useState(initialRoute.subTab);
  const [showLeftSidebar, setShowLeftSidebar] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  useEffect(() => {
    const suffix =
      selectedDayId === 'addendum' && activeTab === 'add-onprem' ? `/${onPremSubTab}` : '';
    const nextHash = `#${selectedDayId}/${activeTab}${suffix}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [selectedDayId, activeTab, onPremSubTab]);

  // Barre de recherche instantanée (Ctrl+K)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeResultIdx, setActiveResultIdx] = useState(0);
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);

  const searchResults = useMemo(() => searchCurriculum(searchQuery, 14), [searchQuery]);

  useEffect(() => {
    setActiveResultIdx(0);
  }, [searchQuery]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    const onClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  // Lecture des fichiers du dossier du jour
  const [selectedFilePath, setSelectedFilePath] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [fileLoading, setFileLoading] = useState(false);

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
    try {
      const res = await fetch(`/api/days/${dayId}/file?path=${encodeURIComponent(relPath)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setSelectedFilePath(data.path);
      setFileContent(data.content);
    } catch (err) {
      setFileContent(`Impossible de charger le fichier : ${err.message}`);
    } finally {
      setFileLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurriculum().then((data) => {
      if (data?.days?.length) {
        loadDayFile(data.days[0].id, data.days[0].defaultFile);
      }
    });
  }, [fetchCurriculum, loadDayFile]);

  const currentDay = curriculum?.days?.find((d) => d.id === selectedDayId) || curriculum?.days?.[0];
  const isDay1 = currentDay?.id === 'day-01';
  const isAddendum = currentDay?.id === 'addendum';
  const hasCodeFiles = Boolean(currentDay?.files?.length);
  const hasPracticalLab = currentDay ? Boolean(PRACTICAL_LABS_FR[currentDay.id]) : false;
  const hasQuiz = currentDay ? Boolean(DAY_QUIZZES_FR[currentDay.id]) : false;
  const dayHeader = currentDay ? DAY_HEADERS_FR[currentDay.id] : null;
  const lineCount = fileContent ? fileContent.split('\n').length : 1;

  const handleSelectDay = (day) => {
    setSelectedDayId(day.id);
    if (day.id === 'addendum') {
      setActiveTab('add-shell');
    } else {
      setActiveTab('theory');
    }
    if (day.defaultFile) {
      loadDayFile(day.id, day.defaultFile);
    } else {
      setSelectedFilePath('');
      setFileContent('');
      setShowLeftSidebar(false);
    }
  };

  const handleSelectFile = (relPath) => {
    if (!currentDay) return;
    setActiveTab('files');
    loadDayFile(currentDay.id, relPath);
  };

  const handleSelectSearchResult = (result) => {
    const targetDay = curriculum?.days?.find((d) => d.id === result.dayId);
    setSelectedDayId(result.dayId);
    setActiveTab(result.tab);
    if (result.subTab) {
      setOnPremSubTab(result.subTab);
    }
    if (targetDay?.defaultFile) {
      loadDayFile(targetDay.id, targetDay.defaultFile);
    } else {
      setSelectedFilePath('');
      setFileContent('');
      setShowLeftSidebar(false);
    }
    setSearchOpen(false);
    setSearchQuery('');
    if (result.anchorId) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent('bootcamp:open-chapter', { detail: { id: result.anchorId } })
          );
          setTimeout(() => {
            requestAnimationFrame(() => {
              const el = document.getElementById(result.anchorId);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            });
          }, 35);
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-2 text-base text-[var(--text-secondary)]">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Chargement du support de cours...</span>
      </div>
    );
  }

  if (loadError || !curriculum || !currentDay) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[var(--border-default)] rounded-md p-5 bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2 text-base font-semibold text-[var(--danger-fg)] mb-2">
            <AlertCircle className="w-4 h-4" />
            <span>Serveur inaccessible</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            {loadError || 'Impossible de charger les données du programme.'}
          </p>
          <button onClick={fetchCurriculum} className="btn btn-primary">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* En-tête sobre */}
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-surface)] sticky top-0 z-30">
        <div className="h-16 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-lg font-bold tracking-tight truncate">
              Bootcamp DevOps & CI/CD
            </span>
            <span className="text-[var(--border-default)] hidden xl:inline">/</span>
            <span className="text-[15px] text-[var(--text-secondary)] hidden xl:inline truncate">
              5 Jours + Addendum (Ubuntu VMware)
            </span>
          </div>

          {/* Barre de recherche plein texte instantanée */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-lg">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' && searchResults.length > 0) {
                    e.preventDefault();
                    setActiveResultIdx((i) => Math.min(i + 1, searchResults.length - 1));
                  } else if (e.key === 'ArrowUp' && searchResults.length > 0) {
                    e.preventDefault();
                    setActiveResultIdx((i) => Math.max(i - 1, 0));
                  } else if (e.key === 'Enter' && searchResults[activeResultIdx]) {
                    e.preventDefault();
                    handleSelectSearchResult(searchResults[activeResultIdx]);
                  }
                }}
                placeholder={`Rechercher (${SEARCH_INDEX.length} entrées) · Ctrl+K`}
                aria-label="Rechercher dans tout le bootcamp"
                className="w-full pl-10 pr-9 py-2 text-[15px] bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {searchOpen && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-md shadow-lg max-h-[460px] overflow-y-auto z-50">
                {searchResults.length === 0 ? (
                  <div className="px-4 py-4 text-[15px] text-[var(--text-muted)]">
                    Aucun résultat pour « {searchQuery} ». Essayez un autre mot-clé (ex : ssh,
                    conflit, tornado, minikube, nginx, rollback).
                  </div>
                ) : (
                  <ul className="divide-y divide-[var(--border-muted)]">
                    {searchResults.map((res, idx) => (
                      <li key={res.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSearchResult(res)}
                          onMouseEnter={() => setActiveResultIdx(idx)}
                          className={`w-full text-left px-4 py-3 cursor-pointer block ${
                            idx === activeResultIdx
                              ? 'bg-[var(--bg-hover)]'
                              : 'bg-[var(--bg-canvas)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[15px] font-semibold text-[var(--text-primary)] truncate">
                              {res.title}
                            </span>
                            <span className="text-[13px] font-mono text-[var(--accent-fg)] shrink-0">
                              {res.location}
                            </span>
                          </div>
                          <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                            {res.snippet}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0 text-[15px]">
            <button
              type="button"
              onClick={() => {
                setSelectedDayId('addendum');
                setActiveTab('add-glossary');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Ouvrir le Glossaire Unifié (Fondations IT & Acronymes DevOps)"
              className="btn"
            >
              <BookOpen className="w-4 h-4 text-[var(--accent-fg)]" />
              <span className="hidden lg:inline">Glossaire</span>
            </button>

            <a
              href={`/slides.html?day=${currentDay.id === 'day-01' ? 'intro' : currentDay.id}`}
              title="Ouvrir la présentation HTML plein écran (Slides)"
              className="btn"
            >
              <Presentation className="w-4 h-4 text-[var(--accent-fg)]" />
              <span className="hidden md:inline">Slides HTML</span>
            </a>

            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              title="Vérifier en direct les outils installés et les services On-Premise locaux"
              className="btn"
            >
              <Activity className="w-4 h-4 text-[var(--accent-fg)]" />
              <span className="hidden md:inline">Stack Locale</span>
            </button>

            {hasCodeFiles && (
              <button
                onClick={() => setShowLeftSidebar((v) => !v)}
                aria-pressed={showLeftSidebar}
                title="Afficher ou masquer les fichiers code du dossier du jour"
                className={`btn ${showLeftSidebar ? 'bg-[var(--bg-active)] font-semibold' : ''}`}
              >
                <PanelLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Fichiers Code</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              aria-label={`Passer en mode ${theme === 'light' ? 'Nuit' : 'Jour'}`}
              className="btn"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4" />
                  <span>Mode Nuit</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4" />
                  <span>Mode Jour</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation Jour 1 à Jour 5 */}
        <nav
          aria-label="Jours du Bootcamp"
          className="px-6 border-t border-[var(--border-muted)] bg-[var(--bg-canvas)] overflow-x-auto"
        >
          <div className="flex items-center gap-1.5 min-w-max">
            {curriculum.days.map((day) => {
              const isSelected = day.id === currentDay.id;
              return (
                <button
                  key={day.id}
                  onClick={() => handleSelectDay(day)}
                  className={`flex items-center gap-2 px-4 py-3.5 text-[15px] border-b-2 transition cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)]'
                  }`}
                >
                  <span>{DAY_HEADERS_FR[day.id]?.tabLabel || `Jour ${day.dayNumber}`}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Corps pleine largeur + tiroir Fichiers optionnel à gauche */}
      <div className="flex-1 flex flex-col lg:flex-row min-w-0">
        {showLeftSidebar && hasCodeFiles && (
          <aside className="w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col">
            <div className="px-4 py-3.5 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
              <span className="text-[15px] font-semibold text-[var(--text-primary)]">
                Dossier Jour {currentDay.dayNumber}
              </span>
              <button
                onClick={() => setShowLeftSidebar(false)}
                title="Masquer l'explorateur"
                className="btn px-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-[var(--border-muted)] font-mono text-sm text-[var(--text-secondary)] truncate">
              {currentDay.folder}/
            </div>

            <ul className="py-1.5 flex-1 overflow-y-auto">
              {currentDay.files.map((file) => {
                const active = selectedFilePath === file.path && activeTab === 'files';
                return (
                  <li key={file.path}>
                    <button
                      onClick={() => handleSelectFile(file.path)}
                      className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left text-[15px] cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-active)] font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
                        <span className="font-mono text-sm truncate">{file.path}</span>
                      </span>
                      <span className="font-mono text-[13px] text-[var(--text-muted)] shrink-0">
                        {file.sizeBytes}o
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}

        <main className="flex-1 flex flex-col min-w-0 bg-[var(--bg-canvas)]">
          {/* En-tête du Jour + Onglets */}
          <div className="px-6 sm:px-10 pt-6 border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <div className="text-[15px] text-[var(--text-secondary)]">
                {isAddendum ? 'Cours Compagnon' : `Jour ${currentDay.dayNumber} sur 5`} ·{' '}
                <code className="font-mono text-sm">{currentDay.folder}/</code>
              </div>
              <a
                href={`/slides.html?day=${currentDay.id}`}
                className="btn btn-primary"
                title="Ouvrir le diaporama HTML plein écran de cette journée avant de plonger dans le cours"
              >
                <Presentation className="w-4 h-4" />
                <span>
                  {isAddendum
                    ? 'Slides Stack On-Premise (Plein Écran)'
                    : `Slides Jour ${currentDay.dayNumber} — Présentation (Plein Écran)`}
                </span>
              </a>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight leading-tight">
              {dayHeader?.title || currentDay.title}
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-2 leading-relaxed">
              {dayHeader?.subtitle || currentDay.subtitle}
            </p>

            {isAddendum ? (
              <div className="flex flex-wrap items-center gap-7 mt-5">
                <button
                  onClick={() => setActiveTab('add-shell')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-shell'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  1. Scripting Shell & Bash
                </button>
                <button
                  onClick={() => setActiveTab('add-k8s')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-k8s'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  2. Kubernetes (Minikube)
                </button>
                <button
                  onClick={() => setActiveTab('add-jenkins')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-jenkins'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  3. Jenkins (Tutoriel Complet)
                </button>
                <button
                  onClick={() => setActiveTab('add-linux')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-linux'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  4. Linux, Réseau & Docker Compose
                </button>
                <button
                  onClick={() => setActiveTab('add-onprem')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-onprem'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  5. Stack On-Premise (Offline)
                </button>
                <button
                  onClick={() => setActiveTab('add-glossary')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-glossary'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  6. Glossaire DevOps A–Z
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-7 mt-5">
                <button
                  onClick={() => setActiveTab('theory')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'theory'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isDay1 ? '1. Cours Complet Git & Commandes' : '1. Cours Théorique Complet'}
                </button>

                {isDay1 && (
                  <button
                    onClick={() => setActiveTab('conflicts')}
                    className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                      activeTab === 'conflicts'
                        ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    2. Conflits, Catastrophes Git & Survie
                  </button>
                )}

                {hasPracticalLab && (
                  <button
                    onClick={() => setActiveTab('practical')}
                    className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                      activeTab === 'practical'
                        ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isDay1 ? '3. TP Réel (VM Ubuntu)' : '2. TP Réel (VM Ubuntu)'}
                  </button>
                )}

                {hasCodeFiles && (
                  <button
                    onClick={() => setActiveTab('files')}
                    className={`pb-3 text-[15px] border-b-2 flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'files'
                        ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>
                      {isDay1
                        ? '4. Fichiers Code'
                        : hasPracticalLab
                        ? '3. Fichiers Code'
                        : '2. Fichiers Code'}
                    </span>
                    {selectedFilePath && (
                      <code className="font-mono text-sm text-[var(--text-muted)]">
                        ({selectedFilePath})
                      </code>
                    )}
                  </button>
                )}

                {hasQuiz && (
                  <button
                    onClick={() => setActiveTab('quiz')}
                    className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                      activeTab === 'quiz'
                        ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isDay1
                      ? `5. Quiz & Certification (${DAY_QUIZZES_FR[currentDay.id]?.questions?.length || 10} Q)`
                      : `4. Quiz & Certification (${DAY_QUIZZES_FR[currentDay.id]?.questions?.length || 10} Q)`}
                  </button>
                )}
              </div>
            )}
          </div>

          {isAddendum && activeTab === 'add-shell' ? (
            <AddendumShellView />
          ) : isAddendum && activeTab === 'add-k8s' ? (
            <AddendumKubernetesView />
          ) : isAddendum && activeTab === 'add-jenkins' ? (
            <AddendumJenkinsView />
          ) : isAddendum && activeTab === 'add-linux' ? (
            <AddendumLinuxView />
          ) : isAddendum && activeTab === 'add-onprem' ? (
            <AddendumOnPremStackView
              activeSubTab={onPremSubTab}
              onSelectSubTab={setOnPremSubTab}
            />
          ) : isAddendum && activeTab === 'add-glossary' ? (
            <AddendumGlossaryView />
          ) : activeTab === 'theory' ? (
            isDay1 ? (
              <Day1TheoryView
                onOpenConflictsTab={() => setActiveTab('conflicts')}
                onOpenPracticalTab={() => setActiveTab('practical')}
                onOpenGlossary={() => {
                  setSelectedDayId('addendum');
                  setActiveTab('add-glossary');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : (
              <StandardDayTheoryView
                dayId={currentDay.id}
                onOpenPracticalTab={hasPracticalLab ? () => setActiveTab('practical') : undefined}
                onOpenGlossary={() => {
                  setSelectedDayId('addendum');
                  setActiveTab('add-glossary');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )
          ) : activeTab === 'conflicts' && isDay1 ? (
            <Day1ConflictsView onOpenPracticalTab={() => setActiveTab('practical')} />
          ) : activeTab === 'practical' && hasPracticalLab ? (
            <PracticalLabView dayId={currentDay.id} />
          ) : activeTab === 'quiz' && hasQuiz ? (
            <DayQuizView key={currentDay.id} dayId={currentDay.id} />
          ) : (
            <div className="flex-1 flex flex-col min-h-[480px]">
              <div className="px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2">
                <code className="font-mono text-[15px] text-[var(--text-secondary)] truncate">
                  {currentDay.folder}/{selectedFilePath}
                </code>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`/api/days/${currentDay.id}/bundle.tar.gz`}
                    download={`${currentDay.folder}.tar.gz`}
                    className="btn text-xs"
                    title="Télécharger l'archive .tar.gz complète du code de ce jour (100 % hors-ligne)"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Télécharger .tar.gz</span>
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      const cmd = `mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order && curl -fsSL ${window.location.origin}/api/days/${currentDay.id}/bundle.tar.gz?flat=1 | tar -xz`;
                      try {
                        await navigator.clipboard.writeText(cmd);
                        setCopiedCurl(true);
                        setTimeout(() => setCopiedCurl(false), 1800);
                      } catch {
                        // ignore
                      }
                    }}
                    className="btn text-xs"
                    title="Copier la commande curl | tar -xz pour récupérer ce dossier en 1 seconde sur votre VM Ubuntu via le réseau local"
                  >
                    {copiedCurl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                        <span>Commande curl copiée</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier curl | tar -xz</span>
                      </>
                    )}
                  </button>
                  <button onClick={() => setShowLeftSidebar(true)} className="btn text-xs">
                    <PanelLeft className="w-3.5 h-3.5" />
                    <span>Changer de fichier</span>
                  </button>
                </div>
              </div>

              {fileLoading ? (
                <div className="flex-1 flex items-center justify-center text-base text-[var(--text-secondary)] gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Lecture du fichier...</span>
                </div>
              ) : (
                <div className="flex-1 flex overflow-auto bg-[var(--bg-canvas)]">
                  <div
                    aria-hidden="true"
                    className="select-none py-5 px-4 text-right font-mono text-[15px] leading-7 text-[var(--text-muted)] bg-[var(--bg-surface)] border-r border-[var(--border-muted)]"
                  >
                    {Array.from({ length: lineCount }, (_, idx) => (
                      <div key={idx + 1}>{idx + 1}</div>
                    ))}
                  </div>
                  <CodePre
                    code={fileContent}
                    className="flex-1 p-5 font-mono text-[15px] leading-7 text-[var(--text-primary)] m-0 overflow-x-auto"
                  />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <SystemStatusModal open={statusModalOpen} onClose={() => setStatusModalOpen(false)} />
    </div>
  );
}
