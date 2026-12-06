import React from 'react';

// Matches real CLI commands (with explicit subcommands/flags), file paths, dotfiles,
// flags, ENV vars, endpoints, and code identifiers inside French prose with zero false positives.
const INLINE_CODE_REGEX = new RegExp(
  [
    // 1. Explicit DevOps CLI commands (strict subcommands/flags so French prose like "git est..." never matches)
    '\\bgit\\s+(?:init|clone|status|add|commit|push|pull|fetch|switch|checkout|branch|merge|rebase|cherry-pick|stash|restore|reset|revert|reflog|rm|mv|tag|log|diff|show|blame|bisect|remote|config|gc|prune|cat-file|count-objects|update-index|filter-repo|lfs|rev-list)(?:\\s+[-a-zA-Z0-9_./:@*=+~<>]+){0,4}',
    '\\bdocker\\s+(?:build|run|ps|logs|exec|inspect|stats|images|history|rm|tag|push|pull|login|system|compose)(?:\\s+[-a-zA-Z0-9_./:@*=+~<>]+){0,4}',
    '\\bkubectl\\s+(?:apply|get|describe|logs|exec|scale|rollout|set|patch|delete)(?:\\s+[-a-zA-Z0-9_./:@*=+~<>]+){0,4}',
    '\\bminikube\\s+(?:start|stop|status|service|image|docker-env|dashboard)(?:\\s+[-a-zA-Z0-9_./:@*=+~<>]+){0,3}',
    '\\bsudo\\s+(?:apt|systemctl|nginx|certbot|tee|ss|ufw|chown|journalctl|usermod)(?:\\s+[-a-zA-Z0-9_./:@*=+~<>]+){0,4}',
    '\\b(?:pytest|ruff|pip-audit|pip|bandit|python3?|chmod|curl|systemctl|nginx|certbot|sha256sum|ssh-keygen|yamllint)\\s+(?:[-a-zA-Z0-9_./:@*=+~]+)(?:\\s+[-a-zA-Z0-9_./:@*=+~]+){0,3}',
    '\\b(?:set\\s+-[euo]+(?:\\s+-o\\s+pipefail)?|echo\\s+\\$\\?|rm\\s+-rf?\\s+[-a-zA-Z0-9_./]+|ps\\s+aux)\\b',
    // 2. Decorators & Python function calls with parens
    '@[a-zA-Z0-9_.]+|\\b[a-zA-Z_][a-zA-Z0-9_.]*\\([^()]{0,40}\\)',
    // 3. Explicit paths, dotfiles, extensions, and API endpoints
    '(?:~\\/|\\.\\/|\\/[a-zA-Z0-9_.-]+(?:\\/[a-zA-Z0-9_.*-]+)*|\\.[a-zA-Z0-9_-]+(?:\\/[a-zA-Z0-9_.*-]+)*|\\b[a-zA-Z0-9_-]+\\/(?:[a-zA-Z0-9_.*-]+\\/?)+|\\b(?:Dockerfile|Makefile|README\\.md|requirements\\.txt|pyproject\\.toml|[a-zA-Z0-9_-]+\\.(?:py|sh|yml|yaml|json|txt|gz|zip|onnx|mp4|log|inc|lock|pack|idx)))',
    // 4. YAML keys, Git config keys, flags, IP:port, and UPPER_SNAKE_CASE constants/ENV vars
    '\\b(?:needs:|runs-on:|strategy\\.matrix|imagePullPolicy(?::\\s*\\w+)?|core\\.[a-z]+(?:\\s*=\\s*\\w+)?|gc\\.[a-zA-Z]+|HTTP\\s+[2345]\\d\\d|\\d{1,3}(?:\\.\\d{1,3}){3}(?::\\d+)?|100(?:644|755)|120000)\\b',
    '(?:^|\\s)(--[a-zA-Z0-9-]+(?:=[a-zA-Z0-9_./+-]+)?)',
    '\\b[A-Z][A-Z0-9]{1,}(?:_[A-Z0-9]+)+\\b',
    '\\b(?:HEAD|SIGTERM|CRLF|LF|PID\\s+1|ValueError|AsyncHTTPTestCase|RequestHandler|OverlayFS|cgroups|ext4|NTFS|stdout|stderr)\\b',
  ].join('|'),
  'g'
);

const CODE_CHIP_CLASS =
  'font-mono font-bold text-[0.9em] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]';

/**
 * Renders inline French prose while highlighting embedded commands, filenames,
 * paths, flags, and code keywords in crisp bold monospace.
 */
export function InlineCodeText({ text }) {
  const str = String(text || '');
  if (!str) return null;

  const nodes = [];
  let lastIndex = 0;
  let key = 0;

  INLINE_CODE_REGEX.lastIndex = 0;
  let match;
  while ((match = INLINE_CODE_REGEX.exec(str)) !== null) {
    let token = match[0];
    let start = match.index;

    // Trim leading whitespace captured by flag branch
    const leadingWs = token.match(/^\s+/);
    if (leadingWs) {
      start += leadingWs[0].length;
      token = token.slice(leadingWs[0].length);
    }

    // Trim trailing sentence punctuation accidentally attached to a command/path
    const trailingPunct = token.match(/[.,;:!?)]+$/);
    if (trailingPunct && !token.endsWith('()') && !token.endsWith('...)')) {
      token = token.slice(0, -trailingPunct[0].length);
    }

    if (!token) continue;

    if (start > lastIndex) {
      nodes.push(str.slice(lastIndex, start));
    }

    nodes.push(
      <code key={key++} className={CODE_CHIP_CLASS}>
        {token}
      </code>
    );

    lastIndex = start + token.length;
  }

  if (lastIndex < str.length) {
    nodes.push(str.slice(lastIndex));
  }

  return <>{nodes}</>;
}

/**
 * Formats a single text segment, bolding a leading "Label :" prefix
 * and highlighting inline code keywords in bold monospace.
 */
function renderBoldLead(text) {
  const trimmed = text.trim();
  const match = trimmed.match(/^([^.!?]{3,75}?)\s*:\s+(.+)$/);
  if (match && !match[1].includes('http') && !match[1].includes('«')) {
    return (
      <>
        <strong className="font-semibold text-[var(--text-primary)]">
          <InlineCodeText text={match[1]} /> :
        </strong>{' '}
        <InlineCodeText text={match[2]} />
      </>
    );
  }
  return <InlineCodeText text={trimmed} />;
}

/**
 * Splits a dense multi-sentence explanation into clean bullet points
 * without breaking on version numbers (3.12, v1.0.0), decimals, or abbreviations.
 */
function splitIntoReadableBullets(text) {
  const raw = String(text || '').trim();
  if (!raw) return [];

  const numberedSplit = raw.split(/\s+(?=(?:\(\d\)|\d\))\s+)/);
  if (numberedSplit.length >= 2) {
    return numberedSplit.map((s) => s.trim()).filter(Boolean);
  }

  const sentences = raw.split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ«])/);
  if (sentences.length <= 1) return [raw];

  return sentences.map((s) => s.trim()).filter(Boolean);
}

/**
 * Renders chapter paragraphs, automatically upgrading consecutive "• ..." items
 * into real semantic <ul> bullet lists with bold lead-ins and bold-mono inline code.
 */
export function ParagraphList({ paragraphs = [] }) {
  const blocks = [];
  let currentBullets = [];

  const flushBullets = () => {
    if (currentBullets.length > 0) {
      blocks.push({ type: 'ul', items: currentBullets });
      currentBullets = [];
    }
  };

  for (const p of paragraphs) {
    const trimmed = String(p || '').trim();
    if (trimmed.startsWith('•')) {
      currentBullets.push(trimmed.replace(/^•\s*/, ''));
    } else {
      flushBullets();
      blocks.push({ type: 'p', text: trimmed });
    }
  }
  flushBullets();

  return (
    <>
      {blocks.map((block, idx) =>
        block.type === 'ul' ? (
          <ul
            key={idx}
            className="list-disc pl-6 space-y-2.5 text-[17px] text-[var(--text-primary)] leading-[1.75]"
          >
            {block.items.map((item, bi) => (
              <li key={bi}>{renderBoldLead(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={idx} className="text-[17px] text-[var(--text-primary)] leading-[1.75]">
            <InlineCodeText text={block.text} />
          </p>
        )
      )}
    </>
  );
}

/**
 * Renders a list of subTopics / fundamentals cleanly as structured bullet cards
 * with bold-mono inline code highlighting.
 */
export function SubTopicList({ items = [] }) {
  return (
    <div className="divide-y divide-[var(--border-muted)] border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)]">
      {items.map((st, idx) => {
        const bullets = Array.isArray(st.bullets)
          ? st.bullets
          : splitIntoReadableBullets(st.text);

        return (
          <div key={idx} className="p-5 sm:p-6 space-y-3">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              <InlineCodeText text={st.subtitle} />
            </h3>
            {bullets.length > 1 ? (
              <ul className="list-disc pl-6 space-y-2 text-base text-[var(--text-secondary)] leading-7">
                {bullets.map((b, bi) => (
                  <li key={bi}>{renderBoldLead(b)}</li>
                ))}
              </ul>
            ) : (
              <p className="text-base text-[var(--text-secondary)] leading-7">
                {renderBoldLead(bullets[0] || '')}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
