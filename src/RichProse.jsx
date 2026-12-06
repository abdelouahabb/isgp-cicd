import React from 'react';

// Matches real CLI commands (with explicit subcommands/flags), file paths, dotfiles,
// flags, ENV vars, endpoints, and code identifiers inside French prose with zero false positives.
// Strict CLI argument token: flags (-v, --bare, --cov=src), paths/URLs/files/tags (containing /, ., :, =, @, ~, <, >),
// numbers (600, 50, 1), or known DevOps targets (main, origin, HEAD, jenkins, nginx, pulse-order, true, false).
// Never swallows arbitrary French prose words like "ou", "et", "dans", "suffit", "affiche", "bloque", etc.
const CLI_ARG =
  '(?:--?[a-zA-Z0-9][a-zA-Z0-9_.:/=+-]*|[a-zA-Z0-9_.*~<>@-]*[/.:@=~<>][a-zA-Z0-9_.*~<>:@/=-]*|\\d+(?:[smh])?\\b|\\.(?=\\s|$|[.,;!?)]|$)|\\b(?:main|master|origin|HEAD|HEAD~1|nano|vim|jenkins|nginx|gitea|vault|appuser|pulse-order|pulse-api|true|false|input|zebra|zdiff3)\\b)';

const INLINE_CODE_REGEX = new RegExp(
  [
    // 1. Full URLs, SSH git remotes, and pinned GitHub Actions (never chopped on @ or /)
    '(?:https?|file):\\/\\/[a-zA-Z0-9_.:/@~-]+',
    '\\bssh\\s+-T\\s+[a-zA-Z0-9_.-]+@[a-zA-Z0-9_.-]+',
    '\\bgit@[a-zA-Z0-9_.-]+:[a-zA-Z0-9_./-]+',
    '\\bactions\\/[a-zA-Z0-9_.-]+@[a-zA-Z0-9_.-]+',
    // 2. Explicit DevOps CLI commands with strict CLI_ARG tails (zero French word swallowing)
    `\\bgit\\s+(?:init|clone|status|add|commit|push|pull|fetch|switch|checkout|branch|merge|rebase|cherry-pick|stash|restore|reset|revert|reflog|rm|mv|tag|log|diff|show|blame|bisect|remote|config|gc|prune|fsck|clean|cat-file|count-objects|update-index|filter-repo|lfs|rev-list|rev-parse)\\b(?:\\s+${CLI_ARG}){0,4}`,
    `\\bdocker\\s+(?:build|run|ps|logs|exec|inspect|stats|images|history|rm|restart|stop|start|tag|push|pull|login|system|compose|save|load)(?:\\s+${CLI_ARG}){0,4}`,
    `\\bkubectl\\s+(?:apply|get|describe|logs|exec|scale|rollout|set|patch|delete|edit|port-forward)(?:\\s+${CLI_ARG}){0,4}`,
    `\\bminikube\\s+(?:start|stop|status|service|image|docker-env|dashboard)(?:\\s+${CLI_ARG}){0,3}`,
    `\\bsudo\\s+(?:apt|systemctl|nginx|certbot|openssl|sysctl|tee|ss|ufw|chown|chmod|journalctl|usermod)(?:\\s+(?:install|update|upgrade|reload|restart|status|enable|edit|req|x509|${CLI_ARG})){0,4}`,
    `\\b(?:pip\\s+(?:install|download|freeze|list)\\b|ruff\\s+(?:check|format)\\b|trivy\\s+(?:image|config|fs)\\b|ansible-playbook\\b|ansible-vault\\s+(?:encrypt|decrypt|view)\\b|vault\\s+(?:kv\\s+(?:put|get|rollback)|policy\\s+write|token\\s+create|audit\\s+enable|auth\\s+enable)\\b|systemctl\\s+(?:reload|restart|status|enable|edit)\\b|gitea\\s+dump\\b)(?:\\s+${CLI_ARG}){0,4}`,
    `\\b(?:pytest|pip-audit|bandit|python3?|chmod|curl|nginx|certbot|openssl|sha256sum|ssh-keygen|yamllint)\\s+${CLI_ARG}(?:\\s+${CLI_ARG}){0,3}`,
    '\\b(?:set\\s+-[euo]+(?:\\s+-o\\s+pipefail)?\\b|echo\\s+\\$\\?|rm\\s+-rf?\\s+[-a-zA-Z0-9_./]+|ps\\s+aux\\b)',
    // 3. Decorators (only after whitespace/start) & Python function calls with balanced parens
    '(?<=^|[\\s(«\'"`])@[a-zA-Z_][a-zA-Z0-9_.]*|\\b[a-zA-Z_][a-zA-Z0-9_.]*\\([^()]{0,45}\\)',
    // 4. Home/relative paths, known Unix paths/API routes, real dotfiles, and explicit project files (strict boundaries so decimals like 24.04 or French word/word never match)
    '(?<![a-zA-Z0-9À-ÿ_.:])(?:~\\/|\\.\\/)[a-zA-Z0-9_.-]+(?:\\/[a-zA-Z0-9_.*-]+)*',
    '(?<=^|[\\s(«\'"`])\\/(?:etc|var|usr|home|tmp|opt|bin|healthz|api|metrics|dev)[a-zA-Z0-9_./-]*',
    '(?<=^|[\\s(«\'"`])\\.(?:git|gitignore|gitattributes|env|venv|dockerignore|github|gitlab-ci\\.yml|ssh|tar\\.gz|whl|pyc|pack|idx)[a-zA-Z0-9_./-]*',
    '(?<![a-zA-Z0-9À-ÿ_.:/])(?:(?:src|tests|scripts|dist|k8s)\\/[a-zA-Z0-9_.*-]+(?:\\/[a-zA-Z0-9_.*-]+)*|Dockerfile|Jenkinsfile|Makefile|README\\.md|requirements\\.txt|pyproject\\.toml|[a-zA-Z0-9_-]+\\.(?:py|sh|yml|yaml|json|txt|tar\\.gz|tar|gz|zip|onnx|mp4|log|inc|lock|crt|key|j2|conf|ini))\\b',
    // 5. YAML keys/snippets, Git config keys, flags, localhost/IP:port, and UPPER_SNAKE_CASE constants/ENV vars
    "python-version:\\s*'[^']+'|uses:\\s*[a-zA-Z0-9_./@-]+|run:\\s*\\||-\\s+(?:name|run):\\s*\\.{3}",
    '\\b(?:needs:|runs-on:|steps:|jobs:|rules:|if:|strategy\\.matrix|imagePullPolicy(?::\\s*\\w+)?|(?:core|user|init|pull|push|fetch|rerere|diff|merge|credential|gc|http|color|receive)\\.[a-zA-Z0-9_-]+(?:\\s*=\\s*[a-zA-Z0-9_-]+)?|HTTP\\s+[2345]\\d\\d|localhost:\\d+|\\d{1,3}(?:\\.\\d{1,3}){3}(?::\\d+)?|100(?:644|755)|120000)\\b',
    '(?<=^|[\\s(])--[a-zA-Z0-9-]+(?:=[a-zA-Z0-9_./+-]+)?',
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

    // Trim trailing sentence punctuation accidentally attached to a command/URL/path
    while (token.length > 0) {
      if (/\s+:$/.test(token)) {
        token = token.replace(/\s+:$/, '');
      } else if (/[.,;!?]$/.test(token) && !token.endsWith('...')) {
        token = token.slice(0, -1);
      } else if (token.endsWith(')')) {
        const opens = (token.match(/\(/g) || []).length;
        const closes = (token.match(/\)/g) || []).length;
        if (closes > opens) {
          token = token.slice(0, -1);
        } else {
          break;
        }
      } else {
        break;
      }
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
 * Finds the index of the first top-level colon (": ") outside parentheses and guillemets,
 * so patterns like "(ex : runs-on: ubuntu-latest)" or "(if: / rules:)" are never split mid-phrase.
 */
function findTopLevelColon(str) {
  let parenDepth = 0;
  let guillemetDepth = 0;
  for (let i = 0; i < str.length - 1; i++) {
    const ch = str[i];
    if (ch === '(') parenDepth++;
    else if (ch === ')' && parenDepth > 0) parenDepth--;
    else if (ch === '«') guillemetDepth++;
    else if (ch === '»' && guillemetDepth > 0) guillemetDepth--;
    else if (ch === ':' && parenDepth === 0 && guillemetDepth === 0 && /\s/.test(str[i + 1])) {
      return i;
    }
  }
  return -1;
}

/**
 * Formats a bullet item in ParagraphList ("• Label : description"),
 * bolding only a clean top-level label outside parentheses/quotes.
 */
function renderBulletWithLead(text) {
  const trimmed = text.trim();
  const colonIdx = findTopLevelColon(trimmed);
  if (colonIdx >= 3 && colonIdx <= 105) {
    const lead = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 1).trim();
    if (lead && rest && !/[.!?]\s/.test(lead) && !lead.includes('http')) {
      return (
        <>
          <strong className="font-semibold text-[var(--text-primary)]">
            <InlineCodeText text={lead} /> :
          </strong>{' '}
          <InlineCodeText text={rest} />
        </>
      );
    }
  }
  return <InlineCodeText text={trimmed} />;
}

/**
 * Formats a prose sentence inside SubTopicList (which already has its own <h3> subtitle).
 * Only bolds explicit callout prefixes (ATTENTION :, IMPORTANT :, ASTUCE :) or numbered step markers (1) ...),
 * never splitting normal French sentences or inline YAML/code examples on colons.
 */
function renderSubTopicSentence(text) {
  const trimmed = text.trim();
  const calloutMatch = trimmed.match(
    /^(ATTENTION(?:\s+AU\s+PIÈGE(?:\s+N°\d+)?)?|IMPORTANT|ASTUCE|CONSEIL)\s*:\s+(.+)$/
  );
  if (calloutMatch) {
    return (
      <>
        <strong className="font-semibold text-[var(--text-primary)]">
          {calloutMatch[1]} :
        </strong>{' '}
        <InlineCodeText text={calloutMatch[2]} />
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
              <li key={bi}>{renderBulletWithLead(item)}</li>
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
                  <li key={bi}>{renderSubTopicSentence(b)}</li>
                ))}
              </ul>
            ) : (
              <p className="text-base text-[var(--text-secondary)] leading-7">
                {renderSubTopicSentence(bullets[0] || '')}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
