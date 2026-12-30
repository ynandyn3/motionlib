import type {
  TemplateManifest,
  StyleManifest,
  FontManifest,
  CallConfig,
} from '../contracts';
export const luminance = (s: string) =>
  s
    .slice(1)
    .match(/../g)!
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);
export function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const ranges = new Map<string, number[][]>();
function hasGlyph(encoded: string, cp: number) {
  let table = ranges.get(encoded);
  if (!table) {
    table = encoded.split(',').map((r) => {
      const [a, b] = r.split('-').map((n) => parseInt(n, 16));
      return [a, b ?? a];
    });
    ranges.set(encoded, table);
  }
  let lo = 0,
    hi = table.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1,
      [a, b] = table[mid];
    if (cp < a) hi = mid - 1;
    else if (cp > b) lo = mid + 1;
    else return true;
  }
  return false;
}
export function checkCompat(
  t: TemplateManifest,
  s: StyleManifest,
  font: FontManifest | FontManifest[],
  p: CallConfig['params'],
  format: CallConfig['format'],
) {
  const issues: {
    severity: 'error' | 'optional' | 'warning';
    message: string;
  }[] = [];
  const error = (message: string) =>
    issues.push({ severity: 'error', message });
  const req = t.styleRequirements;
  if (!t.formats.includes(format)) error('Unsupported format ' + format);
  for (const slot of req.slots) {
    const value = slot
      .split('.')
      .reduce<unknown>(
        (v, k) =>
          v && typeof v === 'object'
            ? (v as Record<string, unknown>)[k]
            : undefined,
        s.tokens,
      );
    if (!s.provides.slots.includes(slot) || value === undefined)
      error('Missing slot ' + slot);
  }
  const fonts = Array.isArray(font) ? font : [font];
  for (const role of req.typography) {
    const token = s.tokens.typography[role];
    const faces = [
      token.fontId,
      ...(token.fallbackFontId ? [token.fallbackFontId] : []),
    ].map((id) => fonts.find((f) => f.id + '@' + f.version === id));
    if (
      !s.provides.typography.includes(role) ||
      faces.some((face) => !face?.faces.some((f) => f.weight === token.weight))
    )
      error('Missing font or weight for ' + role);
    const coverage = faces.map((face) => face?.coverage?.[token.weight]);
    if (coverage.every(Boolean)) {
      const text = Object.keys(t.capacity[format])
        .map((k) => (typeof p[k] === 'string' ? p[k] : ''))
        .join('');
      const missing = [...new Set(text)].filter(
        (ch) =>
          ch.trim() &&
          !coverage.some((range) => hasGlyph(range!, ch.codePointAt(0)!)),
      );
      if (missing.length)
        error('Missing glyphs in ' + role + ': ' + missing.join(''));
    }
    if (
      req.cjk &&
      (!faces.some((face) => face?.scripts.includes('cjk')) ||
        !s.provides.scripts.includes('cjk'))
    )
      error('Missing CJK coverage for ' + role);
  }
  if (
    contrast(s.tokens.palette.text, s.tokens.palette.background) <
    req.minContrast
  )
    error('Insufficient text/background contrast');
  for (const a of req.decorationAnchors)
    if (!s.provides.decorationAnchors.includes(a) || !s.tokens.decorations[a])
      issues.push({ severity: 'optional', message: 'Missing decoration ' + a });
  for (const [key, max] of Object.entries(t.capacity[format])) {
    const value = p[key];
    if (typeof value === 'string' && Array.from(value).length > max)
      issues.push({
        severity: 'warning',
        message: key + ' exceeds capacity ' + max,
      });
  }
  const ok = !issues.some((i) => i.severity === 'error');
  return {
    ok,
    level: !ok
      ? 'incompatible'
      : issues.some((i) => i.severity === 'optional')
        ? 'partial'
        : 'full',
    issues,
  } as const;
}
