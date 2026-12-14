import React, { useEffect, useState, useCallback, useRef, useMemo, Suspense, lazy } from 'react';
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
  ArrowUpRight,
  ShieldAlert,
  Award,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { searchCurriculum, SEARCH_INDEX } from './searchIndex.js';
import {
  Day1TheoryView,
  Day1ConflictsView,
  StandardDayTheoryView,
  PracticalLabView,
} from './TheoryViews.jsx';
import { DAY_QUIZZES_FR } from './quizDataFr.js';
import { PRACTICAL_LABS_FR } from './practicalDataFr.js';
import { WAR_ROOM_INCIDENTS_FR } from './warRoomDataFr.js';
import { ONPREM_TUTORIALS_FR } from './onpremTutorialsFr.js';
import { CodePre } from './CodeBlock.jsx';
import { computeBootcampProgress } from './progressStore.js';
import { GlossaryDrawer } from './GlossaryDrawer.jsx';

const DayQuizView = lazy(() =>
  import('./QuizView.jsx').then((m) => ({ default: m.DayQuizView }))
);
const SystemStatusModal = lazy(() =>
  import('./SystemStatusModal.jsx').then((m) => ({ default: m.SystemStatusModal }))
);
const AddendumShellView = lazy(() =>
  import('./AddendumView.jsx').then((m) => ({ default: m.AddendumShellView }))
);
const AddendumKubernetesView = lazy(() =>
  import('./AddendumView.jsx').then((m) => ({ default: m.AddendumKubernetesView }))
);
const AddendumJenkinsView = lazy(() =>
  import('./AddendumView.jsx').then((m) => ({ default: m.AddendumJenkinsView }))
);
const AddendumLinuxView = lazy(() =>
  import('./AddendumView.jsx').then((m) => ({ default: m.AddendumLinuxView }))
);
const AddendumOnPremStackView = lazy(() =>
  import('./AddendumView.jsx').then((m) => ({ default: m.AddendumOnPremStackView }))
);
const AddendumIacSqlView = lazy(() =>
  import('./IacSqlView.jsx').then((m) => ({ default: m.AddendumIacSqlView }))
);
const AddendumGlossaryView = lazy(() =>
  import('./AddendumView.jsx').then((m) => ({ default: m.AddendumGlossaryView }))
);
const WarRoomView = lazy(() =>
  import('./MasteryView.jsx').then((m) => ({ default: m.WarRoomView }))
);
const OralTrainerView = lazy(() =>
  import('./OralTrainerView.jsx').then((m) => ({ default: m.OralTrainerView }))
);
const CertificationDashboardView = lazy(() =>
  import('./MasteryView.jsx').then((m) => ({ default: m.CertificationDashboardView }))
);
const CapstoneView = lazy(() =>
  import('./CapstoneView.jsx').then((m) => ({ default: m.CapstoneView }))
);
const ConceptMapView = lazy(() =>
  import('./ConceptMapView.jsx').then((m) => ({ default: m.ConceptMapView }))
);
const ConfigAuditorView = lazy(() =>
  import('./ConfigAuditorView.jsx').then((m) => ({ default: m.ConfigAuditorView }))
);
const DecisionTreesView = lazy(() =>
  import('./DecisionTreesView.jsx').then((m) => ({ default: m.DecisionTreesView }))
);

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
    title: 'Addendum : Ateliers Dédiés & Cours Compagnon (Bash, Kubernetes, Jenkins, On-Premise, OpenTofu/SQL & Glossaire)',
    subtitle: 'Ateliers autonomes pour approfondir la stack souveraine (Gitea, Nexus, SonarQube, Vault, Ansible, Grafana), OpenTofu (IaC), les migrations SQL Expand & Contract, Bash, Minikube et le Glossaire A–Z.',
  },
  capstone: {
    tabLabel: 'Du Code à la Prod',
    title: 'Du Code à la Production : Fil Rouge Tornado, Cartographie DORA / SLO, Auditeur DevSecOps & Arbres de Décision',
    subtitle: 'Parcours complet en 10 phases (de git init au Blue/Green Zero-Downtime & Rollback < 1s), cartographie des 24 concepts + simulateur DORA / SLO, auditeur statique 28 règles et 6 arbres de décision.',
  },
  mastery: {
    tabLabel: 'War Room SRE & Certification',
    title: `War Room SRE (${WAR_ROOM_INCIDENTS_FR.length} Incidents), Oral Senior (25 Cas) & Bilan Certifiant 5 Jours`,
    subtitle: `Diagnostiquez ${WAR_ROOM_INCIDENTS_FR.length} pannes réelles de production, entraînez-vous sur 25 mises en situation d’oral technique Senior (avec Guide Formateur 35h) et éditez votre attestation PDF.`,
  },
};

const DAY_ADDENDUM_LINKS_FR = {
  'day-01': [
    { label: 'Gitea & Webhooks', tab: 'add-onprem', subTab: 'gitea' },
    { label: 'Linux & Permissions', tab: 'add-linux' },
    { label: 'Scripts Bash', tab: 'add-shell' },
    { label: 'Glossaire A–Z', tab: 'add-glossary' },
  ],
  'day-02': [
    { label: 'SonarQube & Trivy', tab: 'add-onprem', subTab: 'sonarqube-trivy' },
    { label: 'Nexus & Harbor', tab: 'add-onprem', subTab: 'nexus-harbor' },
    { label: 'Scripts Bash', tab: 'add-shell' },
    { label: 'Glossaire A–Z', tab: 'add-glossary' },
  ],
  'day-03': [
    { label: 'Nexus & Harbor', tab: 'add-onprem', subTab: 'nexus-harbor' },
    { label: 'SonarQube & Trivy', tab: 'add-onprem', subTab: 'sonarqube-trivy' },
    { label: 'Kubernetes / Minikube', tab: 'add-k8s' },
    { label: 'Linux & Permissions', tab: 'add-linux' },
  ],
  'day-04': [
    { label: 'Jenkins LTS complet', tab: 'add-jenkins' },
    { label: 'HashiCorp Vault', tab: 'add-onprem', subTab: 'vault' },
    { label: 'Gitea & Webhooks', tab: 'add-onprem', subTab: 'gitea' },
    { label: 'Scripts Bash', tab: 'add-shell' },
  ],
  'day-05': [
    { label: 'Ansible & ArgoCD', tab: 'add-onprem', subTab: 'ansible-argocd' },
    { label: 'Prometheus & Grafana', tab: 'add-onprem', subTab: 'observability' },
    { label: 'OpenTofu & SQL', tab: 'add-iac-sql' },
    { label: 'Kubernetes / Minikube', tab: 'add-k8s' },
  ],
};

const VALID_TABS_BY_DAY = {
  'day-01': ['theory', 'conflicts', 'practical', 'files', 'quiz'],
  'day-02': ['theory', 'practical', 'files', 'quiz'],
  'day-03': ['theory', 'practical', 'files', 'quiz'],
  'day-04': ['theory', 'practical', 'files', 'quiz'],
  'day-05': ['theory', 'practical', 'files', 'quiz'],
  addendum: ['add-shell', 'add-k8s', 'add-jenkins', 'add-linux', 'add-onprem', 'add-iac-sql', 'add-glossary'],
  capstone: ['e2e', 'concepts', 'auditor', 'decisions'],
  mastery: ['war-room', 'oral-trainer', 'certification'],
};

const DEFAULT_TAB_BY_DAY = {
  'day-01': 'theory',
  'day-02': 'theory',
  'day-03': 'theory',
  'day-04': 'theory',
  'day-05': 'theory',
  addendum: 'add-shell',
  capstone: 'e2e',
  mastery: 'war-room',
};

const VALID_ONPREM_SUBTABS = new Set(['overview', ...ONPREM_TUTORIALS_FR.map((t) => t.id)]);

function normalizeRoute(d, t, sub) {
  const dayId = Object.prototype.hasOwnProperty.call(VALID_TABS_BY_DAY, d) ? d : 'day-01';
  const allowedTabs = VALID_TABS_BY_DAY[dayId];
  const tab = t && allowedTabs.includes(t) ? t : DEFAULT_TAB_BY_DAY[dayId];
  const subTab = sub && VALID_ONPREM_SUBTABS.has(sub) ? sub : 'overview';
  return { dayId, tab, subTab };
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    const attr = document.documentElement.getAttribute('data-theme');
    return attr === 'dark' ? 'dark' : 'light';
  });

  const [curriculum, setCurriculum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isStaticHosting, setIsStaticHosting] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.location.hostname.endsWith('github.io') ||
        window.location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '') !== '')
  );
  const isStaticHostingRef = useRef(isStaticHosting);
  const staticDayCacheRef = useRef({});

  const enableStaticHosting = useCallback(() => {
    isStaticHostingRef.current = true;
    setIsStaticHosting(true);
  }, []);

  const parseInitialHash = useCallback(() => {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return { dayId: 'day-01', tab: 'theory', subTab: 'overview' };
    const [d, t, sub] = raw.split('/');
    return normalizeRoute(d, t, sub);
  }, []);

  const initialRoute = useMemo(parseInitialHash, [parseInitialHash]);
  const didSyncInitialHashRef = useRef(false);

  const [selectedDayId, setSelectedDayId] = useState(initialRoute.dayId);
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [onPremSubTab, setOnPremSubTab] = useState(initialRoute.subTab);
  const [showLeftSidebar, setShowLeftSidebar] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [glossaryDrawerOpen, setGlossaryDrawerOpen] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedFileContent, setCopiedFileContent] = useState(false);
  const [progress, setProgress] = useState(computeBootcampProgress);

  useEffect(() => {
    const refreshProgress = () => setProgress(computeBootcampProgress());
    window.addEventListener('bootcamp:progress-updated', refreshProgress);
    window.addEventListener('storage', refreshProgress);
    return () => {
      window.removeEventListener('bootcamp:progress-updated', refreshProgress);
      window.removeEventListener('storage', refreshProgress);
    };
  }, []);

  useEffect(() => {
    const suffix =
      selectedDayId === 'addendum' && activeTab === 'add-onprem' ? `/${onPremSubTab}` : '';
    const nextHash = `#${selectedDayId}/${activeTab}${suffix}`;
    if (window.location.hash !== nextHash) {
      if (!didSyncInitialHashRef.current) {
        window.history.replaceState(null, '', nextHash);
      } else {
        window.history.pushState(null, '', nextHash);
      }
    }
    didSyncInitialHashRef.current = true;
  }, [selectedDayId, activeTab, onPremSubTab]);

  useEffect(() => {
    const onRouteSync = () => {
      const parsed = parseInitialHash();
      setSelectedDayId(parsed.dayId);
      setActiveTab(parsed.tab);
      setOnPremSubTab(parsed.subTab);
    };
    window.addEventListener('hashchange', onRouteSync);
    window.addEventListener('popstate', onRouteSync);
    return () => {
      window.removeEventListener('hashchange', onRouteSync);
      window.removeEventListener('popstate', onRouteSync);
    };
  }, [parseInitialHash]);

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
      } else if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        (e.key.toLowerCase() === 'g' || e.code === 'KeyG')
      ) {
        e.preventDefault();
        setGlossaryDrawerOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setGlossaryDrawerOpen(false);
        setStatusModalOpen(false);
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
  const loadedFileDayRef = useRef('');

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
    setLoading(true);
    try {
      if (!isStaticHostingRef.current) {
        try {
          const res = await fetch('./api/curriculum');
          if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
            const data = await res.json();
            if (data?.staticMode) {
              enableStaticHosting();
            }
            setCurriculum(data);
            setLoadError(null);
            return data;
          }
        } catch {
          // Bascule transparente vers le bundle statique pré-généré
        }
      }

      const staticRes = await fetch('./static-api/curriculum.json');
      if (!staticRes.ok) throw new Error(`HTTP ${staticRes.status}`);
      const staticData = await staticRes.json();
      enableStaticHosting();
      setCurriculum(staticData);
      setLoadError(null);
      return staticData;
    } catch (err) {
      setLoadError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [enableStaticHosting]);

  const loadFromStaticBundle = useCallback(async (dayId, relPath) => {
    let bundle = staticDayCacheRef.current[dayId];
    if (!bundle) {
      const res = await fetch(`./static-api/days/${encodeURIComponent(dayId)}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      bundle = await res.json();
      staticDayCacheRef.current[dayId] = bundle;
    }
    const content = bundle?.files?.[relPath];
    if (typeof content !== 'string') {
      throw new Error(`Fichier introuvable : ${relPath}`);
    }
    setSelectedFilePath(relPath);
    setFileContent(content);
  }, []);

  const loadDayFile = useCallback(
    async (dayId, relPath) => {
      loadedFileDayRef.current = dayId;
      setFileLoading(true);
      try {
        if (!isStaticHostingRef.current) {
          let apiData = null;
          try {
            const res = await fetch(
              `./api/days/${encodeURIComponent(dayId)}/file?path=${encodeURIComponent(relPath)}`
            );
            if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
              apiData = await res.json();
            }
          } catch {
            // Bascule transparente vers le bundle statique pré-généré
          }
          if (apiData && typeof apiData.content === 'string') {
            setSelectedFilePath(apiData.path || relPath);
            setFileContent(apiData.content);
            return;
          }
          enableStaticHosting();
        }
        await loadFromStaticBundle(dayId, relPath);
      } catch (err) {
        setFileContent(`Impossible de charger le fichier : ${err.message}`);
      } finally {
        setFileLoading(false);
      }
    },
    [enableStaticHosting, loadFromStaticBundle]
  );

  useEffect(() => {
    fetchCurriculum();
  }, [fetchCurriculum]);

  useEffect(() => {
    if (!curriculum?.days?.length) return;
    if (loadedFileDayRef.current === selectedDayId) return;
    const target = curriculum.days.find((d) => d.id === selectedDayId);
    if (target?.defaultFile) {
      loadDayFile(target.id, target.defaultFile);
    } else {
      loadedFileDayRef.current = selectedDayId;
      setSelectedFilePath('');
      setFileContent('');
      setShowLeftSidebar(false);
    }
  }, [curriculum, selectedDayId, loadDayFile]);

  const CAPSTONE_VIRTUAL_DAY = useMemo(
    () => ({ id: 'capstone', dayNumber: 7, folder: 'code-to-production', defaultFile: '', files: [] }),
    []
  );
  const MASTERY_VIRTUAL_DAY = useMemo(
    () => ({ id: 'mastery', dayNumber: 8, folder: 'war-room-sre', defaultFile: '', files: [] }),
    []
  );
  const navDays = useMemo(
    () =>
      curriculum?.days ? [...curriculum.days, CAPSTONE_VIRTUAL_DAY, MASTERY_VIRTUAL_DAY] : [],
    [curriculum, CAPSTONE_VIRTUAL_DAY, MASTERY_VIRTUAL_DAY]
  );

  const currentDay =
    selectedDayId === 'capstone'
      ? CAPSTONE_VIRTUAL_DAY
      : selectedDayId === 'mastery'
      ? MASTERY_VIRTUAL_DAY
      : curriculum?.days?.find((d) => d.id === selectedDayId) || curriculum?.days?.[0];
  const isDay1 = currentDay?.id === 'day-01';
  const isAddendum = currentDay?.id === 'addendum';
  const isCapstone = currentDay?.id === 'capstone';
  const isMastery = currentDay?.id === 'mastery';
  const hasCodeFiles = Boolean(currentDay?.files?.length);
  const hasPracticalLab = currentDay ? Boolean(PRACTICAL_LABS_FR[currentDay.id]) : false;
  const hasQuiz = currentDay ? Boolean(DAY_QUIZZES_FR[currentDay.id]) : false;
  const dayHeader = currentDay ? DAY_HEADERS_FR[currentDay.id] : null;
  const lineCount = fileContent ? fileContent.split('\n').length : 1;
  const slidesDeckTarget =
    isAddendum && activeTab === 'add-glossary'
      ? 'acronyms'
      : isAddendum && activeTab === 'add-iac-sql'
      ? 'addendum&slide=48'
      : isCapstone
      ? 'capstone'
      : isMastery
      ? 'intro'
      : currentDay?.id || 'day-01';

  const anchorTimerRef = useRef(null);

  const scrollToAnchor = useCallback((anchorId) => {
    if (anchorTimerRef.current) {
      clearTimeout(anchorTimerRef.current);
      anchorTimerRef.current = null;
    }
    if (!anchorId) {
      window.__bootcampPendingAnchor = null;
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    window.__bootcampPendingAnchor = anchorId;
    let attempts = 0;
    const tryScrollToAnchor = () => {
      attempts += 1;
      window.dispatchEvent(
        new CustomEvent('bootcamp:open-chapter', { detail: { id: anchorId } })
      );
      requestAnimationFrame(() => {
        const el = document.getElementById(anchorId);
        const isVisible = Boolean(
          el && (el.offsetParent !== null || el.getClientRects().length > 0)
        );
        const hasCollapsedHeader = Boolean(
          el &&
            el.querySelector(
              ':scope > button[aria-expanded="false"], :scope > div > button[aria-expanded="false"]'
            )
        );
        if (isVisible && !hasCollapsedHeader) {
          window.__bootcampPendingAnchor = null;
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (attempts < 40) {
          anchorTimerRef.current = setTimeout(tryScrollToAnchor, 40);
        } else {
          window.__bootcampPendingAnchor = null;
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      });
    };
    anchorTimerRef.current = setTimeout(tryScrollToAnchor, 30);
  }, []);

  const navigateTo = useCallback(
    (dayId, tab, subTab, anchorId) => {
      const normalized = normalizeRoute(dayId, tab, subTab);
      const target = curriculum?.days?.find((d) => d.id === normalized.dayId);
      setSelectedDayId(normalized.dayId);
      setActiveTab(normalized.tab);
      if (normalized.dayId === 'addendum' && normalized.tab === 'add-onprem') {
        setOnPremSubTab(normalized.subTab);
      }
      if (target?.defaultFile) {
        loadDayFile(target.id, target.defaultFile);
      } else {
        loadedFileDayRef.current = normalized.dayId;
        setSelectedFilePath('');
        setFileContent('');
        setShowLeftSidebar(false);
      }
      scrollToAnchor(anchorId);
    },
    [curriculum, loadDayFile, scrollToAnchor]
  );

  const handleSelectDay = (day) => {
    window.__bootcampPendingAnchor = null;
    setSelectedDayId(day.id);
    if (day.id === 'addendum') {
      setActiveTab('add-shell');
    } else if (day.id === 'capstone') {
      setActiveTab('e2e');
    } else if (day.id === 'mastery') {
      setActiveTab('war-room');
    } else {
      setActiveTab('theory');
    }
    if (day.defaultFile) {
      loadDayFile(day.id, day.defaultFile);
    } else {
      loadedFileDayRef.current = day.id;
      setSelectedFilePath('');
      setFileContent('');
      setShowLeftSidebar(false);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectFile = (relPath) => {
    if (!currentDay) return;
    setActiveTab('files');
    loadDayFile(currentDay.id, relPath);
  };

  const handleSelectSearchResult = (result) => {
    setSearchOpen(false);
    setSearchQuery('');
    navigateTo(result.dayId, result.tab, result.subTab, result.anchorId);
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
              onClick={() => navigateTo('mastery', 'war-room')}
              title={`Ouvrir la War Room SRE (${WAR_ROOM_INCIDENTS_FR.length} incidents réels) & le Bilan Certifiant 5 Jours`}
              className="btn"
            >
              <ShieldAlert className="w-4 h-4 text-[var(--accent-fg)]" />
              <span className="hidden xl:inline">War Room</span>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {progress.corePct}%
              </span>
            </button>

            <button
              type="button"
              onClick={() => setGlossaryDrawerOpen(true)}
              title="Ouvrir le Glossaire Express par-dessus votre lecture sans perdre votre position (Alt+G)"
              className="btn"
            >
              <BookOpen className="w-4 h-4 text-[var(--accent-fg)]" />
              <span className="hidden lg:inline">Glossaire</span>
            </button>

            <a
              href={`./slides.html?day=${slidesDeckTarget}`}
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
            {navDays.map((day) => {
              const isSelected = day.id === currentDay.id;
              const dProg = progress.ByDay?.[day.id];
              const started = dProg && (dProg.labDone > 0 || dProg.quizAnswered > 0);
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
                  {day.id === 'capstone' && (
                    <Layers className="w-4 h-4 text-[var(--accent-fg)] shrink-0" />
                  )}
                  {day.id === 'mastery' && (
                    <Award className="w-4 h-4 text-[var(--accent-fg)] shrink-0" />
                  )}
                  <span>{DAY_HEADERS_FR[day.id]?.tabLabel || `Jour ${day.dayNumber}`}</span>
                  {day.id === 'capstone' && progress.capstoneDone > 0 && (
                    <span
                      className={`font-mono text-xs ${
                        progress.capstoneDone === progress.capstoneTotal
                          ? 'text-[var(--success-fg)] font-semibold'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {progress.capstoneDone}/{progress.capstoneTotal}
                    </span>
                  )}
                  {dProg?.dayCertified ? (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-[var(--success-fg)] shrink-0"
                      title="TP et Quiz validés"
                    />
                  ) : started ? (
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {dProg.labDone}/{dProg.labTotal}
                    </span>
                  ) : null}
                  {day.id === 'mastery' && progress.warRoomSolved > 0 && (
                    <span className="font-mono text-xs text-[var(--success-fg)]">
                      {progress.warRoomSolved}/{progress.warRoomTotal}
                    </span>
                  )}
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
          <div
            className={`px-6 sm:px-10 pt-6 border-b border-[var(--border-default)] bg-[var(--bg-surface)] ${
              isMastery && activeTab === 'certification' ? 'no-print' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <div className="text-[15px] text-[var(--text-secondary)]">
                {isCapstone
                  ? 'Synthèse Finale du Bootcamp (Bout-en-Bout)'
                  : isMastery
                  ? 'Évaluation Finale & Astreinte SRE'
                  : isAddendum
                  ? 'Cours Compagnon'
                  : `Jour ${currentDay.dayNumber} sur 5`}{' '}
                · <code className="font-mono text-sm">{currentDay.folder}/</code>
              </div>
              <a
                href={`./slides.html?day=${slidesDeckTarget}`}
                className="btn btn-primary"
                title="Ouvrir le diaporama HTML plein écran de cette journée avant de plonger dans le cours"
              >
                <Presentation className="w-4 h-4" />
                <span>
                  {isCapstone
                    ? 'Slides Du Code à la Prod (Plein Écran)'
                    : isMastery
                    ? 'Slides Fondements DevOps (Plein Écran)'
                    : isAddendum && activeTab === 'add-glossary'
                    ? 'Slides Acronymes DevOps (Plein Écran)'
                    : isAddendum && activeTab === 'add-iac-sql'
                    ? 'Slides OpenTofu & SQL (Plein Écran)'
                    : isAddendum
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

            {!isCapstone && !isMastery && !isAddendum && DAY_ADDENDUM_LINKS_FR[currentDay.id] && (
              <div className="mt-3 px-3.5 py-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] no-print">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <BookOpen className="w-3.5 h-3.5 shrink-0 text-[var(--accent-fg)]" />
                  <span>
                    <strong className="font-semibold text-[var(--text-primary)]">
                      Un sujet vous paraît court ou résumé ici ?
                    </strong>{' '}
                    Les ateliers complets et commandes détaillées sont regroupés dans l’Addendum :
                  </span>
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {DAY_ADDENDUM_LINKS_FR[currentDay.id].map((link) => (
                    <button
                      key={`${link.tab}-${link.subTab || ''}`}
                      type="button"
                      onClick={() => {
                        setSelectedDayId('addendum');
                        setActiveTab(link.tab);
                        if (link.tab === 'add-onprem' && link.subTab) {
                          setOnPremSubTab(link.subTab);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--accent-fg)] hover:border-[var(--accent-fg)] font-medium cursor-pointer"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isCapstone ? (
              <div className="flex flex-wrap items-center gap-7 mt-5 no-print">
                <button
                  onClick={() => setActiveTab('e2e')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'e2e'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  1. Fil Rouge Tornado (10 Phases) ({progress.capstoneDone}/{progress.capstoneTotal})
                </button>
                <button
                  onClick={() => setActiveTab('concepts')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'concepts'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  2. Cartographie &amp; Simulateur DORA / SLO
                </button>
                <button
                  onClick={() => setActiveTab('auditor')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'auditor'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  3. Auditeur DevSecOps (28 Règles)
                </button>
                <button
                  onClick={() => setActiveTab('decisions')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'decisions'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  4. Arbres de Décision (6 Choix Clés)
                </button>
              </div>
            ) : isMastery ? (
              <div className="flex flex-wrap items-center gap-7 mt-5 no-print">
                <button
                  onClick={() => setActiveTab('war-room')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'war-room'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  1. War Room SRE ({WAR_ROOM_INCIDENTS_FR.length} Incidents) ({progress.warRoomSolved}/{progress.warRoomTotal})
                </button>
                <button
                  onClick={() => setActiveTab('oral-trainer')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'oral-trainer'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  2. Oral Senior (25 Cas) &amp; Guide Formateur ({progress.oralMastered}/{progress.oralTotal})
                </button>
                <button
                  onClick={() => setActiveTab('certification')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'certification'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  3. Bilan &amp; Attestation PDF ({progress.corePct} %)
                </button>
              </div>
            ) : isAddendum ? (
              <div className="flex flex-wrap items-center gap-7 mt-5 no-print">
                <button
                  onClick={() => setActiveTab('add-shell')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-shell'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  1. Scripting Shell &amp; Bash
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
                  4. Linux, Réseau &amp; Docker Compose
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
                  onClick={() => setActiveTab('add-iac-sql')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-iac-sql'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  6. OpenTofu (IaC) &amp; Migrations SQL
                </button>
                <button
                  onClick={() => setActiveTab('add-glossary')}
                  className={`pb-3 text-[15px] border-b-2 cursor-pointer ${
                    activeTab === 'add-glossary'
                      ? 'border-[var(--accent-fg)] font-semibold text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  7. Glossaire DevOps
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-7 mt-5 no-print">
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
                      ? `5. Quiz & Certification (${DAY_QUIZZES_FR[currentDay.id]?.questions?.length || 12} Q)`
                      : `4. Quiz & Certification (${DAY_QUIZZES_FR[currentDay.id]?.questions?.length || 12} Q)`}
                  </button>
                )}
              </div>
            )}
          </div>

          <Suspense
            fallback={
              <div className="p-10 flex items-center justify-center gap-2 text-base text-[var(--text-secondary)]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Chargement du module...</span>
              </div>
            }
          >
          {isCapstone && activeTab === 'concepts' ? (
            <ConceptMapView onNavigate={navigateTo} />
          ) : isCapstone && activeTab === 'auditor' ? (
            <ConfigAuditorView onNavigate={navigateTo} />
          ) : isCapstone && activeTab === 'decisions' ? (
            <DecisionTreesView onNavigate={navigateTo} />
          ) : isCapstone ? (
            <CapstoneView onNavigate={navigateTo} />
          ) : isMastery && activeTab === 'oral-trainer' ? (
            <OralTrainerView onNavigate={navigateTo} />
          ) : isMastery && activeTab === 'certification' ? (
            <CertificationDashboardView onNavigate={navigateTo} />
          ) : isMastery ? (
            <WarRoomView onNavigate={navigateTo} />
          ) : isAddendum && activeTab === 'add-shell' ? (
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
          ) : isAddendum && activeTab === 'add-iac-sql' ? (
            <AddendumIacSqlView />
          ) : isAddendum && activeTab === 'add-glossary' ? (
            <AddendumGlossaryView />
          ) : isAddendum ? (
            <AddendumShellView />
          ) : activeTab === 'conflicts' && isDay1 ? (
            <Day1ConflictsView onOpenPracticalTab={() => navigateTo('day-01', 'practical')} />
          ) : activeTab === 'practical' && hasPracticalLab ? (
            <PracticalLabView dayId={currentDay.id} isStaticHosting={isStaticHosting} />
          ) : activeTab === 'quiz' && hasQuiz ? (
            <DayQuizView key={currentDay.id} dayId={currentDay.id} />
          ) : activeTab === 'files' && hasCodeFiles ? (
            <div className="flex-1 flex flex-col min-h-[480px]">
              <div className="px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2">
                <code className="font-mono text-[15px] text-[var(--text-secondary)] truncate">
                  {currentDay.folder}/{selectedFilePath}
                </code>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!fileContent || fileLoading}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(fileContent);
                        setCopiedFileContent(true);
                        setTimeout(() => setCopiedFileContent(false), 1800);
                      } catch {
                        // ignore
                      }
                    }}
                    className="btn text-xs"
                    title="Copier l'intégralité de ce fichier pour le coller dans nano sur votre VM Ubuntu"
                  >
                    {copiedFileContent ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                        <span>Contenu copié (nano)</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier le fichier (nano)</span>
                      </>
                    )}
                  </button>
                  <a
                    href={
                      isStaticHosting
                        ? `./static-api/bundles/${currentDay.folder}.tar.gz`
                        : `./api/days/${currentDay.id}/bundle.tar.gz`
                    }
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
                      const baseUrl = new URL('.', window.location.href).href;
                      const bundleUrl = isStaticHosting
                        ? `${baseUrl}static-api/bundles/${currentDay.id}-flat.tar.gz`
                        : `${baseUrl}api/days/${currentDay.id}/bundle.tar.gz?flat=1`;
                      const cmd = `mkdir -p ~/bootcamp-cicd/pulse-order && cd ~/bootcamp-cicd/pulse-order && curl -fsSL ${bundleUrl} | tar -xz`;
                      try {
                        await navigator.clipboard.writeText(cmd);
                        setCopiedCurl(true);
                        setTimeout(() => setCopiedCurl(false), 1800);
                      } catch {
                        // ignore
                      }
                    }}
                    className="btn text-xs"
                    title="Copier la commande curl | tar -xz pour récupérer ce dossier en 1 seconde sur votre VM Ubuntu"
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
          ) : isDay1 ? (
            <Day1TheoryView
              onOpenConflictsTab={() => navigateTo('day-01', 'conflicts')}
              onOpenPracticalTab={() => navigateTo('day-01', 'practical')}
              onOpenGlossary={() => navigateTo('addendum', 'add-glossary')}
            />
          ) : (
            <StandardDayTheoryView
              dayId={currentDay.id}
              onOpenPracticalTab={
                hasPracticalLab ? () => navigateTo(currentDay.id, 'practical') : undefined
              }
              onOpenGlossary={() => navigateTo('addendum', 'add-glossary')}
            />
          )}
          </Suspense>
        </main>
      </div>

      {statusModalOpen && (
        <Suspense fallback={null}>
          <SystemStatusModal open={statusModalOpen} onClose={() => setStatusModalOpen(false)} />
        </Suspense>
      )}

      <GlossaryDrawer
        open={glossaryDrawerOpen}
        currentDayId={selectedDayId}
        onClose={() => setGlossaryDrawerOpen(false)}
        onOpenFullPage={() => navigateTo('addendum', 'add-glossary')}
      />
    </div>
  );
}
