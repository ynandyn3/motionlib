import fs from 'node:fs';
import path from 'node:path';
import { openSync } from 'fontkit';
import type { FontManifest } from '../contracts';
/** Compress consecutive Unicode codepoints from each font's actual cmap. */
export function coverage(dir: string, m: FontManifest, hash: string) {
  const cache = path.join('.cache', 'glyphs', hash + '.json');
  if (fs.existsSync(cache))
    return JSON.parse(fs.readFileSync(cache, 'utf8')) as Record<string, string>;
  const sets = new Map<number, Set<number>>();
  for (const f of m.faces) {
    const font = openSync(path.join(dir, 'files', f.file));
    if (!('characterSet' in font))
      throw Error('Expected a single font face: ' + f.file);
    const points = sets.get(f.weight) ?? new Set<number>();
    for (const cp of font.characterSet) points.add(cp);
    sets.set(f.weight, points);
  }
  const result: Record<string, string> = {};
  for (const [weight, points] of sets) {
    const ranges: number[][] = [];
    for (const cp of [...points].sort((a, b) => a - b)) {
      const last = ranges.at(-1);
      if (last && last[1] === cp - 1) last[1] = cp;
      else ranges.push([cp, cp]);
    }
    result[weight] = ranges
      .map(([a, b]) => a.toString(16) + (a === b ? '' : '-' + b.toString(16)))
      .join(',');
  }
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  const tmp = cache + '.' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(result));
  fs.renameSync(tmp, cache);
  return result;
}
