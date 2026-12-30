export type Effect = {
  id: string;
  source: 'motion' | 'atlas' | 'vibe';
  credit?: string;
  promptOrigin?: string;
  name: string;
  title: string;
  group: string;
  category: string;
  tags: string[];
  summary?: string;
  prompt: string;
  english?: string;
  spec?: string[];
  url: string;
  preview: { width: number; height: number; cycle: number } & (
    | { pack: string; index: number }
    | { recipe: string }
    | { principles: true }
    | { video: string; original: string; originalSha256: string }
  );
};
export const sources = {
  motion: 'Motion Prompt',
  atlas: 'VFX Atlas',
  vibe: 'Vibe Motion',
};
export function findEffects(
  effects: Effect[],
  query: string,
  source = '',
  group = '',
  category = '',
) {
  const words = query
    .toLowerCase()
    .trim()
    .replace(/^#(?=\d)/, 'mp-')
    .split(/\s+/);
  return effects.filter((e) => {
    if (
      (source && e.source !== source) ||
      (group && e.group !== group) ||
      (category && e.category !== category)
    )
      return false;
    const haystack = [
      e.id,
      e.name,
      e.title,
      sources[e.source],
      e.group,
      e.category,
      e.summary,
      ...e.tags,
      'pack' in e.preview ? e.preview.pack : '',
    ]
      .join(' ')
      .toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}
