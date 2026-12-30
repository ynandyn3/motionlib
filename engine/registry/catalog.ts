import type { Manifest } from '../contracts';

export const kindsCN = {
  template: '动效模板',
  style: '风格',
  font: '字体',
  background: '背景',
};
const categories: Record<string, string> = {
  chapter: '章节转场',
  intro: '开场',
  typography: '文字排版',
  interface: '界面标注',
  neutral: '几何检查',
  display: '标题字',
  body: '正文字',
  solid: '纯色',
  motion: '动态纹理',
  light: '光影',
  media: '媒体',
  component: '程序背景',
  visual: '视觉风格',
};
const presets: Record<string, [string, string, string[]]> = {
  'chapter-amber': ['琥珀金属', 'chapter', ['深色']],
  'annotation-rose': ['玫粉批注', 'interface', []],
  geometric: ['中性几何', 'neutral', ['灰阶']],
  'source-han-sans-cn-heavy': [
    '思源黑体 CN Heavy',
    'display',
    ['中文', '黑体'],
  ],
  'noto-sans-sc-regular': ['Noto Sans SC', 'body', ['中文', '黑体']],
  'studio-falloff': ['暗场棚光', 'light', ['深色']],
  'drift-grid': ['漂移网格', 'motion', ['网格', '动态']],
  solid: ['纯色底板', 'solid', ['静态']],
};
export function describe(m: Manifest) {
  const preset = Object.hasOwn(presets, m.id) ? presets[m.id] : undefined;
  const category =
    m.category ??
    preset?.[1] ??
    (m.type === 'background'
      ? m.media
        ? 'media'
        : 'component'
      : m.type === 'font'
        ? m.faces[0].weight >= 600
          ? 'display'
          : 'body'
        : 'visual');
  const name = m.name ?? preset?.[0] ?? m.id;
  const tags = [
    ...new Set([
      ...(m.tags ?? []),
      ...(preset?.[2] ?? []),
      ...(m.type === 'font'
        ? [...m.scripts, ...m.faces.map((f) => String(f.weight))]
        : []),
    ]),
  ];
  return {
    type: m.type,
    id: m.id,
    version: m.version,
    name,
    usage: m.usage,
    category,
    categoryName: Object.hasOwn(categories, category)
      ? categories[category]
      : category,
    tags,
  };
}
export function matches(
  m: Manifest,
  query: string,
  category?: string,
  tag?: string,
) {
  const d = describe(m);
  const haystack = [
    d.name,
    d.id,
    d.usage,
    d.category,
    d.categoryName,
    kindsCN[m.type],
    ...d.tags,
  ]
    .join(' ')
    .toLowerCase();
  return (
    (!category || category === d.category || category === d.categoryName) &&
    (!tag || d.tags.includes(tag)) &&
    query
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((term) => haystack.includes(term))
  );
}
export const pin = (m: Manifest) => m.id + '@' + m.version;
