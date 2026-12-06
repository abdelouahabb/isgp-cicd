import React from 'react';

/**
 * Formats a single text segment, bolding a leading "Label :" prefix
 * or alert prefix ("ATTENTION...", "Règle d'or :", etc.) for instant scannability.
 */
function renderBoldLead(text) {
  const trimmed = text.trim();
  // Match a concise leading label before " : " (French spacing) or ": "
  const match = trimmed.match(/^([^.!?]{3,75}?)\s*:\s+(.+)$/);
  if (match && !match[1].includes('http') && !match[1].includes('«')) {
    return (
      <>
        <strong className="font-semibold text-[var(--text-primary)]">{match[1]} :</strong>{' '}
        <span>{match[2]}</span>
      </>
    );
  }
  return trimmed;
}

/**
 * Splits a dense multi-sentence explanation into clean bullet points
 * without breaking on version numbers (3.12, v1.0.0), decimals, or abbreviations.
 */
function splitIntoReadableBullets(text) {
  const raw = String(text || '').trim();
  if (!raw) return [];

  // 1. If text uses explicit numbered markers like "1) ... 2) ..." or "(1) ... (2) ..."
  const numberedSplit = raw.split(/\s+(?=(?:\(\d\)|\d\))\s+)/);
  if (numberedSplit.length >= 2) {
    return numberedSplit.map((s) => s.trim()).filter(Boolean);
  }

  // 2. Otherwise split on sentence boundaries (. / ! / ?) followed by a space + uppercase French letter or «
  const sentences = raw.split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ«])/);
  if (sentences.length <= 1) return [raw];

  return sentences.map((s) => s.trim()).filter(Boolean);
}

/**
 * Renders chapter paragraphs, automatically upgrading consecutive "• ..." items
 * into real semantic <ul> bullet lists with bold lead-ins.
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
            {block.text}
          </p>
        )
      )}
    </>
  );
}

/**
 * Renders a list of subTopics / fundamentals cleanly as structured bullet cards
 * so beginners never face a dense wall of text.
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
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{st.subtitle}</h3>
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
