/**
 * Extracts clean file contents from step commands containing:
 *   nano <filename>  (or sudo nano <filename>)
 *   # Coller ... / # Ajouter ... :
 *   <file lines>
 * up to the next "# Ouvrir ... avec ... nano", "# --- Après Ctrl+O...",
 * numbered step section header ("# 2. ..." after a blank line), or end of block.
 */
export function extractNanoFiles(commandsText) {
  const raw = String(commandsText || '');
  if (!raw.includes('nano ')) return [];

  const lines = raw.split('\n');
  const extracted = [];

  for (let i = 0; i < lines.length; i++) {
    const nanoMatch = lines[i].trim().match(/^(?:sudo\s+)?nano\s+([^\s]+)$/);
    if (!nanoMatch) continue;

    const fullPath = nanoMatch[1];
    const shortName = fullPath.split('/').pop() || fullPath;
    let startIdx = i + 1;

    // Skip immediate instruction comment (# Coller ... / # Ajouter ...)
    while (
      startIdx < lines.length &&
      /^#\s*(?:Coller|Ajouter)/i.test(lines[startIdx].trim())
    ) {
      startIdx++;
    }

    const bodyLines = [];
    for (let j = startIdx; j < lines.length; j++) {
      const trimmed = lines[j].trim();
      if (
        /^#\s*={10,}/.test(trimmed) ||
        /^#\s*---\s*Après\s+Ctrl\+O/i.test(trimmed) ||
        /^#\s*Ouvrir\s+.+\s+avec\s+(?:sudo\s+)?nano/i.test(trimmed) ||
        /^(?:sudo\s+)?nano\s+[^\s]+$/.test(trimmed) ||
        /^#\s*(?:Exécuter le script|Charger la policy)/i.test(trimmed)
      ) {
        break;
      }
      bodyLines.push(lines[j]);
    }

    const content = bodyLines.join('\n').replace(/\n+$/, '');
    if (content.trim().length > 0) {
      extracted.push({ fullPath, shortName, content });
    }
  }

  return extracted;
}
