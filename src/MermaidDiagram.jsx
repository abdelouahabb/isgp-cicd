import React, { useEffect, useId, useRef, useState } from 'react';

let mermaidPromise = null;
let mermaidRenderQueue = Promise.resolve();

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((m) => m.default);
  }
  return mermaidPromise;
}

function enqueueMermaidRender(task) {
  const run = mermaidRenderQueue.then(task, task);
  mermaidRenderQueue = run.catch(() => {});
  return run;
}

function getThemeVariables(isDark) {
  if (isDark) {
    return {
      darkMode: true,
      background: '#0d1117',
      primaryColor: '#161b22',
      primaryTextColor: '#e6edf3',
      primaryBorderColor: '#30363d',
      secondaryColor: '#1c2128',
      secondaryTextColor: '#e6edf3',
      secondaryBorderColor: '#30363d',
      tertiaryColor: '#161b22',
      tertiaryTextColor: '#8b949e',
      tertiaryBorderColor: '#30363d',
      lineColor: '#8b949e',
      textColor: '#e6edf3',
      mainBkg: '#161b22',
      nodeBorder: '#30363d',
      clusterBkg: '#0d1117',
      clusterBorder: '#30363d',
      edgeLabelBackground: '#0d1117',
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
      fontSize: '16px',
      git0: '#2f81f7',
      git1: '#3fb950',
      git2: '#d29922',
      gitBranchLabel0: '#ffffff',
      gitBranchLabel1: '#ffffff',
      gitBranchLabel2: '#ffffff',
      commitLabelColor: '#e6edf3',
      commitLabelBackground: '#161b22',
    };
  }

  return {
    darkMode: false,
    background: '#ffffff',
    primaryColor: '#f6f8fa',
    primaryTextColor: '#1f2328',
    primaryBorderColor: '#d0d7de',
    secondaryColor: '#eff2f5',
    secondaryTextColor: '#1f2328',
    secondaryBorderColor: '#d0d7de',
    tertiaryColor: '#ffffff',
    tertiaryTextColor: '#59636e',
    tertiaryBorderColor: '#d0d7de',
    lineColor: '#59636e',
    textColor: '#1f2328',
    mainBkg: '#f6f8fa',
    nodeBorder: '#d0d7de',
    clusterBkg: '#ffffff',
    clusterBorder: '#d0d7de',
    edgeLabelBackground: '#ffffff',
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
    fontSize: '16px',
    git0: '#0969da',
    git1: '#1a7f37',
    git2: '#9a6700',
    gitBranchLabel0: '#ffffff',
    gitBranchLabel1: '#ffffff',
    gitBranchLabel2: '#ffffff',
    commitLabelColor: '#1f2328',
    commitLabelBackground: '#f6f8fa',
  };
}

export function MermaidDiagram({ chart, caption }) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const renderCounterRef = useRef(0);
  const [svg, setSvg] = useState('');
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState(() =>
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  );

  // Sync automatically whenever Day/Night mode toggles
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      setTheme(next);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      if (!chart) return;
      renderCounterRef.current += 1;
      const id = `mmd-${reactId}-${renderCounterRef.current}`;
      try {
        const renderedSvg = await enqueueMermaidRender(async () => {
          const mermaid = await loadMermaid();
          if (cancelled) return '';
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            theme: 'base',
            themeVariables: getThemeVariables(theme === 'dark'),
            flowchart: { curve: 'basis', htmlLabels: false },
          });
          const { svg: nextSvg } = await mermaid.render(id, chart.trim());
          return nextSvg;
        });
        if (!cancelled && renderedSvg) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        document.getElementById(id)?.remove();
        document.getElementById(`d${id}`)?.remove();
        if (!cancelled) {
          setError(err?.message || 'Erreur de rendu Mermaid');
        }
      }
    }

    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, theme, reactId]);

  if (error) {
    return (
      <div className="p-4 border border-[var(--border-default)] rounded-md bg-[var(--danger-subtle)] text-[var(--danger-fg)] text-sm font-mono">
        Erreur diagramme Mermaid : {error}
      </div>
    );
  }

  return (
    <figure className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden">
      <div
        className="p-4 overflow-x-auto flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {caption && (
        <figcaption className="px-4 py-2.5 bg-[var(--bg-surface)] border-t border-[var(--border-muted)] text-sm text-[var(--text-secondary)]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
