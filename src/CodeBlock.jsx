import React from 'react';

function renderLineWithBoldComments(line) {
  const trimmed = line.trimStart();

  // Full-line comment (# ... or // ...), keeping shebang (#!) normal
  if ((trimmed.startsWith('#') && !trimmed.startsWith('#!')) || trimmed.startsWith('//')) {
    return <span className="font-bold text-[var(--text-primary)]">{line}</span>;
  }

  // Inline shell/Python/YAML comment: whitespace followed by # (skipping quotes)
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle && line[i - 1] !== '\\') {
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble && i > 0 && /\s/.test(line[i - 1])) {
      return (
        <>
          {line.slice(0, i)}
          <span className="font-bold text-[var(--text-primary)]">{line.slice(i)}</span>
        </>
      );
    }
  }

  return line;
}

export function CodePre({ code, className = '' }) {
  const text = typeof code === 'string' ? code : '';
  const lines = text.split('\n');

  return (
    <pre className={className}>
      {lines.map((line, idx) => (
        <React.Fragment key={idx}>
          {renderLineWithBoldComments(line)}
          {idx < lines.length - 1 ? '\n' : null}
        </React.Fragment>
      ))}
    </pre>
  );
}
